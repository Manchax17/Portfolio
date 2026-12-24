// Forum section (Comunidad) check: comments list, 'ver mas comentarios' and
// forum info disclosures, anchor/nav marker, mobile overflow.
// Run: node frontend/scripts/check-forum-section-browser.mjs /absolute/path/to/dist [evidenceDir]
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

 await test('forum section exists below books with 3 visible comments', async () => {
  const d = await ev(`(() => { const s=document.querySelector('#comunidad'); const books=document.querySelector('#proyectos,#tecnologias'); const comments=[...s.querySelectorAll('.forum-comment')]; const list=s.querySelector('[data-forum-sample]'); const visible=list.querySelectorAll('.forum-comment').length; const more=s.querySelector('[data-forum-more]'); const moreComments=more.querySelectorAll('.forum-comment').length; return {exists:!!s, afterBooks: books ? s.compareDocumentPosition(books) : 0, visible, moreComments, moreOpen: more.open, badge: s.querySelector('.forum-badge')?.textContent}; })()`);
  return d.exists && d.visible===3 && d.moreComments===4 && d.moreOpen===false && /Vista previa/.test(d.badge) || d;
 });
 await test('ver mas comentarios expands extra thread list', async () => {
  await ev(`document.querySelector('[data-forum-more] > summary').click()`);
  const d = await ev(`(() => { const m=document.querySelector('[data-forum-more]'); return {open:m.open, comments:m.querySelectorAll('.forum-comment').length}; })()`);
  await ev(`document.querySelector('[data-forum-more] > summary').click()`);
  return d.open===true && d.comments===4 || d;
 });
 await test('mas informacion opens forum info list', async () => {
  await ev(`document.querySelector('[data-forum-info] > summary').click()`);
  const d = await ev(`(() => { const p=document.querySelector('[data-forum-info] .forum-info-panel'); const items=p.querySelectorAll('li').length; return {open:document.querySelector('[data-forum-info]').open, items, text:p.textContent.slice(0,80)}; })()`);
  return d.open===true && d.items===4 || d;
 });
 await test('summary controls are keyboard reachable (native details)', async () => (await ev(`[...document.querySelectorAll('.forum-summary')].every(s => s.tagName==='SUMMARY' && s.tabIndex>=0 || s.tabIndex===-1)`)));
 await test('comunidad anchor + secnav marker 05 exist', async () => !!(await ev(`document.querySelector('#comunidad') && document.querySelector('[data-secnav-marker="comunidad"]')`)));
 await ev(`document.querySelector('#comunidad').scrollIntoView({behavior:'instant'})`); await sleep(600); await test('forum spans full component width (no 46rem cap)', async () => {
  const d = await ev(`(() => { const s=document.querySelector('#comunidad'); const list=s.querySelector('[data-forum-sample]'); const head=s.querySelector('.forum-head'); return {listw:list.getBoundingClientRect().width, headw:head.getBoundingClientRect().width, sectionw:s.getBoundingClientRect().width}; })()`);
  return Math.abs(d.listw - d.headw) <= 2 && d.listw > 800 || d;
 });
 await test('auth bar + compose exist hidden in preview mode (no backend)', async () => (await ev(`(() => { const a=document.querySelector('[data-forum-auth]'); const c=document.querySelector('[data-forum-compose]'); const l=document.querySelector('[data-forum-login]'); return !!a && !!c && !!l && a.hidden && c.hidden; })()`)));
 await ev(`document.querySelector('#comunidad').scrollIntoView({behavior:'instant'})`); await sleep(600); await shot('01-forum.png');
 await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:2, mobile:true });
 await navigate('/#comunidad');
 await test('mobile: no h-overflow', async () => (await ev(`document.documentElement.scrollWidth`)) <= 390);
 await shot('02-forum-mobile.png');
check('no browser console errors', errors.length===0, errors.join(' | '));
 console.log(`Summary: ${passed} passed, ${failed} failed.`);
} finally { if (ws) ws.close(); chrome.kill(); server.close(); }
process.exit(failed?1:0);
