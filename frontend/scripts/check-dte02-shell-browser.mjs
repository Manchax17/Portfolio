// Public DTE02 shell checks against an independently built static site.
// Run: node frontend/scripts/check-dte02-shell-browser.mjs /absolute/path/to/dist
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

if (!process.argv[2]) throw Error('Provide the absolute path to a prebuilt dist directory');
const dist = resolve(process.argv[2]);
const profile = await mkdtemp(join(tmpdir(), 'dte02-chrome-'));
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
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a=>a.value || a.description).join(' '));
 });
 const send = (method,params={}) => new Promise((resolve,reject) => { const n=++id; pending.set(n,{resolve,reject}); ws.send(JSON.stringify({id:n,method,params})); });
 const ev = async expression => { const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails) throw Error(r.exceptionDetails.text); return r.result.value; };
 const click = async selector => { await ev(`document.querySelector(${JSON.stringify(selector)}).click()`); await sleep(100); };
 const key = async (key,code,n) => { await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:n}); await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:n}); };
 const test = async (name,fn) => { try { const result=await fn(); if(result !== true) throw Error(JSON.stringify(result)); console.log(`PASS ${name}`); passed++; } catch(e) { console.log(`FAIL ${name} — ${e.message}`); failed++; } };
 await send('Page.enable'); await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:base+'/'}); await sleep(1600);
 await test('single unified desktop and app nodes',()=>ev(`document.querySelectorAll('[data-virtual-desktop]').length===1 && document.querySelectorAll('[data-terminal-app]').length===1 && document.querySelectorAll('[data-markdown-viewer]').length===1`));
 await send('Emulation.setDeviceMetricsOverride',{width:956,height:749,deviceScaleFactor:1,mobile:false});
 await ev(`document.querySelector('[data-vdesktop-surface]').scrollIntoView({block:'center'})`); await sleep(300);
 await test('initial windows remain above operable taskbar',()=>ev(`(() => { const bar=document.querySelector('.vdesktop-taskbar').getBoundingClientRect(); const ws=document.querySelector('[data-vdesktop-windows]').getBoundingClientRect(); const wins=[...document.querySelectorAll('[data-vdesktop-window-for]:not([hidden])')].map(e=>({id:e.dataset.vdesktopWindowFor,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom})); const buttons=[...document.querySelectorAll('[data-vdesktop-menu-btn], [data-vdesktop-task]')].map(e=>{ const r=e.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2; if(x<bar.left || x>bar.right || x<0 || x>innerWidth || y<0 || y>innerHeight) return null; const hit=document.elementFromPoint(x,y); return {id:e.dataset.vdesktopTask || 'menu',hit:!!hit && e.contains(hit)}; }).filter(Boolean); return wins.every(w=>w.bottom<=ws.bottom+1 && w.bottom<=bar.top+1) && buttons.every(b=>b.hit) ? true : {workspace:{top:ws.top,bottom:ws.bottom},taskbar:{top:bar.top,bottom:bar.bottom},windows:wins,buttons}; })()`));
 await test('desktop shortcuts are reachable after minimizing initial windows',async()=>{ for(const id of ['editor','terminal','pet']) await click(`[data-vdesktop-minimize="${id}"]`); await ev(`document.querySelector('[data-vdesktop-shortcut="about"] button').scrollIntoView({block:'center',behavior:'instant'})`); return ev(`(() => { const e=document.querySelector('[data-vdesktop-shortcut="about"] button'); const r=e.getBoundingClientRect(); const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return hit && e.contains(hit) ? true : {rect:{left:r.left,right:r.right,top:r.top,bottom:r.bottom}, hit:hit?.outerHTML.slice(0,200) || null}; })()`); });
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false}); await send('Page.reload'); await sleep(1600);
 await test('desktop icons form vertical columns on the floating window workspace',()=>ev(`(() => { const icons=[...document.querySelector('.vdesktop-icons').children].map(e=>e.getBoundingClientRect()); const workspace=document.querySelector('[data-vdesktop-windows]').getBoundingClientRect(); return icons.length>2 && Math.abs(icons[0].left-icons[1].left)<4 && icons[1].top>icons[0].top && icons[0].top>=workspace.top && icons[0].bottom<=workspace.bottom; })()`));
 await test('document icons show real file names',()=>ev(`['about.md','trayectoria.md','technologies.md'].every((name,i)=>document.querySelectorAll('[data-vdesktop-shortcut] .vd-icon-label')[i+1]?.textContent.trim()===name)`));
 await test('light and dark use distinct SVG wallpaper without screenshot URLs (DTE02-R2b)',()=>ev(`(() => { const root=document.documentElement; const old=root.getAttribute('data-theme'); const oldScheme=root.style.colorScheme; const stop=()=>getComputedStyle(document.querySelector('.wp-sky1')).stopColor; root.setAttribute('data-theme','light'); root.style.colorScheme='light'; const light=stop(); root.setAttribute('data-theme','dark'); root.style.colorScheme='dark'; const dark=stop(); root.style.colorScheme=oldScheme; if(old===null) root.removeAttribute('data-theme'); else root.setAttribute('data-theme',old); const labelBg=getComputedStyle(document.querySelector('.vd-icon-label')).backgroundColor; return !!document.querySelector('.vdesktop-wallpaper') && light!==dark && labelBg==='rgba(0, 0, 0, 0)'; })()`));
 await test('settings has one functional taskbar control and one menu entry',async()=>{ const unique=await ev(`document.querySelectorAll('[data-vdesktop-task="settings"], [data-vdesktop-task-settings]').length===1 && document.querySelectorAll('[data-vdesktop-menu-item="settings"]').length===1`); await click('[data-vdesktop-task-settings]'); const panelOpen=await ev(`document.querySelector('[data-settings-panel]').classList.contains('is-open')`); await key('Escape','Escape',27); return unique && panelOpen && await ev(`!document.querySelector('[data-settings-panel]').classList.contains('is-open')`); });
 await test('settings launcher opens the existing settings panel (conventional)',async()=>{ await click('[data-vdesktop-toggle]'); await click('[data-settings-launcher]'); const opened=await ev(`document.querySelector('[data-settings-panel]').classList.contains('is-open') && document.querySelector('[data-settings-button]').getAttribute('aria-expanded')==='true'`); await click('[data-settings-close]'); const closed=await ev(`!document.querySelector('[data-settings-panel]').classList.contains('is-open')`); await click('[data-vdesktop-toggle]'); return opened && closed; });
 await test('menu opens from trigger and focuses first item',async()=>{ await click('[data-vdesktop-menu-btn]'); return ev(`!document.querySelector('[data-vdesktop-menu]').hidden && document.querySelector('[data-vdesktop-menu-btn]').getAttribute('aria-expanded')==='true' && document.activeElement.matches('[data-vdesktop-menu-item]')`); });
 await test('menu contains each registered app once',()=>ev(`(() => { const ids=[...document.querySelectorAll('[data-vdesktop-menu-item]')].map(e=>e.dataset.vdesktopMenuItem); return ids.length===7 && ['editor','terminal','explorer','viewer','pet','disc','settings'].every(id=>ids.filter(x=>x===id).length===1); })()`));
 await test('menu arrow keys move and wrap focus',async()=>{ await key('ArrowUp','ArrowUp',38); const last=await ev(`document.activeElement.matches('[data-vdesktop-menu-item="settings"]')`); await key('ArrowDown','ArrowDown',40); return last && await ev(`document.activeElement.matches('[data-vdesktop-menu-item="editor"]')`); });
 await test('Escape closes menu and restores trigger focus',async()=>{ await key('Escape','Escape',27); return ev(`document.querySelector('[data-vdesktop-menu]').hidden && document.activeElement.matches('[data-vdesktop-menu-btn]')`); });
 await test('outside click closes menu',async()=>{ await click('[data-vdesktop-menu-btn]'); const opened=await ev(`!document.querySelector('[data-vdesktop-menu]').hidden`); await click('[data-vdesktop-surface]'); return opened && await ev(`document.querySelector('[data-vdesktop-menu]').hidden`); });
 await test('Tab leaves menu without trapping focus',async()=>{ await click('[data-vdesktop-menu-btn]'); const opened=await ev(`!document.querySelector('[data-vdesktop-menu]').hidden`); await key('Tab','Tab',9); await sleep(200); return opened && await ev(`document.querySelector('[data-vdesktop-menu]').hidden && !document.querySelector('[data-vdesktop-menu]').contains(document.activeElement)`); });
 await test('Escape from trigger closes and restores trigger focus',async()=>{ await click('[data-vdesktop-menu-btn]'); await ev(`document.querySelector('[data-vdesktop-menu-btn]').focus()`); await key('Escape','Escape',27); return ev(`document.querySelector('[data-vdesktop-menu]').hidden && document.activeElement.matches('[data-vdesktop-menu-btn]')`); });
 await test('mobile taskbar is a single row (no wrap)',async()=>{ await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true}); await sleep(400); const r=await ev(`(() => { const bar=document.querySelector('.vdesktop-taskbar').getBoundingClientRect(); const st=getComputedStyle(document.querySelector('.vdesktop-taskbar')); return {h:bar.height, wrap:st.flexWrap}; })()`); await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false}); return r.h <= 64 && r.wrap === 'nowrap'; });
 await test('menu selection opens app and closes menu',async()=>{ if(await ev(`document.querySelector('[data-vdesktop-menu]').hidden`)) await click('[data-vdesktop-menu-btn]'); await click('[data-vdesktop-menu-item="disc"]'); return ev(`document.querySelector('[data-vdesktop-menu]').hidden && !document.querySelector('[data-vdesktop-window-for="disc"]').hidden`); });
 await test('document shortcuts reuse one viewer task without selecting all shortcuts',async()=>{ await click('[data-vdesktop-shortcut="about"] button'); return ev(`document.querySelector('[data-md-name]').textContent==='about.md' && document.querySelectorAll('[data-vdesktop-task="viewer"]').length===1 && document.querySelectorAll('[data-vdesktop-shortcut] [aria-pressed="true"]').length<=1`); });
 await test('taskbar distinguishes active, minimized and closed',async()=>{ await click('[data-vdesktop-task="terminal"]'); const active=await ev(`document.querySelector('[data-vdesktop-task="terminal"]').getAttribute('aria-pressed')==='true'`); await click('[data-vdesktop-minimize="terminal"]'); const minimized=await ev(`document.querySelector('[data-vdesktop-task="terminal"]').classList.contains('is-minimized')`); await click('[data-vdesktop-task="terminal"]'); const restored=await ev(`!document.querySelector('[data-vdesktop-window-for="terminal"]').hidden`); await click('[data-vdesktop-close="terminal"]'); const closed=await ev(`document.querySelector('[data-vdesktop-window-for="terminal"]').hidden && !document.querySelector('[data-vdesktop-task="terminal"]').classList.contains('is-minimized') && document.querySelector('[data-vdesktop-task="terminal"]').getAttribute('aria-pressed')==='false'`); return active && minimized && restored && closed; });
 for (const path of ['/', '/en/']) {
  await send('Page.navigate',{url:base+path}); await sleep(1600);
  for (const theme of ['light','dark']) {
   await ev(`document.documentElement.setAttribute('data-theme',${JSON.stringify(theme)})`);
   await test(`${path} ${theme}: desktop icon words do not break midword`,()=>ev(`(() => { const failures=[]; for(const label of document.querySelectorAll('.vdesktop-icons .vd-icon-label')) { const node=label.firstChild; if(!node || node.nodeType!==Node.TEXT_NODE) continue; for(const match of node.textContent.matchAll(/[\\p{L}\\p{N}]+/gu)) { const range=document.createRange(); range.setStart(node,match.index); range.setEnd(node,match.index+match[0].length); const rects=[...range.getClientRects()].filter(r=>r.width>0); if(rects.length>1 || (rects[0] && rects[0].width>label.getBoundingClientRect().width+1)) failures.push({word:match[0],rects:rects.length,label:label.textContent}); } } return failures.length ? failures : true; })()`));
  }
 }
 for (const path of ['/', '/en/']) {
  await send('Page.navigate',{url:base+path}); await sleep(1600);
  for (const width of [320,390]) {
  await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true}); await sleep(200);
  await test(`${path} mobile ${width}: every taskbar action is visible and keyboard reachable`,async()=>{ await ev(`document.querySelector('[data-vdesktop-menu-btn]').scrollIntoView({block:'center',behavior:'instant'}); document.querySelector('[data-vdesktop-menu-btn]').focus()`); const count=await ev(`[...document.querySelectorAll('[data-vdesktop-menu-btn], [data-vdesktop-task], .vdesktop-mode')].filter(e=>e.getClientRects().length>0).length`); let ok=true; let visited=0; for(let step=0; step<count+6 && visited<count; step++){ let visible=false; for(let attempt=0; attempt<13 && !visible; attempt++){ visible=await ev(`(() => { const e=document.activeElement; const r=e.getBoundingClientRect(); const bar=document.querySelector('.vdesktop-taskbar').getBoundingClientRect(); return e.matches('[data-vdesktop-menu-btn], [data-vdesktop-task], .vdesktop-mode') && r.left>=bar.left && r.right<=bar.right+1 && r.top>=bar.top && r.bottom<=bar.bottom+1 && r.left>=0 && r.right<=innerWidth; })()`); if(!visible) await sleep(200); } const counted=await ev(`document.activeElement.matches('[data-vdesktop-menu-btn], [data-vdesktop-task], .vdesktop-mode')`); if(counted){ ok=ok && visible; visited++; } if(visited<count){ await key('Tab','Tab',9); await sleep(600); } } ok=ok && visited===count; const unscrolled=await ev(`document.documentElement.scrollWidth<=innerWidth`); return ok && unscrolled; });
  await test(`mobile ${width}: surface and taskbar controls remain reachable without page overflow`,async()=>{ await ev(`document.querySelector('[data-vdesktop-exit-expanded]:not([hidden])')?.click()`); await sleep(400); await ev(`window.scrollTo(0, window.scrollY)`); for(let attempt=0; attempt<10; attempt++){ const ok=await ev(`(() => { const root=document.querySelector('[data-virtual-desktop]'); const surface=root.querySelector('[data-vdesktop-surface]').getBoundingClientRect(); const menu=root.querySelector('[data-vdesktop-menu-btn]').getBoundingClientRect(); const settings=root.querySelector('[data-vdesktop-task-settings]').getBoundingClientRect(); return document.documentElement.scrollWidth<=${width} && surface.width<=${width} && menu.width>=24 && settings.width>=24 && menu.left>=surface.left && settings.right<=surface.right+1; })()`); if(ok) return true; await sleep(300); } return false; });
  }
 }
 await test('no browser console errors',async()=>errors.length===0 || errors.join(' | '));
 console.log(`Summary: ${passed} passed, ${failed} failed.`);
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 try { server.close(); } catch {}
 await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
process.exit(failed ? 1 : 0);
