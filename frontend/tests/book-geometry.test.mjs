import test from 'node:test';
import assert from 'node:assert/strict';
import { openBrowser } from './books-browser.mjs';

const book = key => `[data-book="${key}"]`;
const pauseTurn = (key, direction = 'next', time = 115) => `(async () => {
	const root = document.querySelector('${book(key)}');
	root.querySelector('[data-bk-${direction}]').click();
	const animation = root.querySelector('.bk-leaf').getAnimations()[0];
	animation.pause(); await animation.ready; animation.currentTime = ${time};
})()`;
const finish = key => `(() => {
	const animation = document.querySelector('${book(key)} .bk-leaf').getAnimations()[0];
	animation.finish(); return animation.finished.then(() => true);
})()`;

test('Printed book geometry and safe turning faces', { timeout: 45000 }, async t => {
	const { navigate, evaluate, viewport, send } = await openBrowser(t);
	await viewport(1440);

	await t.test('stationary and turning copies preserve computed ink, contrast and typography in both themes', async () => {
		for (const theme of ['dark', 'light']) for (const key of ['projects', 'technologies']) {
			await navigate(`?theme=${theme}`);
			await evaluate(pauseTurn(key));
			const failures = await evaluate(`(() => {
				const root = document.querySelector('${book(key)}');
				const pages = root.querySelectorAll('[data-bk-spread]');
				const pairs = [
					[root.querySelector('.bk-underlay'), pages[0].querySelector('.bk-sheet--left')],
					[root.querySelector('.bk-leaf__face--front'), pages[0].querySelector('.bk-sheet--right')],
					[root.querySelector('.bk-leaf__face--back'), pages[1].querySelector('.bk-sheet--left')],
				];
				const luminance = rgb => rgb.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [.2126,.7152,.0722][i], 0);
				// Darkest paper stop in the printed area of BookArt, not the binding.
				const paper = luminance([251,217,227]);
				const failures = [];
				for (const [copy, source] of pairs) {
					const selectors = ['h3', 'h4', '.bk-page-body > p', '.bk-links > *', '.bk-example', '.bk-example strong', '.bk-folio', '.bk-count', '.bk-tools li', 'figcaption'];
					for (const selector of selectors) {
						const originals = source.querySelectorAll(selector);
						copy.querySelectorAll(selector).forEach((el, i) => {
							const actual = getComputedStyle(el), expected = getComputedStyle(originals[i]);
							for (const prop of ['color', 'fontSize', 'fontWeight', 'lineHeight', 'display', 'textDecorationLine']) {
								if (actual[prop] !== expected[prop]) failures.push([copy.className, selector, prop, actual[prop], expected[prop]]);
							}
							const ink = luminance(actual.color.match(/[\\d.]+/g).slice(0,3).map(Number));
							const ratio = (Math.max(paper,ink) + .05) / (Math.min(paper,ink) + .05);
							if (ratio < 4.5) failures.push([copy.className, selector, 'contrast', ratio]);
						});
					}
					if (copy.querySelector('a, button, [tabindex], [id]')) failures.push('interactive clone');
				}
				return failures;
			})()`);
			assert.deepEqual(failures, [], `${key}/${theme}`);
		}
	});

	await t.test('covered destination links cannot receive focus or pointer input; completion restores them', async () => {
		for (const key of ['projects', 'technologies']) {
			await navigate();
			await evaluate(pauseTurn(key));
			await evaluate(`document.querySelector('${book(key)} [data-bk-frame]').scrollIntoView({block:'center', behavior:'instant'})`);
			const blocked = await evaluate(`(() => {
				const root = document.querySelector('${book(key)}');
				const frame = root.querySelector('[data-bk-frame]'); frame.focus();
				const link = root.querySelector('[data-bk-spread]:not([hidden]) a');
				link.focus(); const r = link.getBoundingClientRect();
				return { focused: document.activeElement === link, hit: document.elementFromPoint(r.x+r.width/2, r.y+r.height/2)?.closest('a') === link };
			})()`);
			assert.deepEqual(blocked, { focused: false, hit: false });
			await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
			assert.equal(await evaluate(`!!document.activeElement.closest('${book(key)} [data-bk-spread]')`), false);
			await evaluate(finish(key));
			assert.equal(await evaluate(`(() => { const a = document.querySelector('${book(key)} [data-bk-spread]:not([hidden]) a'); a.focus(); return document.activeElement === a; })()`), true);
		}
	});

	await t.test('each printed plane follows its outward paper slope with independent safe margins', async () => {
		for (const width of [768, 1024, 1440]) for (const locale of ['', '/en']) {
			await viewport(width);
			await navigate(locale);
			const failures = await evaluate(`(() => {
				const failures = [];
				for (const root of document.querySelectorAll('[data-book]')) for (const dot of root.querySelectorAll('.bk-index a')) {
					dot.click(); root.querySelector('.bk-leaf').getAnimations().forEach(a => a.finish());
					for (const sheet of root.querySelectorAll('[data-bk-spread]:not([hidden]) .bk-sheet')) {
						const page = sheet.querySelector('.bk-page'), style = getComputedStyle(page);
						const matrix = new DOMMatrix(style.transform), left = sheet.classList.contains('bk-sheet--left');
						if ((left ? -matrix.c : matrix.c) < .025) failures.push([dot.hash, 'outer-edge slope', matrix.c]);
						const paper = sheet.getBoundingClientRect();
						for (const el of page.querySelectorAll('.bk-page-body, .bk-count')) {
							const r = el.getBoundingClientRect();
							const outer = left ? (r.left-paper.left)/paper.width : (paper.right-r.right)/paper.width;
							const inner = left ? (paper.right-r.right)/paper.width : (r.left-paper.left)/paper.width;
							if (outer < .12 || inner < .075 || r.top < paper.top + .07*paper.height || r.bottom > paper.top + .87*paper.height) failures.push([dot.hash, 'paper bounds', outer, inner]);
						}
					}
				}
				return failures;
			})()`);
			assert.deepEqual(failures, [], `${width}/${locale}`);
		}
	});

	await t.test('stationary paper and turn endpoints keep the same printed rectangles, forward and reverse', async () => {
		await viewport(1440);
		for (const key of ['projects', 'technologies']) {
			await navigate();
			for (const direction of ['next', 'prev']) {
				const pairs = await evaluate(`(async () => {
					const root = document.querySelector('${book(key)}');
					const native = '[data-bk-spread]:not([hidden]) .bk-sheet--';
					const forward = '${direction}' === 'next';
					const outgoing = forward ? 'right' : 'left';
					const incoming = forward ? 'left' : 'right';
					const rectangles = selector => Array.from(root.querySelector(selector)
						.querySelectorAll('.bk-sheet-paper, .bk-page-body, .bk-count'), el => {
							const { x, y, width, height } = el.getBoundingClientRect();
							return [x, y, width, height];
						});
					const before = rectangles(native + outgoing);
					const stationaryBefore = rectangles(native + incoming);
					root.querySelector('[data-bk-${direction}]').click();
					const animation = root.querySelector('.bk-leaf').getAnimations()[0];
					animation.pause();
					await animation.ready;
					const { duration } = animation.effect.getComputedTiming();
					const backwards = animation.playbackRate < 0;
					animation.currentTime = backwards ? duration - .5 : 0;
					const start = rectangles(forward ? '.bk-leaf__face--front' : '.bk-leaf__face--back');
					animation.currentTime = duration / 2;
					const stationary = rectangles('.bk-underlay');
					const exposed = rectangles(native + outgoing);
					// Stay measurably inside the active interval; the exact finish removes the copies.
					animation.currentTime = backwards ? .5 : duration - .5;
					const end = rectangles(forward ? '.bk-leaf__face--back' : '.bk-leaf__face--front');
					animation.finish();
					await animation.finished;
					return [
						['departure', before, start],
						['arrival', end, rectangles(native + incoming)],
						['stationary outgoing', stationaryBefore, stationary],
						['stationary incoming', exposed, rectangles(native + outgoing)],
					];
				})()`);
				for (const [phase, a, b] of pairs) {
					assert.ok(a.length > 0);
					assert.equal(a.length, b.length);
					a.forEach((r, i) => r.forEach((value, j) => assert.ok(Math.abs(value - b[i][j]) < 1, `${key}/${direction}/${phase}: ${value} != ${b[i][j]}`)));
				}
			}
		}
	});
});
