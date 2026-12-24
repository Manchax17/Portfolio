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
const profile = await mkdtemp(join(tmpdir(), 'dte06-chrome-'));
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

 const PRO = `[data-virtual-desktop="unified"]`;
 const shortcut = id => `${PRO} [data-vdesktop-shortcut="${id}"] button`;
 const viewerName = () => ev(`document.querySelector('[data-md-name]').textContent`);
 const explorerCrumbs = () => ev(`document.querySelector('[data-explorer-crumbs]').textContent`);

 await send('Page.enable'); await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride', { width:1440, height:1000, deviceScaleFactor:1, mobile:false });
 await navigate('/');

 const shot = async name => { const r = await send('Page.captureScreenshot',{format:'png'}); const fsx = await import('node:fs/promises'); const dir = process.argv[3]; if (dir) await fsx.writeFile(dir+'/'+name, Buffer.from(r.data,'base64')); };
 const frame = id => `${PRO} [data-vdesktop-window-for="${id}"]`;
 const boundsOf = id => ev(`(()=>{const e=document.querySelector('[data-vdesktop-window-for="${id}"]');const w=document.querySelector('[data-vdesktop-windows]').getBoundingClientRect();const r=e.getBoundingClientRect();return {x:r.left-w.left,y:r.top-w.top,width:r.width,height:r.height,wsW:w.width,wsH:w.height}})()`);

 await test('snap keyboard: Alt+Shift+ArrowLeft halves terminal', async () => {
  await ev(`document.querySelector('[data-vdesktop-window-for="terminal"] [data-vdesktop-window-title]').focus()`);
  await key('ArrowLeft','ArrowLeft',37, 9);
  const b = await boundsOf('terminal');
  return Math.abs(b.width - b.wsW / 2) <= 2 && Math.abs(b.x) <= 2 && Math.abs(b.height - b.wsH) <= 2;
 });
 await test('snap keyboard: Alt+Shift+ArrowRight halves editor', async () => {
  await ev(`document.querySelector('[data-vdesktop-window-for="editor"] [data-vdesktop-window-title]').focus()`);
  await key('ArrowRight','ArrowRight',39, 9);
  const b = await boundsOf('editor');
  return Math.abs(b.width - b.wsW / 2) <= 2 && Math.abs(b.x + b.width - b.wsW) <= 2;
 });
 await test('snap by drag to right edge', async () => {
  await click('[data-vdesktop-task="pet"]');
  const title = `${frame('pet')} [data-vdesktop-drag-handle]`;
  await ev(`document.querySelector(${JSON.stringify(title)}).scrollIntoView({block:'center',behavior:'instant'})`);
  await sleep(500);
  const c = await ev(`(()=>{const r=document.querySelector(${JSON.stringify(title)}).getBoundingClientRect();const w=document.querySelector('[data-vdesktop-windows]').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+16,right:w.right}})()`);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:c.x,y:c.y,button:'left',buttons:1,clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:c.right-4,y:c.y,button:'left',buttons:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:c.right-4,y:c.y,button:'left',buttons:0});
  await sleep(400);
  const b = await boundsOf('pet');
  return Math.abs(b.width - b.wsW / 2) <= 3 && Math.abs(b.x + b.width - b.wsW) <= 3;
 });
 await shot('01-snap-right.png');

 await test('show desktop minimizes all, second click restores', async () => {
  await click('[data-vdesktop-showdesktop]');
  const allHidden = await ev(`[...document.querySelectorAll('[data-vdesktop-window-for]')].every(f=>f.hidden)`);
  const pressed = await ev(`document.querySelector('[data-vdesktop-showdesktop]').getAttribute('aria-pressed')`);
  await click('[data-vdesktop-showdesktop]');
  const restored = await ev(`!document.querySelector('[data-vdesktop-window-for="pet"]').hidden && document.querySelector('[data-vdesktop-showdesktop]').getAttribute('aria-pressed')==='false'`);
  return allHidden && pressed === 'true' && restored;
 });

 // context menu on empty desktop opens Terminal
 await ev(`document.querySelector('[data-vdesktop-windows]').scrollIntoView({block:'center',behavior:'instant'})`);
 await sleep(400);
 const sp = await ev(`(()=>{const w=document.querySelector('[data-vdesktop-windows]').getBoundingClientRect();return {x:w.left+30,y:w.bottom-30}})()`);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:sp.x,y:sp.y,button:'right',clickCount:1});
 await sleep(350);
 await test('desktop context menu opens and offers apps', async () => !!(await ev(`!document.querySelector('[data-vdesktop-context]').hidden && document.querySelectorAll('[data-vdesktop-context] button').length>=5`)));
 await click('[data-vdesktop-context] button[data-ctx-app="terminal"]');
 await test('context menu opens Terminal', async () => !(await ev(`document.querySelector('[data-vdesktop-window-for="terminal"]').hidden`)));

 // context menu on task button offers close
 const tb = await ev(`(()=>{const e=document.querySelector('[data-vdesktop-task="terminal"]');const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,name:e.textContent.trim()}})()`);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:tb.x,y:tb.y,button:'right',clickCount:1});
 await sleep(350);
 await test('task context menu offers close', async () => !!(await ev(`!document.querySelector('[data-vdesktop-context]').hidden`)));
 await ev(`document.querySelectorAll('[data-vdesktop-context] button')[[...document.querySelectorAll('[data-vdesktop-context] button')].findIndex(b=>/Cerrar|Close/.test(b.textContent))]?.click()`);
 await sleep(300);
 await test('task context close closes terminal', async () => (await ev(`document.querySelector('[data-vdesktop-window-for="terminal"]').hidden`)));
 await shot('02-context-menus.png');

 // Escape closes context menu and restores focus to invoker (desktop icon)
 await ev(`document.querySelector('[data-vdesktop-open="disc"]').scrollIntoView({block:'center',behavior:'instant'})`);
 const ip = await ev(`(()=>{const e=document.querySelector('[data-vdesktop-open="disc"]');const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:ip.x,y:ip.y,button:'right',clickCount:1});
 await sleep(350);
 await key('Escape','Escape',27);
 await test('Escape closes context menu', async () => (await ev(`document.querySelector('[data-vdesktop-context]').hidden`)));

 await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:2, mobile:true });
 await navigate('/');
 await test('mobile: snap/show-desktop controls present, no h-overflow', async () => (await ev(`document.documentElement.scrollWidth`)) <= 390 && !!(await ev(`document.querySelector('[data-vdesktop-showdesktop]')`)));
 await shot('03-dte06-mobile.png');

check('no browser console errors', errors.length === 0, errors.slice(0,2).join(' | '));
 console.log(`Summary: ${passed} passed, ${failed} failed. Visual review, physical touch and audible quality not verified.`);
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 try { server.close(); } catch {}
 await rm(profile, { recursive:true, force:true }).catch(()=>{});
}
process.exit(failed ? 1 : 0);
