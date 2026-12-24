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
const profile = await mkdtemp(join(tmpdir(), 'dte05-chrome-'));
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
 const shot = async name => { const r = await send('Page.captureScreenshot',{format:'png'}); const fsx = await import('node:fs/promises'); const dir = process.argv[3]; if (dir) await fsx.writeFile(dir+'/'+name, Buffer.from(r.data,'base64')); };
 const test = async (name,fn) => { try { const result=await fn(); check(name,result === true, result === true ? '' : JSON.stringify(result)); } catch(e) { check(name,false,e.message); } };

  const viewerName = () => ev(`document.querySelector('[data-md-name]').textContent`);
 const explorerCrumbs = () => ev(`document.querySelector('[data-explorer-crumbs]').textContent`);

 await send('Page.enable'); await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride', { width:1440, height:1000, deviceScaleFactor:1, mobile:false });
 await navigate('/');

 const PRO = `[data-virtual-desktop="unified"]`;
 const shortcut = id => `${PRO} [data-vdesktop-shortcut="${id}"] button`;
 const tabs = () => ev(`[...document.querySelectorAll('[data-md-tab]')].map(e=>e.dataset.mdTab)`);
 const activeTab = () => ev(`document.querySelector('[data-md-tab][aria-selected="true"]')?.dataset.mdTab`);
 
 await test('viewer starts with about tab', async () => (await viewerName()) === 'about.md' && (await tabs()).length === 1);
 await click(shortcut('trayectoria'));
 await test('second shortcut adds second tab', async () => (await tabs()).length === 2 && (await viewerName()) === 'trayectoria.md' && (await activeTab())?.endsWith('trayectoria.md'));
 // per-tab mode: set source on trayectoria, switch to about (preview), back (source kept)
 await click('[data-md-mode="source"]');
 await click(`[data-md-tab$="about.md"]`);
 await test('switching tab keeps per-tab mode', async () => (await viewerName()) === 'about.md' && (await ev(`document.querySelector('[data-md-mode="preview"]').getAttribute('aria-pressed')`)) === 'true');
 await click(`[data-md-tab$="trayectoria.md"]`);
 await test('returning restores source mode for that tab', async () => (await ev(`document.querySelector('[data-md-mode="source"]').getAttribute('aria-pressed')`)) === 'true');
 // reopen same doc activates existing tab (no duplicate)
 await click(shortcut('trayectoria'));
 await test('reopen same doc does not duplicate tab', async () => (await tabs()).length === 2);
 // close active tab -> neighbour active
 await click('[data-md-tab-close$="trayectoria.md"]');
 await test('close active tab activates neighbour', async () => (await tabs()).length === 1 && (await viewerName()) === 'about.md');
 // close last tab -> empty state
 await click('[data-md-tab-close$="about.md"]');
 await test('close last tab -> empty viewer, no crash', async () => (await tabs()).length === 0 && (await viewerName()) === '—');
 await shot('01-tabs-empty.png');
 // reopen via explorer shortcut path (projects then a file)
 await click(shortcut('projects'));
 await click('[data-explorer-row][data-path="/home/manchax17/projects/policy-iteration.md"] [data-explorer-open]');
 await test('explorer reopens doc as new tab', async () => (await tabs()).length === 1 && (await viewerName()) === 'policy-iteration.md');
 await shot('02-tabs-reopened.png');
 // perspective round trip preserves tabs
 await click(`${PRO} [data-vdesktop-toggle]`);
 await click(`${PRO} [data-vdesktop-toggle]`);
 await test('tabs survive perspective round trip', async () => (await tabs()).length === 1 && (await viewerName()) === 'policy-iteration.md');
 // keyboard: focus first tab and Enter activates it (already active), close button reachable
 await ev(`document.querySelector('[data-md-tab]')?.focus()`);
 await test('tab is keyboard focusable', async () => !!(await ev(`document.activeElement?.matches('[data-md-tab]')`)));

 // mobile
 await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:2, mobile:true });
 await navigate('/');
 await test('mobile: tabs render, no h-overflow', async () => (await ev(`document.documentElement.scrollWidth`)) <= 390 && (await ev(`document.querySelectorAll('[data-md-tab]').length`)) >= 1);
 await shot('03-tabs-mobile.png');

check('no browser console errors', errors.length === 0, errors.slice(0,2).join(' | '));
 console.log(`Summary: ${passed} passed, ${failed} failed. Visual review, physical touch and audible quality not verified.`);
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 try { server.close(); } catch {}
 await rm(profile, { recursive:true, force:true }).catch(()=>{});
}
process.exit(failed ? 1 : 0);
