/**
 * W02 check: WindowManager pure state logic (window-manager.ts).
 * Run: node frontend/scripts/check-window-manager.mjs (no browser needed)
 * Covers open-without-duplication, close/minimize/restore, maximize with
 * geometry restore, focus/z-order, clamping, container resize re-clamp,
 * and safe persistence restore (corrupt data, unknown apps, bad numbers).
 */
const {
	createWindowManagerState,
	openWindow,
	closeWindow,
	minimizeWindow,
	restoreWindow,
	toggleMaximizeWindow,
	focusWindow,
	moveWindow,
	resizeWindow,
	clampAllWindows,
	clampBounds,
	serializeWindowManager,
	parseWindowManager,
	storageKeyForInstance,
	mergeLegacyGeometries,
	snapWindow,
	unsnapWindow,
} = await import('../src/components/portfolio/virtual-desktop/window-manager.ts');

let failures = 0;
const check = (name, ok, detail = '') => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures++;
};
const WS = { width: 1000, height: 600 };
const APPS = ['pet', 'disc'];

// Creation + open without duplication
let s = createWindowManagerState(APPS, WS);
check('initial conventional', s.windows.pet.status === 'conventional' && s.activeAppId === null);
s = openWindow(s, 'pet');
check('open pet active', s.windows.pet.status === 'open' && s.activeAppId === 'pet');
const z1 = s.windows.pet.z;
s = openWindow(s, 'pet');
check('re-open does not duplicate, bumps z', Object.keys(s.windows).length === 2 && s.windows.pet.z > z1);
check('single window entry per app', s.windows.pet.appId === 'pet');

// Focus / z-order
s = openWindow(s, 'disc');
check('disc becomes active on open', s.activeAppId === 'disc' && s.windows.disc.z > s.windows.pet.z);
s = focusWindow(s, 'pet');
check('focus pet brings to front', s.activeAppId === 'pet' && s.windows.pet.z > s.windows.disc.z);
const sFocusNoop = focusWindow(s, 'pet');
check('focus already-active is no-op', sFocusNoop.nextZ === s.nextZ);

// Minimize restores focus to next visible; restore reopens
s = minimizeWindow(s, 'pet');
check('minimize pet -> disc active', s.windows.pet.status === 'minimized' && s.activeAppId === 'disc');
s = restoreWindow(s, 'pet');
check('restore minimized opens+focuses', s.windows.pet.status === 'open' && s.activeAppId === 'pet');

// Close parks (state retained) and falls back focus
s = closeWindow(s, 'pet');
check('close pet -> disc active', s.windows.pet.status === 'closed' && s.activeAppId === 'disc');
check('closed keeps geometry', s.windows.pet.bounds.width > 0);
s = closeWindow(s, 'disc');
check('close last -> no active', s.activeAppId === null);
s = restoreWindow(s, 'disc');
check('reopen closed works', s.windows.disc.status === 'open');

// Maximize saves + restores geometry exactly (within clamp)
const before = { ...s.windows.disc.bounds };
s = toggleMaximizeWindow(s, 'disc', WS);
check('maximize fills workspace', s.windows.disc.maximized === true &&
	s.windows.disc.bounds.x === 0 && s.windows.disc.bounds.width === WS.width && s.windows.disc.bounds.height === WS.height);
check('maximize keeps prevBounds', s.windows.disc.prevBounds !== null && s.windows.disc.prevBounds.width === before.width);
s = toggleMaximizeWindow(s, 'disc', WS);
check('unmaximize restores geometry', s.windows.disc.maximized === false && s.windows.disc.bounds.width === before.width && s.windows.disc.bounds.x === before.x);
check('move ignored while maximized cycle', (() => { const m = toggleMaximizeWindow(s, 'disc', WS); const moved = moveWindow(m, 'disc', 400, 400, WS); return moved.windows.disc.bounds.x === 0; })());

// Move/resize clamping
let m = openWindow(createWindowManagerState(APPS, WS), 'pet');
m = moveWindow(m, 'pet', 99999, 99999, WS);
check('move clamps inside workspace', m.windows.pet.bounds.x <= WS.width - 80 && m.windows.pet.bounds.y <= WS.height - 44);
m = moveWindow(m, 'pet', -99999, -50, WS);
check('move clamps not lost offscreen', m.windows.pet.bounds.x >= -(m.windows.pet.bounds.width - 80) && m.windows.pet.bounds.y >= 0);
m = resizeWindow(m, 'pet', 10, 10, WS);
check('resize clamps to minimums', m.windows.pet.bounds.width >= 260 && m.windows.pet.bounds.height >= 180);
m = resizeWindow(m, 'pet', 99999, 99999, WS);
check('resize clamps to workspace', m.windows.pet.bounds.width <= WS.width && m.windows.pet.bounds.height <= WS.height);

