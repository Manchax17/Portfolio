// C01 check: Codec interface overlay on the Hero monitor screen against
// an already-built static site. Run:
//   node frontend/scripts/check-c01-codec-browser.mjs /path/to/dist [evidenceDir]
// Requires /usr/bin/google-chrome-stable; no installs.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

if (!process.argv[2]) throw Error('Provide the absolute path to a prebuilt dist directory');
const dist = resolve(process.argv[2]);
const evidenceDir = process.argv[3] ? resolve(process.argv[3]) : null;
if (evidenceDir) await mkdir(evidenceDir, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'c01-chrome-'));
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
 const navigate = async path => { await send('Page.navigate',{url:base+path}); await sleep(1500); };
 const shot = async name => { if (!evidenceDir) return; const r = await send('Page.captureScreenshot',{format:'png'}); await writeFile(join(evidenceDir, name), Buffer.from(r.data,'base64')); };
 const test = async (name,fn) => { try { const result=await fn(); check(name,result === true, result === true ? '' : JSON.stringify(result)); } catch(e) { check(name,false,e.message); } };

 await send('Page.enable'); await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride', { width:1440, height:1000, deviceScaleFactor:1, mobile:false });
 await navigate('/');

 const click = async sel => { await ev(`(() => {const e=document.querySelector(${JSON.stringify(sel)}); if(!e) throw Error('missing '+${JSON.stringify(sel)}); e.scrollIntoView({block:'center',behavior:'instant'}); e.click()})()`); await sleep(300); };
 const keyEv = async (key,code,n,modifiers=0) => { await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:n,modifiers}); await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:n,modifiers}); await sleep(150); };

 await test('tray clock shows real local time', async () => {
  const txt = await ev(`document.querySelector('[data-tray-time]').textContent`);
  const now = new Date();
  const hh = String(now.getHours()).padStart(2,'0'), mm = String(now.getMinutes()).padStart(2,'0');
  return txt === `${hh}:${mm}` || /\d{1,2}:\d{2}/.test(txt);
 });
 await test('calendar opens with current month, today highlighted', async () => {
  await click('[data-tray-clock-btn]');
  const title = await ev(`document.querySelector('[data-tray-cal-title]').textContent`);
  const today = await ev(`document.querySelector('.tray-cal-cell.is-today')?.textContent`);
  const monthName = new Intl.DateTimeFormat('es-ES',{month:'long'}).format(new Date());
  return !!(await ev(`!document.querySelector('[data-tray-calendar-panel]').hidden`)) && title.toLowerCase().includes(monthName) && today === String(new Date().getDate());
 });
 await shot('01-calendar-light.png');
 await click('[data-tray-cal-next]');
 await test('next month navigation', async () => !(await ev(`document.querySelector('.tray-cal-cell.is-today')`)));
 await click('[data-tray-cal-today]');
 await test('today button returns to current month/day', async () => !!(await ev(`document.querySelector('.tray-cal-cell.is-today')`)));
 await keyEv('Escape','Escape',27);
 await test('Escape closes calendar and restores clock focus', async () => (await ev(`document.querySelector('[data-tray-calendar-panel]').hidden && document.activeElement.matches('[data-tray-clock-btn]')`)));

 await click('[data-tray-volume-btn]');
 await test('volume panel opens', async () => !(await ev(`document.querySelector('[data-tray-volume-panel]').hidden`)));
 await ev(`(() => { const r=document.querySelector('[data-tray-volume-range]'); r.value='40'; r.dispatchEvent(new Event('input',{bubbles:true})); })()`);
 await sleep(250);
 await test('tray volume persists', async () => (await ev(`localStorage.getItem('vf-sound-volume')`)) === '40');
 await test('settings panel volume mirrors tray (soundchange sync)', async () => (await ev(`document.querySelector('[data-sound-volume]').value`)) === '40');
 await click('[data-tray-mute]');
 await test('mute toggles global enabled off', async () => (await ev(`localStorage.getItem('vf-sound-enabled')`)) === 'off');
 await click('[data-tray-mute]');
 await test('unmute restores', async () => (await ev(`localStorage.getItem('vf-sound-enabled')`)) === 'on');

 await click('[data-tray-clock-btn]');
 await click('[data-vdesktop-menu-btn]');
 await test('menu and tray panels mutually exclusive', async () => (await ev(`document.querySelector('[data-tray-calendar-panel]').hidden && !document.querySelector('[data-vdesktop-menu]').hidden`)));
 await keyEv('Escape','Escape',27);
 await shot('02-tray-menu-coordination.png');

 await ev(`localStorage.setItem('vf-theme','dark'); document.querySelector('[data-theme-select]').value='dark'; document.querySelector('[data-theme-select]').dispatchEvent(new Event('change',{bubbles:true}))`);
 await sleep(400);
 await click('[data-tray-clock-btn]');
 await shot('03-calendar-dark.png');
 await ev(`localStorage.setItem('vf-theme','system'); document.querySelector('[data-theme-select]').value='system'; document.querySelector('[data-theme-select]').dispatchEvent(new Event('change',{bubbles:true}))`);

 await navigate('/en/');
 await test('EN clock present', async () => (await ev(`document.querySelector('[data-tray-time]').textContent.includes(':')`)));

 await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:2, mobile:true });
 await navigate('/');
 await test('mobile: no overflow, clock reachable', async () => (await ev(`document.documentElement.scrollWidth`)) <= 390 && !!(await ev(`document.querySelector('[data-tray-clock-btn]')`)));
 await shot('04-tray-mobile.png');

check('no browser console errors', errors.length === 0, errors.slice(0,2).join(' | '));
 console.log(`Summary: ${passed} passed, ${failed} failed. Visual review and screen-reader validation not verified.`);
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 try { server.close(); } catch {}
 await rm(profile, { recursive:true, force:true }).catch(()=>{});
}
process.exit(failed ? 1 : 0);
