// Run after PUBLIC_ENABLE_EXPERIMENTS=true npm run build. Node 22 + Chrome, no packages.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const dist = new URL('../dist/', import.meta.url);
const base = '/experiments/immersive-experience';
const profile = await mkdtemp(join(tmpdir(), 'desktop-profile-'));
const captures = process.argv.includes('--capture') && await mkdtemp(join(tmpdir(), 'desktop-shots-'));
const server = createServer(async (req, res) => {
	const path = new URL(req.url, 'http://127.0.0.1').pathname;
	const ext = path.split('.').at(-1);
	const type = { js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', ico: 'image/x-icon' }[ext];
	try {
		const data = await readFile(new URL(`.${path}${type ? '' : '/index.html'}`, dist));
		res.writeHead(200, { 'Content-Type': type || 'text/html; charset=utf-8' }).end(data);
	} catch { res.writeHead(404).end(); }
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = `http://127.0.0.1:${server.address().port}`;
const chrome = spawn('google-chrome-stable', ['--headless', `--user-data-dir=${profile}`, '--remote-debugging-port=0',
	'--disable-background-networking', '--no-first-run', '--no-default-browser-check', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', 'about:blank']);
const closed = once(chrome, 'close');
const failures = new Set();
let checks = 0;
function check(ok, label) {
	checks++;
	if (!ok) failures.add(label);
}
try {
	for await (const line of createInterface({ input: chrome.stderr })) {
		if (line.includes('DevTools listening on')) {
			const targets = await (await fetch(`http://${new URL(line.split(' ').at(-1)).host}/json/list`)).json();
			const { webSocketDebuggerUrl } = targets.find(t => t.type === 'page');
			const socket = new WebSocket(webSocketDebuggerUrl);
			await once(socket, 'open');
			try { await run(socket); }
			finally {
				socket.send(JSON.stringify({ id: 0, method: 'Browser.close' }));
				await closed;
			}
			break;
		}
	}
	if (!checks) throw Error('Chrome did not start');
	if (captures) {
		const isolated = join(profile, 'firefox');
		await mkdir(isolated);
		await writeFile(join(isolated, 'user.js'), [
			'user_pref("network.proxy.type", 1);', 'user_pref("network.proxy.no_proxies_on", "127.0.0.1");',
			'user_pref("network.proxy.http", "127.0.0.1");', 'user_pref("network.proxy.http_port", 1);',
			'user_pref("network.proxy.ssl", "127.0.0.1");', 'user_pref("network.proxy.ssl_port", 1);',
		].join('\n'));
		const firefox = spawn('firefox', ['--headless', '--no-remote', '--profile', isolated, '--window-size', '1440,1080',
			'--screenshot', join(captures, 'firefox-en.png'), `${origin}${base}/en?theme=light`], { stdio: 'inherit' });
		try {
			const [code] = await once(firefox, 'close');
			if (code !== 0) throw Error(`Firefox exited with ${code}`);
		} catch (error) {
			if (error.code !== 'ENOENT') throw error;
			console.warn('Firefox unavailable; skipped screenshot');
		}
	}
	console.log({ checks, failures: [...failures], captures });
	if (failures.size) process.exitCode = 1;
} finally {
	server.close();
	if (chrome.exitCode === null && chrome.signalCode === null) { chrome.kill(); await closed; }
	await rm(profile, { recursive: true });
}

async function run(socket) {
	let id = 0;
	const pending = new Map();
	socket.onmessage = ({ data }) => {
		const msg = JSON.parse(data);
		if (msg.method === 'Runtime.exceptionThrown') throw Error(msg.params.exceptionDetails.text);
		const key = msg.id ?? msg.method;
		pending.get(key)?.(msg);
		pending.delete(key);
	};
	const send = (method, params = {}) => new Promise((resolve, reject) => {
		pending.set(++id, ({ error, result }) => error ? reject(Error(error.message)) : resolve(result));
		socket.send(JSON.stringify({ id, method, params }));
	});
	async function evaluate(expression) {
		const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
		if (exceptionDetails) throw Error(result.description);
		return result.value;
	}
	async function navigate(path) {
		const loaded = new Promise(resolve => pending.set('Page.loadEventFired', resolve));
		const navigation = await send('Page.navigate', { url: origin + path });
		if (navigation.errorText) throw Error(navigation.errorText);
		await loaded;
	}
	async function key(key, code) {
		for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: code, text: type === 'keyDown' && key === 'Enter' ? '\r' : '' });
	}
	for (const domain of ['Page', 'Runtime', 'DOM', 'CSS']) await send(`${domain}.enable`);
	for (const suffix of ['', '/en', '/components', '/en/components']) {
		const html = await readFile(new URL(`experiments/visual-foundation${suffix}/index.html`, dist), 'utf8');
		console.log('A body', suffix || '/', createHash('sha256').update(html.slice(html.indexOf('<body'))).digest('hex').slice(0, 16));
	}
	for (const lang of ['es', 'en']) {
		const path = base + (lang === 'en' ? '/en' : '');
		for (const width of [1440, 360, 390, 768, 1024, 1920]) {
			const height = width < 768 ? 844 : 1000;
			await send('Emulation.setDeviceMetricsOverride', { width, height, mobile: width < 768, deviceScaleFactor: 1 });
			for (const theme of ['light', 'dark', 'system']) {
				const reduced = theme === 'system';
				await send('Emulation.setEmulatedMedia', { features: [
					{ name: 'prefers-color-scheme', value: 'dark' },
					{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' },
				] });
				await navigate(`${path}?theme=${theme}`);
				const view = await evaluate(`(${inspect})()`);
				if (lang === 'es' && width === 1440) console.log(theme, view);
				check(view.lang === lang && view.theme === (reduced ? 'dark' : theme), 'language / theme');
				check(view.languages.join(',') === `${base},${base}/en`, 'language switch keeps desktop');
				check(view.hero, 'visible complete hero and adjacent desktop');
				check(!view.notes && !view.broken.length, 'visitor copy / working anchors');
				check(view.native, 'native size and accessible controls');
				check(!view.clipped.length, `overflow ${lang} ${width}: ${view.clipped.join(', ')}`);
				check(view.contrast >= 4.5, `contrast ${theme}: ${view.contrast}`);
				if (reduced) check(view.static, 'reduced motion');
				if (lang === 'es' && width === 1440 && theme === 'light') {
					const { root } = await send('DOM.getDocument');
					for (const selector of ['h1 span', '[data-file]', '[data-cmd]', 'article:not([hidden]) p']) {
						const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector });
						const { fonts } = await send('CSS.getPlatformFontsForNode', { nodeId });
						console.log(selector, fonts.map(f => `${f.familyName}: ${f.glyphCount}`));
						check(fonts.length, 'rendered fonts');
					}
				}
				if (captures && lang === 'es' && !reduced && [1440, 1024, 768, 360].includes(width)) {
					const bottom = await evaluate(`Math.ceil(document.querySelector('#sobre-mi').getBoundingClientRect().bottom)`);
					const { data } = await send('Page.captureScreenshot', { captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: bottom, scale: 1 } });
					await writeFile(join(captures, `${theme}-${width}.png`), Buffer.from(data, 'base64'));
				}
				if (!reduced) continue;
				await evaluate(`document.querySelector('a[href="#sobre-mi"]')?.focus()`);
				await key('Enter', 13);
				await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))');
				check(await evaluate(`location.hash === '#sobre-mi' && document.querySelector('#sobre-mi').getBoundingClientRect().top >= document.querySelector('header').offsetHeight - 1`), 'about keyboard anchor');
				for (const [file, cmd] of [['trayectoria', 'cat'], ['about', 'whoami'], ['projects', 'ls'], ['technologies', null]]) {
					for (const from of cmd ? ['cmd', 'file'] : ['file']) {
						await evaluate(`document.querySelector('[data-${from}="${from === 'cmd' ? cmd : file}"]').focus()`);
						await key('Enter', 13);
						const state = await evaluate(`(${selected})()`);
						check(state.file === file && state.cmd === cmd && state.visible === `im-file-${file}` && state.active && state.output && state.focus, `${from} → ${file}: ${JSON.stringify(state)}`);
					}
				}
				await key('Tab', 9);
				check(await evaluate(`document.activeElement.matches(':focus-visible')`), 'Tab focus');
				await evaluate(`document.querySelector('a[href="#proyectos"]').focus()`);
				await key('Enter', 13);
				check(await evaluate(`location.hash === '#proyectos' && document.querySelector('#proyectos').getBoundingClientRect().top < innerHeight`), 'projects keyboard anchor');
			}
			await send('Emulation.setScriptExecutionDisabled', { value: true });
			await navigate(path);
			check(await evaluate(`document.querySelectorAll('main article').length === 4 && [...document.querySelectorAll('main article')].every(a => a.offsetHeight) && ![...document.querySelectorAll('main button')].some(b => b.offsetHeight) && document.documentElement.scrollWidth <= innerWidth`), 'static files without JS');
			await send('Emulation.setScriptExecutionDisabled', { value: false });
		}
	}
}

