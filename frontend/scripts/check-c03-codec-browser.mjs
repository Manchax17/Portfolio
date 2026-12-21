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

 const q = v => JSON.stringify(v);
 const click = async sel => { await ev(`(() => {const e=document.querySelector(${q(sel)}); if(!e) throw Error('missing '+${q(sel)}); e.scrollIntoView({block:'center'}); e.click()})()`); await sleep(300); };
 const PANEL = `[data-codec-panel]`;
 const dlgText = () => ev(`document.querySelector('[data-codec-dialog]').textContent`);
 const status = () => ev(`document.querySelector(${q(PANEL)}).dataset.codecStatus`);
 const say = async (sel) => { await click(sel); await sleep(250); };

 await test('initial: only Call enabled', async () => (await ev(`document.querySelector('[data-codec-call]').disabled===false && document.querySelector('[data-codec-advance]').disabled && document.querySelector('[data-codec-end]').disabled`)));
 await click(`${PANEL} [data-codec-call]`);
 await test('connecting after Call, Call disabled (no parallel call)', async () => (await status()) === 'connecting' && (await ev(`document.querySelector('[data-codec-call]').disabled===true`)));
 await sleep(1200);
 await test('writing UNKNOWN line 1 with talk frame only on UNKNOWN', async () => {
  const st = await status(); const active = await ev(`document.querySelector(${q(PANEL)}).dataset.activeSpeaker`);
  const u = await ev(`document.querySelector('[data-codec-portrait="unknown"]').dataset.codecState`);
  const m = await ev(`document.querySelector('[data-codec-portrait="manchax17"]').dataset.codecState`);
  return st === 'writing' && active === 'unknown' && u.startsWith('talk') && !m.startsWith('talk');
 });
 const len1 = (await dlgText()).length;
 await sleep(700);
 const len2 = (await dlgText()).length;
 await test('typewriter progresses', async () => len2 > len1);

 await say(`${PANEL} [data-codec-advance]`);
 await test('advance completes line 1 (awaiting)', async () => (await status()) === 'awaiting' && (await dlgText()).includes('Hemos detectado un nuevo visitante'));
 await click(`${PANEL} [data-codec-advance]`); await click(`${PANEL} [data-codec-advance]`); await click(`${PANEL} [data-codec-advance]`);
 await sleep(400);
 await test('rapid advances coherent (no skipped/corrupt state)', async () => ['writing','awaiting'].includes(await status()));

 await say(`${PANEL} [data-codec-replay]`);
 await test('replay restarts current line typing', async () => (await status()) === 'writing' && (await dlgText()).length <= 40);

 await ev(`document.querySelector('[data-codec-panel]').scrollIntoView({block:'start'}); window.scrollBy(0, 3000)`);
 await sleep(300);
 const frozen1 = await dlgText();
 await sleep(900);
 await test('writing suspended offscreen', async () => (await dlgText()) === frozen1);
 await ev(`document.querySelector('[data-codec-panel]').scrollIntoView({block:'center'})`);
 await sleep(900);
 await test('writing resumes on return', async () => (await dlgText()).length > frozen1.length);

 for (let i = 0; i < 16 && (await status()) !== 'ended'; i++) { await say(`${PANEL} [data-codec-advance]`); }
 await test('conversation ends with last line', async () => (await status()) === 'ended' && (await dlgText()).includes('Bienvenido a Pink Noir'));
 await shot('01-conversation-ended.png');

 await say(`${PANEL} [data-codec-call]`);
 await sleep(1200);
 await say(`${PANEL} [data-codec-end]`);
 await test('end during writing -> ended, Call re-enabled', async () => (await status()) === 'ended' && !(await ev(`document.querySelector('[data-codec-call]').disabled`)));

 await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
 await navigate('/');
 await click(`${PANEL} [data-codec-call]`);
 await sleep(1400);
 await test('reduced motion: full line immediately, idle frames', async () => (await status()) === 'awaiting' && (await ev(`document.querySelector('[data-codec-portrait="manchax17"]').dataset.codecState`)) === 'idle');
 await send('Emulation.setEmulatedMedia', { features: [] });

 await navigate('/en/');
 await click(`${PANEL} [data-codec-call]`);
 await sleep(1500);
 await test('EN conversation under way', async () => ((await dlgText()).includes('do you read me') || (await dlgText()).length > 0) && (await status()) === 'writing');

 await send('Emulation.setDeviceMetricsOverride', { width:390, height:844, deviceScaleFactor:2, mobile:true });
 await navigate('/');
 await test('mobile no h-overflow', async () => (await ev(`document.documentElement.scrollWidth`)) <= 390);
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
