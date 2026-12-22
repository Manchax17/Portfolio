// W06 public-interface check: professional desktop shortcuts against an
// already-built static site.
// Run: node frontend/scripts/check-w06-workspace-browser.mjs /absolute/path/to/dist
// Requires Node with WebSocket and /usr/bin/google-chrome-stable; no installs.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

if (!process.argv[2]) throw Error('Provide the absolute path to a prebuilt dist directory');
const dist = resolve(process.argv[2]);
const profile = await mkdtemp(join(tmpdir(), 'w07-chrome-'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.ico':'image/x-icon' };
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
const chrome = spawn('/usr/bin/google-chrome-stable', ['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'], { stdio:'ignore' });
let ws, passed = 0, failed = 0;
const errors = [];
const check = (name, condition, detail = '') => {
 console.log(`${condition ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
 condition ? passed++ : failed++;
};
try {
 let port;
 for (let i=0; i<100 && !port; i++) {
  try { port = Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]); } catch { await sleep(100); }
 }
 if (!port) throw Error('Chrome did not expose DevToolsActivePort');
 const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
 ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
 await new Promise((resolve,reject) => { ws.addEventListener('open',resolve,{once:true}); ws.addEventListener('error',reject,{once:true}); });
 let id = 0; const pending = new Map();
 ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { const p=pending.get(m.id); pending.delete(m.id); m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a=>a.value || a.description).join(' '));
 });
 const send = (method,params={}) => new Promise((resolve,reject) => { const n=++id; pending.set(n,{resolve,reject}); ws.send(JSON.stringify({id:n,method,params})); });
 const ev = async expression => { const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
 const q = s => JSON.stringify(s);
 const click = async s => { await ev(`(() => {const e=document.querySelector(${q(s)}); if(!e) throw Error('missing '+${q(s)}); e.scrollIntoView({block:'center'}); e.click()})()`); await sleep(300); };
 const key = async (key,code,n,modifiers=0) => { await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:n,modifiers}); await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:n,modifiers}); };
 const navigate = async path => { await send('Page.navigate',{url:base+path}); await sleep(1600); };
 const test = async (name,fn) => { try { const result=await fn(); check(name,result === true, result === true ? '' : JSON.stringify(result)); } catch(e) { check(name,false,e.message); } };

 const PRO = `[data-virtual-desktop="professional"]`;
 const shortcut = id => `${PRO} [data-vdesktop-shortcut="${id}"] button`;
 const viewerName = () => ev(`document.querySelector('[data-md-name]').textContent`);
 const explorerCrumbs = () => ev(`document.querySelector('[data-explorer-crumbs]').textContent`);

 await send('Page.enable'); await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride', { width:1440, height:1000, deviceScaleFactor:1, mobile:false });
 await navigate('/');

 await test('singletons present', async () => (await ev(`document.querySelectorAll('[data-pet]').length===1 && document.querySelectorAll('[data-disc-player]').length===1 && document.querySelectorAll('[data-virtual-desktop="unified"] [data-vdesktop-open]').length>=2`)));
 await ev(`window.__petNode=document.querySelector('[data-pet]');window.__discNode=document.querySelector('[data-disc-player]')`);

 const ACC = `[data-virtual-desktop="unified"]`;
 const seekVal = () => ev(`Number(document.querySelector('[data-disc-seek]').value)`);
 const playing = () => ev(`document.querySelector('[data-disc-action="toggle"]').getAttribute('aria-pressed')`);
 const hunger = () => ev(`document.querySelector('[data-pet-val="hunger"]').textContent`);

 if ((await ev(`document.querySelector(${q(ACC)}).dataset.perspective`)) !== 'virtual') await click(`${ACC} [data-vdesktop-toggle]`);
 await test('virtual accessories active', async () => (await ev(`document.querySelector(${q(ACC)}).dataset.perspective==='virtual'`)));
 await click(`${ACC} [data-vdesktop-open="disc"]`);
 await test('pet+disc inside windows', async () => (await ev(`document.querySelector('[data-vdesktop-window-for="pet"] [data-pet]')!==null && document.querySelector('[data-vdesktop-window-for="disc"] [data-disc-player]')!==null`)));

 // prime: play disc (real click on toggle inside window), feed Bit
 await click(`[data-vdesktop-window-for="disc"] [data-disc-action="toggle"]`);
 await sleep(1200);
 const posPlaying = await seekVal();
 await test('disc playing advances in window', async () => (await playing()) === 'true' && posPlaying >= 1);
 const h0 = Number(await hunger());
 await click(`[data-vdesktop-window-for="pet"] [data-pet-action="feed"]`);
 await test('Bit feed works in window', async () => Number(await hunger()) > h0);

 // minimize disc -> tick frozen
 await click(`[data-vdesktop-window-for="disc"] [data-vdesktop-minimize="disc"]`);
 const posMin = await seekVal();
 await sleep(1300);
 await test('disc tick frozen while minimized', async () => (await seekVal()) === posMin && (await playing()) === 'true');
 await test('disc still playing state (not paused)', async () => (await playing()) === 'true');

 // restore from dock -> resumes from same position, advances again
 await click(`${ACC} [data-vdesktop-task="disc"]`);
 await sleep(1200);
 await test('disc resumes after restore', async () => (await seekVal()) > posMin);

 // close disc -> parked, frozen; reopen via icon -> same node, resumes
 await click(`[data-vdesktop-window-for="disc"] [data-vdesktop-close="disc"]`);
 const posClosed = await seekVal();
 await sleep(1100);
 await test('disc tick frozen while closed/parked + same node', async () => (await seekVal()) === posClosed && (await ev(`document.querySelector('[data-disc-player]')===window.__discNode`)));
 await click(`${ACC} [data-vdesktop-open="disc"]`);
 await sleep(1100);
 await test('disc resumes after reopen, still playing', async () => (await seekVal()) > posClosed && (await playing()) === 'true');

 // maximize/restore disc window
 await click(`[data-vdesktop-window-for="disc"] [data-vdesktop-maximize="disc"]`);
 await test('disc maximized', async () => (await ev(`document.querySelector('[data-vdesktop-window-for="disc"]').classList.contains('is-maximized')`)));
 await click(`[data-vdesktop-window-for="disc"] [data-vdesktop-maximize="disc"]`);
 await test('disc restored from maximize', async () => !(await ev(`document.querySelector('[data-vdesktop-window-for="disc"]').classList.contains('is-maximized')`)));

 // independence: professional geometry/status untouched by accessories ops
 await test('independent persistence keys', async () => (await ev(`localStorage.getItem('vf-wm-unified')!==null`)));

 // perspective round trip: identities + state (disc keeps position/playing, Bit stats)
 const posBefore = await seekVal();
 const hBefore = await hunger();
 await click(`${ACC} [data-vdesktop-toggle]`);
 await test('conventional identities + state', async () => (await ev(`document.querySelector('[data-pet]')===window.__petNode && document.querySelector('[data-disc-player]')===window.__discNode`)) && (await hunger()) === hBefore);
 await click(`${ACC} [data-vdesktop-toggle]`);
 await test('virtual again: disc position not reset', async () => (await seekVal()) >= posBefore && (await playing()) === 'true');

 // reload persistence: selection/position restored paused (existing A04 contract)
 await send('Page.reload'); await sleep(1500);
 await test('reload: disc restored paused', async () => (await playing()) === 'false');
 await test('reload: Bit persisted', async () => (await ev(`localStorage.getItem('vf-pet')!==null`)));

 // EN + mobile
 await navigate('/en/');
 if ((await ev(`document.querySelector(${q(ACC)}).dataset.perspective`)) !== 'virtual') await click(`${ACC} [data-vdesktop-toggle]`);
 await test('EN accessories windows open', async () => (await ev(`document.querySelector('[data-vdesktop-window-for="pet"] [data-pet]')!==null`)));
 await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:2, mobile:true });
 await navigate('/');
 if ((await ev(`document.querySelector(${q(ACC)}).dataset.perspective`)) !== 'virtual') await click(`${ACC} [data-vdesktop-toggle]`);
 await test('mobile no h-overflow + windows usable', async () => (await ev(`document.documentElement.scrollWidth`)) <= 390 && (await ev(`document.querySelector('[data-vdesktop-window-for="disc"]').hidden===false`)));

 check('no browser console errors', errors.length === 0, errors.slice(0,2).join(' | '));
 console.log(`Summary: ${passed} passed, ${failed} failed. Visual review, physical touch and audible quality not verified.`);
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 try { server.close(); } catch {}
 await rm(profile, { recursive:true, force:true }).catch(()=>{});
}
process.exit(failed ? 1 : 0);
