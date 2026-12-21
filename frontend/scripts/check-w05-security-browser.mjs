// W05 hostile Markdown regression. Without an argument, build a fresh fixture in
// system temp using the installed dependencies, then remove it after the test.
// Run: node frontend/scripts/check-w05-security-browser.mjs
// Optional: pass an existing fixture dist, or set CHROME_BIN to Chrome's path.
// Requires Node with WebSocket, npm and Chrome; no installs.
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { cp, lstat, mkdtemp, readdir, readFile, realpath, stat, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const expected = `# Security test\n\n<img src=x onerror="window.__w05_executed=1">\n\n<script>window.__w05_executed=1</script>\n\n[bad](javascript:alert(1)) [data](data:text/html,bad) [safe](https://example.com/)\n`;
const scratch = await mkdtemp(join(tmpdir(), 'w05-security-'));
let dist, server, chrome, ws, chromeError, cleanupPromise;
let passed = 0, failed = 0;
const errors = [];
const check = (name, ok, detail = '') => {
 console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
 ok ? passed++ : failed++;
};
const cleanup = () => cleanupPromise ??= (async () => {
 ws?.close();
 if (chrome && !chromeError && chrome.exitCode === null && chrome.signalCode === null) {
  const exited = new Promise(resolve => chrome.once('exit',resolve));
  chrome.kill('SIGTERM');
  await exited;
 }
 if (server?.listening) await new Promise((resolve,reject) => server.close(error => error ? reject(error) : resolve()));
 await rm(scratch,{recursive:true,force:true,maxRetries:5,retryDelay:100});
})();
for (const [signal,code] of [['SIGINT',130],['SIGTERM',143]]) {
 process.once(signal, () => { cleanup().then(() => process.exit(code), error => { console.error('Cleanup failed:',error); process.exit(code); }); });
}
// Copy links verbatim, then reject any whose resolved target is outside scratch.
// No fixture executable runs until this completes, including for node_modules.
const validateLinks = async (path, root) => {
 const info = await lstat(path);
 if (info.isSymbolicLink()) {
  const target = await realpath(path);
  if (target !== root && !target.startsWith(root + '/')) throw Error(`Fixture symlink escapes scratch: ${path} -> ${target}`);
 } else if (info.isDirectory()) {
  for (const name of await readdir(path)) await validateLinks(join(path,name),root);
 }
};
try {
 if (process.argv[2]) dist = resolve(process.argv[2]);
 else {
  const frontend = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const fixture = join(scratch, 'frontend');
  for (const entry of ['src','public','node_modules','package.json','package-lock.json','astro.config.mjs','tsconfig.json']) {
   await cp(join(frontend,entry),join(fixture,entry),{recursive:true,verbatimSymlinks:true});
  }
  await validateLinks(fixture,await realpath(scratch));
  const adapter = join(fixture,'src/components/portfolio/virtual-desktop/portfolio-content.ts');
  const source = await readFile(adapter,'utf8');
  const marker = "file('about.md', about)";
  if (source.split(marker).length !== 2) throw Error('Expected exactly one about.md fixture marker');
  await writeFile(adapter,source.replace(marker,`file('about.md', ${JSON.stringify(expected)})`));
  const build = spawnSync('npm',['run','build'],{cwd:fixture,encoding:'utf8',env:{...process.env,ASTRO_TELEMETRY_DISABLED:'1'}});
  if (build.status !== 0) throw Error(`Fixture build failed (${build.status}): ${build.error || ''}\n${build.stdout}\n${build.stderr}`);
  console.log('Fixture: fresh temporary copy built with npm run build');
  dist = join(fixture,'dist');
 }
const profile = join(scratch, 'chrome-profile');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.webp':'image/webp', '.ico':'image/x-icon' };
server = createServer(async (req, res) => {
 try {
  let path = resolve(dist, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (path !== dist && !path.startsWith(dist + '/')) throw Error('invalid path');
  if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
  res.setHeader('content-type', mime[extname(path)] || 'application/octet-stream');
  res.end(await readFile(path));
 } catch { res.statusCode = 404; res.end('Not found'); }
});
await new Promise((resolve,reject) => { server.once('error',reject); server.listen(0, '127.0.0.1', resolve); });
const base = `http://127.0.0.1:${server.address().port}`;
chrome = spawn(process.env.CHROME_BIN || '/usr/bin/google-chrome-stable', ['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'], { stdio:'ignore' });
chrome.on('error', error => { chromeError = error; });
 let port;
 for (let i=0; i<100 && !port && !chromeError; i++) {
  try { port = Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]); } catch { await sleep(100); }
 }
 if (chromeError) throw chromeError;
 if (!port) throw Error('Chrome did not expose DevToolsActivePort');
 const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
 ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
 await new Promise((resolve,reject) => { ws.addEventListener('open',resolve,{once:true}); ws.addEventListener('error',reject,{once:true}); });
 let id=0; const pending=new Map();
 ws.addEventListener('message', e => {
  const m=JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { const p=pending.get(m.id); pending.delete(m.id); m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a=>a.value || a.description).join(' '));
 });
 const send=(method,params={}) => new Promise((resolve,reject) => { const n=++id; pending.set(n,{resolve,reject}); ws.send(JSON.stringify({id:n,method,params})); });
 const ev=async expression => { const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
 const test=async (name,fn) => { try { const result=await fn(); check(name,result===true,result===true?'':JSON.stringify(result)); } catch(e) { check(name,false,e.message); } };
 const navigate=async (path, scripts=true) => {
  const result = await send('Page.navigate',{url:base+path});
  if (result.errorText) throw Error(result.errorText);
  const deadline=Date.now()+15000;
  while (Date.now()<deadline) {
   if (await ev(`document.readyState==='complete' && location.pathname===${JSON.stringify(path)} && !!document.querySelector('[data-md-source]') && ${scripts ? "!!document.querySelector('[data-md-preview]:not([hidden])')" : 'true'}`)) return;
   await sleep(100);
  }
  throw Error(`Page not ready: ${path}`);
 };
 await send('Page.enable'); await send('Runtime.enable');
 for (const lang of ['es','en']) {
  await navigate(lang==='es'?'/':'/en/');
  await test(`${lang} fixture preview displays literal hostile HTML`,async()=>await ev(`(() => {const p=document.querySelector('[data-md-preview]');return !!p && !p.hidden && p.textContent.includes(${JSON.stringify('<img src=x onerror="window.__w05_executed=1">')}) && p.textContent.includes(${JSON.stringify('<script>window.__w05_executed=1</script>')})})()`));
  await test(`${lang} no execution or injected elements and handlers`,async()=>await ev(`(() => {const v=document.querySelector('[data-markdown-viewer]');return typeof window.__w05_executed==='undefined' && !!v && !v.querySelector('img,script,iframe,object,embed') && [...v.querySelectorAll('*')].every(e=>[...e.attributes].every(a=>!/^on/i.test(a.name)))})()`));
  await test(`${lang} unsafe links rejected and safe HTTPS link protected`,async()=>await ev(`(() => {const p=document.querySelector('[data-md-preview]');const links=[...p.querySelectorAll('a')];const safe=links.find(a=>a.href==='https://example.com/' && a.textContent==='safe');return !!safe && safe.relList.contains('noopener') && safe.relList.contains('noreferrer') && links.every(a=>['http:','https:','mailto:'].includes(a.protocol)) && !links.some(a=>a.textContent==='bad' || a.textContent==='data')})()`));
  await test(`${lang} Explorer opens hostile about.md`,async()=>await ev(`(() => {const open=p=>document.querySelector('[data-explorer-row][data-path="'+p+'"] [data-explorer-open]').click();open('/home/manchax17/technologies.md');if(!document.querySelector('[data-md-path]').textContent.endsWith('/technologies.md'))return false;open('/home/manchax17/about.md');return document.querySelector('[data-md-path]').textContent==='/home/manchax17/about.md' && document.querySelector('[data-md-preview]').textContent.includes('window.__w05_executed=1')})()`));
  await test(`${lang} Explorer reopen does not execute or inject elements or handlers`,async()=>await ev(`(() => {const v=document.querySelector('[data-markdown-viewer]');return typeof window.__w05_executed==='undefined' && !!v && !v.querySelector('img,script,iframe,object,embed') && [...v.querySelectorAll('*')].every(e=>[...e.attributes].every(a=>!/^on/i.test(a.name)))})()`));
  await test(`${lang} Explorer reopen rejects unsafe links and protects HTTPS`,async()=>await ev(`(() => {const p=document.querySelector('[data-md-preview]');const links=[...p.querySelectorAll('a')];const safe=links.find(a=>a.href==='https://example.com/' && a.textContent==='safe');return !!safe && safe.relList.contains('noopener') && safe.relList.contains('noreferrer') && links.every(a=>['http:','https:','mailto:'].includes(a.protocol)) && !links.some(a=>a.textContent==='bad' || a.textContent==='data')})()`));
  await test(`${lang} Source exactly matches fixture`,async()=>await ev(`(() => {document.querySelector('[data-md-mode="source"]').click();const s=document.querySelector('[data-md-source]');return !s.hidden && s.textContent===${JSON.stringify(expected)} && typeof window.__w05_executed==='undefined'})()`));
  await test(`${lang} terminal cat matches Source`,async()=>await ev(`(() => {const output=document.querySelector('[data-terminal-output]'),start=output.children.length;document.querySelector('[data-terminal-input]').value='cat about.md';document.querySelector('[data-terminal-form]').requestSubmit();const lines=[...output.children].slice(start+1).map(e=>e.textContent);return lines.join('\\n')+'\\n'===document.querySelector('[data-md-source]').textContent && !output.querySelector('img,script,iframe') && typeof window.__w05_executed==='undefined'})()`));
 }
 await send('Emulation.setScriptExecutionDisabled',{value:true});
 for (const lang of ['es','en']) {
  await navigate(lang==='es'?'/':'/en/',false);
  await test(`${lang} no-JS SSR source exactly matches fixture and is visible`,async()=>await ev(`(() => {const s=document.querySelector('[data-md-source]');return !!s && !!s.getClientRects().length && s.textContent===${JSON.stringify(expected)} && typeof window.__w05_executed==='undefined' && !s.querySelector('img,script,iframe')})()`));
 }
 await send('Emulation.setScriptExecutionDisabled',{value:false});
 check('no browser console errors',errors.length===0,errors.length?JSON.stringify(errors):'');
} catch(e) { check('browser harness',false,e.stack); }
finally { await cleanup(); }
console.log(`Summary: ${passed} passed, ${failed} failed.`);
if(failed) process.exitCode=1;
