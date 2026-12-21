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
const profile = await mkdtemp(join(tmpdir(), 'w06-chrome-'));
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

 await test('singletons present', async () => (await ev(`document.querySelectorAll('[data-file-explorer]').length===1 && document.querySelectorAll('[data-markdown-viewer]').length===1 && document.querySelectorAll('[data-terminal-app]').length===1`)));
 await test('shortcuts exist in DOM (virtual surface)', async () => (await ev(`document.querySelectorAll('[data-vdesktop-shortcut]').length===4`)));

 if ((await ev(`document.querySelector(${q(PRO)}).dataset.perspective`)) !== 'virtual') await click(`${PRO} [data-vdesktop-toggle]`);
 await test('virtual perspective active', async () => (await ev(`document.querySelector(${q(PRO)}).dataset.perspective==='virtual'`)));

 await click(shortcut('projects'));
 await test('Projects shortcut navigates explorer', async () => (await explorerCrumbs()).includes('projects'));
 await test('explorer lists project files', async () => (await ev(`document.querySelector('[data-explorer-list]').textContent.includes('transpamplona.md')`)));

 for (const [id, file] of [['about','about.md'],['trayectoria','trayectoria.md'],['technologies','technologies.md']]) {
  await click(shortcut(id));
  await test(`shortcut ${id} opens ${file} in viewer`, async () => (await viewerName()) === file);
 }

 // minimize viewer, restore via shortcut
 await click(`${PRO} [data-vdesktop-window-for="viewer"] [data-vdesktop-minimize="viewer"]`);
 await test('viewer minimized via window button', async () => (await ev(`document.querySelector('[data-vdesktop-window-for="viewer"]').hidden===true`)));
 await click(shortcut('about'));
 await test('shortcut restores minimized viewer at about.md', async () => (await ev(`document.querySelector('[data-vdesktop-window-for="viewer"]').hidden===false`)) && (await viewerName()) === 'about.md');

 // app icons reuse singletons without duplicating windows
 const windowsBefore = await ev(`document.querySelectorAll('[data-vdesktop-window-for]').length`);
 await click(`${PRO} [data-vdesktop-open="terminal"]`);
 await click(`${PRO} [data-vdesktop-open="explorer"]`);
 await test('app icons reuse (no new windows/nodes)', async () => (await ev(`document.querySelectorAll('[data-vdesktop-window-for]').length`)) === windowsBefore && (await ev(`document.querySelectorAll('[data-terminal-app]').length===1 && document.querySelectorAll('[data-file-explorer]').length===1`)));

 // keyboard activation of a shortcut (Space on focused button)
 await ev(`document.querySelector(${q(shortcut('technologies'))}).focus()`);
 await key(' ', 'Space', 32);
 await sleep(300);
 await test('keyboard shortcut opens technologies.md', async () => (await viewerName()) === 'technologies.md');

 // perspective round trip preserves identities/state
 await ev(`window.__expNode=document.querySelector('[data-file-explorer]');window.__viewNode=document.querySelector('[data-markdown-viewer]')`);
 await click(`${PRO} [data-vdesktop-toggle]`);
 await test('conventional round trip identities', async () => (await ev(`document.querySelector('[data-file-explorer]')===window.__expNode && document.querySelector('[data-markdown-viewer]')===window.__viewNode`)));
 await click(`${PRO} [data-vdesktop-toggle]`);
 await test('virtual again preserves explorer cwd + viewer doc', async () => (await explorerCrumbs()).includes('projects') && (await viewerName()) === 'technologies.md');

 // EN + mobile
 await navigate('/en/');
 if ((await ev(`document.querySelector(${q(PRO)}).dataset.perspective`)) !== 'virtual') await click(`${PRO} [data-vdesktop-toggle]`);
 await test('EN shortcuts present and navigate', async () => {
  if ((await ev(`document.querySelectorAll('[data-vdesktop-shortcut]').length`)) !== 4) return false;
  await click(shortcut('projects'));
  return (await explorerCrumbs()).includes('projects');
 });
 await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:2, mobile:true });
 await navigate('/');
 if ((await ev(`document.querySelector(${q(PRO)}).dataset.perspective`)) !== 'virtual') await click(`${PRO} [data-vdesktop-toggle]`);
 await test('mobile no h-overflow + shortcut opens viewer', async () => {
  if ((await ev(`document.documentElement.scrollWidth`)) > 390) return false;
  await click(shortcut('about'));
  return (await viewerName()) === 'about.md';
 });

 check('no browser console errors', errors.length === 0, errors.slice(0,2).join(' | '));
 console.log(`Summary: ${passed} passed, ${failed} failed. Visual review, physical touch and audible quality not verified.`);
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 try { server.close(); } catch {}
 await rm(profile, { recursive:true, force:true }).catch(()=>{});
}
process.exit(failed ? 1 : 0);
