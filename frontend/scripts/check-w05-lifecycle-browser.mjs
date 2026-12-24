// W05 public-interface regressions against an already-built static site.
// Run: node frontend/scripts/check-w05-lifecycle-browser.mjs /absolute/path/to/dist
// Requires Node with WebSocket and /usr/bin/google-chrome-stable; no installs.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

if (!process.argv[2]) throw Error('Provide the absolute path to a prebuilt dist directory');
const dist = resolve(process.argv[2]);
const profile = await mkdtemp(join(tmpdir(), 'w05-lifecycle-chrome-'));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.webp':'image/webp', '.ico':'image/x-icon' };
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
 const click = async s => ev(`(() => {const e=document.querySelector(${q(s)}); if(!e) throw Error('missing '+${q(s)}); e.click()})()`);
 const key = async (key,code,n,modifiers=0) => { await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:n,modifiers}); await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:n,modifiers}); };
 const navigate = async path => { await send('Page.navigate',{url:base+path}); await sleep(1600); };
 const test = async (name,fn) => { try { const result=await fn(); check(name,result === true, result === true ? '' : JSON.stringify(result)); } catch(e) { check(name,false,e.message); } };
 const home='/home/manchax17';
 const row = name => `[data-explorer-row][data-path="${home}/${name}"]`;
 const open = async name => click(`${row(name)} [data-explorer-open]`);
 const snapshot = () => ev(`(() => ({crumbs:document.querySelector('[data-explorer-crumbs]').textContent,selected:document.querySelector('[data-explorer-row].is-selected')?.dataset.path,path:document.querySelector('[data-md-path]').textContent,mode:document.querySelector('[data-md-mode][aria-pressed="true"]')?.dataset.mdMode,source:document.querySelector('[data-md-source]').textContent,back:document.querySelector('[data-explorer-back]').disabled,forward:document.querySelector('[data-explorer-forward]').disabled}))()`);
 const command = async text => { await ev(`document.querySelector('[data-terminal-input]').value=${q(text)}`); await ev(`document.querySelector('[data-terminal-form]').requestSubmit()`); };
 await send('Page.enable'); await send('Runtime.enable');
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`(() => {window.__w05sounds=[];window.addEventListener('desktopaction',e=>__w05sounds.push(e.detail.action));window.__w05osc=0;const f=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){window.__w05osc++;return f.call(this)}})()`});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await navigate('/');
 await test('initialization is silent',async()=>await ev(`__w05sounds.length===0 && __w05osc===0`));
 await test('projects directory opens',async()=>{await open('projects');return !!(await ev(`document.querySelector(${q(row('projects/groundsafe-analytics.md'))})`));});
 for (const name of ['groundsafe-analytics','pamplona-conecta','transpamplona','policy-iteration']) {
  await test(`open project ${name} in singleton viewer`,async()=>{await open(`projects/${name}.md`);return await ev(`document.querySelector('[data-md-path]').textContent===${q(`${home}/projects/${name}.md`)} && document.querySelectorAll('[data-markdown-viewer]').length===1 && document.querySelectorAll('[data-vdesktop-window-for="viewer"]').length===1`);});
 }
 await test('source matches terminal cat',async()=>{await click('[data-md-mode="source"]');const s=await snapshot();const count=await ev(`document.querySelector('[data-terminal-output]').children.length`);await command('cat projects/policy-iteration.md');const lines=await ev(`[...document.querySelector('[data-terminal-output]').children].slice(${count}+1).map(e=>e.textContent)`);return lines.join('\n')===s.source.replace(/\n$/, '') || {expected:s.source,actual:lines.join('\n')};});
 await test('terminal history and cwd survive explorer actions',async()=>{await command('cd projects');await command('pwd');await click('[data-explorer-home]');await open('projects');await ev(`document.querySelector('[data-terminal-input]').focus()`);await key('ArrowUp','ArrowUp',38);return await ev(`document.querySelector('[data-terminal-input]').value==='pwd' && document.querySelector('[data-terminal-prompt]').textContent.includes('projects')`);});
 await test('explorer history back and forward',async()=>{await click('[data-explorer-back]');let a=await snapshot();await click('[data-explorer-forward]');let b=await snapshot();return !a.forward && b.crumbs.includes('projects') && !b.back || {a,b};});
 await test('keyboard selects and opens a project',async()=>{await click('[data-vdesktop-open="explorer"]');await ev(`document.querySelector(${q(`${row('projects/pamplona-conecta.md')} [data-explorer-select]`)}).focus()`);await key(' ','Space',32);let selected=await snapshot();await key('Enter','Enter',13);let opened=await snapshot();return selected.selected===`${home}/projects/pamplona-conecta.md` && opened.path===selected.selected || {selected,opened};});
 await open('projects/groundsafe-analytics.md'); await click('[data-md-mode="source"]');
 await test('virtual perspective opens',async()=>{if((await ev(`document.querySelector('[data-virtual-desktop]').dataset.perspective`))!=='virtual')await click('[data-vdesktop-toggle]');return await ev(`document.querySelector('[data-virtual-desktop]').dataset.perspective==='virtual'`);});
 for (const [action,restore] of [['close','open'],['minimize','task']]) {
  await test(`terminal ${action} and ${restore} preserve history and session`,async()=>{await click('[data-vdesktop-open="terminal"]');const marker=`echo history-${action}`;await command(marker);const before=await ev(`({prompt:document.querySelector('[data-terminal-prompt]').textContent,output:document.querySelector('[data-terminal-output]').textContent})`);await click(`[data-vdesktop-${action}="terminal"]`);const hidden=await ev(`document.querySelector('[data-vdesktop-window-for="terminal"]').hidden`);await click(`[data-vdesktop-${restore}="terminal"]`);await ev(`document.querySelector('[data-terminal-input]').focus()`);await key('ArrowUp','ArrowUp',38);const after=await ev(`({prompt:document.querySelector('[data-terminal-prompt]').textContent,output:document.querySelector('[data-terminal-output]').textContent,input:document.querySelector('[data-terminal-input]').value,visible:!document.querySelector('[data-vdesktop-window-for="terminal"]').hidden})`);return hidden && after.visible && after.input===marker && after.prompt===before.prompt && after.output===before.output || {hidden,before,after};});
 }
 await test('close and reopen preserve explorer selection and viewer document/mode',async()=>{const before=await snapshot();for(const app of ['explorer','viewer']){await click(`[data-vdesktop-close="${app}"]`);await click(`[data-vdesktop-open="${app}"]`);}const after=await snapshot();return JSON.stringify(before)===JSON.stringify(after) || {before,after};});
 await test('repeated opening does not duplicate window or view',async()=>{for(let i=0;i<3;i++)await open('projects/groundsafe-analytics.md');return await ev(`document.querySelectorAll('[data-markdown-viewer]').length===1 && document.querySelectorAll('[data-vdesktop-window-for="viewer"]').length===1 && !document.querySelector('[data-vdesktop-window-for="viewer"]').hidden`);});
 for(const app of ['explorer','viewer']) {
  await test(`${app} minimize and restore preserve state`,async()=>{const a=await snapshot();await click(`[data-vdesktop-minimize="${app}"]`);const hidden=await ev(`document.querySelector(${q(`[data-vdesktop-window-for="${app}"]`)}).hidden`);await click(`[data-vdesktop-task="${app}"]`);const b=await snapshot();return hidden && JSON.stringify(a)===JSON.stringify(b) || {hidden,a,b};});
  await test(`${app} maximize and restore preserve state`,async()=>{const a=await snapshot();await click(`[data-vdesktop-maximize="${app}"]`);const max=await ev(`document.querySelector(${q(`[data-vdesktop-maximize="${app}"]`)}).getAttribute('aria-pressed')`);await click(`[data-vdesktop-maximize="${app}"]`);const b=await snapshot();return max==='true' && JSON.stringify(a)===JSON.stringify(b) || {max,a,b};});
 }
 await test('perspective round trip preserves nodes, state and is silent',async()=>{await ev(`window.__w05nodes=[document.querySelector('[data-file-explorer]'),document.querySelector('[data-markdown-viewer]'),document.querySelector('[data-terminal-app]')];window.__w05soundBefore=__w05sounds.length;window.__w05oscBefore=__w05osc`);const a=await snapshot();await click('[data-vdesktop-toggle]');await click('[data-vdesktop-toggle]');const b=await snapshot();return await ev(`__w05nodes.every((n,i)=>n===document.querySelector(['[data-file-explorer]','[data-markdown-viewer]','[data-terminal-app]'][i])) && __w05sounds.length===__w05soundBefore && __w05osc===__w05oscBefore`) && JSON.stringify(a)===JSON.stringify(b) || {a,b};});
 await test('keyboard snap halves window geometry without losing state (DTE06)',async()=>{const a=await snapshot();const width=await ev(`document.querySelector('[data-vdesktop-window-for="explorer"]').getBoundingClientRect().width`);const wsW=await ev(`document.querySelector('[data-vdesktop-windows]').getBoundingClientRect().width`);await ev(`document.querySelector('[data-vdesktop-window-for="explorer"] [data-vdesktop-window-title]').focus()`);await key('ArrowLeft','ArrowLeft',37,9);const width2=await ev(`document.querySelector('[data-vdesktop-window-for="explorer"]').getBoundingClientRect().width`);return Math.abs(width2-wsW/2)<=3 && JSON.stringify(a)===JSON.stringify(await snapshot()) || {width,width2,wsW};});
 await test('touch opens project using accessible explicit action',async()=>{await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});const p=await ev(`(async () => {const e=document.querySelector(${q(`${row('projects/transpamplona.md')} [data-explorer-open]`)});e.scrollIntoView({block:'center',behavior:'instant'});window.__touchEvents=[];for(const type of ['pointerdown','touchstart','pointerup','touchend','click'])document.addEventListener(type,event=>__touchEvents.push({type,path:event.target.closest('[data-path]')?.dataset.path,open:!!event.target.closest('[data-explorer-open]'),pointerType:event.pointerType,trusted:event.isTrusted}),{capture:true,once:true});let previous='',stable=0;const deadline=performance.now()+2000;while(stable<8 && performance.now()<deadline){await new Promise(requestAnimationFrame);const r=e.getBoundingClientRect();const current=[r.x,r.y,r.width,r.height,scrollX,scrollY,document.querySelector('[data-explorer-list]').scrollTop].join(',');stable=current===previous?stable+1:0;previous=current;}if(stable<8)throw Error('touch target geometry did not settle');const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(!e.contains(document.elementFromPoint(x,y)))throw Error('touch target is not hit-testable');return {x,y}})()`);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await send('Emulation.setTouchEmulationEnabled',{enabled:false});const s=await snapshot();return s.path===`${home}/projects/transpamplona.md` && s.selected===s.path || s;});
 await test('touch events reach the intended explicit action',async()=>{const events=await ev('__touchEvents');const path=`${home}/projects/transpamplona.md`;return ['pointerdown','touchstart','pointerup','touchend','click'].every(type=>events.some(e=>e.type===type && e.path===path && e.open && e.trusted && (!type.startsWith('pointer') && type!=='click' || e.pointerType==='touch'))) || events;});
 await test('terminal output handles HTML as text',async()=>{await command('echo <img src=x onerror=alert(1)>');return await ev(`document.querySelector('[data-terminal-output]').textContent.includes('<img') && !document.querySelector('[data-terminal-output] img')`);});
 await test('viewer preview contains only safe existing links and no active embedded HTML',async()=>{await click('[data-md-mode="preview"]');return await ev(`(() => {const p=document.querySelector('[data-md-preview]');return !p.querySelector('script,iframe,object,embed,img') && [...p.querySelectorAll('a')].every(a=>['http:','https:','mailto:'].includes(a.protocol))})()`);});
 for(const lang of ['es','en']) {
  await navigate(lang==='es'?'/':'/en/');
  for(const theme of ['light','dark']) {
   await test(`${lang} ${theme} application interface`,async()=>{await ev(`(() => {const e=document.querySelector('[data-theme-select]');e.value=${q(theme)};e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await open('projects');await open('projects/policy-iteration.md');const s=await snapshot();return s.path.endsWith('policy-iteration.md') && await ev(`document.querySelector('[data-file-explorer]').dataset.lang===${q(lang)} && document.querySelector('[data-markdown-viewer]').dataset.lang===${q(lang)} && document.documentElement.dataset.theme===${q(theme)}`) || s;});
   await click('[data-explorer-home]');
  }
  await test(`${lang} fastfetch wide output selectable`,async()=>{await command('fastfetch');return await ev(`(() => {const b=document.querySelector('[data-fastfetch-block]');if(!b)return false;const r=document.createRange();r.selectNodeContents(b.querySelector('.ff-body'));getSelection().removeAllRanges();getSelection().addRange(r);return getSelection().toString().includes('Manchax17') && b.textContent.includes('Pink Noir')})()`);});
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(400);
  await test(`${lang} mobile 390 has no page overflow`,async()=>await ev(`({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth})`).then(x=>x.scroll<=x.client+1 || x));
  await test(`${lang} fastfetch narrow remains readable`,async()=>await ev(`(() => {const b=document.querySelector('[data-fastfetch-block]'), o=document.querySelector('[data-terminal-output]');return !!b && b.textContent.includes('Manchax17') && b.getBoundingClientRect().width>0 && o.scrollWidth<=o.clientWidth+1})()`));
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 }
 await send('Emulation.setScriptExecutionDisabled',{value:true});
 for (const lang of ['es','en']) {await navigate(lang==='es'?'/':'/en/');await test(`${lang} no-JS SSR fallback`,async()=>await ev(`(() => {const e=document.querySelector('[data-file-explorer]'),v=document.querySelector('[data-md-source]');return !!e && e.textContent.includes('projects') && !!v && v.textContent.trim().length>0 && !!v.getClientRects().length})()`));}
 await send('Emulation.setScriptExecutionDisabled',{value:false});
 check('no browser console errors',errors.length===0,JSON.stringify(errors));
} catch(e) { check('browser harness',false,e.stack); }
finally {
 ws?.close(); chrome.kill('SIGTERM');
 await new Promise(resolve => { if(chrome.exitCode!==null || chrome.signalCode!==null) resolve(); else chrome.once('exit',resolve); });
 await new Promise(resolve => server.close(resolve));
 await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
}
console.log(`Summary: ${passed} passed, ${failed} failed. Visual review, physical touch, audible quality and performance budgets not verified.`);
if(failed) process.exitCode=1;
