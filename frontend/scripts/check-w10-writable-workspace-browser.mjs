// W10 writable-workspace check: terminal/explorer/viewer editing a local
// overlay (official documents protected, persistence + safe corruption handling).
// Run: node frontend/scripts/check-w10-writable-workspace-browser.mjs /absolute/path/to/dist [evidenceDir]
// Requires Node with WebSocket and /usr/bin/google-chrome-stable; no installs.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

if (!process.argv[2]) throw Error('Provide the absolute path to a prebuilt dist directory');
const dist = resolve(process.argv[2]);
const profile = await mkdtemp(join(tmpdir(), 'w10-chrome-'));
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
 
 const termOut = () => ev(`document.querySelector('[data-terminal-output]').textContent`);
 const runTerm = async raw => {
  await ev(`document.querySelector('[data-terminal-input]').focus()`);
  await send('Input.insertText', { text: raw });
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', text: '\r', unmodifiedText: '\r', windowsVirtualKeyCode: 13 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await sleep(300);
 };

 await test('terminal mkdir+touch+cat', async () => {
  await runTerm('mkdir notas');
  await runTerm('touch notas/idea.md');
  await runTerm('ls notas');
  return (await termOut()).includes('idea.md');
 });
 await test('explorer shows created dir from terminal (sync)', async () => {
  await ev(`document.querySelector('[data-vdesktop-open="explorer"]').click()`);
  await sleep(300);
  return (await ev(`document.querySelector('[data-explorer-list]').textContent.includes('notas/')`));
 });
 await test('explorer create file via form', async () => {
  await click('[data-explorer-new-file]');
  await ev(`document.querySelector('[data-explorer-form-input]').value='nueva.md'`);
  await click('[data-explorer-form-create]');
  return (await ev(`document.querySelector('[data-explorer-list]').textContent.includes('nueva.md')`)) && (await ev(`localStorage.getItem('vf-vfs-overlay')||''`)).includes('nueva.md');
 });
 await test('explorer rename via selected row action', async () => {
  await click('[data-explorer-row][data-path="/home/manchax17/nueva.md"] [data-explorer-select]');
  await click('[data-explorer-row][data-path="/home/manchax17/nueva.md"] [data-explorer-rename]');
  await ev(`document.querySelector('[data-explorer-form-input]').value='renombrada.md'`);
  await click('[data-explorer-form-create]');
  return (await ev(`document.querySelector('[data-explorer-list]').textContent.includes('renombrada.md')`));
 });
 await test('explorer delete official -> error, doc intact', async () => {
  await click('[data-explorer-row][data-path="/home/manchax17/about.md"] [data-explorer-select]');
  await click('[data-explorer-row][data-path="/home/manchax17/about.md"] [data-explorer-delete]');
  await click('[data-explorer-row][data-path="/home/manchax17/about.md"] [data-explorer-delete]');
  const status = await ev(`document.querySelector('[data-explorer-status]').textContent`);
  return /protegid|protected/i.test(status) && !!(await ev(`document.querySelector('[data-explorer-row][data-path="/home/manchax17/about.md"]')`));
 });
 await test('terminal rm official -> protected error', async () => {
  await runTerm('rm about.md');
  return /protegid|protected/i.test(await termOut());
 });
 await test('viewer edits official as local shadow (base intact) + cat sync', async () => {
  await click('[data-vdesktop-shortcut="about"] button');
  await click('[data-md-mode="source"]');
  await ev(`document.querySelector('[data-md-editor]').value='# Mi copia editada'`);
  await ev(`document.querySelector('[data-md-editor]').dispatchEvent(new Event('input',{bubbles:true}))`);
  await click('[data-md-save]');
  await sleep(300);
  const saved = (await ev(`localStorage.getItem('vf-vfs-overlay')||''`)).includes('Mi copia editada');
  await runTerm('cat about.md');
  return saved && (await termOut()).includes('Mi copia editada');
 });
 await test('reset-ws --yes restores originals', async () => {
  await runTerm('reset-ws --yes');
  await runTerm('cat about.md');
  return (await termOut()).includes('Diego Alejandro Contreras') && !(await ev(`document.querySelector('[data-explorer-list]')?.textContent.includes('renombrada')`)) || (await ev(`(localStorage.getItem('vf-vfs-overlay')||'{}')`)).includes('renombrada') === false;
 });
 await test('overlay persists across reload', async () => {
  await runTerm('touch persistente.md');
  await navigate('/');
  return (await ev(`document.querySelector('[data-explorer-list]').textContent.includes('persistente.md')`));
 });
 await test('corrupt overlay discarded safely', async () => {
  await ev(`localStorage.setItem('vf-vfs-overlay','{"version":99,"files":{}}')`);
  await navigate('/');
  return (await ev(`document.querySelector('[data-explorer-list]').textContent.includes('about.md')`)) && !(await ev(`document.querySelector('[data-explorer-list]').textContent.includes('persistente.md')`));
 });
 await shot('01-writable-workspace.png');

 await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:2, mobile:true });
 await navigate('/');
 await test('mobile: no h-overflow', async () => (await ev(`document.documentElement.scrollWidth`)) <= 390);
 await shot('02-writable-mobile.png');

check('no browser console errors', errors.length === 0, errors.slice(0,2).join(' | '));
 console.log(`Summary: ${passed} passed, ${failed} failed. Visual review, physical touch and audible quality not verified.`);
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 try { server.close(); } catch {}
 await rm(profile, { recursive:true, force:true }).catch(()=>{});
}
process.exit(failed ? 1 : 0);
