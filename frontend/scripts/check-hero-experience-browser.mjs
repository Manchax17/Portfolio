// Hero perspective checks against an already-built static site. Run:
//   node frontend/scripts/check-hero-experience-browser.mjs /path/to/dist [evidenceDir]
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
 const shot = async name => { if (!evidenceDir) return; const r = await send('Page.captureScreenshot',{format:'png'}); await writeFile(join(evidenceDir, name), Buffer.from(r.data,'base64'), {flag:'wx'}); };
 const test = async (name,fn) => { try { const result=await fn(); check(name,result === true, result === true ? '' : JSON.stringify(result)); } catch(e) { check(name,false,e.message); } };

 await send('Page.enable'); await send('Runtime.enable');
 // Capture only intervals whose creation stack originates in the Codec bundle.
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`(() => {
  const set=window.setInterval.bind(window), clear=window.clearInterval.bind(window);
  const active=new Set(); window.__codecIntervals={active, created:0, max:0, actions:[]};
  window.setInterval=(callback, delay, ...args)=>{
   const codec=(new Error().stack || '').includes('CodecCommunication.astro_astro_type_script');
   const id=set(callback,delay,...args);
   if(codec){active.add(id); window.__codecIntervals.created++; window.__codecIntervals.max=Math.max(window.__codecIntervals.max,active.size)}
   return id;
  };
  window.clearInterval=id=>{active.delete(id); return clear(id)};
  window.addEventListener('codecaction',event=>window.__codecIntervals.actions.push(event.detail.action));
 })()`});
 await send('Emulation.setDeviceMetricsOverride', { width:1440, height:1000, deviceScaleFactor:1, mobile:false });
 await navigate('/');


 await test('default codec and independent sibling illustration', async () => ev(`(() => {const c=document.querySelector('[data-hero-codec]'), i=document.querySelector('[data-hero-illustration]'); return !!c && !!i && c.parentElement===i.parentElement && !c.hidden && i.hidden && !c.contains(i) && !i.contains(c)})()`));
 await shot('hero-codec.png');
 await test('selector outside perspectives', async () => ev(`(() => {const s=document.querySelector('[data-hero-selector]'),c=document.querySelector('[data-hero-codec]'),i=document.querySelector('[data-hero-illustration]');return !!s && !!c && !!i && !c.contains(s) && !i.contains(s)})()`));
 await test('illustration switch and persistence', async () => { await ev(`document.querySelector('[data-hero-choice="illustration"]').click()`); return ev(`document.querySelector('[data-hero-codec]').hidden && !document.querySelector('[data-hero-illustration]').hidden && localStorage.getItem('vf-hero-perspective')==='illustration'`); });
 await navigate('/');
 await test('perspective restored after reload', async () => ev(`document.querySelector('[data-hero-codec]').hidden && !document.querySelector('[data-hero-illustration]').hidden`));
 await test('return to codec', async () => { await ev(`document.querySelector('[data-hero-choice="codec"]').click()`); return ev(`!document.querySelector('[data-hero-codec]').hidden && document.querySelector('[data-hero-illustration]').hidden`); });
 await test('active dialogue pauses while hidden and resumes', async () => {
  await ev(`window.codecActions=[]; window.addEventListener('codecaction', e=>window.codecActions.push(e.detail.action)); document.querySelector('[data-codec-call]').click()`); await sleep(1300);
  await ev(`document.querySelector('[data-hero-choice="illustration"]').click()`);
  const before=await ev(`JSON.stringify({text:document.querySelector('[data-codec-dialog]').textContent, frame:document.querySelector('[data-codec-portrait="unknown"]').dataset.codecState, actions:window.codecActions})`); await sleep(600);
  const after=await ev(`JSON.stringify({text:document.querySelector('[data-codec-dialog]').textContent, frame:document.querySelector('[data-codec-portrait="unknown"]').dataset.codecState, actions:window.codecActions})`);
  await ev(`document.querySelector('[data-hero-choice="codec"]').click()`); await sleep(500);
  const resumed=await ev(`JSON.stringify({text:document.querySelector('[data-codec-dialog]').textContent, actions:window.codecActions})`);
  const old=JSON.parse(after), next=JSON.parse(resumed);
  return before===after && next.text.length>old.text.length && next.actions.filter(a=>a==='call-started').length===1 && next.actions.filter(a=>a==='connected').length===1;
 });
 await test('repeated switches do not multiply writing rate or replay connection', async () => {
  for (let i=0;i<4;i++) { await ev(`document.querySelector('[data-hero-choice="illustration"]').click(); document.querySelector('[data-hero-choice="codec"]').click()`); await sleep(80); }
  const before=await ev(`document.querySelector('[data-codec-dialog]').textContent.length`); await sleep(720);
  return ev(`(() => {const delta=document.querySelector('[data-codec-dialog]').textContent.length-${before};return delta>0 && delta<=20 && window.codecActions.filter(a=>a==='call-started').length===1 && window.codecActions.filter(a=>a==='connected').length===1})()`);
 });
 await test('accessible controls and hidden focus', async () => { await ev(`document.querySelector('[data-hero-choice="illustration"]').click()`); return ev(`(() => {const s=document.querySelector('[data-hero-selector]'), c=document.querySelector('[data-hero-codec]'), style=getComputedStyle(c), button=c.querySelector('button'); button.focus(); return !!s.getAttribute('aria-label') && document.querySelector('[data-hero-choice="illustration"]').getAttribute('aria-pressed')==='true' && c.hidden && (style.display==='none' || style.visibility==='hidden') && !c.contains(document.activeElement)})()`); });
 await test('perspective transition is enabled', async () => ev(`getComputedStyle(document.querySelector('[data-hero-illustration]')).animationName !== 'none'`));
 await test('site transition preference disables animation', async () => { await ev(`document.querySelector('[data-transitions-toggle]').click()`); const off=await ev(`getComputedStyle(document.querySelector('[data-hero-illustration]')).animationName==='none'`); await ev(`document.querySelector('[data-transitions-toggle]').click()`); return off; });
 await test('site reduced motion disables animation', async () => { await ev(`(()=>{const input=document.querySelector('input[name="settings-motion"][value="reduced"]');input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}))})()`); const off=await ev(`getComputedStyle(document.querySelector('[data-hero-illustration]')).animationName==='none'`); await ev(`(()=>{const input=document.querySelector('input[name="settings-motion"][value="system"]');input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}))})()`); return off; });
 await test('reset clears preference and restores codec', async () => { await ev(`document.querySelector('[data-settings-reset]').click()`); return ev(`localStorage.getItem('vf-hero-perspective')===null && !document.querySelector('[data-hero-codec]').hidden`); });
 await test('cross-tab storage event updates perspective', async () => { await ev(`new Promise(resolve=>{const f=document.createElement('iframe'); f.src='/'; f.onload=()=>{f.contentWindow.localStorage.setItem('vf-hero-perspective','illustration'); resolve()}; document.body.append(f)})`); await sleep(300); return ev(`document.querySelector('[data-hero-codec]').hidden && !document.querySelector('[data-hero-illustration]').hidden`); });
 await test('illustration visible in light and dark', async () => { for (const theme of ['light','dark']) { await ev(`(()=>{const e=document.querySelector('[data-theme-select]');e.value=${JSON.stringify(theme)};e.dispatchEvent(new Event('change',{bubbles:true}))})()`); if (!await ev(`!document.querySelector('[data-hero-illustration]').hidden && !!document.querySelector('.studio-art') && document.querySelector('[data-hero-codec]').hidden`)) return false; } return true; });
 await test('keyboard selects codec with focus visible', async () => { await ev(`document.querySelector('[data-hero-choice="codec"]').focus()`); await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32}); await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32}); return ev(`document.activeElement===document.querySelector('[data-hero-choice="codec"]') && !document.querySelector('[data-hero-codec]').hidden && document.querySelector('[data-hero-choice="codec"]').matches(':focus-visible')`); });
 await ev(`document.querySelector('[data-hero-choice="illustration"]').click()`);
 await send('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await test('reduced motion disables transition', async () => ev(`getComputedStyle(document.querySelector('[data-hero-illustration]')).animationName==='none'`));
 await send('Emulation.setEmulatedMedia', {features:[]});
 await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:2, mobile:true });
 await test('mobile illustration is exclusive and no overflow', async () => ev(`document.documentElement.scrollWidth<=390 && document.querySelector('[data-hero-codec]').hidden && !document.querySelector('[data-hero-illustration]').hidden`));
 await ev(`document.querySelector('[data-hero-choice="codec"]').click()`);
 await test('mobile codec is exclusive and no overflow', async () => ev(`document.documentElement.scrollWidth<=390 && !document.querySelector('[data-hero-codec]').hidden && document.querySelector('[data-hero-illustration]').hidden`));
 await navigate('/en/');
 await test('English selector labels', async () => ev(`document.querySelector('[data-hero-selector]').getAttribute('aria-label')==='Hero perspective' && document.querySelector('[data-hero-choice="illustration"]').textContent.includes('Illustration')`));
 await send('Emulation.setScriptExecutionDisabled',{value:true});
 await navigate('/');
 await test('no JavaScript displays only original illustration', async () => ev(`!document.querySelector('[data-hero-illustration]').hidden && document.querySelector('[data-hero-codec]').hidden && document.querySelector('[data-hero-selector]').hidden && !!document.querySelector('.studio-art')`));
 await send('Emulation.setScriptExecutionDisabled',{value:false});
 for (const width of [1440,390]) for (const path of ['/','/en/']) {
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390});
  await navigate(path);
  await ev(`localStorage.setItem('vf-hero-perspective','codec')`);
  await navigate(path);
  await sleep(2000);
  await ev(`window.heroShifts=[]; window.heroShiftObserver=new PerformanceObserver(list=>window.heroShifts.push(...list.getEntries().map(e=>({value:e.value,hadRecentInput:e.hadRecentInput})))); window.heroShiftObserver.observe({type:'layout-shift',buffered:false})`);
  const measure = () => ev(`(() => {const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {top:r.top+scrollY,bottom:r.bottom+scrollY,height:r.height}};return {selector:rect('[data-hero-selector]'),region:rect('[data-hero-experience]'),left:rect('#inicio .copy'),below:rect('#sobre-mi')}})()`);
  const before=await measure();
  await ev(`document.querySelector('[data-hero-choice="illustration"]').click()`);
  const immediate=await measure(); await sleep(350); const after=await measure();
  const shifts=await ev(`window.heroShiftObserver.disconnect(); window.heroShifts`);
  const detail={width,path,before,immediate,after,shifts};
  console.log('LAYOUT '+JSON.stringify(detail));
  const stable=[immediate,after].every(current=>['selector','region','left','below'].every(key=>['top','bottom','height'].every(axis=>Math.abs(current[key][axis]-before[key][axis])<=2)));
  check(`perspective layout stable ${width} ${path} (2px)`,stable);
 }
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await navigate('/'); await ev(`localStorage.setItem('vf-hero-perspective','codec')`); await navigate('/');
 await test('trusted call and direct Codec interval accounting across switches', async () => {
  const position=await ev(`(() => {const b=document.querySelector('[data-codec-call]');b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',...position});
  await send('Input.dispatchMouseEvent',{type:'mousePressed',...position,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',...position,button:'left',clickCount:1});
  await sleep(1250);
  let ok=await ev(`window.__codecIntervals.created>0 && window.__codecIntervals.active.size===1 && document.querySelector('[data-codec-panel]').dataset.codecStatus==='writing'`);
  for(let i=0;i<6;i++){
   const before=await ev(`JSON.stringify({text:document.querySelector('[data-codec-dialog]').textContent,status:document.querySelector('[data-codec-panel]').dataset.codecStatus,speaker:document.querySelector('[data-codec-panel]').dataset.activeSpeaker})`);
   await ev(`document.querySelector('[data-hero-choice="illustration"]').click()`);
   await sleep(120);
   const hidden=await ev(`({snapshot:JSON.stringify({text:document.querySelector('[data-codec-dialog]').textContent,status:document.querySelector('[data-codec-panel]').dataset.codecStatus,speaker:document.querySelector('[data-codec-panel]').dataset.activeSpeaker}),active:window.__codecIntervals.active.size})`);
   await ev(`document.querySelector('[data-hero-choice="codec"]').click()`);
   const returned=await ev(`JSON.stringify({text:document.querySelector('[data-codec-dialog]').textContent,status:document.querySelector('[data-codec-panel]').dataset.codecStatus,speaker:document.querySelector('[data-codec-panel]').dataset.activeSpeaker})`);
   await sleep(140);
   const active=await ev(`window.__codecIntervals.active.size`);
   ok=ok && hidden.active===0 && hidden.snapshot===before && returned===before && active===1;
  }
  const stats=await ev(`({created:window.__codecIntervals.created,max:window.__codecIntervals.max,active:window.__codecIntervals.active.size,actions:window.__codecIntervals.actions})`);
  return ok && stats.created>=7 && stats.max===1 && stats.active===1 && stats.actions.filter(a=>a==='call-started').length===1 && stats.actions.filter(a=>a==='connected').length===1;
 });
 await test('storage denial preserves local switch and does not replay connection', async () => {
  await ev(`(()=>{const p=Storage.prototype; window.__storageMethods={get:p.getItem,set:p.setItem}; p.getItem=()=>{throw Error('denied')};p.setItem=()=>{throw Error('denied')}})()`);
  try {
   await ev(`document.querySelector('[data-hero-choice="illustration"]').click()`); await sleep(100);
   const hidden=await ev(`document.querySelector('[data-hero-codec]').hidden && window.__codecIntervals.active.size===0`);
   await ev(`document.querySelector('[data-hero-choice="codec"]').click()`); await sleep(150);
   return hidden && await ev(`!document.querySelector('[data-hero-codec]').hidden && window.__codecIntervals.active.size===1 && window.__codecIntervals.actions.filter(a=>a==='call-started').length===1 && window.__codecIntervals.actions.filter(a=>a==='connected').length===1`);
  } finally { await ev(`Storage.prototype.getItem=window.__storageMethods.get; Storage.prototype.setItem=window.__storageMethods.set`); }
 });
 await test('real same-profile tab synchronizes explicit choice and reset without reload', async () => {
  const target=await send('Target.createTarget',{url:base+'/'}); let peer;
  try {
   const pages=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
   const page=pages.find(p=>p.id===target.targetId); if(!page) throw Error('second tab not found');
   peer=new WebSocket(page.webSocketDebuggerUrl);
   await new Promise((resolve,reject)=>{peer.addEventListener('open',resolve,{once:true});peer.addEventListener('error',reject,{once:true})});
   let peerId=0;const requests=new Map();
   peer.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(requests.has(msg.id)){const request=requests.get(msg.id);requests.delete(msg.id);msg.error?request.reject(Error(JSON.stringify(msg.error))):request.resolve(msg.result)}});
   const peerSend=(method,params={})=>new Promise((resolve,reject)=>{const id=++peerId;requests.set(id,{resolve,reject});peer.send(JSON.stringify({id,method,params}))});
   const peerEval=async expression=>{const result=await peerSend('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.text);return result.result.value};
   await peerSend('Runtime.enable'); await sleep(1500);
   await peerEval(`window.__peerMarker='same-document'`);
   await ev(`document.querySelector('[data-hero-choice="illustration"]').click()`); await sleep(300);
   const changed=await peerEval(`window.__peerMarker==='same-document' && document.querySelector('[data-hero-codec]').hidden && !document.querySelector('[data-hero-illustration]').hidden`);
   await ev(`document.querySelector('[data-settings-reset]').click()`); await sleep(300);
   const first=await ev(`!document.querySelector('[data-hero-codec]').hidden && localStorage.getItem('vf-hero-perspective')===null`);
   const second=await peerEval(`window.__peerMarker==='same-document' && !document.querySelector('[data-hero-codec]').hidden && document.querySelector('[data-hero-illustration]').hidden && localStorage.getItem('vf-hero-perspective')===null`);
   return changed && first && second;
  } finally { peer?.close(); await send('Target.closeTarget',{targetId:target.targetId}); }
 });
 check('no browser console errors', errors.length === 0, errors.slice(0,2).join(' | '));
 console.log(`Summary: ${passed} passed, ${failed} failed.`);
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 try { server.close(); } catch {}
 await rm(profile, { recursive:true, force:true }).catch(()=>{});
}
process.exit(failed ? 1 : 0);
