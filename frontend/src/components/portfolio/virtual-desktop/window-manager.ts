/* W02 WindowManager: pure, DOM-free window state per desktop instance
   (open/close/minimize/maximize/restore, focus, z-order, geometry with
   container clamping, and safe persistence). One manager state per
   VirtualDesktop instance; services (audio, registry) stay shared.
   Persistence policy: geometry + open/minimized/maximized status persist
   per instance (`vf-wm-<instance>`); restoring never emits sounds and
   never touches application state (see ADR-0016). */

export interface WindowBounds {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface WorkspaceSize {
	width: number;
	height: number;
}

export type ManagedWindowStatus = 'conventional' | 'open' | 'minimized' | 'closed';

export interface ManagedWindow {
	appId: string;
	status: ManagedWindowStatus;
	bounds: WindowBounds;
	/** Geometry before maximizing, restored on un-maximize. */
	prevBounds: WindowBounds | null;
	maximized: boolean;
	z: number;
}

export interface WindowManagerState {
	windows: Record<string, ManagedWindow>;
	activeAppId: string | null;
	nextZ: number;
}

export const WINDOW_MIN_WIDTH = 260;
export const WINDOW_MIN_HEIGHT = 180;
/** Pixels of a window that must stay reachable inside the workspace. */
const MIN_VISIBLE_X = 80;
const MIN_VISIBLE_TITLE = 44;

export const storageKeyForInstance = (instanceId: string): string =>
	`vf-wm-${instanceId.replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'desktop'}`;

const finite = (v: unknown, fallback: number): number =>
	typeof v === 'number' && Number.isFinite(v) ? v : fallback;

const clamp = (v: number, min: number, max: number): number =>
	Math.min(max, Math.max(min, v));

/** Clamp bounds so the window stays reachable inside the workspace. */
export function clampBounds(bounds: WindowBounds, workspace: WorkspaceSize): WindowBounds {
	const width = clamp(
		finite(bounds.width, WINDOW_MIN_WIDTH),
		Math.min(WINDOW_MIN_WIDTH, workspace.width),
		Math.max(WINDOW_MIN_WIDTH, workspace.width),
	);
	const height = clamp(
		finite(bounds.height, WINDOW_MIN_HEIGHT),
		Math.min(WINDOW_MIN_HEIGHT, workspace.height),
		Math.max(WINDOW_MIN_HEIGHT, workspace.height),
	);
	const x = clamp(
		finite(bounds.x, 16),
		-(width - MIN_VISIBLE_X),
		Math.max(0, workspace.width - MIN_VISIBLE_X),
	);
	const y = clamp(
		finite(bounds.y, 16),
		0,
		Math.max(0, workspace.height - MIN_VISIBLE_TITLE),
	);
	return { x, y, width, height };
}

export const defaultBounds = (workspace: WorkspaceSize, cascadeIndex: number): WindowBounds => {
	const width = Math.min(560, Math.max(WINDOW_MIN_WIDTH, workspace.width - 32));
	const height = Math.min(520, Math.max(WINDOW_MIN_HEIGHT, workspace.height - 32));
	const offset = (cascadeIndex % 5) * 28;
	return clampBounds(
		{ x: 16 + offset, y: 16 + offset, width, height },
		workspace,
	);
};

const makeWindow = (appId: string, workspace: WorkspaceSize, cascadeIndex: number): ManagedWindow => ({
	appId,
	status: 'conventional',
	bounds: defaultBounds(workspace, cascadeIndex),
	prevBounds: null,
	maximized: false,
	z: 0,
});

export function createWindowManagerState(
	appIds: string[],
	workspace: WorkspaceSize,
): WindowManagerState {
	const windows: Record<string, ManagedWindow> = {};
	appIds.forEach((appId, i) => {
		windows[appId] = makeWindow(appId, workspace, i);
	});
	return { windows, activeAppId: null, nextZ: 1 };
}

/** Topmost visible (open, not minimized/closed) window, if any. */
const topVisible = (state: WindowManagerState): ManagedWindow | null => {
	let best: ManagedWindow | null = null;
	for (const win of Object.values(state.windows)) {
		if (win.status !== 'open') continue;
		if (!best || win.z > best.z) best = win;
	}
	return best;
};

const withWindow = (
	state: WindowManagerState,
	appId: string,
	patch: Partial<ManagedWindow>,
): WindowManagerState => {
	const win = state.windows[appId];
	if (!win) return state;
	const windows = { ...state.windows, [appId]: { ...win, ...patch } };
	return { ...state, windows };
};

/** Open (or focus, if already open/minimized): never duplicates. */
export function openWindow(state: WindowManagerState, appId: string): WindowManagerState {
	const win = state.windows[appId];
	if (!win) return state;
	const focused = withWindow(state, appId, { status: 'open', z: state.nextZ });
	return { ...focused, activeAppId: appId, nextZ: state.nextZ + 1 };
}

export function focusWindow(state: WindowManagerState, appId: string): WindowManagerState {
	const win = state.windows[appId];
	if (!win || win.status !== 'open') return state;
	if (state.activeAppId === appId) return state;
	const before = withWindow(state, appId, { z: state.nextZ });
	return { ...before, activeAppId: appId, nextZ: state.nextZ + 1 };
}

export function closeWindow(state: WindowManagerState, appId: string): WindowManagerState {
	const closed = withWindow(state, appId, { status: 'closed', maximized: false, prevBounds: null });
	if (closed.activeAppId !== appId) return closed;
	const top = topVisible(closed);
	return { ...closed, activeAppId: top?.appId ?? null };
}

export function minimizeWindow(state: WindowManagerState, appId: string): WindowManagerState {
	const min = withWindow(state, appId, { status: 'minimized' });
	if (min.activeAppId !== appId) return min;
	const top = topVisible(min);
	return { ...min, activeAppId: top?.appId ?? null };
}

/** Restore a minimized/closed window (keeps maximized geometry if set). */
export function restoreWindow(state: WindowManagerState, appId: string): WindowManagerState {
	return openWindow(state, appId);
}

export function toggleMaximizeWindow(
	state: WindowManagerState,
	appId: string,
	workspace: WorkspaceSize,
): WindowManagerState {
	const win = state.windows[appId];
	if (!win || win.status !== 'open') return state;
	if (win.maximized) {
		const restored = clampBounds(win.prevBounds ?? win.bounds, workspace);
		const next = withWindow(state, appId, {
			bounds: restored,
			prevBounds: null,
			maximized: false,
			z: state.nextZ,
		});
		return { ...next, activeAppId: appId, nextZ: state.nextZ + 1 };
	}
	const full: WindowBounds = { x: 0, y: 0, width: workspace.width, height: workspace.height };
	const next = withWindow(state, appId, {
		bounds: full,
		prevBounds: win.bounds,
		maximized: true,
		z: state.nextZ,
	});
	return { ...next, activeAppId: appId, nextZ: state.nextZ + 1 };
}

/** Move keeping the window reachable; maximized windows do not move. */
export function moveWindow(
	state: WindowManagerState,
	appId: string,
	x: number,
	y: number,
	workspace: WorkspaceSize,
): WindowManagerState {
	const win = state.windows[appId];
	if (!win || win.status !== 'open' || win.maximized) return state;
	return withWindow(state, appId, {
		bounds: clampBounds({ ...win.bounds, x, y }, workspace),
	});
}

export function resizeWindow(
	state: WindowManagerState,
	appId: string,
	width: number,
	height: number,
	workspace: WorkspaceSize,
): WindowManagerState {
	const win = state.windows[appId];
	if (!win || win.status !== 'open' || win.maximized) return state;
	return withWindow(state, appId, {
		bounds: clampBounds({ ...win.bounds, width, height }, workspace),
	});
}

export type SnapEdge = 'left' | 'right';

/** DTE06 snap: occupy exactly the left/right half of the workspace
 *  (full height), keeping the previous bounds as prevBounds for restore. */
export function snapWindow(
	state: WindowManagerState,
	appId: string,
	edge: SnapEdge,
	workspace: WorkspaceSize,
): WindowManagerState {
	const win = state.windows[appId];
	if (!win || win.status !== 'open' || win.maximized) return state;
	const half = Math.floor(workspace.width / 2);
	const bounds: WindowBounds = {
		x: edge === 'left' ? 0 : workspace.width - half,
		y: 0,
		width: half,
		height: workspace.height,
	};
	return withWindow(state, appId, { bounds, prevBounds: win.bounds });
}

/** Restore bounds saved by snapWindow (no-op without a saved geometry). */
export function unsnapWindow(
	state: WindowManagerState,
	appId: string,
	workspace: WorkspaceSize,
): WindowManagerState {
	const win = state.windows[appId];
	if (!win || !win.prevBounds || win.maximized) return state;
	return withWindow(state, appId, {
		bounds: clampBounds(win.prevBounds, workspace),
		prevBounds: null,
	});
}

/** Re-clamp every window after the container changed size. */
export function clampAllWindows(
	state: WindowManagerState,
	workspace: WorkspaceSize,
): WindowManagerState {
	let changed = false;
	const windows: Record<string, ManagedWindow> = {};
	for (const [appId, win] of Object.entries(state.windows)) {
		const bounds = win.maximized
			? { x: 0, y: 0, width: workspace.width, height: workspace.height }
			: clampBounds(win.bounds, workspace);
		const prevBounds = win.prevBounds ? clampBounds(win.prevBounds, workspace) : null;
		changed = changed || JSON.stringify(bounds) !== JSON.stringify(win.bounds) ||
			JSON.stringify(prevBounds) !== JSON.stringify(win.prevBounds);
		windows[appId] = { ...win, bounds, prevBounds };
	}
	return changed ? { ...state, windows } : state;
}

/* ---------------- Persistence (safe restore) ---------------- */

export interface PersistedWindowGeometry {
	bounds: WindowBounds;
	status: 'open' | 'minimized' | 'closed';
	maximized: boolean;
	/** Relative stacking order (DTE04); absent in legacy saves. */
	z?: number;
}

export const serializeWindowManager = (
	state: WindowManagerState,
): Record<string, PersistedWindowGeometry> => {
	const out: Record<string, PersistedWindowGeometry> = {};
	for (const win of Object.values(state.windows)) {
		if (win.status === 'conventional') continue;
		out[win.appId] = { bounds: win.bounds, status: win.status, maximized: win.maximized, z: win.z };
	}
	return out;
};

/** Parse persisted geometry; corruption falls back per-window to defaults.
 *  Unknown apps are ignored; numbers are clamped to the workspace. */
export function parseWindowManager(
	raw: string | null,
	appIds: string[],
	workspace: WorkspaceSize,
): WindowManagerState {
	const base = createWindowManagerState(appIds, workspace);
	if (!raw) return base;
	try {
		const data = JSON.parse(raw) as Record<string, Partial<PersistedWindowGeometry>>;
		if (!data || typeof data !== 'object') return base;
		const windows: Record<string, ManagedWindow> = { ...base.windows };
		// Restore relative z-order when the save carries it (DTE04); legacy
		// saves without z keep registry order. Invalid/missing z sorts last.
		const openOrder: { appId: string; z: number; index: number }[] = [];
		for (const [index, appId] of appIds.entries()) {
			const saved = data[appId];
			if (!saved || typeof saved !== 'object') continue;
			const status = saved.status === 'minimized' || saved.status === 'closed' ? saved.status : 'open';
			const maximized = saved.maximized === true && status === 'open';
			const bounds = maximized
				? { x: 0, y: 0, width: workspace.width, height: workspace.height }
				: clampBounds(saved.bounds ?? ({} as WindowBounds), workspace);
			windows[appId] = {
				...windows[appId],
				status,
				bounds,
				maximized,
				prevBounds: maximized ? defaultBounds(workspace, appIds.indexOf(appId)) : null,
				z: 0,
			};
			if (status === 'open') {
				const z = typeof saved.z === 'number' && Number.isFinite(saved.z) && saved.z > 0 ? saved.z : Number.POSITIVE_INFINITY;
				openOrder.push({ appId, z, index });
			}
		}
		openOrder.sort((a, b) => (a.z === b.z ? a.index - b.index : a.z - b.z));
		openOrder.forEach((entry, i) => {
			windows[entry.appId] = { ...windows[entry.appId], z: i + 1 };
		});
		const nextZ = openOrder.length + 1;
		const state: WindowManagerState = { ...base, windows, nextZ };
		const top = topVisible(state);
		return { ...state, activeAppId: top?.appId ?? null };
	} catch {
		return base;
	}
}

/* ---- DTE01: legacy two-instance -> unified migration (idempotent) ---- */

export const LEGACY_PROFESSIONAL_APPS = ['editor', 'terminal', 'explorer', 'viewer'] as const;
export const LEGACY_ACCESSORY_APPS = ['pet', 'disc'] as const;

/** Merge two parsed legacy managers into the unified app set: windows keep
 *  status/geometry (re-clamped), open windows keep relative z-order
 *  (professional first, accessories after), active = topmost open. */
export function mergeLegacyGeometries(
	professional: WindowManagerState,
	accessories: WindowManagerState,
	unifiedAppIds: string[],
	workspace: WorkspaceSize,
): WindowManagerState {
	const base = createWindowManagerState(unifiedAppIds, workspace);
	const windows: Record<string, ManagedWindow> = {};
	const orderedOpen: ManagedWindow[] = [];
	for (const appId of unifiedAppIds) {
		const source = LEGACY_PROFESSIONAL_APPS.includes(appId as never)
			? professional.windows[appId]
			: accessories.windows[appId];
		const win = source ? { ...source, bounds: clampBounds(source.bounds, workspace) } : base.windows[appId];
		windows[appId] = win;
		if (win.status === 'open') orderedOpen.push(win);
	}
	orderedOpen.sort((a, b) => {
		const aLegacy = LEGACY_PROFESSIONAL_APPS.includes(a.appId as never) ? 0 : 1;
		const bLegacy = LEGACY_PROFESSIONAL_APPS.includes(b.appId as never) ? 0 : 1;
		return aLegacy - bLegacy || a.z - b.z;
	});
	orderedOpen.forEach((win, i) => {
		windows[win.appId] = { ...windows[win.appId], z: i + 1 };
	});
	const top = orderedOpen.at(-1) ?? null;
	return { windows, activeAppId: top?.appId ?? null, nextZ: orderedOpen.length + 1 };
}

const readKey = (key: string): string | null => {
	try {
		return window.localStorage.getItem(key);
	} catch {
		return null;
	}
};

export function loadWindowManager(
	instanceId: string,
	appIds: string[],
	workspace: WorkspaceSize,
): WindowManagerState {
	try {
		const rawUnified = readKey(storageKeyForInstance(instanceId));
		if (instanceId === 'unified' && rawUnified === null) {
			const rawPro = readKey(storageKeyForInstance('professional'));
			const rawAcc = readKey(storageKeyForInstance('accessories'));
			if (rawPro !== null || rawAcc !== null) {
				const merged = mergeLegacyGeometries(
					parseWindowManager(rawPro, [...LEGACY_PROFESSIONAL_APPS], workspace),
					parseWindowManager(rawAcc, [...LEGACY_ACCESSORY_APPS], workspace),
					appIds,
					workspace,
				);
				// Persist the migration once; legacy keys are preserved untouched.
				saveWindowManager(instanceId, merged);
				return merged;
			}
		}
		return parseWindowManager(rawUnified, appIds, workspace);
	} catch {
		return createWindowManagerState(appIds, workspace);
	}
}

export function saveWindowManager(instanceId: string, state: WindowManagerState): void {
	try {
		window.localStorage.setItem(
			storageKeyForInstance(instanceId),
			JSON.stringify(serializeWindowManager(state)),
		);
	} catch {
		/* Persistence is optional. */
	}
}
