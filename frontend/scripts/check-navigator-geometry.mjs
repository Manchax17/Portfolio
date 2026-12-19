/**
 * M04-R1 regression check: section-navigator geometry.
 *
 * Prerequisites (this repo has no frontend test runner wired in CI):
 *   1. `npm run build` in frontend/
 *   2. Serve the build:  python3 -m http.server 4399 --directory dist
 *   3. Chrome headless with remote debugging on port 9223.
 *   4. `node scripts/check-navigator-geometry.mjs`
 *      (override endpoints with BASE_URL / CDP_URL env vars)
 *
 * Fails (exit 1) if markers are grouped/collapsed, outside the track, or the
 * thumb cannot reach the track extremes — the M05-R1 regression where
 * measuring a display:none track compressed every marker to the centre.
 */
const BASE = process.env.BASE_URL ?? 'http://localhost:4399';
const CDP = process.env.CDP_URL ?? 'http://localhost:9223';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const list = await (await fetch(`${CDP}/json/list`)).json();
const page = list.find(t => t.type === 'page');
if (!page) throw new Error('No debuggable page target (is Chrome running with --remote-debugging-port?)');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener('message', e => {
	const m = JSON.parse(e.data);
	if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) =>
	new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => {
	const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
	if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
	return r.result.result.value;
};

const failures = [];
const check = (name, ok, detail) => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures.push(name);
};

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${BASE}/` });
await sleep(1500);
// Navigator off-by-default: enable it as a user would (panel toggle), which is
// exactly the path that regressed when markers measured a hidden track.
await ev(`document.querySelector('[data-settings-button]').click()`);
await sleep(300);
if ((await ev(`document.documentElement.dataset.nav`)) !== 'on')
	await ev(`document.querySelector('[data-nav-toggle]').click()`);
await sleep(600);

const geometry = () => ev(`(() => {
	const track = document.querySelector('[data-secnav-track]').getBoundingClientRect();
	const rail = document.querySelector('.secnav-rail').getBoundingClientRect();
	const thumb = document.querySelector('[data-secnav-thumb]').getBoundingClientRect();
	const cy = r => r.top + r.height / 2;
	const markers = [...document.querySelectorAll('[data-secnav-marker]')].map(a => {
		const dot = a.querySelector('.secnav-dot').getBoundingClientRect();
		return cy(dot);
	});
	return { trackTop: track.top, trackBottom: track.bottom, trackHeight: track.height, railTop: rail.top, railBottom: rail.bottom, thumbCy: cy(thumb), markers };
})()`);

let g = await geometry();
check('4 markers present', g.markers.length === 4, `${g.markers.length} markers`);
check('markers monotonic', g.markers.every((y, i) => i === 0 || y > g.markers[i - 1]), g.markers.map(Math.round).join(', '));
const spread = (g.markers.at(-1) - g.markers[0]) / g.trackHeight;
check('markers not grouped (spread > 35% of track)', spread > 0.35, `${Math.round(spread * 100)}% of track`);
check('markers inside track', g.markers.every(y => y >= g.trackTop && y <= g.trackBottom));
check('rail bottom aligns with last marker', Math.abs(g.railBottom - g.markers.at(-1)) <= 3, `rail ${Math.round(g.railBottom)} vs marker ${Math.round(g.markers.at(-1))}`);
check('thumb at 0% sits at rail top', Math.abs(g.thumbCy - g.railTop) <= 3, `thumb ${Math.round(g.thumbCy)} vs railTop ${Math.round(g.railTop)}`);

await ev(`window.scrollTo(0, document.documentElement.scrollHeight)`);
await sleep(1200);
g = await geometry();
check('thumb reaches 100% at rail bottom', Math.abs(g.thumbCy - g.railBottom) <= 3, `thumb ${Math.round(g.thumbCy)} vs railBottom ${Math.round(g.railBottom)}`);
check('markers stable after scrolling', g.markers.every(y => y >= g.trackTop && y <= g.trackBottom));

await ev(`window.scrollTo({ top: 0, behavior: 'instant' })`);
await sleep(800);
g = await geometry();
check('thumb returns to 0%', Math.abs(g.thumbCy - g.railTop) <= 3);

ws.close();
if (failures.length) {
	console.error(`\n${failures.length} geometry check(s) failed`);
	process.exit(1);
}
console.log('\nAll navigator geometry checks passed.');
