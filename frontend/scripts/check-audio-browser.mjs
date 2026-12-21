// Browser regression against the existing static build; no packages required.
// Run from any directory: node frontend/scripts/check-audio-browser.mjs
// The browser profile and server are isolated; this does not test audible quality.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const profile = await mkdtemp(join(tmpdir(), 'portfolio-audio-chrome-'));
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
const failures = [];
function check(name, ok, details = '') {
	console.log(`${ok ? 'PASS' : 'FAIL'} Chrome: ${name}${details ? ` — ${details}` : ''}`);
	if (!ok) failures.push(name);
}
try {
	let port;
	for (let i = 0; i < 100 && !port; i++) {
		try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); } catch { await sleep(100); }
	}
	if (!port) throw Error('Chrome did not expose DevToolsActivePort');
	const cdp = `http://127.0.0.1:${port}`;
	const pages = await (await fetch(`${cdp}/json/list`)).json();
	ws = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl);
	await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
	let next = 0;
	const pending = new Map();
	const errors = [];
	ws.addEventListener('message', event => {
		const message = JSON.parse(event.data);
		if (message.id && pending.has(message.id)) {
			const { resolve, reject } = pending.get(message.id); pending.delete(message.id);
			message.error ? reject(Error(JSON.stringify(message.error))) : resolve(message.result);
		} else if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
		else if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') errors.push(message.params.args.map(a => a.value || a.description).join(' '));
	});
	const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++next; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
	const ev = async expression => { const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails)); return result.result.value; };
	await send('Page.enable'); await send('Runtime.enable');
	await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
	await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
		window.__audio = { starts: [], stops: [], gains: [], trusted: [] };
		for (const type of ['click', 'keydown']) addEventListener(type, e => window.__audio.trusted.push({type, trusted:e.isTrusted}), true);
		const originalCreate = AudioContext.prototype.createOscillator;
		AudioContext.prototype.createOscillator = function() {
			const node = originalCreate.call(this), start = node.start, stop = node.stop;
			node.start = function(...args) { window.__audio.starts.push({frequency:node.frequency.value, type:node.type, state:node.context.state}); return start.apply(this,args); };
			node.stop = function(...args) { window.__audio.stops.push({frequency:node.frequency.value, when:args[0] ?? null}); return stop.apply(this,args); };
			return node;
		};
		const createGain = AudioContext.prototype.createGain;
		AudioContext.prototype.createGain = function() { const node = createGain.call(this); window.__audio.gains.push(node); return node; };
	})();` });
	const navigate = async path => { await send('Page.navigate', { url: base + path }); await sleep(1800); };
	const click = async (selector, delay = 200) => {
		const point = await ev(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) throw Error('Missing ${selector}'); e.scrollIntoView({block:'center',inline:'center',behavior:'instant'}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; })()`);
		if (delay) await sleep(delay);
		await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
		await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
		await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
		if (delay) await sleep(delay);
	};
	const audio = () => ev(`({starts:__audio.starts,stops:__audio.stops,gains:__audio.gains.map(g=>g.gain.value),trusted:__audio.trusted})`);
	const settings = () => ev(`(() => { const q=s=>document.querySelector(s); return {on:q('[data-sound-toggle]').getAttribute('aria-pressed'),pet:q('[data-pet-sound-toggle]').getAttribute('aria-pressed'),volume:q('[data-sound-volume]').value,output:q('[data-sound-volume-output]').textContent,labels:['[data-sound-toggle]','[data-pet-sound-toggle]'].map(s=>document.getElementById(q(s).getAttribute('aria-labelledby'))?.textContent.trim()),volumeLabel:q('label[for="settings-volume"]')?.textContent.trim()}; })()`);
	await navigate('/');
	check('no autoplay on initial load', (await audio()).starts.length === 0);
	// W09: first visit defaults to virtual; return accessories to conventional so the pet button is uncovered (as before W09).
	await click('[data-virtual-desktop="accessories"] [data-vdesktop-toggle]');
	await click('[data-settings-button]');
	let s = await settings();
	check('default accessible settings on / 25 / pet on', s.on === 'true' && s.pet === 'true' && s.volume === '25' && s.output === '25%' && s.labels.every(Boolean) && !!s.volumeLabel, JSON.stringify(s));
	for (const width of [390,1440]) {
		await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false }); await sleep(400);
		const box = await ev(`(() => {const p=document.querySelector('[data-settings-panel]'),r=p.getBoundingClientRect();return {left:r.left,right:r.right,width:innerWidth,scrollWidth:p.scrollWidth,clientWidth:p.clientWidth};})()`);
		check(`Spanish settings no horizontal overflow at ${width}`, box.left >= -1 && box.right <= width+1 && box.scrollWidth <= box.clientWidth+1, JSON.stringify(box));
	}
	await click('label:has(input[name="settings-theme"][value="dark"])');
	check('theme change does not play', (await audio()).starts.length === 0);
	await click('[hreflang="en"]'); await sleep(1800);
	check('locale change does not play', (await audio()).starts.length === 0);
	await click('[data-settings-button]'); s = await settings();
	check('English accessible settings retain defaults', s.on === 'true' && s.pet === 'true' && s.volume === '25' && s.labels.every(Boolean) && !!s.volumeLabel, JSON.stringify(s));
	await click('[data-settings-button]');
	await click('[data-pet-action="feed"]');
	let a = await audio();
	check('first trusted feed starts real running oscillators with feed motif', JSON.stringify(a.starts.map(x => x.frequency)) === JSON.stringify([659,784,1047]) && a.starts.every(x => x.state === 'running') && a.trusted.some(x => x.type === 'click' && x.trusted), JSON.stringify(a.starts));
	// Stop a just-started voice before its scheduled end. DOM focus/scroll is not
	// used as an activation: both controls receive real CDP pointer input.
	await sleep(400);
	await click('[data-pet-action="feed"]', 0);
	const playing = await audio();
	await click('[data-settings-button]', 0);
	await click('[data-sound-toggle]', 0);
	a = await audio();
	check('global off immediately stops active feed sources', playing.starts.length >= 6 && a.stops.slice(playing.stops.length).filter(x => x.when === null).length === 3, JSON.stringify(a.stops.slice(playing.stops.length)));
	await click('[data-sound-toggle]');
	await click('[data-pet-sound-toggle]'); await click('[data-settings-button]');
	let before = (await audio()).starts.length; await click('[data-pet-action="feed"]');
	check('pet toggle blocks pet audio', (await audio()).starts.length === before);
	await click('[data-settings-button]'); await click('[data-pet-sound-toggle]');
	for (const volume of [0,25,100]) {
		await ev(`document.querySelector('[data-sound-volume]').focus()`);
		await send('Input.dispatchKeyEvent', { type: 'keyDown', key: volume === 100 ? 'End' : 'Home', code: volume === 100 ? 'End' : 'Home', windowsVirtualKeyCode: volume === 100 ? 35 : 36 });
		await send('Input.dispatchKeyEvent', { type: 'keyUp', key: volume === 100 ? 'End' : 'Home', code: volume === 100 ? 'End' : 'Home', windowsVirtualKeyCode: volume === 100 ? 35 : 36 });
		if (volume === 25) for (let i=0;i<25;i++) { await send('Input.dispatchKeyEvent', {type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39}); await send('Input.dispatchKeyEvent', {type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39}); }
		s = await settings(); a = await audio();
		check(`keyboard volume ${volume} and master gain`, s.volume === String(volume) && s.output === `${volume}%` && Math.abs(a.gains[0] - volume * .006) < .001, JSON.stringify({volume:s.volume, gain:a.gains[0]}));
		if (volume === 0) {
			await click('[data-settings-button]'); before = (await audio()).starts.length;
			await click('[data-pet-action="feed"]');
			check('zero volume blocks feed', (await audio()).starts.length === before);
			await click('[data-settings-button]');
		}
	}
	await click('[data-sound-toggle]'); await click('[data-settings-button]');
	before = (await audio()).starts.length; await click('[data-pet-action="feed"]');
	check('global off blocks feed', (await audio()).starts.length === before);
	await navigate('/en/'); await click('[data-settings-button]'); s = await settings();
	check('global off persists after reload', s.on === 'false', JSON.stringify(s));
	await click('[data-settings-reset]'); s = await settings();
	check('reset restores audio defaults', s.on === 'true' && s.pet === 'true' && s.volume === '25', JSON.stringify(s));
	for (const width of [390,1440]) {
		await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false }); await sleep(400);
		const box = await ev(`(() => {const p=document.querySelector('[data-settings-panel]'),r=p.getBoundingClientRect();return {left:r.left,right:r.right,width:innerWidth,scrollWidth:p.scrollWidth,clientWidth:p.clientWidth};})()`);
		check(`settings no horizontal overflow at ${width}`, box.left >= -1 && box.right <= width+1 && box.scrollWidth <= box.clientWidth+1, JSON.stringify(box));
	}
	check('no new console errors', errors.length === 0, JSON.stringify(errors));
	ws.close(); ws = null;
	console.log('Navigator geometry (existing check):');
	const geometry = spawn(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), 'check-navigator-geometry.mjs')], { env: { ...process.env, BASE_URL: base, CDP_URL: cdp }, stdio: 'inherit' });
	const exit = await new Promise(resolve => geometry.on('exit', resolve));
	check('navigator geometry process', exit === 0, `exit ${exit}`);
} catch (error) { failures.push('harness'); console.error('FAIL Chrome harness:', error.stack); }
finally {
	ws?.close(); chrome.kill('SIGTERM'); await new Promise(resolve => { if (chrome.exitCode !== null) resolve(); else chrome.once('exit', resolve); });
	await new Promise(resolve => server.close(resolve)); await rm(profile, { recursive: true, force: true });
}
console.log('Firefox is checked separately: node frontend/scripts/check-audio-firefox.mjs');
console.log(`Summary: ${failures.length} failure(s); Firefox not tested; audible quality not tested.`);
if (failures.length) process.exitCode = 1;
