// Firefox WebDriver BiDi regression against the existing static build.
// Run: node frontend/scripts/check-audio-firefox.mjs (Node 22; no packages).
// This checks real Web Audio behavior, not audible quality.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const profile = await mkdtemp(join(tmpdir(), 'portfolio-audio-firefox-'));
const server = createServer(async (req, res) => {
	try {
		let path = resolve(dist, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
		if (path !== dist && !path.startsWith(dist + '/')) throw Error('invalid path');
		if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
		res.setHeader('content-type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' })[extname(path)] || 'application/octet-stream');
		res.end(await readFile(path));
	} catch { res.statusCode = 404; res.end('Not found'); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = spawn('/usr/bin/firefox', ['--headless', '--no-remote', '--profile', profile, '--remote-debugging-port', '0', 'about:blank'], { stdio: ['ignore', 'pipe', 'pipe'] });
let log = '', ws;
for (const stream of [browser.stdout, browser.stderr]) stream.on('data', chunk => { log += chunk; });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const failures = [];
const check = (name, ok, detail = '') => {
	console.log(`${ok ? 'PASS' : 'FAIL'} Firefox: ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures.push(name);
};
try {
	let endpoint;
	for (let i = 0; i < 150 && !endpoint; i++) {
		endpoint = log.match(/WebDriver BiDi listening on (ws:\/\/[^\s]+)/)?.[1];
		if (!endpoint) await sleep(100);
	}
	if (!endpoint) throw Error(`Firefox BiDi endpoint unavailable: ${log}`);
	ws = new WebSocket(endpoint.replace(/\/$/, '') + '/session');
	await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
	let id = 0;
	const pending = new Map(), errors = [];
	ws.addEventListener('message', event => {
		const message = JSON.parse(event.data);
		if (message.id && pending.has(message.id)) {
			const { resolve, reject } = pending.get(message.id); pending.delete(message.id);
			message.type === 'error' ? reject(Error(`${message.error}: ${message.message}`)) : resolve(message.result);
		} else if (message.method === 'log.entryAdded' && message.params.level === 'error') errors.push(message.params.text);
	});
	const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, {resolve, reject}); ws.send(JSON.stringify({id:n, method, params})); });
	await send('session.new', { capabilities: {} });
	await send('session.subscribe', { events: ['log.entryAdded'] });
	const { contexts } = await send('browsingContext.getTree', {});
	const context = contexts[0].context;
	await send('script.addPreloadScript', { functionDeclaration: `() => {
		window.__audio = {starts:[], stops:[], gains:[], contexts:[], trusted:[], failures:[]};
		for (const type of ['click','keydown']) addEventListener(type, e => __audio.trusted.push({type, trusted:e.isTrusted}), true);
		const Native = window.AudioContext;
		window.AudioContext = class extends Native {
			constructor(...args) { try { super(...args); __audio.contexts.push(this); } catch(e) { __audio.failures.push(String(e)); throw e; } }
		};
		const create = Native.prototype.createOscillator;
		Native.prototype.createOscillator = function() {
			const node = create.call(this), start=node.start, stop=node.stop;
			node.start = function(...args) { __audio.starts.push({frequency:node.frequency.value,type:node.type,state:node.context.state}); return start.apply(this,args); };
			node.stop = function(...args) { __audio.stops.push({frequency:node.frequency.value,when:args[0] ?? null}); return stop.apply(this,args); };
			return node;
		};
		const gain = Native.prototype.createGain;
		Native.prototype.createGain = function() { const node=gain.call(this); __audio.gains.push(node); return node; };
		const resume=Native.prototype.resume;
		Native.prototype.resume = function(...args) { return resume.apply(this,args).catch(e => { __audio.failures.push('resume: '+String(e)); throw e; }); };
	}` });
	const ev = async expression => {
		const r = await send('script.evaluate', { expression: `JSON.stringify(${expression})`, target: {context}, awaitPromise: true });
		if (r.type === 'exception') throw Error(JSON.stringify(r.exceptionDetails));
		return JSON.parse(r.result.value);
	};
	const navigate = async path => { await send('browsingContext.navigate', {context, url:base + path, wait:'complete'}); await sleep(1200); };
	const viewport = async width => { await send('browsingContext.setViewport', {context, viewport:{width,height:900}, devicePixelRatio:1}); await sleep(400); };
	const click = async (selector, delay = 200) => {
		const point = await ev(`(() => { const e=document.querySelector(${JSON.stringify(selector)}); if(!e) throw Error('missing ${selector}'); e.scrollIntoView({block:'center',inline:'center',behavior:'instant'}); const r=e.getBoundingClientRect(); return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}; })()`);
		if (delay) await sleep(delay);
		await send('input.performActions', {context, actions:[{type:'pointer',id:'mouse',parameters:{pointerType:'mouse'},actions:[{type:'pointerMove',x:point.x,y:point.y},{type:'pointerDown',button:0},{type:'pointerUp',button:0}]}]});
		if (delay) await sleep(delay);
	};
	const key = async value => send('input.performActions', {context,actions:[{type:'key',id:'keyboard',actions:[{type:'keyDown',value},{type:'keyUp',value}]}]});
	const audio = () => ev(`({starts:__audio.starts,stops:__audio.stops,gains:__audio.gains.map(g=>g.gain.value),states:__audio.contexts.map(c=>c.state),failures:__audio.failures,trusted:__audio.trusted})`);
	const settings = () => ev(`(() => {const q=s=>document.querySelector(s);return {on:q('[data-sound-toggle]').getAttribute('aria-pressed'),pet:q('[data-pet-sound-toggle]').getAttribute('aria-pressed'),volume:q('[data-sound-volume]').value,output:q('[data-sound-volume-output]').textContent,labels:['[data-sound-toggle]','[data-pet-sound-toggle]'].map(s=>document.getElementById(q(s).getAttribute('aria-labelledby'))?.textContent.trim()),volumeLabel:q('label[for="settings-volume"]')?.textContent.trim()};})()`);
	const overflow = async (lang, width) => { await viewport(width); const b=await ev(`(() => {const p=document.querySelector('[data-settings-panel]'),r=p.getBoundingClientRect();return {left:r.left,right:r.right,scrollWidth:p.scrollWidth,clientWidth:p.clientWidth};})()`); check(`${lang} settings no overflow at ${width}`, b.left>=-1 && b.right<=width+1 && b.scrollWidth<=b.clientWidth+1, JSON.stringify(b)); };
	await viewport(1440); await navigate('/');
	check('no autoplay on load', (await audio()).starts.length === 0, JSON.stringify(await audio()));
	await click('[data-settings-button]'); let s=await settings();
	check('Spanish accessible defaults', s.on==='true' && s.pet==='true' && s.volume==='25' && s.output==='25%' && s.labels.every(Boolean) && !!s.volumeLabel, JSON.stringify(s));
	await overflow('ES',390); await overflow('ES',1440);
	await click('label:has(input[name="settings-theme"][value="dark"])');
	check('theme change is silent', (await audio()).starts.length === 0);
	await click('[hreflang="en"]'); await sleep(1400);
	check('locale change is silent', (await audio()).starts.length === 0);
	await click('[data-settings-button]'); s=await settings();
	check('English accessible defaults', s.on==='true' && s.pet==='true' && s.volume==='25' && s.output==='25%' && s.labels.every(Boolean) && !!s.volumeLabel, JSON.stringify(s));
	await overflow('EN',390); await overflow('EN',1440);
	await click('[data-settings-button]'); await click('[data-pet-action="feed"]');
	let a=await audio();
	check('first trusted feed plays running real oscillators', JSON.stringify(a.starts.map(x=>x.frequency))==='[659,784,1047]' && a.starts.every(x=>x.state==='running') && a.trusted.some(x=>x.type==='click' && x.trusted), JSON.stringify(a));
	await sleep(400); await click('[data-pet-action="feed"]',0); const playing=await audio();
	await click('[data-settings-button]',0); await click('[data-sound-toggle]',0); a=await audio();
	check('global off stops active sources', playing.starts.length>=6 && a.stops.slice(playing.stops.length).filter(x=>x.when===null).length===3, JSON.stringify({playing,stops:a.stops.slice(playing.stops.length)}));
	await click('[data-settings-button]'); let before=(await audio()).starts.length; await click('[data-pet-action="feed"]');
	check('global off blocks feed', (await audio()).starts.length===before);
	await navigate('/en/'); await click('[data-settings-button]'); s=await settings();
	check('global off persists after reload', s.on==='false', JSON.stringify(s));
	await click('[data-settings-reset]'); s=await settings();
	check('reset restores audio defaults', s.on==='true' && s.pet==='true' && s.volume==='25' && s.output==='25%', JSON.stringify(s));
	await click('[data-pet-sound-toggle]'); await click('[data-settings-button]'); before=(await audio()).starts.length; await click('[data-pet-action="feed"]');
	check('pet off blocks feed', (await audio()).starts.length===before);
	await click('[data-settings-button]'); await click('[data-pet-sound-toggle]');
	await click('[data-settings-button]'); await click('[data-pet-action="feed"]');
	check('pet re-enabled plays after reset', (await audio()).starts.length === 3, JSON.stringify(await audio()));
	await click('[data-settings-button]');
	for (const volume of [0,25,100]) {
		await ev(`(document.querySelector('[data-sound-volume]').focus(), true)`);
		await key(volume===100?'\uE010':'\uE011'); // WebDriver End / Home
		if (volume===25) for(let i=0;i<25;i++) await key('\uE014'); // ArrowRight
		s=await settings(); a=await audio();
		check(`keyboard volume ${volume} and master gain`, s.volume===String(volume) && s.output===`${volume}%` && Math.abs(a.gains[0]-volume*.006)<.001, JSON.stringify({volume:s.volume, gain:a.gains[0]}));
		if (volume===0) { await click('[data-settings-button]'); before=(await audio()).starts.length; await click('[data-pet-action="feed"]'); check('zero volume blocks feed', (await audio()).starts.length===before); await click('[data-settings-button]'); }
	}
	check('no console errors', errors.length===0, JSON.stringify(errors));
	await send('session.end');
} catch (error) { failures.push('harness'); console.error('FAIL Firefox harness:', error.stack, '\nFirefox log:', log); }
finally {
	ws?.close(); browser.kill('SIGTERM'); await new Promise(resolve => { if (browser.exitCode !== null || browser.signalCode !== null) resolve(); else browser.once('exit', resolve); });
	await new Promise(resolve => server.close(resolve)); await rm(profile,{recursive:true,force:true});
}
console.log(`Firefox summary: ${failures.length} failure(s); audible quality not tested.`);
if (failures.length) process.exitCode=1;
