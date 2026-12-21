// Browser regression against frontend/dist; build first. No packages required.
// Run: node frontend/scripts/check-professional-apps-browser.mjs
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const profile = await mkdtemp(join(tmpdir(), 'portfolio-apps-chrome-'));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const server = createServer(async (req, res) => {
	try {
		let path = resolve(dist, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
		if (path !== dist && !path.startsWith(dist + '/')) throw Error('invalid path');
		if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
		res.setHeader('content-type', mime[extname(path)] || 'application/octet-stream');
		res.end(await readFile(path));
	} catch { res.statusCode = 404; res.end('Not found'); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const chrome = spawn('/usr/bin/google-chrome-stable', ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
let ws;
let failures = 0;
function check(name, ok, details = '') {
	console.log(`${ok ? 'PASS' : 'FAIL'} Chrome: ${name}${details ? ` — ${details}` : ''}`);
	if (!ok) failures++;
}
try {
	let port;
	for (let i = 0; i < 100 && !port; i++) {
		try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); } catch { await sleep(100); }
	}
	if (!port) throw Error('Chrome did not expose DevToolsActivePort');
	const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
	ws = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl);
	await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
	let next = 0;
	const pending = new Map();
	ws.addEventListener('message', event => {
		const message = JSON.parse(event.data);
		if (message.id && pending.has(message.id)) {
			const { resolve, reject } = pending.get(message.id); pending.delete(message.id);
			message.error ? reject(Error(JSON.stringify(message.error))) : resolve(message.result);
		}
	});
	const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++next; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
	const ev = async expression => { const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails)); return result.result.value; };
	await send('Page.enable'); await send('Runtime.enable');
	await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
	await send('Page.navigate', { url: base + '/' }); await sleep(1800);
	await ev(`window.dispatchEvent(new CustomEvent('vdesktopopenapp',{detail:{appId:'explorer'}}))`); await sleep(500);
	const H = '/home/manchax17';
	const name = path => `[data-explorer-row][data-path="${path}"] [data-explorer-select]`;
	const point = async selector => ev(`(() => {const e=document.querySelector(${JSON.stringify(selector)}); if(!e) throw Error('missing element: '+${JSON.stringify(selector)}); e.scrollIntoView({block:'center',behavior:'instant'}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2};})()`);
	const key = async (key, code, n) => { await send('Input.dispatchKeyEvent', { type:'keyDown', key, code, windowsVirtualKeyCode:n }); await send('Input.dispatchKeyEvent', { type:'keyUp', key, code, windowsVirtualKeyCode:n }); };
	const mouse = async (selector, count = 1) => { const p = await point(selector); await send('Input.dispatchMouseEvent', {type:'mouseMoved', ...p}); for (let i=1;i<=count;i++) { await send('Input.dispatchMouseEvent', {type:'mousePressed',button:'left',clickCount:i,...p}); await send('Input.dispatchMouseEvent', {type:'mouseReleased',button:'left',clickCount:i,...p}); } };
	const state = () => ev(`(() => ({focus:document.activeElement?.closest('[data-explorer-row]')?.dataset.path ?? document.activeElement?.tagName, selected:document.querySelector('[data-explorer-row].is-selected')?.dataset.path ?? null, crumbs:document.querySelector('[data-explorer-crumbs]').textContent, viewer:document.querySelector('[data-md-path]').textContent}))()`);
	await ev(`document.querySelector(${JSON.stringify(name(`${H}/projects`))}).focus()`);
	await key(' ', 'Space', 32);
	let s = await state();
	check('Space selects and retains keyboard focus', s.focus === `${H}/projects` && s.selected === `${H}/projects`, JSON.stringify(s));
	await key('Enter', 'Enter', 13);
	s = await state();
	check('Enter opens selected directory', s.crumbs.includes('projects') && await ev(`!!document.querySelector(${JSON.stringify(name(`${H}/projects/groundsafe-analytics.md`))})`), JSON.stringify(s));
	check('Enter directory focuses an entry in the new directory', await ev(`document.activeElement === document.querySelector('[data-explorer-list] [data-explorer-select]')`), JSON.stringify(s));
	if (!s.crumbs.includes('projects')) await ev(`document.querySelector('[data-explorer-row][data-path="${H}/projects"] [data-explorer-open]').click()`);
	const keyboardFile = `${H}/projects/pamplona-conecta.md`;
	await ev(`document.querySelector(${JSON.stringify(name(`${H}/projects/pamplona-conecta.md`))}).focus()`);
	await key(' ', 'Space', 32);
	s = await state();
	check('Space selects file and retains keyboard focus', s.focus === keyboardFile && s.selected === keyboardFile, JSON.stringify(s));
	await key('Enter', 'Enter', 13);
	s = await state();
	check('Enter opens selected file', s.selected === keyboardFile && s.viewer === keyboardFile, JSON.stringify(s));
	check('Enter file focuses viewer control', await ev(`document.activeElement === document.querySelector('[data-markdown-viewer] [data-md-mode="preview"]')`), JSON.stringify(s));
	await ev(`document.querySelector('[data-explorer-home]').focus(); window.dispatchEvent(new CustomEvent('openmarkdown',{detail:{path:'/home/manchax17/about.md'}}))`);
	check('automatic viewer update does not steal focus', await ev(`document.activeElement === document.querySelector('[data-explorer-home]')`));
	// Reset even on RED so pointer and touch regressions produce independent evidence.
	await ev(`document.querySelector('[data-explorer-home]').click()`);
	await mouse(name(`${H}/projects`), 2);
	s = await state();
	check('real double-click opens directory', s.crumbs.includes('projects'), JSON.stringify(s));
	await send('Emulation.setTouchEmulationEnabled', { enabled:true, maxTouchPoints:1 });
	const file = `${H}/projects/groundsafe-analytics.md`;
	const p = await point(`[data-explorer-row][data-path="${file}"] [data-explorer-open]`);
	await send('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[p]});
	await send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]});
	s = await state();
	check('touch explicit open selects file and opens viewer', s.selected === file && s.viewer === file, JSON.stringify(s));
} catch (error) { failures++; console.error('FAIL Chrome harness:', error.stack); }
finally {
	ws?.close(); chrome.kill('SIGTERM'); await new Promise(resolve => { if (chrome.exitCode !== null) resolve(); else chrome.once('exit', resolve); });
	await new Promise(resolve => server.close(resolve)); await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
console.log(`Summary: ${failures} failure(s).`);
if (failures) process.exitCode = 1;