function selected() {
	const file = document.querySelector('[data-file][aria-pressed=true]');
	const cmd = document.querySelector('[data-cmd][aria-pressed=true]');
	const output = document.querySelector('#im-terminal-output').innerText;
	return {
		file: file?.dataset.file, cmd: cmd?.dataset.cmd ?? null,
		visible: document.querySelector('main article:not([hidden])')?.id,
		active: !!document.activeElement.closest('.is-active') && document.querySelector('#im-active-title').textContent.trim() === (document.activeElement.hasAttribute('data-cmd') ? 'Terminal' : file.textContent.trim()),
		output: output.includes((cmd ?? file).textContent.trim()),
		focus: document.activeElement.matches(':focus-visible') && getComputedStyle(document.activeElement).outlineStyle !== 'none',
	};
}

function inspect() {
	const all = selector => Array.from(document.querySelectorAll(selector));
	const hero = document.querySelector('#inicio');
	const desktop = document.querySelector('#sobre-mi');
	const clipped = all('main, main :is(a, button, article, pre, p, h1, h2, h3), .vf-nav').filter(e => e.offsetHeight &&
		(e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1 || e.getBoundingClientRect().right > innerWidth + 1));
	const luminance = color => color.match(/\d+/g).slice(0, 3).reduce((n, v, i) => {
		const x = Number(v) / 255;
		return n + [0.2126, 0.7152, 0.0722][i] * (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
	}, .05);
	const ratios = all('main button, main article:not([hidden]) p, #inicio a').filter(e => e.offsetHeight).map(el => {
		let surface = el;
		while (surface.parentElement && getComputedStyle(surface).backgroundColor === 'rgba(0, 0, 0, 0)') surface = surface.parentElement;
		const ratio = luminance(getComputedStyle(el).color) / luminance(getComputedStyle(surface).backgroundColor);
		return Math.max(ratio, 1 / ratio);
	});
	return {
		lang: document.documentElement.lang, theme: document.documentElement.dataset.theme,
		languages: all('a[hreflang]').map(a => a.pathname),
		hero: hero.querySelectorAll('a').length >= 4 && getComputedStyle(hero).opacity === '1' && Math.abs(hero.getBoundingClientRect().bottom - desktop.getBoundingClientRect().top) < 2,
		notes: /F0\d|prototipo|prototype|Estado D|State D/i.test(document.body.innerText),
		broken: all('a[href*="#"]').filter(a => !document.getElementById(a.hash.slice(1))).map(a => a.hash),
		native: !document.querySelector('[role=img] button') && all('main button').every(b => b.getBoundingClientRect().height >= 44 && parseFloat(getComputedStyle(b).fontSize) >= 14),
		static: !document.querySelector('main').getAnimations({ subtree: true }).length && getComputedStyle(document.documentElement).scrollBehavior === 'auto',
		clipped: clipped.map(e => `${e.className || e.tagName} ${e.scrollWidth}x${e.scrollHeight}/${e.clientWidth}x${e.clientHeight}`), contrast: Math.min(...ratios).toFixed(2),
	};
}
