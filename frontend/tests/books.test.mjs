import test from 'node:test';
import assert from 'node:assert/strict';
import { openBrowser } from './books-browser.mjs';

const project = '[data-book="projects"]';
const tech = '[data-book="technologies"]';
const frame = `${project} [data-bk-frame]`;
const names = {
	'groundsafe-analytics': 'GroundSafe Analytics',
	'pamplona-conecta': 'Pamplona Conecta',
	transpamplona: 'TransPamplona',
	'policy-iteration': 'Policy Iteration',
};

test('Interactive books', { timeout: 45000 }, async t => {
	const { navigate, evaluate, send, viewport, capture, wait } = await openBrowser(t);
	const element = selector => `document.querySelector(${JSON.stringify(selector)})`;
	const click = selector => evaluate(`${element(selector)}.click()`);
	const visible = (root = project) => evaluate(`Array.from(document.querySelectorAll('${root} [data-bk-spread]')).filter(el => el.checkVisibility()).map(el => el.id)`);
	const key = async key => {
		for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key, code: key });
	};
	const settle = () => evaluate('Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))).then(() => true)');
	await viewport(1440);

	await t.test('ES and EN keep the book route and fragment in both directions', async () => {
		for (const [suffix, next] of [['', '/en'], ['/en', '']]) {
			await navigate(suffix + '#tecnologias');
			const link = '.vf-lang a:not([aria-current])';
			assert.equal(await evaluate(`${element(link)}.getAttribute('href')`), `/experiments/interactive-books${next}#tecnologias`);
			const loaded = wait('Page.loadEventFired');
			await click(link);
			await loaded;
			assert.equal(await evaluate('location.pathname + location.hash'), `/experiments/interactive-books${next}#tecnologias`);
		}
	});

	await t.test('three rapid turns reach the fourth entry, including a reverse turn during motion', async () => {
		await navigate();
		const next = `${project} [data-bk-next]`;
		await evaluate(`for(let i=0;i<3;i++) ${element(next)}.click()`);
		await settle();
		assert.deepEqual(await visible(), [await evaluate(`document.querySelectorAll('${project} [data-bk-spread]')[3].id`)]);
		await click(`${project} [data-bk-prev]`);
		await click(next);
		assert.deepEqual(await visible(), ['bk-projects-policy-iteration']);
		assert.equal(await evaluate(`document.querySelector('.vf-lang a[lang=en]').hash`), '#bk-projects-policy-iteration');
	});

	await t.test('turn carries printed page content in 3D while staying inert and never duplicating interactive controls', async () => {
		await navigate();
		await click(`${project} [data-bk-next]`);
		assert.deepEqual(
			await evaluate(`(() => {
				const leaf = document.querySelector('${project} .bk-leaf');
				const frontText = leaf.querySelector('.bk-leaf__face--front')?.textContent || '';
				const backText = leaf.querySelector('.bk-leaf__face--back')?.textContent || '';
				const uses = leaf.querySelectorAll('svg use').length;
				const ids = new Set();
				let dupId = false;
				for (const el of document.querySelectorAll('[id]')) {
					if (ids.has(el.id)) dupId = true;
					ids.add(el.id);
				}
				return {
					inert: leaf.inert,
					hidden: leaf.hidden,
					interactive: leaf.querySelectorAll('a, button, [tabindex]').length,
					uses,
					hasFrontContent: frontText.includes('Tinkercad'),
					hasBackContent: backText.includes('Pamplona Conecta'),
					dupId,
				};
			})()`),
			{
				inert: true,
				hidden: false,
				interactive: 0,
				uses: 2,
				hasFrontContent: true,
				hasBackContent: true,
				dupId: false,
			}
		);
		await settle();
		assert.equal(await evaluate(`document.querySelector('${project} .bk-leaf').hidden`), true);
	});

	await t.test('same-document project link reveals a hidden destination and restores it through history', async () => {
		await navigate();
		await click(`${project} [data-bk-next]`);
		await settle();
		const link = `${tech} [data-bk-spread]:not([hidden]) a[href^="#bk-projects-"]`;
		const target = await evaluate(`${element(link)}.hash.slice(1)`);
		const before = await visible();
		assert.notEqual(target, before[0]);
		await click(link);
		await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))');
		assert.deepEqual(await visible(), [target]);
		assert.equal(await evaluate(`${element(frame)}.contains(document.activeElement)`), true);
		for (const [method, expected] of [['back', before], ['forward', [target]]]) {
			await evaluate(`new Promise(resolve => { addEventListener('hashchange', () => resolve(true), {once:true}); history.${method}() })`);
			assert.deepEqual(await visible(), expected);
		}
	});

	await t.test('content identity is independent of position and language; real evidence only', async () => {
		for (const suffix of ['', '/en']) {
			await navigate(suffix + '#bk-projects-transpamplona');
			assert.deepEqual(await visible(), ['bk-projects-transpamplona']);
			for (const [slug, title] of Object.entries(names)) {
				const entry = element('#bk-projects-' + slug);
				assert.equal(await evaluate(`${entry}.querySelector('h3').textContent`), title);
				assert.match(await evaluate(`${entry}.querySelector('a[href^="https://github.com/"]').href`), /Manchax17\/.+\/(tree|blob)\/[a-f0-9]{40}/);
			}
			assert.equal(await evaluate(`document.querySelector('${project} img').naturalWidth`), 832);
			assert.match(await evaluate(`document.querySelector('${project} figcaption').textContent`), /Tinkercad/);
			assert.equal(await evaluate(`Array.from(document.querySelectorAll('${tech} [data-bk-spread]')).filter(s => s.querySelector('a[href^="#bk-projects-"]')).length`), 7);
		}
	});

	await t.test('header, title index and dots stay in the same document, including trailing slashes', async () => {
		await navigate('/?theme=dark');
		await click('.vf-nav a[href$="#tecnologias"]');
		assert.equal(await evaluate('location.search + location.hash'), '?theme=dark#tecnologias');
		await click(`${tech} summary`);
		await click(`${tech} details a[href="#bk-technologies-engineering"]`);
		await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))');
		assert.deepEqual(await visible(tech), ['bk-technologies-engineering']);
		assert.equal(await evaluate(`${element(tech)}.querySelector('details').open`), false);
		await click(`${tech} .bk-index a[href="#bk-technologies-tools"]`);
		assert.deepEqual(await visible(tech), ['bk-technologies-tools']);
		assert.equal(await evaluate(`document.querySelector('.vf-lang a[lang=en]').hash`), '#bk-technologies-tools');
	});

	await t.test('keyboard and reduced motion change pages immediately and retain visible focus', async () => {
		await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
		await navigate();
		await evaluate(`${element(frame)}.focus()`);
		for (const [input, slug] of [['End', 'policy-iteration'], ['ArrowLeft', 'transpamplona'], ['Home', 'groundsafe-analytics'], ['ArrowRight', 'pamplona-conecta']]) {
			await key(input);
			assert.deepEqual(await visible(), ['bk-projects-' + slug]);
			assert.equal(await evaluate(`${element(frame)}.matches(':focus-visible')`), true);
			assert.equal(await evaluate(`${element(project)}.getAnimations({subtree:true}).length`), 0);
		}
		assert.deepEqual(
			await evaluate(`['.bk-left', '.bk-right'].map(s => getComputedStyle(document.querySelector('${project} [data-bk-spread]:not([hidden]) ' + s)).transform)`),
			['none', 'none']
		);
		await send('Emulation.setEmulatedMedia', { features: [] });
	});

	await t.test('touch advances and reverses; vertical scroll does not turn', async () => {
		await viewport(390);
		await send('Emulation.setTouchEmulationEnabled', { enabled: true });
		await navigate();
		assert.deepEqual(
			await evaluate(`['.bk-left', '.bk-right'].map(s => getComputedStyle(document.querySelector('${project} [data-bk-spread]:not([hidden]) ' + s)).transform)`),
			['none', 'none']
		);
		await evaluate(`${element(frame)}.scrollIntoView({block:'center',behavior:'instant'})`);
		for (const [x, y, slug] of [[70, 470, 'pamplona-conecta'], [305, 470, 'groundsafe-analytics'], [125, 310, 'groundsafe-analytics']]) {
			for (const [type, touchPoints] of [['touchStart', [{x:195,y:470}]], ['touchMove', [{x,y}]], ['touchEnd', []]]) {
				await send('Input.dispatchTouchEvent', { type, touchPoints });
			}
			assert.deepEqual(await visible(), ['bk-projects-' + slug]);
		}
		await send('Emulation.setTouchEmulationEnabled', { enabled: false });
	});

	await t.test('no JavaScript: complete list, working anchors, no dead paging controls', async () => {
		await send('Emulation.setScriptExecutionDisabled', { value: true });
		try {
			await navigate('/en#bk-projects-policy-iteration');
			assert.equal((await visible()).length, 4);
			assert.equal((await visible(tech)).length, 7);
			assert.equal(await evaluate(`document.querySelector('[data-bk-next]').checkVisibility()`), false);
			assert.equal(await evaluate(`document.querySelector(':target h3').textContent`), 'Policy Iteration');
		} finally {
			await send('Emulation.setScriptExecutionDisabled', { value: false });
		}
	});

	await t.test('both books fit the viewport and their internal columns in both languages', async () => {
		const failures = [];
		for (const width of [360, 390, 768, 1024, 1440, 1920]) {
			await viewport(width, width < 500 ? 900 : 960);
			for (const suffix of ['', '/en']) {
				for (const theme of ['light', 'dark', 'system']) {
					await navigate(`${suffix}?theme=${theme}`);
					assert.equal(await evaluate('document.documentElement.dataset.themePreference'), theme);
					const overflow = await evaluate(`(() => {
						const failures = [];
						for (const section of document.querySelectorAll('[data-book]')) {
							const dots = section.querySelectorAll('.bk-index a');
							for (const dot of dots) {
								dot.click();
								const page = document.getElementById(dot.hash.slice(1));
								if (!page.checkVisibility()) failures.push(dot.hash);
								const count = page.querySelector('.bk-count').getBoundingClientRect();
								for (const link of page.querySelectorAll('a')) {
									const box = link.getBoundingClientRect();
									if (box.right > count.left && box.left < count.right && box.bottom > count.top && box.top < count.bottom) failures.push([dot.hash, 'counter overlaps link']);
								}
								for (const el of section.querySelectorAll('[data-bk-frame], .bk-page, .bk-page *, .bk-head, .bk-index')) {
									if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) failures.push([dot.hash, el.className || el.tagName]);
								}
								if (document.documentElement.scrollWidth > innerWidth) failures.push('html');
							}
							dots[0].click();
						}
						return failures;
					})()`);
					if (overflow.length) failures.push({ width, suffix, theme, overflow });
					if (!process.env.BOOKS_EVIDENCE) continue;
					if (suffix && [360, 768, 1024, 1440].includes(width) && theme === 'light') {
						await click(`${project} [data-bk-next]`);
						await settle();
						await capture(`diagram-${width}-en`);
					}
					if (!suffix && [390, 1440].includes(width) && theme !== 'system') {
						await settle();
						await capture(`projects-${width}-${theme}`);
						if (width === 390) {
							await evaluate(`${element(tech)}.scrollIntoView({behavior:'instant'})`);
							await capture(`tech-${width}-${theme}`);
						}
					}
				}
			}
		}
		assert.deepEqual(failures, []);
	});
});
