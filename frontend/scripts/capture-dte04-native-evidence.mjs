import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

const dist = resolve(process.argv[2]);
const prefix = process.argv[3];
if (!prefix || !/^[a-zA-Z0-9-]+$/.test(prefix)) throw Error('Unique prefix required');
const evidence = resolve('docs/01-ux-design/evidence/dte04-fullscreen');
await mkdir(evidence, {recursive:true});
const profile = await mkdtemp(join(tmpdir(), 'dte04-capture-chrome-'));
console.log('profile: '+profile);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon'};
const server = createServer(async (req,res) => {
 try { let path=resolve(dist,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname)); if(path!==dist && !path.startsWith(dist+'/')) throw Error('invalid path'); if((await stat(path)).isDirectory()) path=join(path,'index.html'); res.setHeader('content-type',mime[extname(path)]||'application/octet-stream'); res.end(await readFile(path)); } catch { res.statusCode=404; res.end('Not found'); }
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const chrome=spawn('/usr/bin/google-chrome-stable',['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--no-default-browser-check','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore'});
let ws;
try {
 let port; for(let i=0;i<100&&!port;i++){try{port=Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);}catch{await sleep(100);}}
 if(!port) throw Error('Chrome did not start');
 const pages=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true});});
 let id=0; const pending=new Map(), errors=[];
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data); if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);} else if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text); else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error') errors.push(m.params.args.map(a=>a.value||a.description).join(' '));});
 const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,{resolve:r,reject:j});ws.send(JSON.stringify({id:n,method,params}));});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const click=async selector=>{const p=await ev(`(() => {const e=document.querySelector(${JSON.stringify(selector)});if(!e) throw Error('missing '+${JSON.stringify(selector)});e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,hit=document.elementFromPoint(x,y);if(!hit||!e.contains(hit))throw Error('not clickable '+${JSON.stringify(selector)}+': '+hit?.outerHTML.slice(0,150));return {x,y};})()`);await send('Input.dispatchMouseEvent',{type:'mouseMoved',...p});await send('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});await sleep(350);};
 const theme=async value=>{await click('[data-settings-button]');await click(`label:has(input[name="settings-theme"][value="${value}"])`);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await sleep(250);};
 const shot=async(name,mode,extra='true')=>{await sleep(400);const state=await ev(`(() => {const root=document.querySelector('[data-virtual-desktop]');return {theme:document.documentElement.dataset.theme,mode:root.dataset.presentation,nativeOwner:document.fullscreenElement===root,otherFullscreen:!!document.fullscreenElement&&document.fullscreenElement!==root,width:innerWidth,height:innerHeight,open:[...document.querySelectorAll('[data-vdesktop-window-for]:not([hidden])')].map(e=>e.dataset.vdesktopWindowFor),maximized:[...document.querySelectorAll('[data-vdesktop-window-for].is-maximized')].map(e=>e.dataset.vdesktopWindowFor),extra:(${extra})};})()`);if(state.mode!==mode||!state.extra||(mode==='fullscreen'&&!state.nativeOwner)||(mode!=='fullscreen'&&state.nativeOwner))throw Error('Unexpected state '+JSON.stringify(state));const r=await send('Page.captureScreenshot',{format:'png'});const path=join(evidence,`${prefix}-${name}.png`);await writeFile(path,Buffer.from(r.data,'base64'),{flag:'wx'});console.log(JSON.stringify({path,...state}));};
 await send('Page.enable');await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/`});await sleep(2000);
 await theme('light');await ev(`document.querySelector('[data-virtual-desktop]').scrollIntoView({block:'center',behavior:'instant'})`);await shot('01-integrated-light','integrated');
 await click('[data-vdesktop-expand]');await shot('02-expanded-light','expanded');await click('[data-vdesktop-exit-expanded]');
 await theme('dark');await click('[data-vdesktop-expand]');await shot('03-expanded-dark','expanded');
 await click('[data-vdesktop-task="terminal"]');await click('[data-vdesktop-task="viewer"]');await shot('04-open-windows','expanded');
 await click('[data-vdesktop-maximize="terminal"]');await shot('05-maximized','expanded',`document.querySelector('[data-vdesktop-window-for="terminal"]').classList.contains('is-maximized')`);
 await click('[data-vdesktop-exit-expanded]');await click('[data-vdesktop-fullscreen]');
 const native=await ev(`({enabled:document.fullscreenEnabled,owner:document.fullscreenElement===document.querySelector('[data-virtual-desktop]'),mode:document.querySelector('[data-virtual-desktop]').dataset.presentation})`);console.log('Native fullscreen after trusted pointer: '+JSON.stringify(native));
 if(native.owner){await shot('06-real-native','fullscreen');await click('[data-tray-clock-btn]');await shot('07-real-native-calendar','fullscreen',`!document.querySelector('[data-tray-calendar-panel]').hidden`);await click('[data-tray-volume-btn]');await shot('08-real-native-audio','fullscreen',`!document.querySelector('[data-tray-volume-panel]').hidden`);await click('[data-tray-volume-btn]');}else console.log('LIMITATION: actual desktop native fullscreen not entered; no native screenshots captured.');
 await click('[data-vdesktop-exit-expanded]');await ev(`document.querySelector('[data-virtual-desktop]').scrollIntoView({block:'center',behavior:'instant'})`);await shot('09-restored-integrated','integrated');
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(400);await click('[data-vdesktop-expand]');await shot('10-mobile-expanded','expanded');await click('[data-vdesktop-exit-expanded]');
 console.log('Browser console errors: '+JSON.stringify(errors));
} finally {try{ws?.close();}catch{} chrome.kill();await new Promise(r=>server.close(r));await rm(profile,{recursive:true,force:true}).catch(()=>{});}