// W04 geometry remains reachable, including persisted positions below the workspace.
for (const appId of ['terminal', 'explorer', 'viewer']) {
	const apps = [appId];
	const expected = { x: 120, y: 500, width: 560, height: 520 };
	const same = (actual, bounds) => JSON.stringify(actual) === JSON.stringify(bounds);
	let state = openWindow(createWindowManagerState(apps, WS), appId);
	state = moveWindow(state, appId, 120, 500, WS);
	check(`${appId} move preserves W04 geometry and reachable title`, same(state.windows[appId].bounds, expected) && state.windows[appId].bounds.y <= WS.height - 44);
	const raw = JSON.stringify({ [appId]: { bounds: expected, status: 'open', maximized: false } });
	let restored = parseWindowManager(raw, apps, WS);
	check(`${appId} persisted restore preserves W04 geometry`, same(restored.windows[appId].bounds, expected) && restored.windows[appId].status === 'open');
	restored = resizeWindow(restored, appId, 400, 300, WS);
	const resized = { x: 120, y: 500, width: 400, height: 300 };
	check(`${appId} resize preserves position`, same(restored.windows[appId].bounds, resized));
	restored = toggleMaximizeWindow(restored, appId, WS);
	check(`${appId} maximize fills workspace`, same(restored.windows[appId].bounds, { x: 0, y: 0, width: 1000, height: 600 }));
	restored = toggleMaximizeWindow(restored, appId, WS);
	check(`${appId} unmaximize restores geometry`, same(restored.windows[appId].bounds, resized));
	state = moveWindow(state, appId, 99999, 99999, WS);
	check(`${appId} extreme move retains title access`, same(state.windows[appId].bounds, { x: 920, y: 556, width: 560, height: 520 }));
}

// Unknown apps are ignored by operations
check('unknown app open ignored', openWindow(m, 'nope').windows.nope === undefined);

// Container resize re-clamps all windows (maximized follows workspace)
let r = openWindow(createWindowManagerState(APPS, WS), 'pet');
r = { ...r, windows: { ...r.windows, pet: { ...r.windows.pet, bounds: { x: 900, y: 500, width: 800, height: 500 } } } };
r = clampAllWindows(r, { width: 390, height: 500 });
check('container shrink re-clamps', r.windows.pet.bounds.x + r.windows.pet.bounds.width <= 390 + (r.windows.pet.bounds.width - 80) && r.windows.pet.bounds.width <= 390);
let mx = toggleMaximizeWindow(openWindow(createWindowManagerState(APPS, WS), 'pet'), 'pet', WS);
mx = clampAllWindows(mx, { width: 390, height: 500 });
check('maximized follows new workspace', mx.windows.pet.bounds.width === 390 && mx.windows.pet.bounds.height === 500);

// Persistence: round-trip, corruption, unknown apps, bad numbers
check('storage key per instance', storageKeyForInstance('Accessories_WS') === 'vf-wm-accessoriesws');
let p = openWindow(createWindowManagerState(APPS, WS), 'pet');
p = minimizeWindow(openWindow(p, 'disc'), 'disc');
p = moveWindow(p, 'pet', 120, 90, WS);
const saved = JSON.stringify(serializeWindowManager(p));
const restored = parseWindowManager(saved, APPS, WS);
check('round-trip statuses', restored.windows.pet.status === 'open' && restored.windows.disc.status === 'minimized');
check('round-trip geometry', restored.windows.pet.bounds.x === 120 && restored.windows.pet.bounds.y === 90);
check('round-trip active is top open', restored.activeAppId === 'pet');
// DTE04: relative z-order survives persistence even against registry order.
{
	let q = openWindow(createWindowManagerState(APPS, WS), 'pet');
	q = openWindow(q, 'disc');
	q = focusWindow(q, 'pet');
	const back = parseWindowManager(JSON.stringify(serializeWindowManager(q)), APPS, WS);
	check('round-trip preserves z-order and active', back.windows.pet.z > back.windows.disc.z && back.activeAppId === 'pet');
	const legacy = parseWindowManager(JSON.stringify({ pet: { bounds: { x: 1, y: 1, width: 300, height: 300 }, status: 'open', maximized: false }, disc: { bounds: { x: 2, y: 2, width: 300, height: 300 }, status: 'open', maximized: false } }), APPS, WS);
	check('legacy save without z falls back to registry order', legacy.windows.pet.z < legacy.windows.disc.z);
}
check('conventional windows not serialized', !('pet' in serializeWindowManager(createWindowManagerState(APPS, WS))));
for (const raw of [null, '', 'not-json', '{}', '[]', '"x"']) {
	const q = parseWindowManager(raw, APPS, WS);
	check(`corrupt safe: ${JSON.stringify(raw)}`, q.windows.pet.status === 'conventional');
}
const evil = parseWindowManager(JSON.stringify({
	pet: { bounds: { x: 'a', y: null, width: -5, height: 1e9 }, status: 'open', maximized: 'yes' },
	ghost: { bounds: { x: 0, y: 0, width: 100, height: 100 }, status: 'open' },
}), APPS, WS);
check('evil numbers clamped, ghost ignored', evil.windows.ghost === undefined &&
	Number.isFinite(evil.windows.pet.bounds.x) && evil.windows.pet.bounds.width >= 260 && evil.windows.pet.bounds.height <= WS.height);
