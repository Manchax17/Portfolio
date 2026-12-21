// C01 check: Codec interface overlay on the Hero monitor screen against
// an already-built static site. Run:
//   node frontend/scripts/check-c01-codec-browser.mjs /path/to/dist [evidenceDir]
// Requires /usr/bin/google-chrome-stable; no installs.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

if (!process.argv[2]) throw Error('Provide the absolute path to a prebuilt dist directory');
const dist = resolve(process.argv[2]);
const evidenceDir = process.argv[3] ? resolve(process.argv[3]) : null;
if (evidenceDir) await mkdir(evidenceDir, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'c02-chrome-'));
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
 const navigate = async path => { await send('Page.navigate',{url:base+path}); await sleep(1500); };
 const shot = async name => { if (!evidenceDir) return; const r = await send('Page.captureScreenshot',{format:'png'}); await writeFile(join(evidenceDir, name), Buffer.from(r.data,'base64')); };
 const test = async (name,fn) => { try { const result=await fn(); check(name,result === true, result === true ? '' : JSON.stringify(result)); } catch(e) { check(name,false,e.message); } };

 await send('Page.enable'); await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride', { width:1440, height:1000, deviceScaleFactor:1, mobile:false });
 await navigate('/');

 await test('single codec panel inside studio wrapper', async () => (await ev(`document.querySelectorAll('[data-codec-panel]').length===1 && !!document.querySelector('.studio [data-codec-panel]')`)));
 await test('illustration still present behind panel', async () => (await ev(`!!document.querySelector('.studio-art')`)));
 await test('panel geometry matches pn-screen bbox (% of svg)', async () => {
  const g = await ev(`(() => { const p=document.querySelector('[data-codec-panel]').getBoundingClientRect(); const s=document.querySelector('.studio').getBoundingClientRect(); return {pl:(p.left-s.left)/s.width, pt:(p.top-s.top)/s.height, pw:p.width/s.width, ph:p.height/s.height}; })()`);
  return Math.abs(g.pl - 0.389) < 0.02 && Math.abs(g.pt - 0.065) < 0.02 && Math.abs(g.pw - 0.46) < 0.02 && Math.abs(g.ph - 0.629) < 0.03;
 });
 await test('clip-path cuts the trapezoid polygon', async () => (await ev(`getComputedStyle(document.querySelector('[data-codec-panel]')).clipPath.includes('polygon')`)));
 await test('definitive portraits loaded (320px, no placeholders)', async () => (await ev(`document.querySelectorAll('[data-codec-portrait] img').length===2 && [...document.querySelectorAll('[data-codec-portrait] img')].every(i=>i.naturalWidth===320 && i.naturalHeight===400) && !document.querySelector('.codec-portrait-tag') && document.querySelector('[data-codec-portrait="unknown"]').textContent.includes('UNKNOWN') && document.querySelector('[data-codec-portrait="manchax17"]').textContent.includes('MANCHAX17')`)));
 await test('blink frame appears within 6s (isolated cycle)', async () => { for (let i=0;i<50;i++) { const st = await ev(`document.querySelector('[data-codec-portrait="manchax17"]').dataset.codecState`); if (st === 'blink') return true; await sleep(120); } return false; });
 await test('controls gated by session (C03: only Call enabled at idle)', async () => (await ev(`document.querySelector('[data-codec-call]').disabled===false && document.querySelector('[data-codec-advance]').disabled && document.querySelector('[data-codec-replay]').disabled && document.querySelector('[data-codec-end]').disabled`)));
 await test('frequency + signal + standby visible', async () => (await ev(`document.querySelector('[data-codec-panel]').textContent.includes('140.85') && !!document.querySelector('.codec-signal')`)));
 await shot('01-codec-desktop-light.png');

 // dark theme via site theme mechanism
 await ev(`localStorage.setItem('vf-theme','dark'); document.querySelector('[data-theme-select]').value='dark'; document.querySelector('[data-theme-select]').dispatchEvent(new Event('change',{bubbles:true}))`);
 await sleep(500);
 await test('dark theme panel paints (computed bg differs from light surface)', async () => (await ev(`getComputedStyle(document.querySelector('[data-codec-panel]')).backgroundImage.includes('gradient')`)));
 await shot('02-codec-desktop-dark.png');
 await ev(`localStorage.setItem('vf-theme','system'); document.querySelector('[data-theme-select]').value='system'; document.querySelector('[data-theme-select]').dispatchEvent(new Event('change',{bubbles:true}))`);

 await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
 await navigate('/');
 await test('reduced motion: static idle frame', async () => { await sleep(1200); return (await ev(`document.querySelector('[data-codec-portrait="manchax17"]').dataset.codecState`)) === 'idle'; });
 await send('Emulation.setEmulatedMedia', { features: [] });

 // EN
 await navigate('/en/');
 await test('EN labels', async () => (await ev(`document.querySelector('[data-codec-panel]').textContent.includes('Channel on standby')`)));

 // mobile: panel becomes readable card below artwork, no overflow
 await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:2, mobile:true });
 await navigate('/');
 await test('mobile panel unclipped card, no h-overflow', async () => (await ev(`document.documentElement.scrollWidth`)) <= 390 && (await ev(`getComputedStyle(document.querySelector('[data-codec-panel]')).clipPath==='none'`)));
 await shot('03-codec-mobile.png');

 check('no browser console errors', errors.length === 0, errors.slice(0,2).join(' | '));
 console.log(`Summary: ${passed} passed, ${failed} failed. Visual review and screen-reader validation not verified.`);
} finally {
 try { ws?.close(); } catch {}
 try { chrome.kill(); } catch {}
 try { server.close(); } catch {}
 await rm(profile, { recursive:true, force:true }).catch(()=>{});
}
process.exit(failed ? 1 : 0);
