// DTE04 cross-application lifecycle checks against a prebuilt site.
// node frontend/scripts/check-dte04-lifecycle-browser.mjs /absolute/path/to/dist
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

if (!process.argv[2]) throw Error('Provide an absolute prebuilt dist directory');
const dist=resolve(process.argv[2]), profile=await mkdtemp(join(tmpdir(),'dte04-lifecycle-'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon'};
const server=createServer(async(req,res)=>{try{let p=resolve(dist,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p!==dist&&!p.startsWith(dist+'/'))throw Error('invalid path');if((await stat(p)).isDirectory())p=join(p,'index.html');res.setHeader('content-type',mime[extname(p)]||'application/octet-stream');res.end(await readFile(p));}catch{res.statusCode=404;res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`;
const chrome=spawn('/usr/bin/google-chrome-stable',['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore'});
let ws,passed=0,failed=0;const errors=[];
try {
 let port;for(let i=0;i<100&&!port;i++){try{port=Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);}catch{await sleep(100);}}
 if(!port)throw Error('Chrome did not expose DevToolsActivePort');
 const pages=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true});});
 let id=0;const pending=new Map();ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.value||a.description).join(' '));});
 const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,{resolve:r,reject:j});ws.send(JSON.stringify({id:n,method,params}));});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const click=async sel=>{await ev(`(() => {const e=document.querySelector(${JSON.stringify(sel)});if(!e)throw Error('missing '+${JSON.stringify(sel)});e.click()})()`);await sleep(50);};
 const pointer=async sel=>{const p=await ev(`(() => {const e=document.querySelector(${JSON.stringify(sel)});if(!e)throw Error('missing '+${JSON.stringify(sel)});e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return {x,y,hit:!!h&&(e===h||e.contains(h)),hitElement:h?.outerHTML.slice(0,180),inSettings:!!h?.closest('[data-settings]'),target:e.outerHTML.slice(0,160)};})()`);if(!p.hit)throw Error('pointer not hit-testable '+JSON.stringify(p));await send('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',clickCount:1});await sleep(200);};
 const key=async(key,code,n)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:n});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:n});};
 const test=async(name,fn)=>{try{const result=await fn();if(result!==true)throw Error(JSON.stringify(result));console.log('PASS '+name);passed++;}catch(e){console.log('FAIL '+name+' — '+e.message);failed++;}};
 const command=async value=>ev(`document.querySelector('[data-terminal-input]').value=${JSON.stringify(value)};document.querySelector('[data-terminal-form]').requestSubmit()`);
 const snapshot=()=>ev(`(() => {const $=s=>document.querySelector(s);return {prompt:$('[data-terminal-prompt]').textContent,input:$('[data-terminal-input]').value,output:$('[data-terminal-output]').textContent,fastfetch:$('[data-fastfetch-block]')?.textContent,crumbs:$('[data-explorer-crumbs]').textContent,path:$('[data-md-path]').textContent,viewerMode:$('[data-md-mode][aria-pressed="true"]')?.dataset.mdMode,viewer:$('[data-md-source]').textContent,back:$('[data-explorer-back]').disabled,forward:$('[data-explorer-forward]').disabled,pet:$('[data-pet-val="hunger"]').textContent,disc:$('[data-disc-select][aria-pressed="true"]')?.textContent.trim(),seek:$('[data-disc-seek]').value,playing:$('[data-disc-action="toggle"]').getAttribute('aria-pressed'),volume:$('[data-tray-volume-range]').value,theme:document.documentElement.dataset.theme,calendar:$('[data-tray-cal-title]').textContent,clock:$('[data-tray-time]').textContent};})()`);
 await send('Page.enable');await send('Runtime.enable');
 // Count browser API registrations, not private application state. Intervals are
 // counted while active; timeout/RAF churn is intentionally not inferred.
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`(() => {let adds=0,audio=0;const intervals=new Set(),add=EventTarget.prototype.addEventListener,si=window.setInterval,ci=window.clearInterval;EventTarget.prototype.addEventListener=function(...a){adds++;return add.apply(this,a)};window.setInterval=function(...a){const id=si.apply(this,a);intervals.add(id);return id};window.clearInterval=function(id){intervals.delete(id);return ci.call(this,id)};for(const name of ['AudioContext','webkitAudioContext']){const C=window[name];if(C)window[name]=new Proxy(C,{construct(target,args,newTarget){audio++;return Reflect.construct(target,args,newTarget)}})}window.__dteApiCounts=()=>({adds,intervals:intervals.size,audio});})()`});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:base+'/'});await sleep(1400);
 await test('baseline cross-app setup is observable',async()=>{
  await click('[data-vdesktop-open="explorer"]');await click('[data-explorer-row][data-path="/home/manchax17/projects"] [data-explorer-open]');await click('[data-explorer-row][data-path="/home/manchax17/projects/groundsafe-analytics.md"] [data-explorer-open]');await click('[data-md-mode="source"]');
  await command('cd projects');await command('fastfetch');await ev(`document.querySelector('[data-terminal-input]').value='pending draft'`);
  await click('[data-vdesktop-open="disc"]');await click('[data-disc-select="1"]');await ev(`(()=>{const e=document.querySelector('[data-disc-seek]');e.value='35';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  await click('[data-disc-action="toggle"]');await click('[data-vdesktop-minimize="disc"]');await click('[data-pet-action="feed"]');
  await ev(`(()=>{const e=document.querySelector('[data-tray-volume-range]');e.value='37';e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  await ev(`(()=>{const e=document.querySelector('[data-theme-select]');e.value='dark';e.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  await click('[data-tray-clock-btn]');await click('[data-tray-cal-next]');await click('[data-tray-clock-btn]');
  await ev(`window.__lifecycleNodes=['[data-virtual-desktop]','[data-terminal-app]','[data-file-explorer]','[data-markdown-viewer]','[data-pet]','[data-disc-player]','[data-settings]'].map(s=>document.querySelector(s))`);
  const s=await snapshot();return s.prompt.includes('projects')&&s.input==='pending draft'&&!!s.fastfetch&&s.path.endsWith('/projects/groundsafe-analytics.md')&&s.crumbs.includes('projects')&&s.viewerMode==='source'&&s.seek==='35'&&s.playing==='true'&&s.volume==='37'&&s.theme==='dark'&&!!s.calendar&&!!s.clock&&await ev(`__lifecycleNodes.every(Boolean)`) ? true : s;
 });
 await ev(`document.querySelector('[data-virtual-desktop]').scrollIntoView({block:'center',behavior:'instant'})`);await sleep(1200);const before=await snapshot();const counts=await ev(`__dteApiCounts()`); // let IO-driven intervals (tray/codec) settle before counting
 await test('three real fullscreen and CSS-expanded round trips preserve public app state',async()=>{
  for(let i=0;i<3;i++){
   await pointer('[data-vdesktop-fullscreen]');const native=await ev(`document.fullscreenElement===document.querySelector('[data-virtual-desktop]') && document.querySelector('[data-virtual-desktop]').dataset.presentation==='fullscreen'`);if(!native)throw Error('real native desktop fullscreen not entered on cycle '+i);
   await pointer('[data-vdesktop-exit-expanded]');await click('[data-vdesktop-expand]');const expanded=await ev(`!document.fullscreenElement && document.querySelector('[data-virtual-desktop]').dataset.presentation==='expanded'`);if(!expanded)throw Error('CSS expansion not entered on cycle '+i);await click('[data-vdesktop-exit-expanded]');
  }
  const after=await snapshot();const stable=Object.keys(before).filter(k=>k!=='clock').every(k=>JSON.stringify(before[k])===JSON.stringify(after[k]));return stable&&!!after.clock ? true : {before,after};
 });
 await test('single public application nodes survive and are not duplicated',async()=>ev(`(() => {const selectors=['[data-virtual-desktop]','[data-terminal-app]','[data-file-explorer]','[data-markdown-viewer]','[data-pet]','[data-disc-player]','[data-settings]'];return selectors.every((s,i)=>document.querySelectorAll(s).length===1&&document.querySelector(s)===__lifecycleNodes[i])})()`));
 await test('repeated transitions do not add listeners, active intervals or AudioContexts',async()=>{const after=await ev(`__dteApiCounts()`);return JSON.stringify(counts)===JSON.stringify(after) ? true : {before:counts,after};});
 await test('terminal history and cwd still work after transitions',async()=>{await ev(`document.querySelector('[data-terminal-input]').focus()`);await key('ArrowUp','ArrowUp',38);return ev(`document.querySelector('[data-terminal-input]').value==='fastfetch' && document.querySelector('[data-terminal-prompt]').textContent.includes('projects') && !!document.querySelector('[data-fastfetch-block]')`);});
 await test('explorer back and forward history remains functional',async()=>{await click('[data-explorer-back]');const a=await ev(`({crumbs:document.querySelector('[data-explorer-crumbs]').textContent,forward:document.querySelector('[data-explorer-forward]').disabled})`);await click('[data-explorer-forward]');const b=await ev(`({crumbs:document.querySelector('[data-explorer-crumbs]').textContent,back:document.querySelector('[data-explorer-back]').disabled})`);return !a.forward && b.crumbs.includes('projects')&&!b.back ? true : {a,b};});
 await test('minimized playing disc stays at its selected progress through both modes and can pause',async()=>{const a=await snapshot();await click('[data-vdesktop-task="disc"]');await click('[data-disc-action="toggle"]');const b=await snapshot();return a.seek==='35'&&a.playing==='true'&&b.seek==='35'&&b.playing==='false'&&a.disc===b.disc ? true : {a,b};});
 await test('tray clock and calendar remain functional and theme/audio controls retain values',async()=>{await click('[data-tray-clock-btn]');const a=await snapshot();await click('[data-tray-cal-next]');const b=await snapshot();await click('[data-tray-clock-btn]');return !!a.clock&&a.calendar===before.calendar&&b.calendar!==a.calendar&&a.theme==='dark'&&a.volume==='37' ? true : {a,b};});
 // Exercise actual pointer geometry edits, not synthetic application events.
 const bounds=app=>ev(`(() => {const e=document.querySelector('[data-vdesktop-window-for="${app}"]');return ['left','top','width','height'].map(k=>e.style[k])})()`);
 const drag=async(sel,dx,dy)=>{const p=await ev(`(() => {const e=document.querySelector(${JSON.stringify(sel)}),r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);if(!h||!(h===e||e.contains(h)))throw Error('handle not hit-testable');return {x,y}})()`);await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:p.x,y:p.y});await send('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',buttons:1,clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:p.x+dx,y:p.y+dy,button:'left',buttons:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x+dx,y:p.y+dy,button:'left',buttons:0,clickCount:1});await sleep(250);};
 for(const mode of ['expanded','fullscreen']) await test(`${mode} preserves explicit drag and resize, untouched geometry and window state after reload`,async()=>{
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:base+'/'});await sleep(1400);
  await click('[data-vdesktop-open="terminal"]');await click('[data-vdesktop-open="explorer"]');await click('[data-vdesktop-open="disc"]');await click('[data-vdesktop-minimize="disc"]');
  const untouched=await bounds('explorer');await pointer(mode==='fullscreen'?'[data-vdesktop-fullscreen]':'[data-vdesktop-expand]');
  if(!await ev(`document.querySelector('[data-virtual-desktop]').dataset.presentation===${JSON.stringify(mode)} && ${mode==='fullscreen'?"document.fullscreenElement===document.querySelector('[data-virtual-desktop]')":"!document.fullscreenElement"}`))throw Error('requested presentation not entered');
  await click('[data-vdesktop-task="terminal"]');const before=await bounds('terminal');
  await drag('[data-vdesktop-window-for="terminal"] [data-vdesktop-drag-handle]',30,20);await drag('[data-vdesktop-resize="terminal"]',-40,-30);const edited=await bounds('terminal');
  if(JSON.stringify(before)===JSON.stringify(edited)||before[0]===edited[0]||before[2]===edited[2])throw Error('pointer edits did not change position and size '+JSON.stringify({before,edited}));
  await click('[data-vdesktop-maximize="terminal"]');await pointer('[data-vdesktop-exit-expanded]');
  const state=await ev(`(() => {const t=document.querySelector('[data-vdesktop-window-for="terminal"]'),e=document.querySelector('[data-vdesktop-window-for="explorer"]'),d=document.querySelector('[data-vdesktop-window-for="disc"]');return {max:t.classList.contains('is-maximized'),min:d.hidden,z:+t.style.zIndex>+e.style.zIndex}})()`);
  await click('[data-vdesktop-maximize="terminal"]');const restored=await bounds('terminal'),other=await bounds('explorer');
  await send('Page.navigate',{url:base+'/'});await sleep(1400);const reloaded=await bounds('terminal'),otherReloaded=await bounds('explorer');
  const after=await ev(`({min:document.querySelector('[data-vdesktop-window-for="disc"]').hidden,z:+document.querySelector('[data-vdesktop-window-for="terminal"]').style.zIndex>+document.querySelector('[data-vdesktop-window-for="explorer"]').style.zIndex})`);
  return state.max&&state.min&&state.z&&after.min&&after.z&&JSON.stringify(restored)===JSON.stringify(edited)&&JSON.stringify(reloaded)===JSON.stringify(restored)&&JSON.stringify(other)===JSON.stringify(untouched)&&JSON.stringify(otherReloaded)===JSON.stringify(untouched) ? true : {before,edited,restored,reloaded,untouched,other,otherReloaded,state,after};
 });
 await test('native fullscreen viewport-only resize preserves integrated geometry after reload',async()=>{
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:base+'/'});await sleep(1400);
  await click('[data-vdesktop-open="terminal"]');await click('[data-vdesktop-open="explorer"]');const before=[await bounds('terminal'),await bounds('explorer')];
  await pointer('[data-vdesktop-fullscreen]');if(!await ev(`document.fullscreenElement===document.querySelector('[data-virtual-desktop]') && document.querySelector('[data-virtual-desktop]').dataset.presentation==='fullscreen'`))throw Error('native fullscreen not entered');
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:354,deviceScaleFactor:1,mobile:false});await sleep(400);const clamped=await bounds('terminal');if(parseFloat(clamped[2])>=parseFloat(before[0][2]))throw Error('viewport resize did not clamp window '+JSON.stringify({before,clamped}));await click('[data-vdesktop-task="terminal"]');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await sleep(400);await pointer('[data-vdesktop-exit-expanded]');
  const exited=[await bounds('terminal'),await bounds('explorer')];await send('Page.navigate',{url:base+'/'});await sleep(1400);const reloaded=[await bounds('terminal'),await bounds('explorer')];
  return JSON.stringify(before)===JSON.stringify(exited)&&JSON.stringify(before)===JSON.stringify(reloaded) ? true : {before,exited,reloaded};
 });
 for(const [width,height] of [[1440,900],[390,844]]) for(const mode of ['expanded','fullscreen']) {
  await test(`${mode} ${width}px maximized close, settings, tray and taskbar receive trusted pointers`,async()=>{
   await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<500});await send('Page.navigate',{url:base+'/'});await sleep(1400);
   await ev(`window.__clickTrace=[];for(const type of ['pointerdown','pointerup','click'])document.addEventListener(type,e=>window.__clickTrace.push({type,target:e.target.outerHTML.slice(0,180),button:e.target.closest('button')?.outerHTML.slice(0,120),x:e.clientX,y:e.clientY,trusted:e.isTrusted}),true)`);
   if(await ev(`document.querySelector('[data-virtual-desktop]').dataset.perspective!=='virtual'`))await click('[data-vdesktop-toggle]');
   await ev(`window.__gearIdentity=document.querySelector('[data-settings-button]');window.__settingsIdentity=document.querySelector('[data-settings]')`);
   await click('[data-vdesktop-open="terminal"]');
   if(!await ev(`document.querySelector('[data-vdesktop-window-for="terminal"]').classList.contains('is-maximized')`))await click('[data-vdesktop-maximize="terminal"]');
   await pointer(mode==='fullscreen'?'[data-vdesktop-fullscreen]':'[data-vdesktop-expand]');
   const entered=await ev(`document.querySelector('[data-virtual-desktop]').dataset.presentation===${JSON.stringify(mode)} && ${mode==='fullscreen'?"document.fullscreenElement===document.querySelector('[data-virtual-desktop]')":"!document.fullscreenElement"}`);
   if(!entered)throw Error('mode did not activate '+JSON.stringify(await ev(`({presentation:document.querySelector('[data-virtual-desktop]').dataset.presentation,owner:document.fullscreenElement?.outerHTML.slice(0,120)||null,trace:window.__clickTrace})`)));
   await pointer('[data-vdesktop-close="terminal"]');
   if(!await ev(`document.querySelector('[data-vdesktop-window-for="terminal"]').hidden`))throw Error('trusted close did not close terminal');
   await pointer('[data-vdesktop-menu-btn]');if(!await ev(`!document.querySelector('[data-vdesktop-menu]').hidden`))throw Error('menu did not open');await pointer('[data-vdesktop-menu-btn]');
   await pointer('[data-tray-clock-btn]');if(!await ev(`!document.querySelector('[data-tray-calendar-panel]').hidden`))throw Error('calendar did not open');await pointer('[data-tray-clock-btn]');
   // DTE06: tray volume button is hidden at <=36rem (still in Settings); only pointer-test it when visible.
   if(await ev(`getComputedStyle(document.querySelector('[data-tray-volume-btn]')).display!=='none'`)){await pointer('[data-tray-volume-btn]');if(!await ev(`!document.querySelector('[data-tray-volume-panel]').hidden`))throw Error('volume did not open');await pointer('[data-tray-volume-btn]');}
   const app=await ev(`(() => {const e=document.querySelector('[data-vdesktop-task="pet"]');e.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});const r=e.getBoundingClientRect(), p=e.parentElement.getBoundingClientRect();return {left:r.left,right:r.right,clipLeft:p.left,clipRight:p.right}})()`);
   if(app.left<app.clipLeft-1||app.right>app.clipRight+1)throw Error('task clipped after scroll '+JSON.stringify(app));
   await pointer('[data-vdesktop-task="pet"]');
   await pointer('[data-vdesktop-task-settings]');
   if(!await ev(`document.querySelector('[data-settings-panel]').classList.contains('is-open')`))throw Error('settings panel did not open');
   await key('Escape','Escape',27);if(await ev(`document.querySelector('[data-settings-panel]').classList.contains('is-open')`))throw Error('settings panel did not close');
   if(!await ev(`document.activeElement===document.querySelector('[data-settings-button]') || document.activeElement===document.querySelector('[data-settings-launcher]') || document.activeElement===document.querySelector('[data-vdesktop-task-settings]')`))throw Error('settings focus not returned to desktop launcher');
   await pointer('[data-vdesktop-exit-expanded]');
   const restored=await ev(`!document.fullscreenElement && document.querySelector('[data-virtual-desktop]').dataset.presentation==='integrated' && document.querySelector('[data-settings]')===window.__settingsIdentity && document.querySelector('[data-settings-button]')===window.__gearIdentity`);
   await pointer('[data-settings-button]');const normalGear=await ev(`document.querySelector('[data-settings-panel]').classList.contains('is-open')`);await key('Escape','Escape',27);
   return restored && normalGear;

  });
 }
 for(const width of [390,320]) for(const mode of ['expanded','fullscreen']) await test(`${mode} ${width}px task can be fully scrolled into view`,async()=>{
  await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});await send('Page.navigate',{url:base+'/'});await sleep(1400);
  await ev(`window.__clickTrace=[];for(const type of ['pointerdown','pointerup','click'])document.addEventListener(type,e=>window.__clickTrace.push({type,target:e.target.outerHTML.slice(0,180),button:e.target.closest('button')?.outerHTML.slice(0,120),x:e.clientX,y:e.clientY,trusted:e.isTrusted}),true)`);
  if(await ev(`document.querySelector('[data-virtual-desktop]').dataset.perspective!=='virtual'`))await click('[data-vdesktop-toggle]');
  await pointer(mode==='fullscreen'?'[data-vdesktop-fullscreen]':'[data-vdesktop-expand]');
  const actual=await ev(`({presentation:document.querySelector('[data-virtual-desktop]').dataset.presentation,trace:window.__clickTrace})`);
  if(actual.presentation!==mode)throw Error('mode did not activate '+JSON.stringify(actual));
  const bounds=await ev(`(() => {const e=document.querySelector('[data-vdesktop-task="pet"]');e.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});const r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return {left:r.left,right:r.right,clipLeft:p.left,clipRight:p.right}})()`);
  if(bounds.left<bounds.clipLeft-1||bounds.right>bounds.clipRight+1)throw Error('task clipped after scroll '+JSON.stringify(bounds));
  await pointer('[data-vdesktop-task="pet"]');await pointer('[data-vdesktop-exit-expanded]');return true;
 });
 await test('no browser console errors',async()=>errors.length===0?true:errors);
 console.log(`Summary: ${passed} passed, ${failed} failed. Native entry/exit used trusted CDP pointer; other setup used DOM actions. Audible output, physical touch, timeout/RAF growth and physical Escape not verified.`);
} finally {
 try{ws?.close();}catch{}
 chrome.kill('SIGTERM');
 await new Promise(resolve=>{if(chrome.exitCode!==null||chrome.signalCode!==null)resolve();else chrome.once('exit',resolve);});
 await new Promise(resolve=>server.close(resolve));
 await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
}
process.exit(failed?1:0);
