// DTE04 expanded-mode browser checks against a prebuilt static site.
// node frontend/scripts/check-dte04-expanded-browser.mjs /absolute/path/to/dist
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

if (!process.argv[2]) throw Error('Provide the absolute path to a prebuilt dist directory');
const dist = resolve(process.argv[2]);
const profile = await mkdtemp(join(tmpdir(), 'dte04-chrome-'));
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
 ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value || a.description).join(' '));
 });
 const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id:n, method, params })); });
 const ev = async expression => { const r = await send('Runtime.evaluate', { expression, returnByValue:true, awaitPromise:true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
 const navigate = async path => { await send('Page.navigate', { url:base + path }); await sleep(1300); };
 const click = async sel => { await ev(`(() => {const e=document.querySelector(${JSON.stringify(sel)}); if(!e) throw Error('missing '+${JSON.stringify(sel)}); e.click()})()`); await sleep(250); };
 const key = async () => { await send('Input.dispatchKeyEvent', {type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27}); await send('Input.dispatchKeyEvent', {type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27}); await sleep(250); };
 const test = async (name, fn) => { try { const result = await fn(); if (result !== true) throw Error(JSON.stringify(result)); console.log(`PASS ${name}`); passed++; } catch (e) { console.log(`FAIL ${name} — ${e.message}`); failed++; } };
 const expanded = () => ev(`document.querySelector('[data-virtual-desktop]').dataset.presentation === 'expanded'`);
 const enter = () => click('[data-vdesktop-expand]');
 const exit = () => click('[data-vdesktop-exit-expanded]');
 await send('Page.enable'); await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride', { width:1440, height:1000, deviceScaleFactor:1, mobile:false });
 await navigate('/');
 await test('integrated initially; explicit accessible expand action', async () => ev(`(() => { const b=document.querySelector('[data-vdesktop-expand]'); return document.querySelector('[data-virtual-desktop]').dataset.perspective==='virtual' && !!b && !!b.getAttribute('aria-label') && !!b.title && !document.fullscreenElement; })()`));
 for (const [width,height] of [[575,354],[320,640]]) {
  await test(`expanded surface is visible and hit-testable after scrolling to sobre-mi at ${width}x${height}`, async () => {
   await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
   await ev(`document.querySelector('#sobre-mi').scrollIntoView({block:'start',behavior:'instant'})`); await sleep(300);
   await enter();
   const result=await ev(`(() => { const s=document.querySelector('[data-vdesktop-surface]'), r=s.getBoundingClientRect(), style=getComputedStyle(s), hit=document.elementFromPoint(Math.floor(innerWidth/2),Math.floor(innerHeight/2)); return {presentation:document.querySelector('[data-virtual-desktop]').dataset.presentation, visible:!s.hidden && style.display!=='none' && style.visibility==='visible' && Number(style.opacity)>0, fills:Math.abs(r.left)<2 && Math.abs(r.top)<2 && Math.abs(r.right-innerWidth)<2 && Math.abs(r.bottom-innerHeight)<2, hit:!!hit && s.contains(hit), hitElement:hit?.outerHTML.slice(0,200)} })()`);
   await exit();
   return result.presentation==='expanded' && result.visible && result.fills && result.hit ? true : result;
  });
 }
 await send('Emulation.setDeviceMetricsOverride', { width:1440, height:1000, deviceScaleFactor:1, mobile:false });
 await test('expanded fills viewport and retains taskbar', async () => { await enter(); return ev(`(() => { const s=document.querySelector('[data-vdesktop-surface]').getBoundingClientRect(), t=document.querySelector('.vdesktop-taskbar').getBoundingClientRect(); return document.querySelector('[data-virtual-desktop]').dataset.presentation==='expanded' && Math.abs(s.width-innerWidth)<2 && Math.abs(s.height-innerHeight)<2 && t.bottom<=innerHeight && t.top>=0 && !document.fullscreenElement; })()`); });
 await test('button exits and restores original focus and scroll', async () => { await exit(); await ev(`window.scrollTo(0,1000)`); await sleep(200); await ev(`window.__dteScroll=scrollY; document.querySelector('[data-vdesktop-expand]').focus({preventScroll:true})`); await enter(); await exit(); return ev(`Math.abs(scrollY-window.__dteScroll)<2 && document.activeElement===document.querySelector('[data-vdesktop-expand]') && document.querySelector('[data-virtual-desktop]').dataset.presentation==='integrated'`); });
 await test('Escape exits expanded mode', async () => { await enter(); await key(); return !(await expanded()); });
 await test('singleton app nodes and terminal input survive repeated transitions', async () => { await ev(`window.__dteNodes=['[data-virtual-desktop]','[data-pet]','[data-disc-player]','[data-terminal-input]'].map(s=>document.querySelector(s)); document.querySelector('[data-terminal-input]').value='dte04-preserved'`); await enter(); await exit(); await enter(); await exit(); return ev(`window.__dteNodes.every((n,i)=>n===document.querySelector(['[data-virtual-desktop]','[data-pet]','[data-disc-player]','[data-terminal-input]'][i])) && document.querySelector('[data-terminal-input]').value==='dte04-preserved' && document.querySelectorAll('[data-virtual-desktop]').length===1 && document.querySelectorAll('[data-pet]').length===1 && document.querySelectorAll('[data-disc-player]').length===1`); });
 await test('transient expansion does not change persisted geometry or perspective', async () => { await ev(`window.__dteStored=[localStorage.getItem('vf-wm-unified'),localStorage.getItem('vf-desktop-perspective-unified')]`); await enter(); await sleep(400); await exit(); await sleep(400); return ev(`JSON.stringify(window.__dteStored)===JSON.stringify([localStorage.getItem('vf-wm-unified'),localStorage.getItem('vf-desktop-perspective-unified')]) && !Object.keys(localStorage).some(k=>/fullscreen|expanded/i.test(k))`); });
 await test('maximized window and exact restore geometry survive expansion', async () => { await ev(`window.__dteFrame=document.querySelector('[data-vdesktop-window-for="terminal"]'); window.__dteBounds=['left','top','width','height'].map(k=>window.__dteFrame.style[k])`); await click('[data-vdesktop-maximize="terminal"]'); await enter(); await exit(); const still = await ev(`window.__dteFrame.classList.contains('is-maximized')`); await click('[data-vdesktop-maximize="terminal"]'); return still && await ev(`!window.__dteFrame.classList.contains('is-maximized') && JSON.stringify(window.__dteBounds)===JSON.stringify(['left','top','width','height'].map(k=>window.__dteFrame.style[k]))`); });
 await test('minimized window remains minimized after expansion', async () => { await click('[data-vdesktop-minimize="terminal"]'); await enter(); await exit(); const minimized=await ev(`document.querySelector('[data-vdesktop-window-for="terminal"]').hidden && document.querySelector('[data-vdesktop-task="terminal"]').classList.contains('is-minimized')`); await click('[data-vdesktop-task="terminal"]'); return minimized; });
 for (const [name, button, panel] of [['menu','[data-vdesktop-menu-btn]','[data-vdesktop-menu]'],['calendar','[data-tray-clock-btn]','[data-tray-calendar-panel]'],['volume','[data-tray-volume-btn]','[data-tray-volume-panel]']]) {
  await test(`${name} opens in expanded mode; first Escape closes panel only`, async () => { if (!(await expanded())) await enter(); await click(button); const open = await ev(`!document.querySelector(${JSON.stringify(panel)}).hidden`); await key(); return open && await expanded() && await ev(`document.querySelector(${JSON.stringify(panel)}).hidden`); });
 }
 await test('settings stays a single working node and Escape closes it first', async () => { if (!(await expanded())) await enter(); await ev(`window.__dteSettings=document.querySelector('[data-settings]')`); await click('[data-vdesktop-task-settings]'); await click('[data-settings-launcher]'); const open=await ev(`document.querySelector('[data-settings-panel]').classList.contains('is-open')`); await key(); return open && await expanded() && await ev(`!document.querySelector('[data-settings-panel]').classList.contains('is-open') && document.querySelector('[data-settings]')===window.__dteSettings && document.querySelectorAll('[data-settings]').length===1`); });
 await test('mobile portrait and landscape keep surface and taskbar in viewport', async () => { if (!(await expanded())) await enter(); for (const [width,height] of [[390,844],[844,390]]) { await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true}); await sleep(400); if (!(await ev(`(() => {const s=document.querySelector('[data-vdesktop-surface]').getBoundingClientRect(), t=document.querySelector('.vdesktop-taskbar').getBoundingClientRect(); return Math.abs(s.width-innerWidth)<2 && Math.abs(s.height-innerHeight)<2 && t.bottom<=innerHeight && t.top>=0})()`))) return false; } return true; });
 await send('Emulation.setDeviceMetricsOverride', { width:1440, height:1000, deviceScaleFactor:1, mobile:false });
 await test('reload never restores expanded mode', async () => { if (!(await expanded())) await enter(); await navigate('/'); return !(await expanded()) && await ev(`document.querySelector('[data-virtual-desktop]').dataset.perspective==='virtual'`); });
 await test('resize while expanded does not overwrite integrated geometry', async () => { await ev(`window.__dteGeometry=localStorage.getItem('vf-wm-unified')`); await enter(); await send('Emulation.setDeviceMetricsOverride',{width:900,height:700,deviceScaleFactor:1,mobile:false}); await sleep(400); await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false}); await sleep(400); await exit(); await sleep(400); return ev(`localStorage.getItem('vf-wm-unified')===window.__dteGeometry`); });
 await test('maximized restore and persisted geometry survive viewport resize and another window action', async () => { await ev(`window.__normal=['left','top','width','height'].map(k=>document.querySelector('[data-vdesktop-window-for="terminal"]').style[k])`); await click('[data-vdesktop-maximize="terminal"]'); await ev(`window.__savedTerminal=JSON.parse(localStorage.getItem('vf-wm-unified')).terminal`); await enter(); await send('Emulation.setDeviceMetricsOverride',{width:900,height:700,deviceScaleFactor:1,mobile:false}); await sleep(400); await click('[data-vdesktop-task="pet"]'); const safe=await ev(`JSON.stringify(JSON.parse(localStorage.getItem('vf-wm-unified')).terminal)===JSON.stringify(window.__savedTerminal)`); await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false}); await sleep(400); await exit(); const max=await ev(`document.querySelector('[data-vdesktop-window-for="terminal"]').classList.contains('is-maximized')`); await click('[data-vdesktop-maximize="terminal"]'); return safe && max && await ev(`JSON.stringify(window.__normal)===JSON.stringify(['left','top','width','height'].map(k=>document.querySelector('[data-vdesktop-window-for="terminal"]').style[k]))`); });
 await test('mobile settings Escape preserves expanded scroll lock and exit restores scroll', async () => { await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true}); await sleep(400); await ev(`window.scrollTo(0,1000)`); await sleep(200); await ev(`window.__beforeSettingsScroll=scrollY`); await enter(); await click('[data-vdesktop-task-settings]'); await click('[data-settings-launcher]'); const open=await ev(`document.querySelector('[data-settings-panel]').classList.contains('is-open')`); await key(); const locked=await ev(`document.body.style.overflow==='hidden' && !document.querySelector('[data-settings-panel]').classList.contains('is-open')`); const still=await expanded(); await exit(); const restored=await ev(`Math.abs(scrollY-window.__beforeSettingsScroll)<2`); await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false}); return open && locked && still && restored; });
 await test('English integrated mobile taskbar stays inside 320px and expansion is keyboard reachable', async () => { await send('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:true}); await navigate('/en/'); const result=await ev(`(() => {const s=document.querySelector('[data-vdesktop-surface]').getBoundingClientRect(), b=document.querySelector('[data-vdesktop-task-settings]').getBoundingClientRect(), e=document.querySelector('[data-vdesktop-expand]'); e.focus(); const r=e.getBoundingClientRect(); return document.documentElement.scrollWidth<=innerWidth && s.right<=innerWidth && b.right<=s.right && b.left>=s.left && document.activeElement===e && r.left>=s.left && r.right<=s.right})()`); await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false}); await navigate('/'); return result; });
 await test('expanded surface is painted and receives a real pointer above page at 575x354', async () => { await send('Emulation.setDeviceMetricsOverride',{width:575,height:354,deviceScaleFactor:1,mobile:false}); await ev(`document.querySelector('[data-vdesktop-surface]').scrollIntoView({block:'center',behavior:'instant'})`); await sleep(300); await ev(`window.__hitScroll=scrollY; window.__hitRoot=document.querySelector('[data-virtual-desktop]'); window.__hitParent=window.__hitRoot.parentNode; window.__hitNext=window.__hitRoot.nextSibling`); await enter(); const hit=await ev(`!!document.elementFromPoint(300,180)?.closest('[data-vdesktop-surface]')`); const p=await ev(`(() => {const r=document.querySelector('[data-vdesktop-menu-btn]').getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}})()`); await send('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',clickCount:1}); await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',clickCount:1}); await sleep(200); const opened=await ev(`!document.querySelector('[data-vdesktop-menu]').hidden`); await key(); await click('[data-vdesktop-task-settings]'); await click('[data-settings-launcher]'); const settingsHit=await ev(`(() => {const panel=document.querySelector('[data-settings-panel]'), r=panel.getBoundingClientRect(), x=Math.max(0,Math.min(innerWidth-1,r.left+20)), y=Math.max(0,Math.min(innerHeight-1,r.top+20)); return panel.classList.contains('is-open') && !!document.elementFromPoint(x,y)?.closest('[data-settings-panel]')})()`); await key(); const still=await expanded(); await exit(); const restored=await ev(`Math.abs(scrollY-window.__hitScroll)<2 && window.__hitRoot.parentNode===window.__hitParent && window.__hitRoot.nextSibling===window.__hitNext`); await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false}); return hit && opened && settingsHit && still && restored; });
 await test('reduced motion still permits expansion and exit', async () => { await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]}); await enter(); const active=await expanded(); await exit(); await send('Emulation.setEmulatedMedia',{features:[]}); return active && !(await expanded()); });
 await test('conventional perspective persists on reload', async () => { await click('[data-vdesktop-toggle]'); await navigate('/'); return ev(`document.querySelector('[data-virtual-desktop]').dataset.perspective==='conventional' && !document.querySelector('[data-vdesktop-conventional]').hidden`); });
 await test('without JavaScript the conventional content remains visible', async () => { await send('Emulation.setScriptExecutionDisabled',{value:true}); await navigate('/'); const result=await ev(`document.querySelector('[data-virtual-desktop]').dataset.perspective==='conventional' && !document.querySelector('[data-vdesktop-conventional]').hidden && document.querySelector('[data-vdesktop-surface]').hidden`); await send('Emulation.setScriptExecutionDisabled',{value:false}); return result; });
 await navigate('/en/');
 await test('English expanded action has an accessible name', async () => ev(`!!document.querySelector('[data-vdesktop-expand]')?.getAttribute('aria-label')`));
 await test('no browser console errors', async () => errors.length === 0 || errors.slice(0,3));
 console.log(`Summary: ${passed} passed, ${failed} failed.`);
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 try { server.close(); } catch {}
 await rm(profile, { recursive:true, force:true }).catch(() => {});
}
process.exit(failed ? 1 : 0);
