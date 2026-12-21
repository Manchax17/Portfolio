// Public-interface layout regression against a prebuilt static site.
// Run: node frontend/scripts/check-w05-viewer-layout.mjs /absolute/path/to/dist [--screenshot]
// --screenshot writes the unique mobile evidence PNG and refuses to overwrite it.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

if (!process.argv[2]) throw Error('Provide a prebuilt dist directory');
const dist = resolve(process.argv[2]);
const screenshot = process.argv.includes('--screenshot');
const profile = await mkdtemp(join(tmpdir(), 'w05-viewer-layout-'));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.webp':'image/webp' };
const server = createServer(async (req, res) => {
 try {
  let path = resolve(dist, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (path !== dist && !path.startsWith(dist + '/')) throw Error('invalid path');
  if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
  res.setHeader('content-type', mime[extname(path)] || 'application/octet-stream');
  res.end(await readFile(path));
 } catch { res.statusCode = 404; res.end('Not found'); }
});
let chrome, ws, passed = 0, failed = 0;
try {
 await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
 const base = `http://127.0.0.1:${server.address().port}`;
 chrome = spawn('/usr/bin/google-chrome-stable', ['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'], {stdio:'ignore'});
 let port;
 for (let i=0; i<100 && !port; i++) { try { port = Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]); } catch { await sleep(100); } }
 if (!port) throw Error('Chrome did not expose DevToolsActivePort');
 const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
 console.log(`Browser: ${version.Browser}; dist: ${dist}`);
 const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
 ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
 await new Promise((resolve,reject) => { ws.addEventListener('open',resolve,{once:true}); ws.addEventListener('error',reject,{once:true}); });
 let id=0; const pending=new Map();
 ws.addEventListener('message', e => { const m=JSON.parse(e.data); if(m.id && pending.has(m.id)) { const p=pending.get(m.id); pending.delete(m.id); m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result); } });
 const send = (method,params={}) => new Promise((resolve,reject) => { const n=++id; pending.set(n,{resolve,reject}); ws.send(JSON.stringify({id:n,method,params})); });
 const ev = async expression => { const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
 const click = selector => ev(`(() => {const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('missing '+${JSON.stringify(selector)});e.click()})()`);
 await send('Page.enable'); await send('Runtime.enable');
 for (const width of [390,320]) for (const lang of ['es','en']) for (const theme of ['light','dark']) {
  await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
  await send('Page.navigate',{url:base+(lang==='es'?'/':'/en/')}); await sleep(1600);
  await ev(`(() => {const e=document.querySelector('[data-theme-select]');e.value=${JSON.stringify(theme)};e.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  await click('[data-vdesktop-toggle]'); await click('[data-vdesktop-open="viewer"]');
  for (const file of ['about.md','projects/groundsafe-analytics.md','projects/pamplona-conecta.md','projects/policy-iteration.md']) {
   if(file !== 'about.md') await ev(`window.dispatchEvent(new CustomEvent('openmarkdown',{detail:{path:${JSON.stringify('/home/manchax17/')}+${JSON.stringify(file)}}}))`);
   const result = await ev(`(() => {
    const root=document.querySelector('[data-markdown-viewer]'), head=root.querySelector('.md-head'), name=root.querySelector('[data-md-name]'), path=root.querySelector('[data-md-path]'), badge=root.querySelector('.md-badge'), buttons=[...root.querySelectorAll('[data-md-mode]')];
    const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};
    const overlap=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
    const nr=rect(name), pr=rect(path), hr=rect(head), br=rect(badge), controls=buttons.map(rect);
    const range=document.createRange();range.selectNodeContents(name);const text=rect({getBoundingClientRect:()=>range.getBoundingClientRect()});
    const clippedPath={left:Math.max(pr.left,hr.left),right:Math.min(pr.right,hr.right),top:pr.top,bottom:pr.bottom};
    const area={nameBadge:overlap(text,br),pathBadge:overlap(clippedPath,br),nameButtons:controls.map(r=>overlap(text,r)),badgeButtons:controls.map(r=>overlap(br,r))};
    buttons[1].focus();const focus=document.activeElement===buttons[1];buttons[1].click();const source=buttons[1].getAttribute('aria-pressed')==='true'&&!root.querySelector('[data-md-source]').hidden;buttons[0].click();
    return {name:name.textContent,path:path.textContent,toolbar:rect(root.querySelector('.md-toolbar')),head:hr,nameRect:nr,nameText:text,nameClientWidth:name.clientWidth,nameScrollWidth:name.scrollWidth,nameClientHeight:name.clientHeight,nameScrollHeight:name.scrollHeight,pathRect:pr,pathClientWidth:path.clientWidth,pathScrollWidth:path.scrollWidth,pathClientHeight:path.clientHeight,pathScrollHeight:path.scrollHeight,badge:br,controls,overlap:area,focus,source,single:document.querySelectorAll('[data-markdown-viewer]').length===1};
   })()`);
   const ok = result.nameClientWidth > 0 && result.nameClientHeight > 0 && result.nameScrollWidth <= result.nameClientWidth && result.nameScrollHeight <= result.nameClientHeight && result.pathClientWidth > 0 && result.pathClientHeight > 0 && result.pathScrollWidth <= result.pathClientWidth && result.pathScrollHeight <= result.pathClientHeight && result.head.right <= result.toolbar.right + 0.5 && result.name === file.split('/').at(-1) && result.single && result.focus && result.source && !result.overlap.nameBadge && !result.overlap.pathBadge && result.overlap.nameButtons.every(x=>!x) && result.overlap.badgeButtons.every(x=>!x);
   console.log(`${ok?'PASS':'FAIL'} ${width}px ${lang} ${theme} ${file} ${JSON.stringify(result)}`);
   ok ? passed++ : failed++;
   if (screenshot && width===390 && lang==='es' && theme==='light' && file==='projects/groundsafe-analytics.md') {
    if (!ok) throw Error('Screenshot layout assertions failed');
    const visible = await ev(`(() => {
     const root=document.querySelector('[data-markdown-viewer]'), toolbar=root.querySelector('.md-toolbar');
     toolbar.scrollIntoView({block:'center',behavior:'instant'});
     const elements=[toolbar,root.querySelector('[data-md-name]'),root.querySelector('.md-badge'),...root.querySelectorAll('[data-md-mode]')];
     return {perspective:document.querySelector('[data-virtual-desktop]').dataset.perspective, name:elements[1].textContent, elements:elements.map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2,hit=document.elementFromPoint(x,y);return {rect:{left:r.left,top:r.top,right:r.right,bottom:r.bottom},visible:r.width>0&&r.height>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&s.visibility==='visible'&&s.display!=='none'&&!!hit&&(e.contains(hit)||hit.contains(e))}})};
    })()`);
    if (visible.perspective!=='virtual' || visible.name!=='groundsafe-analytics.md' || !visible.elements.every(e=>e.visible)) throw Error(`Screenshot viewer not visible: ${JSON.stringify(visible)}`);
    const image = await send('Page.captureScreenshot',{format:'png'});
    const path='docs/01-ux-design/evidence/w05-professional-desktop-apps/10-viewer-mobile-full-path.png';
    await writeFile(path,Buffer.from(image.data,'base64'),{flag:'wx'});
    console.log(`Screenshot: ${path} ${JSON.stringify(visible)}`);
   }
  }
 }
} catch(e) { failed++; console.error('FAIL browser harness',e.stack); }
finally {
 ws?.close();
 if(chrome) { chrome.kill('SIGTERM'); await new Promise(resolve => { if(chrome.exitCode!==null || chrome.signalCode!==null) resolve(); else chrome.once('exit',resolve); }); }
 if(server.listening) await new Promise(resolve => server.close(resolve));
 await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
}
console.log(`Summary: ${passed} passed, ${failed} failed.`);
if(failed) process.exitCode=1;
