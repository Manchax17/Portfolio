// W05 fastfetch browser regression against a supplied static build; no installs.
// Run: node frontend/scripts/check-w05-fastfetch-browser.mjs /absolute/path/to/dist
// Requires Node with WebSocket and Chrome (CHROME_BIN overrides the default).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { getFastfetchBaseInfo, buildPortfolioVirtualFileSystem } from '../src/components/portfolio/virtual-desktop/portfolio-content.ts';
import { readFile as readVirtualFile } from '../src/components/portfolio/virtual-desktop/virtual-fs.ts';

if (!process.argv[2]) throw Error('Provide a prebuilt dist directory');
const dist = resolve(process.argv[2]);
const profile = await mkdtemp(join(tmpdir(), 'w05-fastfetch-chrome-'));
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
let chrome, chromeError, ws, passed = 0, failed = 0;
const errors = [];
const check = (name, ok, detail = '') => {
 console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
 ok ? passed++ : failed++;
};
try {
 await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
 const base = `http://127.0.0.1:${server.address().port}`;
 chrome = spawn(process.env.CHROME_BIN || '/usr/bin/google-chrome-stable', ['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'], {stdio:'ignore'});
 chrome.on('error', e => { chromeError = e; });
 let port;
 for (let i=0; i<100 && !port && !chromeError; i++) { try { port = Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]); } catch { await sleep(100); } }
 if (chromeError) throw chromeError;
 if (!port) throw Error('Chrome did not expose DevToolsActivePort');
 const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
 console.log(`Browser: ${version.Browser}; dist: ${dist}`);
 const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
 ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
 await new Promise((resolve,reject) => { ws.addEventListener('open',resolve,{once:true}); ws.addEventListener('error',reject,{once:true}); });
 let id=0; const pending=new Map();
 ws.addEventListener('message', e => {
  const m=JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { const p=pending.get(m.id); pending.delete(m.id); m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a=>a.value || a.description).join(' '));
  else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text);
 });
 const send=(method,params={}) => new Promise((resolve,reject) => { const n=++id; pending.set(n,{resolve,reject}); ws.send(JSON.stringify({id:n,method,params})); });
 const ev=async expression => { const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
 const q=JSON.stringify;
 const command = text => ev(`(() => {const input=document.querySelector('[data-terminal-input]');input.value=${q(text)};document.querySelector('[data-terminal-form]').requestSubmit()})()`);
 await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
 for (const [width,height,mobile] of [[1440,900,false],[700,900,false],[390,844,true]]) for (const lang of ['es','en']) for (const theme of ['light','dark']) {
  const label=`${width}px ${lang} ${theme}`;
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
  const path=lang==='es'?'/':'/en/';
  const nav=await send('Page.navigate',{url:base+path});
  if(nav.errorText) throw Error(nav.errorText);
  const deadline=Date.now()+15000;
  while (Date.now()<deadline && !(await ev(`document.readyState==='complete' && location.pathname===${q(path)} && !!document.querySelector('[data-vdesktop-toggle]') && !!document.querySelector('[data-terminal-form]')`))) await sleep(100);
  await sleep(500);
  await ev(`(() => {const s=document.querySelector('[data-theme-select]');s.value=${q(theme)};s.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('[data-vdesktop-toggle]').click();document.querySelector('[data-vdesktop-open="terminal"]').click()})()`);
  await command('clear'); await command('fastfetch');
  const info=getFastfetchBaseInfo(lang);
  const data=await ev(`(() => {
   const out=document.querySelector('[data-terminal-output]'),block=out.querySelector('[data-fastfetch-block]'),logo=block?.querySelector('.ff-logo'),body=block?.querySelector('.ff-body');
   const visible=e=>!!e && !!e.getClientRects().length && getComputedStyle(e).visibility==='visible' && getComputedStyle(e).display!=='none';
   const rows=body?[...body.querySelectorAll('.ff-row')].map(e=>({key:e.children[0]?.textContent,value:e.children[1]?.textContent,visible:visible(e),width:e.getBoundingClientRect().width})):[];
   const before=block?[...out.children].slice(0,[...out.children].indexOf(block)).filter(e=>visible(e)).map(e=>e.textContent):[];
   const range=document.createRange();if(body)range.selectNodeContents(body);const selection=window.getSelection();selection.removeAllRanges();if(body)selection.addRange(range);const selected=selection.toString();selection.removeAllRanges();
   return {theme:document.querySelector('[data-theme-select]').value,documentTheme:document.documentElement.dataset.theme,blocks:out.querySelectorAll('[data-fastfetch-block]').length,logo:logo?.textContent,logoVisible:visible(logo),logoHidden:logo?.getAttribute('aria-hidden'),bodyVisible:visible(body),bodyAccessible:!!body && !body.closest('[aria-hidden="true"], [inert]'),rows,before,selected,outputWidth:out.clientWidth,outputScroll:out.scrollWidth,pageWidth:document.documentElement.clientWidth,pageScroll:document.documentElement.scrollWidth};
  })()`);
  const values=[info.name,info.alias,info.role,info.stack];
  check(`${label} actual theme and professional data`, data.theme===theme && data.documentTheme===theme && values.every(v=>data.rows.some(r=>r.value===v)) && data.rows.some(r=>r.value===theme),JSON.stringify({theme:data.theme,documentTheme:data.documentTheme,rows:data.rows}));
  check(`${label} visible logo and readable, selectable detail rows`, data.blocks===1 && data.logoVisible && !!data.logo?.trim() && data.logoHidden==='true' && data.bodyVisible && data.bodyAccessible && data.rows.length>=9 && data.rows.every(r=>r.visible && r.width>0 && data.selected.includes(r.key) && data.selected.includes(r.value)) && data.outputScroll<=data.outputWidth+1 && data.pageScroll<=data.pageWidth+1,JSON.stringify({logoVisible:data.logoVisible,rows:data.rows,output:[data.outputWidth,data.outputScroll],page:[data.pageWidth,data.pageScroll]}));
  check(`${label} graphical output includes web runtime`, data.rows.some(r=>r.key==='Runtime' && r.value===(lang==='es'?'Web (Astro, estatico)':'Web (Astro, static)')),JSON.stringify({rows:data.rows}));
  const home=buildPortfolioVirtualFileSystem(lang).home;
  check(`${label} graphical VFS includes selectable virtual home`, data.rows.some(r=>r.key===(lang==='es'?'Sistema de archivos':'File system') && r.value===(lang==='es'?'Virtual, solo lectura':'Virtual, read-only')+` (${home})` && r.visible && data.selected.includes(r.value)),JSON.stringify({home,rows:data.rows}));
  check(`${label} single visible representation of professional fields`, values.every(v=>!data.before.some(line=>line.includes(v))),JSON.stringify({before:data.before}));
  check(`${label} truthful simulated system, shell and VFS`, data.rows.some(r=>r.value.includes('Pink Noir Web OS') && /virtual/i.test(r.value)) && data.rows.some(r=>/bash/i.test(r.value) && /simula(?:d|t)/i.test(r.value)) && data.rows.some(r=>/virtual/i.test(r.value) && (lang==='es'?/solo lectura/i:/read-only/i).test(r.value)) && !/\b(cpu|gpu|ram|kernel|uptime|windows|linux|macos|versi[oó]n|version)\b|\bv?\d+\.\d+(?:\.\d+)?\b/i.test(data.rows.map(r=>r.value).join(' ')),JSON.stringify({rows:data.rows}));
  const payload='<script>window.__fastfetchInjected=1</script>';
  await command(`echo '${payload}'`);
  const start=await ev(`document.querySelector('[data-terminal-output]').children.length`);
  await command('cat about.md');
  const fs=buildPortfolioVirtualFileSystem(lang), about=readVirtualFile(fs,fs.home,'about.md');
  const safe=await ev(`(() => {const out=document.querySelector('[data-terminal-output]');return {text:out.textContent,cat:[...out.children].slice(${start}+1).map(e=>e.textContent).join('\\n'),html:!!out.querySelector('script,img,iframe,object,embed'),injected:window.__fastfetchInjected===1,blocks:out.querySelectorAll('[data-fastfetch-block]').length}})()`);
  check(`${label} echo and cat remain literal text`, about.ok && safe.text.includes(payload) && safe.cat===about.value.replace(/\n$/, '') && !safe.html && !safe.injected && safe.blocks===1,JSON.stringify({html:safe.html,injected:safe.injected,blocks:safe.blocks,cat:about.ok && safe.cat===about.value.replace(/\n$/, '')}));
 }
 check('no browser console errors',errors.length===0,errors.length?JSON.stringify(errors):'');
} catch(e) { check('browser harness',false,e.stack); }
finally {
 ws?.close();
 if(chrome && !chromeError && chrome.exitCode===null && chrome.signalCode===null) { const exited=new Promise(resolve=>chrome.once('exit',resolve));chrome.kill('SIGTERM');await exited; }
 if(server.listening) await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));
 await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
}
console.log(`Summary: ${passed} passed, ${failed} failed.`);
if(failed) process.exitCode=1;