check('clampBounds direct', (() => { const b = clampBounds({ x: 5000, y: -20, width: 4000, height: 50 }, WS); return b.x <= WS.width - 80 && b.y === 0 && b.height >= 180; })());

// DTE01 migration merge (pure)
{
	const pro = parseWindowManager(JSON.stringify({ terminal: { bounds: { x: 50, y: 40, width: 500, height: 400 }, status: 'open', maximized: false }, editor: { bounds: { x: 10, y: 10, width: 400, height: 300 }, status: 'minimized', maximized: false } }), ['editor','terminal','explorer','viewer'], WS);
	const acc = parseWindowManager(JSON.stringify({ pet: { bounds: { x: 700, y: 20, width: 320, height: 420 }, status: 'open', maximized: false }, disc: { bounds: { x: 30, y: 30, width: 500, height: 400 }, status: 'closed', maximized: false } }), ['pet','disc'], WS);
	const merged = mergeLegacyGeometries(pro, acc, ['editor','terminal','explorer','viewer','pet','disc','settings'], WS);
	check('migration keeps statuses', merged.windows.terminal.status === 'open' && merged.windows.editor.status === 'minimized' && merged.windows.pet.status === 'open' && merged.windows.disc.status === 'closed');
	check('migration keeps geometry (terminal)', merged.windows.terminal.bounds.x === 50 && merged.windows.terminal.bounds.width === 500);
	check('migration z: accessories after professional', merged.windows.pet.z > merged.windows.terminal.z);
	check('migration active is topmost open (pet)', merged.activeAppId === 'pet');
	check('migration defaults settings window', merged.windows.settings.status === 'conventional');
	// Idempotency path in loadWindowManager: once vf-wm-unified exists it is
	// parsed directly (migration does not re-run), preserving statuses.
	const again = parseWindowManager(JSON.stringify(serializeWindowManager(merged)), ['editor','terminal','explorer','viewer','pet','disc','settings'], WS);
	check('migration idempotent statuses', again.windows.terminal.status === 'open' && again.windows.pet.status === 'open' && again.windows.disc.status === 'closed');
	const corrupt = mergeLegacyGeometries(parseWindowManager('garbage', ['editor','terminal'], WS), parseWindowManager(null, ['pet'], WS), ['editor','pet'], WS);
	check('migration corrupto -> defaults conventional', corrupt.windows.editor.status === 'conventional' && corrupt.windows.pet.status === 'conventional');
}
// DTE06 snap (pure)
{
	let sn = openWindow(createWindowManagerState(APPS, WS), 'pet');
	sn = moveWindow(sn, 'pet', 300, 200, WS);
	const left = snapWindow(sn, 'pet', 'left', WS);
	check('snap left half', left.windows.pet.bounds.x === 0 && left.windows.pet.bounds.width === Math.floor(WS.width/2) && left.windows.pet.bounds.height === WS.height);
	check('snap keeps prevBounds', left.windows.pet.prevBounds?.width === sn.windows.pet.bounds.width);
	const right = snapWindow(sn, 'pet', 'right', WS);
	check('snap right half', right.windows.pet.bounds.x === WS.width - Math.floor(WS.width/2) && right.windows.pet.bounds.width === Math.floor(WS.width/2));
	const restored = unsnapWindow(left, 'pet', WS);
	check('unsnap restores previous geometry', restored.windows.pet.bounds.width === sn.windows.pet.bounds.width && restored.windows.pet.prevBounds === null);
	check('snap minimized is no-op', snapWindow(minimizeWindow(sn, 'pet'), 'pet', 'left', WS).windows.pet.status === 'minimized');
}
console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
