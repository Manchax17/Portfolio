// Observational CDP lab sample, not Lighthouse or field Core Web Vitals.
// Run separately on each prepared build: node frontend/scripts/check-w05-performance-compare.mjs /absolute/path/to/dist common|w05
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, stat, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

if (!process.argv[2] || !['common','w05','trace','trace-run','dom-diagnostic','dom-normal','dom-removed'].includes(process.argv[3]) || (process.argv[3] === 'trace' && !process.argv[4])) throw Error('Usage: node frontend/scripts/check-w05-performance-compare.mjs BASE_DIST common|w05|trace|dom-diagnostic [CANDIDATE_DIST]');
const mode = process.argv[3];
const traceRun = ['trace-run','dom-normal','dom-removed'].includes(mode);
if (mode === 'dom-diagnostic') {
 for (const [trial, condition] of ['normal','removed','removed','normal','normal','removed'].entries()) {
  const result = await new Promise((resolveResult, reject) => {
   const child = spawn(process.execPath, [process.argv[1], process.argv[2], `dom-${condition}`], {stdio:['ignore','pipe','pipe']});
   let out='', err=''; child.stdout.on('data', chunk => out += chunk); child.stderr.on('data', chunk => err += chunk);
   child.on('error', reject); child.on('close', code => code === 0 ? resolveResult(JSON.parse(out)) : reject(Error(`diagnostic trial ${trial + 1} exit ${code}: ${err}`)));
  });
  console.log(JSON.stringify({trial:trial + 1, condition, ...result}));
 }
 process.exit(0);
}
if (mode === 'trace') {
 const builds = [resolve(process.argv[2]), resolve(process.argv[4])];
 const order = [0,1,1,0,0,1];
 for (const [trial, index] of order.entries()) {
  const result = await new Promise((resolveResult, reject) => {
   const child = spawn(process.execPath, [process.argv[1], builds[index], 'trace-run'], {stdio:['ignore','pipe','pipe']});
   let out='', err=''; child.stdout.on('data', chunk => out += chunk); child.stderr.on('data', chunk => err += chunk);
   child.on('error', reject); child.on('close', code => code === 0 ? resolveResult(JSON.parse(out)) : reject(Error(`trace run ${trial + 1} exit ${code}: ${err}`)));
  });
  console.log(JSON.stringify({trial:trial + 1, build:index ? 'candidate' : 'baseline', ...result}));
 }
 process.exit(0);
}
const dist = resolve(process.argv[2]);
const fingerprint = async path => createHash('sha256').update(await readFile(path)).digest('hex');
const buildIndexSha256 = await fingerprint(join(dist, 'index.html'));
const profile = await mkdtemp(join(tmpdir(), 'w05-performance-chrome-'));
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
const traceDir = traceRun ? await mkdtemp(join(tmpdir(), 'w05-perspective-trace-')) : null;
let chrome, ws;
try {
 await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
 const base = `http://127.0.0.1:${server.address().port}`;
 chrome = spawn('/usr/bin/google-chrome-stable', ['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'], {stdio:'ignore'});
 let port;
 for (let i=0; i<100 && !port; i++) { try { port = Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]); } catch { await sleep(100); } }
 if (!port) throw Error('Chrome did not expose DevToolsActivePort');
 const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
 const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
 ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
 await new Promise((resolve,reject) => { ws.addEventListener('open',resolve,{once:true}); ws.addEventListener('error',reject,{once:true}); });
 let id=0; const pending=new Map();
 let traceEvents = [], traceFinished;
 ws.addEventListener('message', e => { const m=JSON.parse(e.data); if (m.id && pending.has(m.id)) { const p=pending.get(m.id); pending.delete(m.id); m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result); } else if (m.method === 'Tracing.dataCollected') traceEvents.push(...m.params.value); else if (m.method === 'Tracing.tracingComplete' && traceFinished) traceFinished(); });
 const send = (method,params={}) => new Promise((resolve,reject) => { const n=++id; pending.set(n,{resolve,reject}); ws.send(JSON.stringify({id:n,method,params})); });
 const ev = async expression => { const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
 await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
 await send('Network.setCacheDisabled',{cacheDisabled:true});
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await send('Emulation.setCPUThrottlingRate',{rate:4});
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`(() => {
  const data=window.__perf={lcp:[],shifts:[],tasks:[],frames:[],clicks:[],supported:PerformanceObserver.supportedEntryTypes};
  document.addEventListener('click', e => data.clicks.push({trusted:e.isTrusted,time:performance.now(),target:e.target.closest('button')?.outerHTML.slice(0,250) || null}), true);
  for(const [type,key] of [['largest-contentful-paint','lcp'],['layout-shift','shifts'],['longtask','tasks']]) {
   if(!data.supported.includes(type)) continue;
   new PerformanceObserver(list => { for(const e of list.getEntries()) {
    if(type==='largest-contentful-paint') data[key].push({startTime:e.startTime,size:e.size,element:e.element?.tagName || null});
    if(type==='layout-shift' && !e.hadRecentInput) data[key].push({startTime:e.startTime,value:e.value});
    if(type==='longtask') data[key].push({startTime:e.startTime,duration:e.duration});
   }}).observe({type,buffered:true});
  }
 })()`});
 const runs=[];
 for(let i=0;i<(traceRun ? 1 : 3);i++) {
  await send('Network.clearBrowserCache');
  await send('Page.navigate',{url:base+'/'});
  await sleep(5000);
  // A bounded interaction sample, not INP or Lighthouse TBT.
  await ev(`window.__interactionStart=performance.now();window.__frameStart=performance.now();requestAnimationFrame(function frame(t){if(t-window.__frameStart<3000){__perf.frames.push(t);requestAnimationFrame(frame)}})`);
  for(let j=0;j<5;j++) { await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:195,y:422,deltaX:0,deltaY:350}); await sleep(350); }
  await sleep(1600);
  const data=await ev(`(() => {const p=__perf;let max=0,sum=0,start=0,last=0;for(const s of p.shifts){if(!sum || s.startTime-last>=1000 || s.startTime-start>=5000){sum=s.value;start=s.startTime}else sum+=s.value;last=s.startTime;max=Math.max(max,sum)}const frames=p.frames.slice(1).map((t,i)=>t-p.frames[i]);const tasks=p.tasks.filter(t=>t.startTime+t.duration>=__interactionStart);return {lcpCandidates:p.lcp,clsMaxSession:max,shifts:p.shifts,scrollLongTasks:tasks,domNodes:document.getElementsByTagName('*').length,frameIntervalsMs:frames.length?{count:frames.length,mean:frames.reduce((a,b)=>a+b,0)/frames.length,max:Math.max(...frames),over16_7:frames.filter(x=>x>16.7).length}:null,supported:p.supported}})()`);
  if (!data.supported.includes('longtask')) throw Error('longtask observer unsupported');
  const actions=[];
  let diagnostic = null;
  if (mode === 'dom-normal' || mode === 'dom-removed') {
   diagnostic = await ev(`(() => {const selectors=['[data-file-explorer]','[data-markdown-viewer]','[data-vdesktop-window-for="explorer"]','[data-vdesktop-window-for="viewer"]'];const nodes=selectors.map(s=>[...document.querySelectorAll(s)]);if(nodes.some(v=>v.length!==1)) throw Error('expected one explorer and viewer and their frames');const before=document.getElementsByTagName('*').length;if(${mode === 'dom-removed'}) nodes.forEach(v=>v[0].remove());const remaining=selectors.map(s=>document.querySelectorAll(s).length);if(remaining.some(n=>n!==${mode === 'dom-removed' ? 0 : 1})) throw Error('diagnostic DOM assertion failed');return {before,after:document.getElementsByTagName('*').length,remaining}})()`);
  }
  const domBefore=await ev(`document.getElementsByTagName('*').length`);
  const act=async (name, selector, assertion) => {
   const point=await ev(`(() => {const e=document.querySelector(${JSON.stringify(selector)});if(!e) throw Error('missing target');e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=e.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2;const hit=document.elementFromPoint(x,y);if(!hit || !e.contains(hit)) throw Error('target obscured: '+${JSON.stringify(selector)});return {x,y}})()`);
   if (traceRun) {
    traceEvents = [];
    await send('Tracing.start',{categories:'devtools.timeline,v8,blink.user_timing,disabled-by-default-devtools.timeline',transferMode:'ReportEvents'});
    await send('Profiler.enable'); await send('Profiler.start');
    await ev(`console.timeStamp(${JSON.stringify(name + ' input before dispatch')})`);
   }
   const start=await ev('performance.now()');
   await send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});
   await send('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});
   await sleep(300);
   const result=await ev(`(() => {const end=performance.now();return {end,asserted:!!(${assertion}),click:__perf.clicks.at(-1),tasks:__perf.tasks.filter(t=>t.startTime<end && t.startTime+t.duration>=${start})}})()`);
   if(!result.asserted || !result.click?.trusted || result.click.time<start) throw Error(`${name}: assertion or trusted input failed: ${JSON.stringify(result)}`);
   if (traceRun) {
    await ev(`console.timeStamp(${JSON.stringify(name + ' observation end')})`);
    const cpu = await send('Profiler.stop');
    const completed = new Promise(resolveDone => { traceFinished = resolveDone; });
    await send('Tracing.end'); await completed; traceFinished = null;
    const prefix = join(traceDir, name.replaceAll(' ','-'));
    await writeFile(prefix + '.trace.json', JSON.stringify({traceEvents}));
    await writeFile(prefix + '.cpuprofile', JSON.stringify(cpu.profile));
    const main = traceEvents.find(e => e.name === 'thread_name' && e.args?.name === 'CrRendererMain');
    const events = traceEvents.filter(e => main && e.pid === main.pid && e.tid === main.tid && e.dur && ['RunTask','Layout','UpdateLayoutTree','RecalculateStyles','FunctionCall','EventDispatch','EvaluateScript'].includes(e.name)).map(e => ({name:e.name,ts:e.ts,durationMs:e.dur/1000}));
    const nodes = new Map(cpu.profile.nodes.map(n => [n.id,n]));
    const counts = new Map(); for (const id of cpu.profile.samples || []) counts.set(id,(counts.get(id) || 0)+1);
    const cpuTop = [...counts].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([id,samples])=>({samples,callFrame:nodes.get(id)?.callFrame}));
    const top = names => events.filter(e => names.includes(e.name)).sort((a,b)=>b.durationMs-a.durationMs).slice(0,3);
    result.trace = {prefix, mainThread:main ? {pid:main.pid,tid:main.tid} : null, markers:traceEvents.filter(e=>e.name === 'TimeStamp').map(e=>({ts:e.ts,data:e.args?.data})), tasks:top(['RunTask']), layoutStyle:top(['Layout','UpdateLayoutTree','RecalculateStyles']), scriptEvents:top(['FunctionCall','EventDispatch','EvaluateScript']), cpuSamples:cpu.profile.samples?.length || 0, cpuTop};
   }
   actions.push({name,start,...result});
  };
  if(mode === 'common' || traceRun) {
  await act('virtual perspective','[data-vdesktop-toggle]',`document.querySelector('[data-virtual-desktop]').dataset.perspective==='virtual'`);
  if (mode === 'dom-normal' || mode === 'dom-removed') {
   diagnostic.afterVirtual = await ev(`['[data-file-explorer]','[data-markdown-viewer]','[data-vdesktop-window-for="explorer"]','[data-vdesktop-window-for="viewer"]'].map(s=>document.querySelectorAll(s).length)`);
   if (diagnostic.afterVirtual.some(n=>n!==(mode === 'dom-removed' ? 0 : 1))) throw Error('diagnostic nodes changed during virtual transition');
  }
  await act('conventional perspective','[data-vdesktop-toggle]',`document.querySelector('[data-virtual-desktop]').dataset.perspective==='conventional'`);
  } else {
  await act('virtual perspective','[data-vdesktop-toggle]',`document.querySelector('[data-virtual-desktop]').dataset.perspective==='virtual'`);
  if (await ev(`!document.querySelector('[data-vdesktop-window-for="viewer"]').hidden`)) {
   await act('focus viewer before closing','[data-vdesktop-open="viewer"]',`!document.querySelector('[data-vdesktop-window-for="viewer"]').hidden`);
   await act('close viewer before opening','[data-vdesktop-close="viewer"]',`document.querySelector('[data-vdesktop-window-for="viewer"]').hidden`);
  }
  if (await ev(`!document.querySelector('[data-vdesktop-window-for="explorer"]').hidden`)) {
   await act('focus explorer before closing','[data-vdesktop-open="explorer"]',`!document.querySelector('[data-vdesktop-window-for="explorer"]').hidden`);
   await act('close explorer before opening','[data-vdesktop-close="explorer"]',`document.querySelector('[data-vdesktop-window-for="explorer"]').hidden`);
  }
  await act('open explorer','[data-vdesktop-open="explorer"]',`!document.querySelector('[data-vdesktop-window-for="explorer"]').hidden`);
  await act('open projects','[data-explorer-row][data-path="/home/manchax17/projects"] [data-explorer-open]',`!!document.querySelector('[data-explorer-row][data-path="/home/manchax17/projects/groundsafe-analytics.md"]')`);
  await act('open viewer','[data-explorer-row][data-path="/home/manchax17/projects/groundsafe-analytics.md"] [data-explorer-open]',`document.querySelector('[data-md-path]').textContent==='/home/manchax17/projects/groundsafe-analytics.md' && !document.querySelector('[data-vdesktop-window-for="viewer"]').hidden`);
  await act('source','[data-md-mode="source"]',`document.querySelector('[data-md-mode="source"]').getAttribute('aria-pressed')==='true' && !document.querySelector('[data-md-source]').hidden`);
  await act('preview','[data-md-mode="preview"]',`document.querySelector('[data-md-mode="preview"]').getAttribute('aria-pressed')==='true' && !document.querySelector('[data-md-preview]').hidden`);
  await act('conventional perspective','[data-vdesktop-toggle]',`document.querySelector('[data-virtual-desktop]').dataset.perspective==='conventional' && document.querySelector('[data-md-path]').textContent==='/home/manchax17/projects/groundsafe-analytics.md'`);
  }
  data.w05={diagnostic,domBefore,domAfter:await ev(`document.getElementsByTagName('*').length`),actions};
  runs.push(data);
 }
 const median = a => { const x=a.filter(v=>v!=null).sort((a,b)=>a-b); return x.length===3?x[1]:null; };
 console.log(JSON.stringify({date:new Date().toISOString(),browser:version.Browser,dist,buildIndexSha256,mode,traceDir,provenance:'index.html SHA-256 identifies the served index only; does not establish full build provenance',conditions:'localhost HTTP; /; 390x844 DPR 1; 4x CPU; cache disabled and cleared; no network throttling; 5s wait then five synthetic wheel events at 350ms intervals; 3s rAF sample; then trusted CDP clicks with DOM assertions, 300ms observation after each; headless --disable-gpu',runs,medians:{lcpMs:median(runs.map(r=>r.lcpCandidates.at(-1)?.startTime)),clsMaxSession:median(runs.map(r=>r.clsMaxSession)),domNodes:median(runs.map(r=>r.domNodes)),scrollMaxLongTaskMs:median(runs.map(r=>Math.max(0,...r.scrollLongTasks.map(t=>t.duration)))),frameMeanMs:median(runs.map(r=>r.frameIntervalsMs?.mean))}},null,2));
} finally {
 ws?.close();
 if(chrome) { chrome.kill('SIGTERM'); await new Promise(resolve => { if(chrome.exitCode!==null || chrome.signalCode!==null) resolve(); else chrome.once('exit',resolve); }); }
 if(server.listening) await new Promise(resolve => server.close(resolve));
 await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
}
