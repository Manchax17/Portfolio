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
const profile = await mkdtemp(join(tmpdir(), 'w09-chrome-'));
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
 const ACC = PRO; // DTE01: single unified instance
 const shortcut = id => `${PRO} [data-vdesktop-shortcut="${id}"] button`;
 const viewerName = () => ev(`document.querySelector('[data-md-name]').textContent`);
 const explorerCrumbs = () => ev(`document.querySelector('[data-explorer-crumbs]').textContent`);

 await send('Page.enable'); await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride', { width:1440, height:1000, deviceScaleFactor:1, mobile:false });
 await navigate('/');

 await test('singletons present', async () => (await ev(`document.querySelectorAll('[data-file-explorer]').length===1 && document.querySelectorAll('[data-markdown-viewer]').length===1 && document.querySelectorAll('[data-terminal-app]').length===1`)));
 await ev(`window.__expNode=document.querySelector('[data-file-explorer]');window.__viewNode=document.querySelector('[data-markdown-viewer]');window.__termNode=document.querySelector('[data-terminal-app]')`);

 const shot = async name => { const r = await send('Page.captureScreenshot',{format:'png'}); const fsx = await import('node:fs/promises'); const dir = process.argv[3]; if (dir) await fsx.writeFile(dir+'/'+name, Buffer.from(r.data,'base64')); };

 await test('first visit: unified instance virtual by default', async () => (await ev(`document.querySelectorAll('[data-virtual-desktop]').length===1 && document.querySelector(${q(PRO)}).dataset.perspective==='virtual'`)));
 await test('professional initial layout: editor+terminal open, explorer+viewer closed', async () => (await ev(`!document.querySelector('[data-vdesktop-window-for="editor"]').hidden && !document.querySelector('[data-vdesktop-window-for="terminal"]').hidden && document.querySelector('[data-vdesktop-window-for="explorer"]').hidden && document.querySelector('[data-vdesktop-window-for="viewer"]').hidden`)));
 await test('accessories initial in unified: pet open, disc closed (defaultOpen)', async () => (await ev(`!document.querySelector('[data-vdesktop-window-for="pet"]').hidden && document.querySelector('[data-vdesktop-window-for="disc"]').hidden`)));
 await shot('01-default-virtual-desktop.png');

 // open explorer via shortcut Projects, viewer via About
 await click(`${PRO} [data-vdesktop-shortcut="projects"] button`);
 await test('Projects shortcut opens explorer at projects/', async () => (await ev(`document.querySelector('[data-explorer-crumbs]').textContent.includes('projects')`)));
 await click(`${PRO} [data-vdesktop-shortcut="about"] button`);
 await test('About shortcut opens viewer about.md', async () => (await ev(`document.querySelector('[data-md-name]').textContent==='about.md'`)));

 // close ALL professional windows -> empty desktop, icons/dock remain
 for (const id of ['editor','terminal','explorer','viewer','pet']) {
  await click(`${PRO} [data-vdesktop-window-for="${id}"] [data-vdesktop-close="${id}"]`);
 }
 await test('all windows closed: empty desktop, shortcuts still visible', async () => (await ev(`[...document.querySelector(${q(PRO)}).querySelectorAll('[data-vdesktop-window-for]')].every(f=>f.hidden) && document.querySelectorAll('[data-vdesktop-shortcut]').length===4`)));
 await shot('02-empty-desktop.png');
 await click(`${PRO} [data-vdesktop-open="terminal"]`);
 await test('reopen terminal from icon after closing all', async () => (await ev(`!document.querySelector('[data-vdesktop-window-for="terminal"]').hidden && document.querySelectorAll('[data-terminal-app]').length===1 && document.querySelector('[data-terminal-app]')===window.__termNode`)));

 // explorer compactness in a small window (persist small geometry, reload)
 await ev(`(() => { const raw = JSON.parse(localStorage.getItem('vf-wm-unified')||'{}'); raw.explorer = { bounds:{x:8,y:8,width:300,height:240}, status:'open', maximized:false }; localStorage.setItem('vf-wm-unified', JSON.stringify(raw)); })()`);
 await send('Page.reload'); await sleep(1500);
 await test('small explorer window: rows aligned, no row overflow', async () => {
  const geo = await ev(`(() => { const row=document.querySelector('[data-vdesktop-window-for="explorer"] [data-explorer-row]'); if(!row) return null; const open=row.querySelector('[data-explorer-open]').getBoundingClientRect(); const rr=row.getBoundingClientRect(); const name=row.querySelector('.explorer-name').getBoundingClientRect(); return {rowL:rr.left, rowR:rr.right, nameRight:name.right, openLeft:open.left, openRight:open.right}; })()`);
  return geo && geo.openRight <= geo.rowR + 1 && geo.openLeft >= geo.rowL && geo.openLeft >= geo.nameRight - 30;
 });
 await shot('03-explorer-small-window.png');

 // explicit conventional preference persists across reload
 await click(`${PRO} [data-vdesktop-toggle]`);
 await test('toggle to conventional', async () => (await ev(`document.querySelector(${q(PRO)}).dataset.perspective==='conventional'`)));
 await send('Page.reload'); await sleep(1500);
 await test('conventional preference persists after reload', async () => (await ev(`document.querySelector(${q(PRO)}).dataset.perspective==='conventional'`)));
 await ev(`window.__expNode=document.querySelector('[data-file-explorer]');window.__viewNode=document.querySelector('[data-markdown-viewer]');window.__termNode=document.querySelector('[data-terminal-app]')`);
 await click(`${PRO} [data-vdesktop-toggle]`);
 await test('toggle back to virtual persists state (identities)', async () => (await ev(`document.querySelector('[data-file-explorer]')===window.__expNode && document.querySelector('[data-markdown-viewer]')===window.__viewNode && document.querySelector('[data-terminal-app]')===window.__termNode`)));

 // EN + mobile default virtual
 await navigate('/en/');
 await test('EN default virtual', async () => (await ev(`document.querySelector(${q(PRO)}).dataset.perspective==='virtual'`)));
 await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:2, mobile:true });
 await navigate('/');
 await test('mobile default virtual + no h-overflow', async () => (await ev(`document.documentElement.scrollWidth`)) <= 390 && (await ev(`document.querySelector(${q(PRO)}).dataset.perspective==='virtual'`)));
 await shot('04-mobile-default-virtual.png');

 check('no browser console errors', errors.length === 0, errors.slice(0,2).join(' | '));
 console.log(`Summary: ${passed} passed, ${failed} failed. Visual review, physical touch and audible quality not verified.`);
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 try { server.close(); } catch {}
 await rm(profile, { recursive:true, force:true }).catch(()=>{});
}
process.exit(failed ? 1 : 0);
