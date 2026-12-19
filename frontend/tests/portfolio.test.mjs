import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';

const dist = resolve(process.env.PORTFOLIO_DIST || 'dist');

async function openPortfolioBrowser(t) {
	const types = {
		html: 'text/html; charset=utf-8',
		css: 'text/css',
		js: 'text/javascript',
		webp: 'image/webp',
		svg: 'image/svg+xml',
		ico: 'image/x-icon',
	};
	const server = createServer(async (req, res) => {
		let { pathname } = new URL(req.url, 'http://127.0.0.1');
		if (/^\/(?:en)?\/?$/.test(pathname)) {
			pathname = pathname.replace(/\/?$/, '/index.html');
		} else if (!/^\/(?:_astro|projects)\/[\w.-]+\.(?:css|js|webp)$|^\/favicon\.(?:svg|ico)$/.test(pathname)) {
			return res.writeHead(404).end();
		}
		try {
			const data = await readFile(join(dist, pathname.replace(/^\//, '')));
			res.writeHead(200, { 'Content-Type': types[pathname.split('.').at(-1)] || 'application/octet-stream' }).end(data);
		} catch {
			res.writeHead(404).end();
		}
	});
	server.listen(0, '127.0.0.1');
	await once(server, 'listening');
	const origin = `http://127.0.0.1:${server.address().port}`;
	const profile = await mkdtemp(join(tmpdir(), 'portfolio-profile-'));
	const chrome = spawn('google-chrome-stable', [
		'--headless',
		'--disable-background-networking',
		'--no-first-run',
		'--disable-sync',
		'--no-default-browser-check',
		'--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
		'--remote-debugging-port=0',
		`--user-data-dir=${profile}`,
		'about:blank',
	]);

	t.after(async () => {
		server.close();
		if (chrome.exitCode === null && !chrome.signalCode) {
			const closed = once(chrome, 'close');
			chrome.kill();
			await closed;
		}
		await rm(profile, { recursive: true, force: true, maxRetries: 3 });
	});

	let port;
	for await (const line of createInterface({ input: chrome.stderr })) {
		port = line.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/)?.[1];
		if (port) break;
	}
	if (!port) throw new Error('Chrome did not expose a DevTools endpoint');

	const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
	const socket = new WebSocket(targets.find(page => page.type === 'page').webSocketDebuggerUrl);
	await once(socket, 'open');

	let id = 0;
	const waiting = new Map();
	const errors = [];
	socket.onmessage = ({ data }) => {
		const msg = JSON.parse(data);
		if (msg.method === 'Runtime.exceptionThrown') {
			errors.push(msg.params.exceptionDetails.text);
		}
		const key = msg.id ?? msg.method;
		const pending = waiting.get(key);
		if (pending) {
			waiting.delete(key);
			if (msg.error) pending.reject(new Error(msg.error.message));
			else pending.resolve(msg.result);
		}
	};

	const wait = key => new Promise((resolvePromise, reject) => waiting.set(key, { resolve: resolvePromise, reject }));
	function send(method, params = {}) {
		const result = wait(++id);
		socket.send(JSON.stringify({ id, method, params }));
		return result;
	}
	await send('Page.enable');
	await send('Runtime.enable');

	async function evaluate(expression) {
		const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
		if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || expression);
		return res.result.value;
	}

	async function navigate(path = '/') {
		for (const url of ['about:blank', origin + path]) {
			const loaded = wait('Page.loadEventFired');
			await send('Page.navigate', { url });
			await loaded;
		}
	}

	async function viewport(width, height = 960) {
		await send('Emulation.setDeviceMetricsOverride', {
			width,
			height,
			deviceScaleFactor: 1,
			mobile: width < 768,
		});
	}

	async function key(keyName, codeNum) {
		for (const type of ['keyDown', 'keyUp']) {
			await send('Input.dispatchKeyEvent', {
				type,
				key: keyName,
				code: keyName,
				windowsVirtualKeyCode: codeNum,
				text: type === 'keyDown' && keyName === 'Enter' ? '\r' : '',
			});
		}
	}

	let evidenceDir;
	async function capture(name, fullPage = false) {
		if (!process.env.PORTFOLIO_EVIDENCE) return;
		if (!evidenceDir) {
			evidenceDir = await mkdtemp(join(tmpdir(), 'portfolio-evidence-'));
			t.diagnostic(`Evidence directory: ${evidenceDir}`);
		}
		const params = fullPage
			? { captureBeyondViewport: true, clip: { x: 0, y: 0, width: await evaluate('innerWidth'), height: await evaluate('document.documentElement.scrollHeight'), scale: 1 } }
			: {};
		const { data } = await send('Page.captureScreenshot', params);
		await writeFile(join(evidenceDir, `${name}.png`), Buffer.from(data, 'base64'));
	}

	async function captureFirefox(name) {
		if (!process.env.PORTFOLIO_EVIDENCE) return;
		if (!evidenceDir) {
			evidenceDir = await mkdtemp(join(tmpdir(), 'portfolio-evidence-'));
			t.diagnostic(`Evidence directory: ${evidenceDir}`);
		}
		const ffProfile = join(profile, 'firefox');
		await mkdir(ffProfile, { recursive: true });
		await writeFile(join(ffProfile, 'user.js'), [
			'user_pref("network.proxy.type", 1);',
			'user_pref("network.proxy.no_proxies_on", "127.0.0.1");',
			'user_pref("network.proxy.http", "127.0.0.1");',
			'user_pref("network.proxy.http_port", 1);',
			'user_pref("network.proxy.ssl", "127.0.0.1");',
			'user_pref("network.proxy.ssl_port", 1);',
		].join('\n'));
		const firefox = spawn('firefox', [
			'--headless',
			'--no-remote',
			'--profile',
			ffProfile,
			'--window-size',
			'1440,1080',
			'--screenshot',
			join(evidenceDir, `${name}.png`),
			`${origin}/en?theme=light`,
		], { stdio: 'inherit' });
		const [code] = await once(firefox, 'close');
		assert.equal(code, 0);
	}

	return { origin, send, evaluate, navigate, viewport, key, wait, capture, captureFirefox, errors };
}

test('Integrated real portfolio', { timeout: 60000 }, async t => {
	const { evaluate, navigate, viewport, key, send, wait, capture, captureFirefox, errors } = await openPortfolioBrowser(t);
	const element = selector => `document.querySelector(${JSON.stringify(selector)})`;
	const click = selector => evaluate(`${element(selector)}.click()`);
	const settle = () => evaluate('Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))).then(() => true)');

	await t.test('normal build includes ES/EN homepages without noindex or experimental routes', async () => {
		await access(join(dist, 'index.html'));
		await access(join(dist, 'en/index.html'));
		if (!process.env.ALLOW_EXPERIMENTS_IN_DIST) {
			await assert.rejects(access(join(dist, 'experiments/visual-foundation/index.html')));
		}
		for (const route of ['/', '/en']) {
			await navigate(route);
			const meta = await evaluate(`({
				noindex: !!document.querySelector('meta[name="robots"][content*="noindex"]'),
				mailto: !!document.querySelector('a[href^="mailto:"]'),
				notes: /F0\\d|prototipo|prototype|Estado D|State D|Pendiente de F09/i.test(document.body.innerText),
				emailInDom: /[\\w.+-]+@[\\w-]+\\.[a-z]{2,}/i.test(document.body.innerHTML.replace(/@Manchax17/g, '')),
				brokenAnchors: Array.from(document.querySelectorAll('a[href^="#"]')).filter(a => a.getAttribute('href').length > 1 && !document.getElementById(a.hash.slice(1))).map(a => a.hash),
				h1Count: document.querySelectorAll('h1').length,
			})`);
			assert.deepEqual(meta, {
				noindex: false,
				mailto: false,
				notes: false,
				emailInDom: false,
				brokenAnchors: [],
				h1Count: 1,
			});
		}
	});

	await t.test('header navigation, scroll offsets, and ES/EN hash preservation work end to end', async () => {
		await viewport(1440, 960);
		await navigate('/');
		for (const hash of ['#sobre-mi', '#proyectos', '#tecnologias', '#contacto']) {
			await click(`.vf-nav a[href="${hash}"], .vf-controls a[href="${hash}"]`);
			await evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))');
			const topOk = await evaluate(`(() => {
				const headerBottom = document.querySelector('header').getBoundingClientRect().bottom;
				const target = document.querySelector(${JSON.stringify(hash)});
				return target.getBoundingClientRect().top >= headerBottom - 2 || target.getBoundingClientRect().top < innerHeight;
			})()`);
			assert.equal(topOk, true, `${hash} should land visibly below sticky header`);
		}

		await navigate('/#bk-projects-transpamplona');
		assert.equal(await evaluate('document.querySelector(".vf-lang a[lang=en]").getAttribute("href")'), '/en#bk-projects-transpamplona');
		const loaded = wait('Page.loadEventFired');
		await click('.vf-lang a[lang=en]');
		await loaded;
		assert.equal(await evaluate('location.pathname + location.hash'), '/en#bk-projects-transpamplona');
		assert.deepEqual(
			await evaluate(`Array.from(document.querySelectorAll('[data-book="projects"] [data-bk-spread]')).filter(el => el.checkVisibility()).map(el => el.id)`),
			['bk-projects-transpamplona']
		);
	});

	await t.test('desktop workstation, books, cross-links, and rapid turns work cleanly', async () => {
		await viewport(1440, 960);
		await navigate('/');

		for (const [file, cmd] of [['trayectoria', 'cat'], ['about', 'whoami'], ['projects', 'ls'], ['technologies', null]]) {
			for (const from of cmd ? ['cmd', 'file'] : ['file']) {
				await evaluate(`document.querySelector('[data-${from}="${from === 'cmd' ? cmd : file}"]').focus()`);
				await key('Enter', 13);
				const state = await evaluate(`(() => {
					const fileBtn = document.querySelector('[data-file][aria-pressed=true]');
					const cmdBtn = document.querySelector('[data-cmd][aria-pressed=true]');
					return {
						file: fileBtn?.dataset.file,
						cmd: cmdBtn?.dataset.cmd ?? null,
						visible: document.querySelector('.pn-editor article:not([hidden])')?.id,
						active: !!document.activeElement.closest('.is-active'),
						focus: document.activeElement.matches(':focus-visible'),
					};
				})()`);
				assert.equal(state.file, file);
				assert.equal(state.cmd, cmd);
				assert.equal(state.visible, `im-file-${file}`);
				assert.equal(state.active, true);
				assert.equal(state.focus, true);
			}
		}

		// Books rapid turns & cross-link back/forward
		await evaluate(`for(let i=0;i<3;i++) document.querySelector('[data-book="projects"] [data-bk-next]').click()`);
		await settle();
		assert.deepEqual(
			await evaluate(`Array.from(document.querySelectorAll('[data-book="projects"] [data-bk-spread]')).filter(el => el.checkVisibility()).map(el => el.id)`),
			['bk-projects-policy-iteration']
		);
		await click('[data-book="technologies"] a[href="#bk-projects-groundsafe-analytics"]');
		await evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))');
		assert.deepEqual(
			await evaluate(`Array.from(document.querySelectorAll('[data-book="projects"] [data-bk-spread]')).filter(el => el.checkVisibility()).map(el => el.id)`),
			['bk-projects-groundsafe-analytics']
		);
		assert.equal(await evaluate('document.querySelector("[data-book=projects] img").naturalWidth'), 832);
	});

	await t.test('keyboard reduced-motion, touch swipe, and no-JS modes work on the integrated page', async () => {
		await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
		await viewport(1440, 960);
		await navigate('/');
		await evaluate(`document.querySelector('[data-book="projects"] [data-bk-frame]').focus()`);
		await key('End', 35);
		assert.deepEqual(
			await evaluate(`Array.from(document.querySelectorAll('[data-book="projects"] [data-bk-spread]')).filter(el => el.checkVisibility()).map(el => el.id)`),
			['bk-projects-policy-iteration']
		);
		assert.equal(await evaluate(`document.querySelector('main').getAnimations({subtree:true}).length`), 0);
		await send('Emulation.setEmulatedMedia', { features: [] });

		// Touch swipe at 390px
		await viewport(390, 844);
		await send('Emulation.setTouchEmulationEnabled', { enabled: true });
		await navigate('/');
		await evaluate(`document.querySelector('[data-book="projects"] [data-bk-frame]').scrollIntoView({block:'center',behavior:'instant'})`);
		for (const [type, touchPoints] of [['touchStart', [{ x: 195, y: 470 }]], ['touchMove', [{ x: 70, y: 470 }]], ['touchEnd', []]]) {
			await send('Input.dispatchTouchEvent', { type, touchPoints });
		}
		assert.deepEqual(
			await evaluate(`Array.from(document.querySelectorAll('[data-book="projects"] [data-bk-spread]')).filter(el => el.checkVisibility()).map(el => el.id)`),
			['bk-projects-pamplona-conecta']
		);
		await send('Emulation.setTouchEmulationEnabled', { enabled: false });

		// No JS
		await send('Emulation.setScriptExecutionDisabled', { value: true });
		try {
			await navigate('/en#bk-projects-policy-iteration');
			const staticCheck = await evaluate(`({
				articles: Array.from(document.querySelectorAll('.pn-editor article')).filter(a => a.offsetHeight > 0).length,
				projects: Array.from(document.querySelectorAll('[data-book="projects"] [data-bk-spread]')).filter(e => e.checkVisibility()).length,
				techs: Array.from(document.querySelectorAll('[data-book="technologies"] [data-bk-spread]')).filter(e => e.checkVisibility()).length,
				hiddenButtons: !Array.from(document.querySelectorAll('.pn-desktop button, [data-bk-next]')).some(b => b.offsetHeight > 0),
				targetHeading: document.querySelector(':target h3')?.textContent,
				overflow: document.documentElement.scrollWidth > innerWidth,
			})`);
			assert.deepEqual(staticCheck, {
				articles: 4,
				projects: 4,
				techs: 7,
				hiddenButtons: true,
				targetHeading: 'Policy Iteration',
				overflow: false,
			});
		} finally {
			await send('Emulation.setScriptExecutionDisabled', { value: false });
		}
	});

	await t.test('responsive matrix, contrast, and performance metrics pass across 6 widths, ES/EN, and 3 themes', async () => {
		const failures = [];
		let worstContrast = 99;
		for (const width of [360, 390, 768, 1024, 1440, 1920]) {
			await viewport(width, width < 768 ? 844 : 960);
			for (const route of ['/', '/en']) {
				for (const theme of ['light', 'dark', 'system']) {
					await send('Emulation.setEmulatedMedia', {
						features: [{ name: 'prefers-color-scheme', value: 'dark' }],
					});
					await navigate(`${route}?theme=${theme}`);
					const report = await evaluate(`(async () => {
						let cls = 0;
						const poShift = new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) cls += e.value; });
						try { poShift.observe({ type: 'layout-shift', buffered: true }); } catch {}

						await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))));
						poShift.disconnect();

						// Measure long tasks only across realistic single-step interactions (not forced-reflow audit loops).
						let interactiveLongTasks = 0;
						const poLong = new PerformanceObserver(list => { interactiveLongTasks += list.getEntries().length; });
						try { poLong.observe({ type: 'longtask' }); } catch {}
						document.querySelector('[data-file="about"]')?.click();
						await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))));
						document.querySelector('[data-book="projects"] [data-bk-next]')?.click();
						await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))));
						document.querySelector('[data-book="projects"] [data-bk-prev]')?.click();
						document.querySelector('[data-file="trayectoria"]')?.click();
						await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))));
						poLong.disconnect();

						const issues = [];
						for (const section of document.querySelectorAll('[data-book]')) {
							const dots = section.querySelectorAll('.bk-index a');
							for (const dot of dots) {
								dot.click();
								const page = document.getElementById(dot.hash.slice(1));
								if (!page.checkVisibility()) issues.push(dot.hash);
								for (const el of section.querySelectorAll('[data-bk-frame], .bk-page, .bk-page *, .bk-head, .bk-index')) {
									if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) issues.push([dot.hash, el.className || el.tagName]);
								}
							}
							dots[0].click();
						}

						for (const el of document.querySelectorAll('main, main :is(a, button, article, pre, p, h1, h2, h3):not(.bk-live):not(.vf-visually-hidden), header, .vf-nav, footer')) {
							if (el.offsetHeight && (el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > innerWidth + 1)) {
								issues.push(['clipped', el.className || el.tagName, el.scrollWidth, el.clientWidth]);
							}
						}
						if (document.documentElement.scrollWidth > innerWidth) issues.push(['html', document.documentElement.scrollWidth, innerWidth]);

						const luminance = color => color.match(/\\d+/g).slice(0, 3).reduce((n, v, i) => {
							const x = Number(v) / 255;
							return n + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
						}, 0.05);
						const ratios = Array.from(document.querySelectorAll('main button, main article:not([hidden]) p, #inicio a')).filter(e => e.offsetHeight).map(el => {
							let surface = el;
							while (surface.parentElement && getComputedStyle(surface).backgroundColor === 'rgba(0, 0, 0, 0)') {
								if (surface.classList.contains('bk-spread')) break;
								surface = surface.parentElement;
							}
							const bg = surface.classList.contains('bk-spread') && getComputedStyle(surface).backgroundColor === 'rgba(0, 0, 0, 0)'
								? 'rgb(251, 217, 227)'
								: getComputedStyle(surface).backgroundColor;
							const ratio = luminance(getComputedStyle(el).color) / luminance(bg);
							return Math.max(ratio, 1 / ratio);
						});
						const minContrast = Math.min(...ratios);
						return {
							themePref: document.documentElement.dataset.themePreference,
							resolvedTheme: document.documentElement.dataset.theme,
							issues,
							cls,
							longTasks: interactiveLongTasks,
							minContrast,
						};
					})()`);
					worstContrast = Math.min(worstContrast, report.minContrast);
					if (report.issues.length || report.cls > 0 || report.longTasks > 0 || report.minContrast < 4.5) {
						failures.push({ width, route, theme, ...report });
					}
					if (route === '/' && theme !== 'system' && [1440, 390].includes(width)) {
						await evaluate('Promise.all(Array.from(document.images, img => img.decode().catch(() => {})))');
						await capture(`portfolio-${width}-${theme}`, true);
					}
				}
			}
		}
		await send('Emulation.setEmulatedMedia', { features: [] });
		t.diagnostic(`Minimum sampled contrast: ${worstContrast.toFixed(2)}:1`);
		assert.deepEqual(failures, []);
		assert.deepEqual(errors, []);
		if (process.env.PORTFOLIO_EVIDENCE) await captureFirefox('firefox-1440-en-light');
	});
});
