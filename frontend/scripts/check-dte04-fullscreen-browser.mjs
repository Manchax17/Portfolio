// Native fullscreen browser checks against a prebuilt static site.
// node frontend/scripts/check-dte04-fullscreen-browser.mjs /absolute/path/to/dist
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

if (!process.argv[2]) throw Error('Provide the absolute path to a prebuilt dist directory');
const dist = resolve(process.argv[2]);
const profile = await mkdtemp(join(tmpdir(), 'dte04-native-chrome-'));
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
try {
 let port;
 for (let i = 0; i < 100 && !port; i++) {
  try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); } catch { await sleep(100); }
 }
 if (!port) throw Error('Chrome did not expose DevToolsActivePort');
 const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
 ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
 await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once:true }); ws.addEventListener('error', reject, { once:true }); });
 let id = 0; const pending = new Map();
 ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result); } });
 const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id:n, method, params })); });
 const ev = async expression => { const r = await send('Runtime.evaluate', { expression, returnByValue:true, awaitPromise:true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
 const pointer = async selector => {
  const p = await ev(`(() => { const e=document.querySelector(${JSON.stringify(selector)}); if (!e) throw Error('missing '+${JSON.stringify(selector)}); e.scrollIntoView({block:'center',behavior:'instant'}); const r=e.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2, hit=document.elementFromPoint(x,y); return {x,y,hit:hit?.outerHTML.slice(0,180),target:e.outerHTML.slice(0,180),reachable:!!hit && (hit===e || e.contains(hit))}; })()`);
  if (!p.reachable) throw Error(`pointer target obstructed: ${JSON.stringify(p)}`);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',clickCount:1});
  await sleep(300);
 };
 const test = async (name, fn) => { try { const result = await fn(); if (result !== true) throw Error(JSON.stringify(result)); console.log(`PASS ${name}`); passed++; } catch (e) { console.log(`FAIL ${name} — ${e.message}`); failed++; } };
 await send('Page.enable'); await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:base+'/'}); await sleep(1300);
 // A separate probe distinguishes native browser capability from application behavior.
 await ev(`(() => { const b=document.createElement('button'); b.id='dte04-native-probe'; b.textContent='probe'; b.style.cssText='position:fixed;top:0;left:0;z-index:2147483647'; b.onclick=()=>b.requestFullscreen().catch(e=>window.__dteProbeError=String(e)); document.body.append(b); })()`);
 await pointer('#dte04-native-probe');
 const capability = await ev(`({enabled:document.fullscreenEnabled, nativeEntered:document.fullscreenElement?.id==='dte04-native-probe', error:window.__dteProbeError || null})`);
 console.log(`Native capability probe (real trusted pointer, not mocked): ${JSON.stringify(capability)}`);
 if (capability.nativeEntered) await ev(`document.exitFullscreen()`);
 await ev(`document.querySelector('#dte04-native-probe').remove()`);
 await test('desktop has an accessible native fullscreen action', async () => ev(`(() => { const b=document.querySelector('[data-vdesktop-fullscreen]'); return !!b && !b.hidden && !!b.getAttribute('aria-label') && !!b.title; })()`));
 await test('trusted desktop action enters native fullscreen on the complete desktop', async () => {
  if (!capability.nativeEntered) throw Error('browser native fullscreen unavailable; cannot establish real-entry result');
  await pointer('[data-vdesktop-fullscreen]');
  return ev(`document.fullscreenElement===document.querySelector('[data-virtual-desktop]') && document.fullscreenElement.contains(document.querySelector('.vdesktop-taskbar')) && document.querySelector('[data-virtual-desktop]').dataset.presentation==='fullscreen'`);
 });
 const reload = async () => { await send('Page.navigate',{url:base+'/'}); await sleep(1300); };
 const click = async selector => { await ev(`(() => {const e=document.querySelector(${JSON.stringify(selector)}); if(!e) throw Error('missing '+${JSON.stringify(selector)}); e.click()})()`); await sleep(150); };
 const keyEscape = async () => { await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27}); await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27}); await sleep(300); };
 await test('real foreign fullscreen survives desktop perspective and exit actions', async () => {
  if (!capability.nativeEntered) throw Error('native capability unavailable');
  await reload();
  await ev(`(() => {const b=document.createElement('button'); b.id='dte04-foreign'; b.style.cssText='position:fixed;top:0;left:0;z-index:2147483647'; b.textContent='foreign'; b.onclick=()=>b.requestFullscreen(); document.body.append(b);})()`);
  await pointer('#dte04-foreign');
  const entered=await ev(`document.fullscreenElement===document.querySelector('#dte04-foreign')`);
  await click('[data-vdesktop-exit-expanded]'); await click('[data-vdesktop-toggle]');
  const retained=await ev(`document.fullscreenElement===document.querySelector('#dte04-foreign')`);
  await click('[data-vdesktop-toggle]');
  const retainedAgain=await ev(`document.fullscreenElement===document.querySelector('#dte04-foreign')`);
  if (retainedAgain) await ev(`document.exitFullscreen()`);
  return entered && retained && retainedAgain;
 });
 const setupMock = async kind => {
  await reload();
  await ev(`(() => {
   const root=document.querySelector('[data-virtual-desktop]'); window.__nativeMock={owner:${JSON.stringify(kind)}==='foreign'?document.body:null,requests:0,exits:0};
   Object.defineProperty(document,'fullscreenElement',{configurable:true,get:()=>window.__nativeMock.owner});
   Object.defineProperty(document,'fullscreenEnabled',{configurable:true,get:()=>${JSON.stringify(kind)}!=='unsupported'});
   root.requestFullscreen=()=>{ window.__nativeMock.requests++; if (${JSON.stringify(kind)}==='rejected') return Promise.reject(new Error('denied')); if (${JSON.stringify(kind)}==='rapid') return new Promise(resolve=>window.__nativeMock.resolve=()=>{window.__nativeMock.owner=root; document.dispatchEvent(new Event('fullscreenchange')); resolve();}); window.__nativeMock.owner=root; document.dispatchEvent(new Event('fullscreenchange')); return Promise.resolve(); };
   document.exitFullscreen=()=>{window.__nativeMock.exits++; window.__nativeMock.owner=null; document.dispatchEvent(new Event('fullscreenchange')); return Promise.resolve();};
  })()`);
 };
 for (const kind of ['unsupported','rejected','foreign']) {
  await test(`mock ${kind}: accessible fallback without foreign exit or request loop`, async () => {
   await setupMock(kind); await pointer('[data-vdesktop-fullscreen]'); await sleep(300);
   return ev(`(() => {const m=window.__nativeMock, s=document.querySelector('[data-vdesktop-status]'); return document.querySelector('[data-virtual-desktop]').dataset.presentation==='expanded' && !!s.textContent.trim() && m.exits===0 && m.requests===${kind==='rejected'?1:0} && ${kind==='foreign'?"m.owner===document.body":"m.owner===null"};})()`);
  });
 }
 await test('mock rapid repeated requests do not loop and cancelled late entry exits once', async () => {
  await setupMock('rapid'); await pointer('[data-vdesktop-fullscreen]'); await pointer('[data-vdesktop-fullscreen]'); await click('[data-vdesktop-exit-expanded]');
  await ev(`window.__nativeMock.resolve()`); await sleep(300);
  return ev(`window.__nativeMock.requests===1 && window.__nativeMock.exits===1 && !document.fullscreenElement && document.querySelector('[data-virtual-desktop]').dataset.presentation==='integrated'`);
 });
 await test('real native button exit restores desktop owner and focus', async () => {
  if (!capability.nativeEntered) throw Error('native capability unavailable');
  await reload(); await pointer('[data-vdesktop-fullscreen]');
  const entered=await ev(`document.fullscreenElement===document.querySelector('[data-virtual-desktop]')`);
  await pointer('[data-vdesktop-exit-expanded]');
  const result=await ev(`({owner:document.fullscreenElement?.outerHTML.slice(0,100) || null, mode:document.querySelector('[data-virtual-desktop]').dataset.presentation, focus:document.activeElement?.outerHTML.slice(0,180), expectedFocus:document.activeElement===document.querySelector('[data-vdesktop-fullscreen]')})`);
  return entered && !result.owner && result.mode==='integrated' && result.expectedFocus ? true : {entered,...result};
 });
 await test('real desktop fullscreen exits on CDP Escape key', async () => {
  if (!capability.nativeEntered) throw Error('native capability unavailable');
  await reload(); await pointer('[data-vdesktop-fullscreen]'); const entered=await ev(`!!document.fullscreenElement`); await keyEscape();
  const result=await ev(`({owner:document.fullscreenElement?.outerHTML.slice(0,100) || null, mode:document.querySelector('[data-virtual-desktop]').dataset.presentation})`);
  return entered && !result.owner && result.mode==='integrated' ? true : {entered,...result};
 });
 await test('real native fullscreen preserves maximized terminal and exact restore geometry', async () => {
  if (!capability.nativeEntered) throw Error('native capability unavailable');
  await reload();
  await ev(`window.__normalBounds=['left','top','width','height'].map(k=>document.querySelector('[data-vdesktop-window-for="terminal"]').style[k])`);
  await click('[data-vdesktop-maximize="terminal"]');
  await pointer('[data-vdesktop-fullscreen]');
  const entered=await ev(`document.fullscreenElement===document.querySelector('[data-virtual-desktop]') && document.querySelector('[data-vdesktop-window-for="terminal"]').classList.contains('is-maximized')`);
  await click('[data-vdesktop-task="pet"]'); await pointer('[data-vdesktop-exit-expanded]');
  const maximized=await ev(`!document.fullscreenElement && document.querySelector('[data-vdesktop-window-for="terminal"]').classList.contains('is-maximized')`);
  await click('[data-vdesktop-maximize="terminal"]');
  const restored=await ev(`JSON.stringify(window.__normalBounds)===JSON.stringify(['left','top','width','height'].map(k=>document.querySelector('[data-vdesktop-window-for="terminal"]').style[k]))`);
  return entered && maximized && restored ? true : {entered,maximized,restored};
 });
 await test('real native mobile settings and conventional switch restore page scroll lock', async () => {
  if (!capability.nativeEntered) throw Error('native capability unavailable');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  try {
   await reload(); await ev(`window.__realSettings=document.querySelector('[data-settings]'); window.__realParent=window.__realSettings.parentNode; window.__realNext=window.__realSettings.nextSibling`);
   await pointer('[data-vdesktop-fullscreen]');
   const entered=await ev(`document.fullscreenElement===document.querySelector('[data-virtual-desktop]')`);
   await click('[data-vdesktop-task-settings]'); await click('[data-settings-launcher]');
   const open=await ev(`document.fullscreenElement?.contains(window.__realSettings) && document.querySelector('[data-settings-panel]').classList.contains('is-open') && document.body.style.overflow==='hidden'`);
   await click('[data-vdesktop-toggle]'); await sleep(300);
   const switched=await ev(`!document.fullscreenElement && document.querySelector('[data-virtual-desktop]').dataset.perspective==='conventional' && document.querySelector('[data-settings-panel]').classList.contains('is-open')`);
   await click('[data-settings-close]');
   const restored=await ev(`document.body.style.overflow!=='hidden' && document.querySelectorAll('[data-settings]').length===1 && document.querySelector('[data-settings]')===window.__realSettings && window.__realSettings.parentNode===window.__realParent && window.__realSettings.nextSibling===window.__realNext`);
   return entered && open && switched && restored ? true : {entered,open,switched,restored};
  } finally {
   await ev(`localStorage.setItem('vf-desktop-perspective-unified','virtual')`);
   await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  }
 });
 await test('mock native settings preserves single node, functional controls and exact slot', async () => {
  await setupMock('success');
  await ev(`window.__settingsNode=document.querySelector('[data-settings]'); window.__settingsParent=window.__settingsNode.parentNode; window.__settingsNext=window.__settingsNode.nextSibling`);
  await pointer('[data-vdesktop-fullscreen]'); await click('[data-vdesktop-task-settings]'); await click('[data-settings-launcher]');
  const visible=await ev(`document.fullscreenElement.contains(window.__settingsNode) && document.querySelector('[data-settings-panel]').classList.contains('is-open') && !!document.querySelector('[data-sound-toggle]')`);
  const before=await ev(`document.querySelector('[data-sound-toggle]').getAttribute('aria-pressed')`); await click('[data-sound-toggle]');
  const works=await ev(`document.querySelector('[data-sound-toggle]').getAttribute('aria-pressed')`) !== before;
  await keyEscape(); const panelFirst=await ev(`!!document.fullscreenElement && !document.querySelector('[data-settings-panel]').classList.contains('is-open')`);
  await click('[data-vdesktop-exit-expanded]');
  return visible && works && panelFirst && await ev(`document.querySelectorAll('[data-settings]').length===1 && document.querySelector('[data-settings]')===window.__settingsNode && window.__settingsNode.parentNode===window.__settingsParent && window.__settingsNode.nextSibling===window.__settingsNext`);
 });
 await test('mock mobile conventional switch with settings open unlocks page after closing panel', async () => {
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true}); await setupMock('success');
  await pointer('[data-vdesktop-fullscreen]'); await click('[data-vdesktop-task-settings]'); await click('[data-settings-launcher]'); await click('[data-vdesktop-toggle]'); await click('[data-settings-close]');
  const result=await ev(`document.querySelector('[data-virtual-desktop]').dataset.perspective==='conventional' && !document.querySelector('[data-settings-panel]').classList.contains('is-open') && document.body.style.overflow!=='hidden'`);
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false}); return result;
 });
 await test('English 320px integrated taskbar fits and expansion is reachable', async () => {
  await ev(`localStorage.setItem('vf-desktop-perspective-unified','virtual')`); await send('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:true}); await send('Page.navigate',{url:base+'/en/'}); await sleep(1300);
  const result=await ev(`(() => {const s=document.querySelector('[data-vdesktop-surface]').getBoundingClientRect(), b=document.querySelector('[data-vdesktop-task-settings]').getBoundingClientRect(), e=document.querySelector('[data-vdesktop-expand]'); e.focus(); const r=e.getBoundingClientRect(); return {page:document.documentElement.scrollWidth, viewport:innerWidth, surfaceLeft:s.left,surfaceRight:s.right,settingsLeft:b.left,settingsRight:b.right,expandLeft:r.left,expandRight:r.right,focused:document.activeElement===e};})()`);
  return result.page<=result.viewport && result.surfaceRight<=result.viewport && result.settingsRight<=result.surfaceRight && result.settingsLeft>=result.surfaceLeft && result.focused && result.expandLeft>=result.surfaceLeft && result.expandRight<=result.surfaceRight ? true : result;
 });
 await test('Spanish 320px integrated taskbar fits and expansion is reachable', async () => {
  await ev(`localStorage.setItem('vf-desktop-perspective-unified','virtual')`); await send('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:true}); await send('Page.navigate',{url:base+'/'}); await sleep(1300);
  const result=await ev(`(() => {const s=document.querySelector('[data-vdesktop-surface]').getBoundingClientRect(), b=document.querySelector('[data-vdesktop-task-settings]').getBoundingClientRect(), e=document.querySelector('[data-vdesktop-expand]'); e.focus(); const r=e.getBoundingClientRect(); return {page:document.documentElement.scrollWidth,viewport:innerWidth,surfaceLeft:s.left,surfaceRight:s.right,settingsLeft:b.left,settingsRight:b.right,expandLeft:r.left,expandRight:r.right,focused:document.activeElement===e};})()`);
  return result.page<=result.viewport && result.surfaceRight<=result.viewport && result.settingsRight<=result.surfaceRight && result.settingsLeft>=result.surfaceLeft && result.focused && result.expandLeft>=result.surfaceLeft && result.expandRight<=result.surfaceRight ? true : result;
 });
 console.log(`Summary: ${passed} passed, ${failed} failed.`);
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 try { server.close(); } catch {}
 await rm(profile, { recursive:true, force:true }).catch(() => {});
}
process.exit(failed ? 1 : 0);
