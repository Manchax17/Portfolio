// Capture C05 evidence from an existing static build; no application state is fabricated.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

if (!process.argv[2]) throw Error('Provide the prebuilt dist directory');
const dist = resolve(process.argv[2]);
const prefix = process.argv[3];
if (!prefix || !/^[a-zA-Z0-9-]+$/.test(prefix)) throw Error('Provide a unique filename prefix containing only letters, numbers, and hyphens');
const evidence = resolve('docs/01-ux-design/evidence/c05-hero-perspectives');
await mkdir(evidence, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'c05-capture-chrome-'));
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
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const chrome = spawn('/usr/bin/google-chrome-stable', ['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--no-default-browser-check','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'], { stdio:'ignore' });
let ws;
try {
 let port;
 for (let i=0; i<100 && !port; i++) {
  try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); } catch { await sleep(100); }
 }
 if (!port) throw Error('Chrome did not expose DevToolsActivePort');
 const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
 ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
 await new Promise((r, reject) => { ws.addEventListener('open',r,{once:true}); ws.addEventListener('error',reject,{once:true}); });
 let id = 0; const pending = new Map();
 ws.addEventListener('message', e => { const m=JSON.parse(e.data); if (m.id && pending.has(m.id)) { const p=pending.get(m.id); pending.delete(m.id); m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result); } });
 const send = (method,params={}) => new Promise((r,reject) => { const n=++id; pending.set(n,{resolve:r,reject}); ws.send(JSON.stringify({id:n,method,params})); });
 const ev = async expression => { const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if (r.exceptionDetails) throw Error(r.exceptionDetails.text); return r.result.value; };
 const click = async selector => {
  const point=await ev(`(() => { const e=document.querySelector(${JSON.stringify(selector)}); if(!e) throw Error('missing control'); e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});
  await send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});
  await sleep(400);
 };
 const theme = async value => { await click('[data-settings-button]'); await click(`label:has(input[name="settings-theme"][value="${value}"])`); await click('[data-settings-close]'); };
 const shot = async (name, viewport, lang, selected, action, active=false) => {
  if (viewport.width === 390) { await ev(`document.querySelector('[data-hero-experience]').scrollIntoView({block:'center'})`); await sleep(350); }
  else { await ev('window.scrollTo(0,0)'); await sleep(350); }
  const sample = () => ev(`(() => {const c=document.querySelector('[data-hero-codec]'),i=document.querySelector('[data-hero-illustration]'),p=document.querySelector('[data-codec-panel]'),r=document.querySelector('[data-hero-experience]').getBoundingClientRect();const visible=e=>!!e && getComputedStyle(e).display!=='none' && getComputedStyle(e).visibility==='visible' && e.getBoundingClientRect().width>0;return {codec:visible(c),illustration:visible(i),status:p.dataset.codecStatus,speaker:p.dataset.activeSpeaker,text:document.querySelector('[data-codec-dialog] span').textContent,theme:document.documentElement.dataset.theme,lang:document.documentElement.lang,scrollY:window.scrollY,scrollWidth:document.documentElement.scrollWidth,rect:[r.x,r.y,r.width,r.height]}})()`);
  const before=await sample(); await sleep(250); const state=await sample();
  if (state.codec !== (selected==='codec') || state.illustration !== (selected==='illustration') || before.codec !== state.codec || before.illustration !== state.illustration || JSON.stringify(before.rect)!==JSON.stringify(state.rect)) throw Error(`Unstable or mismatched perspective: ${JSON.stringify({before,state})}`);
  if (!state.lang.startsWith(lang) || state.theme !== (name.includes('-light-') ? 'light' : 'dark')) throw Error(`Language or theme mismatch: ${JSON.stringify(state)}`);
  if (active && (state.status!=='writing' || !state.speaker || state.text.length<5 || state.text.length<=before.text.length)) throw Error(`Conversation not actively writing: ${JSON.stringify({before,state})}`);
  const image=await send('Page.captureScreenshot',{format:'png'});
  const path=join(evidence,`${prefix}-${name}`);
  await writeFile(path,Buffer.from(image.data,'base64'),{flag:'wx'});
  console.log(JSON.stringify({path,viewport,lang,action,...state}));
 };
 await send('Page.enable'); await send('Runtime.enable');
 const desktop={width:1440,height:1000,deviceScaleFactor:1,mobile:false};
 const mobile={width:390,height:844,deviceScaleFactor:1,mobile:true};
 await send('Emulation.setDeviceMetricsOverride',desktop);
 await send('Page.navigate',{url:base+'/'}); await sleep(4500);
 await theme('light'); await shot('01-desktop-es-light-codec.png',desktop,'es','codec','first visit; settings light');
 await click('[data-hero-choice="illustration"]'); await shot('02-desktop-es-light-illustration.png',desktop,'es','illustration','select illustration');
 await theme('dark'); await shot('03-desktop-es-dark-illustration.png',desktop,'es','illustration','settings dark');
 await click('[data-hero-choice="codec"]'); await shot('04-desktop-es-dark-codec.png',desktop,'es','codec','select codec');
 await click('[data-codec-call]'); await sleep(1900); await shot('05-desktop-es-dark-active.png',desktop,'es','codec','call; wait for writing',true);
 await send('Emulation.setDeviceMetricsOverride',mobile); await sleep(700);
 await shot('06-mobile-es-dark-codec.png',mobile,'es','codec','resize while conversation active');
 await click('[data-hero-choice="illustration"]'); await shot('07-mobile-es-dark-illustration.png',mobile,'es','illustration','select illustration');
 await send('Page.navigate',{url:base+'/en/'}); await sleep(4500);
 await click('[data-hero-choice="codec"]'); await shot('08-mobile-en-dark-codec.png',mobile,'en','codec','navigate English; select codec');
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 server.close();
 await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
