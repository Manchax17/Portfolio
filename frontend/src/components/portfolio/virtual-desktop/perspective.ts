/* W01/W02 perspective + window hosting (ADR-0016, W00 §3/§6).
   Moves each application's single existing DOM node between its
   conventional host and its DesktopWindow host — never clones — and
   drives the per-instance WindowManager (window-manager.ts): open/close
   (park, never destroy), minimize, maximize/restore, drag/resize via
   Pointer Events, focus/z-order, dock state and safe geometry
   persistence. Sounds (desktop.*) fire only from user-initiated actions
   below, during the trusted gesture; perspective switches and restored
   layouts are silent. */
import { initDesktopPresentation } from './desktop-fullscreen';
import {
	clampAllWindows,
	clampBounds,
	closeWindow,
	focusWindow,
	loadWindowManager,
	minimizeWindow,
	moveWindow,
	openWindow,
	resizeWindow,
	restoreWindow,
	snapWindow,
	saveWindowManager,
	toggleMaximizeWindow,
	type WindowBounds,
	type WindowManagerState,
	type WorkspaceSize,
} from './window-manager';

interface AppBinding {
	appId: string;
	view: HTMLElement | null;
	conventionalHost: HTMLElement | null;
	windowFrame: HTMLElement;
	windowHost: HTMLElement;
	windowTitle: HTMLElement | null;
	dragHandle: HTMLElement | null;
	minButton: HTMLButtonElement | null;
	maxButton: HTMLButtonElement | null;
	closeButton: HTMLButtonElement | null;
	resizeGrip: HTMLElement | null;
	iconButton: HTMLButtonElement | null;
	taskButton: HTMLButtonElement | null;
}

const FALLBACK_WORKSPACE: WorkspaceSize = { width: 900, height: 560 };

const moveNode = (node: HTMLElement, target: HTMLElement) => {
	const active = document.activeElement;
	const hadFocus = active instanceof HTMLElement && node.contains(active) ? active : null;
	target.appendChild(node);
	if (hadFocus) hadFocus.focus({ preventScroll: true });
};

const emitDesktopSound = (action: 'open' | 'close' | 'minimize' | 'maximize' | 'restore') => {
	window.dispatchEvent(new CustomEvent('desktopaction', { detail: { action } }));
};

export function initVirtualDesktops(): void {
	for (const root of document.querySelectorAll<HTMLElement>('[data-virtual-desktop]')) {
		if (root.dataset.ready === 'true') continue;
		root.dataset.ready = 'true';

		const instanceId = root.dataset.virtualDesktop ?? 'desktop';
		const toggle = root.querySelector<HTMLButtonElement>('[data-vdesktop-toggle]');
		const surface = root.querySelector<HTMLElement>('[data-vdesktop-surface]');
		const conventional = root.querySelector<HTMLElement>('[data-vdesktop-conventional]');
		const parking = root.querySelector<HTMLElement>('[data-vdesktop-parking]');
		const windowsRoot = root.querySelector<HTMLElement>('[data-vdesktop-windows]');
		if (!toggle || !surface || !conventional || !parking || !windowsRoot) continue;

		const apps: AppBinding[] = [];
		for (const frame of root.querySelectorAll<HTMLElement>('[data-vdesktop-window-for]')) {
			const appId = frame.dataset.vdesktopWindowFor ?? '';
			const viewSelector = frame.dataset.viewSelector ?? '';
			const host = frame.querySelector<HTMLElement>('[data-vdesktop-window-host]');
			if (!appId || !viewSelector || !host) continue;
			apps.push({
				appId,
				view: document.querySelector<HTMLElement>(viewSelector),
				conventionalHost: root.querySelector<HTMLElement>(`[data-vdesktop-host-for="${appId}"]`),
				windowFrame: frame,
				windowHost: host,
				windowTitle: frame.querySelector<HTMLElement>('[data-vdesktop-window-title]'),
				dragHandle: frame.querySelector<HTMLElement>('[data-vdesktop-drag-handle]'),
				minButton: frame.querySelector<HTMLButtonElement>(`[data-vdesktop-minimize="${appId}"]`),
				maxButton: frame.querySelector<HTMLButtonElement>(`[data-vdesktop-maximize="${appId}"]`),
				closeButton: frame.querySelector<HTMLButtonElement>(`[data-vdesktop-close="${appId}"]`),
				resizeGrip: frame.querySelector<HTMLElement>(`[data-vdesktop-resize="${appId}"]`),
				iconButton: root.querySelector<HTMLButtonElement>(`.vdesktop-icons > [data-vdesktop-open="${appId}"]`),
				taskButton: root.querySelector<HTMLButtonElement>(`[data-vdesktop-task="${appId}"]`),
			});
		}
		if (!apps.length) continue;
		const appIds = apps.map(a => a.appId);

		// W09: first visit (no saved preference) defaults to virtual; an
		// explicit saved choice always wins. SSR stays conventional (no-JS).
		const perspectiveKey = `vf-desktop-perspective-${instanceId}`;
		const savedPerspective = (() => {
			const read = (key: string): string | null => {
				try {
					const v = window.localStorage.getItem(key);
					return v === 'virtual' || v === 'conventional' ? v : null;
				} catch {
					return null;
				}
			};
			// DTE01: unified instance inherits the legacy two-instance choices
			// (professional wins, then accessories); old keys stay untouched.
			return (
				read(perspectiveKey) ??
				(instanceId === 'unified'
					? read('vf-desktop-perspective-professional') ?? read('vf-desktop-perspective-accessories')
					: null)
			);
		})();
		const defaultOpenIds = (root.dataset.defaultOpen ?? '').split(',').map(s => s.trim()).filter(Boolean);
		const initialOpenIds = defaultOpenIds.length ? defaultOpenIds : appIds;

		let manager: WindowManagerState | null = null;
		const workspace = (): WorkspaceSize => {
			const w = windowsRoot.clientWidth;
			const h = windowsRoot.clientHeight;
			return w > 0 && h > 0 ? { width: w, height: h } : FALLBACK_WORKSPACE;
		};
		const ensureManager = (): WindowManagerState => {
			if (!manager) {
				const ws = workspace();
				const loaded = loadWindowManager(instanceId, appIds, ws);
				manager = Object.values(loaded.windows).some(w => w.status !== 'conventional')
					? loaded
					: openWindowAll(loaded);
			}
			return manager;
		};
		const openWindowAll = (state: WindowManagerState): WindowManagerState => {
			// W09 first-visit layout: only the declared default apps open;
			// the rest start closed (parked) and open from icons/shortcuts.
			let next = state;
			for (const appId of appIds) {
				next = initialOpenIds.includes(appId) ? openWindow(next, appId) : closeWindow(next, appId);
			}
			return next;
		};
		// Keep integrated geometry apart from automatic transient viewport clamping;
		// explicit geometry edits update this snapshot without copying that clamping.
		let integratedGeometry: WindowManagerState | null = null;
		let integratedSize: WorkspaceSize | null = null;
		let restoredSize: WorkspaceSize | null = null;
		const recordGeometryEdit = (id: string, before: WindowBounds, after: WindowBounds) => {
			if (!integratedGeometry || !integratedSize) return;
			const original = integratedGeometry.windows[id];
			if (!original) return;
			const normal = original.maximized ? original.prevBounds ?? original.bounds : original.bounds;
			const bounds = clampBounds({
				x: normal.x + after.x - before.x, y: normal.y + after.y - before.y,
				width: normal.width + after.width - before.width, height: normal.height + after.height - before.height,
			}, integratedSize);
			integratedGeometry = { ...integratedGeometry, windows: { ...integratedGeometry.windows,
				[id]: original.maximized ? { ...original, prevBounds: bounds } : { ...original, bounds },
			} };
		};
		const integratedProjection = (state: WindowManagerState): WindowManagerState => {
			if (!integratedGeometry) return state;
			const windows = { ...state.windows };
			for (const [id, win] of Object.entries(windows)) {
				const original = integratedGeometry.windows[id];
				if (!original) continue;
				const normal = original.maximized ? original.prevBounds ?? original.bounds : original.bounds;
				windows[id] = { ...win, bounds: win.maximized && integratedSize
					? { x: 0, y: 0, ...integratedSize } : normal,
					prevBounds: win.maximized ? normal : null };
			}
			return { ...state, windows };
		};
		const persist = () => {
			if (manager) saveWindowManager(instanceId, integratedProjection(manager));
		};

		const render = () => {
			const virtual = root.dataset.perspective === 'virtual';
			surface.hidden = !virtual;
			conventional.hidden = virtual;
			toggle.setAttribute('aria-pressed', String(virtual));
			if (!manager) return;
			for (const app of apps) {
				const win = manager.windows[app.appId];
				if (!win) continue;
				const open = win.status === 'open';
				app.windowFrame.hidden = !open;
				app.windowFrame.classList.toggle('is-active', manager.activeAppId === app.appId);
				app.windowFrame.classList.toggle('is-maximized', win.maximized);
				app.windowFrame.style.left = `${win.bounds.x}px`;
				app.windowFrame.style.top = `${win.bounds.y}px`;
				app.windowFrame.style.setProperty('--vd-y', `${win.bounds.y}px`);
				app.windowFrame.style.width = `${win.bounds.width}px`;
				app.windowFrame.style.height = `${win.bounds.height}px`;
				app.windowFrame.style.zIndex = String(win.z);
				app.maxButton?.setAttribute('aria-pressed', String(win.maximized));
				app.iconButton?.setAttribute('aria-pressed', String(open));
				// Settings gear mirrors the global panel's open state, not a window.
				const settingsPanelOpen = document.querySelector('[data-settings-panel]')?.classList.contains('is-open');
				app.taskButton?.setAttribute('aria-pressed', String(app.appId === 'settings' ? !!settingsPanelOpen : open && manager.activeAppId === app.appId));
				if (app.appId === 'settings') {
					app.taskButton?.setAttribute('aria-expanded', String(!!settingsPanelOpen));
				}
				app.taskButton?.classList.toggle('is-open', open);
				app.taskButton?.classList.toggle('is-minimized', win.status === 'minimized');
				// DTE02-R2: taskbar shows only running windows (open/minimized);
				// closed apps stay in the menu/icons, never as task buttons.
				// The settings gear shares the task binding but is a permanent
				// taskbar control, never a running-window indicator.
				if (app.taskButton && app.appId !== 'settings') {
					const wasFocused = document.activeElement === app.taskButton;
					app.taskButton.hidden = win.status === 'closed';
					if (wasFocused && app.taskButton.hidden) {
						root.querySelector<HTMLButtonElement>('[data-vdesktop-menu-btn]')
							?.focus({ preventScroll: true });
					}
				}
			}
		};

		// Keep the settings gear's expanded state in sync with the global panel.
		const settingsPanelEl = document.querySelector('[data-settings-panel]');
		if (settingsPanelEl && typeof MutationObserver !== 'undefined') {
			new MutationObserver(() => render()).observe(settingsPanelEl, { attributes: true, attributeFilter: ['class'] });
		}

		const applyManager = (next: WindowManagerState) => {
			manager = next;
			render();
		};

		const userOpen = (app: AppBinding) => {
			// DTE02-R2b: Settings is not a desktop window — its controls (icon,
			// taskbar gear, menu entry) open the existing global panel directly.
			if (app.appId === 'settings') {
				document.querySelector<HTMLButtonElement>('[data-settings-button]')?.click();
				return;
			}
			if (!manager || !app.view) return;
			const win = manager.windows[app.appId];
			if (win?.status === 'minimized') {
				applyManager(restoreWindow(manager, app.appId));
				emitDesktopSound('restore');
			} else if (win?.status !== 'open') {
				if (app.view.parentElement !== app.windowHost) moveNode(app.view, app.windowHost);
				applyManager(openWindow(manager, app.appId));
				emitDesktopSound('open');
			} else {
				applyManager(focusWindow(manager, app.appId));
			}
			persist();
			app.windowTitle?.focus({ preventScroll: true });
		};

		const userClose = (app: AppBinding) => {
			if (!manager || !app.view) return;
			moveNode(app.view, parking);
			applyManager(closeWindow(manager, app.appId));
			emitDesktopSound('close');
			persist();
			app.iconButton?.focus({ preventScroll: true });
		};

		const userMinimize = (app: AppBinding) => {
			if (!manager) return;
			applyManager(minimizeWindow(manager, app.appId));
			emitDesktopSound('minimize');
			persist();
			app.taskButton?.focus({ preventScroll: true });
		};

		const userToggleMax = (app: AppBinding) => {
			if (!manager) return;
			const wasMaximized = manager.windows[app.appId]?.maximized === true;
			applyManager(toggleMaximizeWindow(manager, app.appId, workspace()));
			emitDesktopSound(wasMaximized ? 'restore' : 'maximize');
			persist();
		};

		const presentation = initDesktopPresentation(root, {
			enter: () => { integratedGeometry = manager; integratedSize = workspace(); },
			exit: () => {
				if (manager) {
					const restored = integratedProjection(manager);
					integratedGeometry = null;
					integratedSize = null;
					restoredSize = workspace();
					applyManager(clampAllWindows(restored, restoredSize));
				}
			},
		});
		const setPerspective = (virtual: boolean, focusToggle = true) => {
			if (root.dataset.perspective === (virtual ? 'virtual' : 'conventional')) return;
			presentation.perspective(virtual);
			root.dataset.perspective = virtual ? 'virtual' : 'conventional';
			if (virtual) {
				ensureManager();
				const ws = workspace();
				if (manager) applyManager(clampAllWindows(manager, ws));
				render();
				for (const app of apps) {
					if (!app.view) continue;
					const win = manager?.windows[app.appId];
					if (win?.status === 'closed') moveNode(app.view, parking);
					else moveNode(app.view, app.windowHost);
				}
			} else {
				for (const app of apps) {
					if (app.view && app.conventionalHost) moveNode(app.view, app.conventionalHost);
				}
			}
			render();
			if (focusToggle) toggle.focus({ preventScroll: true });
		};

		toggle.addEventListener('click', () => {
			const next = root.dataset.perspective !== 'virtual';
			setPerspective(next);
			try {
				window.localStorage.setItem(perspectiveKey, next ? 'virtual' : 'conventional');
				// W09: remember only the explicit choice; A05/W08 will own the
				// global preference system later.
				window.dispatchEvent(new CustomEvent('perspectivechange', { detail: { instanceId, virtual: next } }));
			} catch {
				/* Persistence is optional. */
			}
		});

		const menuButton = root.querySelector<HTMLButtonElement>('[data-vdesktop-menu-btn]');
		const menu = root.querySelector<HTMLElement>('[data-vdesktop-menu]');
		const menuItems = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-vdesktop-menu-item]'));
		const closeMenu = (restoreFocus = false) => {
			if (!menu || !menuButton) return;
			menu.hidden = true;
			menuButton.setAttribute('aria-expanded', 'false');
			if (restoreFocus) menuButton.focus();
		};
		menuButton?.addEventListener('click', () => {
			if (!menu) return;
			if (!menu.hidden) return closeMenu();
			// DTE03: opening the app menu closes tray panels (mutual exclusion).
			window.dispatchEvent(new CustomEvent('vdesktoppanelopen', { detail: { panel: 'menu' } }));
			menu.hidden = false;
			menuButton.setAttribute('aria-expanded', 'true');
			menuItems[0]?.focus();
		});
		menu?.addEventListener('keydown', event => {
			if (event.key === 'Tab') {
				// Let focus leave naturally; just close (no trap, no focus theft).
				closeMenu(false);
			} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
				event.preventDefault();
				const index = menuItems.indexOf(document.activeElement as HTMLButtonElement);
				const step = event.key === 'ArrowDown' ? 1 : -1;
				menuItems[(index + step + menuItems.length) % menuItems.length]?.focus();
			}
		});
		document.addEventListener('click', event => {
			if (menu && !menu.hidden && !menu.contains(event.target as Node) && !menuButton?.contains(event.target as Node)) closeMenu();
		});
		window.addEventListener('vdesktoppanelopen', (event: Event) => {
			const panel = (event as CustomEvent<{ panel?: string }>).detail?.panel;
			if (panel && panel !== 'menu') closeMenu(false);
		});
		// Escape anywhere (incl. from the menu button) closes and restores focus.
		document.addEventListener('keydown', event => {
			if (event.key === 'Escape' && menu && !menu.hidden) {
				event.preventDefault();
				closeMenu(true);
			}
		});
		// Moving focus out of the menu closes it without stealing focus back.
		menu?.addEventListener('focusout', event => {
			const next = (event as FocusEvent).relatedTarget as Node | null;
			if (next && !menu.contains(next) && next !== menuButton) closeMenu(false);
		});
		for (const item of menuItems) item.addEventListener('click', () => {
			const app = apps.find(a => a.appId === item.dataset.vdesktopMenuItem);
			closeMenu();
			if (app) userOpen(app);
		});

		/* DTE06 show desktop: minimize all open windows, then restore the
		   exact set that was open (geometry/state preserved by the manager). */
		const showDesktopBtn = root.querySelector<HTMLButtonElement>('[data-vdesktop-showdesktop]');
		let showDesktopIds: string[] | null = null;
		showDesktopBtn?.addEventListener('click', () => {
			if (!manager) return;
			if (showDesktopIds === null) {
				showDesktopIds = apps.filter(a => manager!.windows[a.appId]?.status === 'open').map(a => a.appId);
				for (const appId of showDesktopIds) applyManager(minimizeWindow(manager, appId));
				if (showDesktopIds.length) emitDesktopSound('minimize');
				showDesktopBtn.setAttribute('aria-pressed', 'true');
			} else {
				for (const appId of showDesktopIds) {
					if (manager.windows[appId]?.status === 'minimized') applyManager(restoreWindow(manager, appId));
				}
				showDesktopIds = null;
				showDesktopBtn.setAttribute('aria-pressed', 'false');
			}
			persist();
		});

		/* DTE06 context menu: one reusable menu in the surface. */
		const contextMenu = root.querySelector<HTMLElement>('[data-vdesktop-context]');
		let contextInvoker: HTMLElement | null = null;
		const itemLabels = {
			minimize: root.dataset.labelMinimize ?? '',
			maximize: root.dataset.labelMaximize ?? '',
			restore: root.dataset.labelRestore ?? '',
			close: root.dataset.labelClose ?? '',
			open: root.dataset.labelOpen ?? '',
			showDesktop: root.dataset.labelShowDesktop ?? '',
		};
		const closeContext = (restoreFocus = false) => {
			if (!contextMenu || contextMenu.hidden) return;
			contextMenu.hidden = true;
			if (restoreFocus && contextInvoker) contextInvoker.focus({ preventScroll: true });
			contextInvoker = null;
		};
		const showContext = (clientX: number, clientY: number, items: { label: string; run: () => void; appId?: string }[], invoker: HTMLElement) => {
			if (!contextMenu) return;
			contextMenu.replaceChildren();
			for (const item of items) {
				const btn = document.createElement('button');
				btn.type = 'button';
				btn.className = 'vdesktop-context-item';
				btn.setAttribute('role', 'menuitem');
				btn.textContent = item.label;
				if (item.appId) btn.dataset.ctxApp = item.appId;
				btn.addEventListener('click', () => {
					closeContext(false);
					item.run();
				});
				contextMenu.appendChild(btn);
			}
			const surfaceRect = surface.getBoundingClientRect();
			const menuW = 208;
			const menuH = items.length * 48 + 16;
			contextMenu.style.left = `${Math.max(4, Math.min(clientX - surfaceRect.left, surfaceRect.width - menuW - 4))}px`;
			contextMenu.style.top = `${Math.max(4, Math.min(clientY - surfaceRect.top, surfaceRect.height - menuH - 4))}px`;
			contextMenu.hidden = false;
			contextInvoker = invoker;
			contextMenu.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
		};
		const windowItems = (app: AppBinding) => {
			if (!manager) return [];
			const win = manager.windows[app.appId];
			if (!win) return [];
			const maxLabel = win.maximized ? itemLabels.restore : itemLabels.maximize;
			const items: { label: string; run: () => void }[] = [];
			if (win.status === 'minimized') {
				items.push({ label: itemLabels.restore, run: () => userOpen(app) });
			} else if (win.status === 'open') {
				items.push({ label: itemLabels.minimize, run: () => userMinimize(app) });
				items.push({ label: maxLabel, run: () => userToggleMax(app) });
			}
			items.push({ label: itemLabels.close, run: () => userClose(app) });
			return items;
		};
		surface.addEventListener('contextmenu', event => {
			const target = event.target as HTMLElement;
			const taskBtn = target.closest<HTMLElement>('[data-vdesktop-task]');
			const openBtnSpacer = target.closest<HTMLElement>('[data-vdesktop-open], [data-vdesktop-shortcut]');
			const windowHeader = target.closest<HTMLElement>('.vd-window-bar');
			let items: { label: string; run: () => void }[] = [];
			let invoker: HTMLElement = target;
			if (taskBtn?.dataset.vdesktopTask && taskBtn.dataset.vdesktopTask !== 'settings') {
				const app = apps.find(a => a.appId === taskBtn.dataset.vdesktopTask);
				if (!app) return;
				items = windowItems(app);
				invoker = taskBtn;
			} else if (windowHeader) {
				const frame = windowHeader.closest<HTMLElement>('[data-vdesktop-window-for]');
				const app = apps.find(a => a.appId === frame?.dataset.vdesktopWindowFor);
				if (!app) return;
				items = windowItems(app);
				invoker = frame ?? target;
			} else if (openBtnSpacer) {
				const btn = openBtnSpacer.querySelector<HTMLElement>('button') ?? openBtnSpacer;
				items = [{ label: itemLabels.open, run: () => btn.click() }];
				invoker = btn;
			} else if (target.closest('.vdesktop-task-settings')) {
				items = [{ label: itemLabels.open, run: () => document.querySelector<HTMLButtonElement>('[data-settings-button]')?.click() }];
				invoker = target.closest<HTMLElement>('[data-vdesktop-task-settings]') ?? target;
			} else {
				for (const appId of ['terminal', 'explorer', 'viewer', 'pet', 'disc', 'settings']) {
					const app = apps.find(a => a.appId === appId);
					if (app) items.push({ label: app.appId === 'settings' ? itemLabels.open + ': ' + (app.label) : app.label, appId: app.appId, run: () => userOpen(app) });
				}
				items.push({ label: itemLabels.showDesktop, run: () => showDesktopBtn?.click() });
			}
			if (!items.length) return;
			event.preventDefault();
			showContext(event.clientX, event.clientY, items, invoker);
		});
		contextMenu?.addEventListener('keydown', event => {
			if (event.key === 'Escape') {
				event.preventDefault();
				closeContext(true);
			} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
				event.preventDefault();
				const btns = Array.from(contextMenu.querySelectorAll<HTMLButtonElement>('button'));
				const index = btns.indexOf(document.activeElement as HTMLButtonElement);
				const step = event.key === 'ArrowDown' ? 1 : -1;
				btns[(index + step + btns.length) % btns.length]?.focus();
			} else if (event.key === 'Tab') {
				closeContext(false);
			}
		});
		document.addEventListener('pointerdown', event => {
			if (contextMenu && !contextMenu.hidden && !contextMenu.contains(event.target as Node)) closeContext(false);
		});

		for (const app of apps) {
			app.iconButton?.addEventListener('click', () => userOpen(app));
			app.taskButton?.addEventListener('click', () => userOpen(app));
			app.closeButton?.addEventListener('click', () => userClose(app));
			app.minButton?.addEventListener('click', () => userMinimize(app));
			app.maxButton?.addEventListener('click', () => userToggleMax(app));

			app.windowFrame.addEventListener('focusin', () => {
				if (manager && manager.activeAppId !== app.appId && manager.windows[app.appId]?.status === 'open') {
					applyManager(focusWindow(manager, app.appId));
				}
			});

			/* Dragging from the title bar (Pointer Events: mouse + touch). */
			app.dragHandle?.addEventListener('pointerdown', event => {
				if (!manager || event.button !== 0) return;
				if ((event.target as HTMLElement).closest('button')) return;
				const win = manager.windows[app.appId];
				if (!win || win.status !== 'open' || win.maximized) return;
				const handle = app.dragHandle!;
				try { handle.setPointerCapture(event.pointerId); } catch { /* capture is best-effort; window listeners drive the drag */ }
				const startX = event.clientX;
				const startY = event.clientY;
				const origin = { ...win.bounds };
				applyManager(focusWindow(manager, app.appId));
				surface.classList.add('is-dragging');
				let lastX = startX;
				let lastY = startY;
				const onMove = (moveEvent: PointerEvent) => {
					if (!manager) return;
					lastX = moveEvent.clientX;
					lastY = moveEvent.clientY;
					const before = manager.windows[app.appId].bounds;
					const next = moveWindow(manager, app.appId, origin.x + moveEvent.clientX - startX, origin.y + moveEvent.clientY - startY, workspace());
					recordGeometryEdit(app.appId, before, next.windows[app.appId].bounds);
					applyManager(next);
				};
				const onEnd = () => {
					window.removeEventListener('pointermove', onMove);
					window.removeEventListener('pointerup', onEnd);
					window.removeEventListener('pointercancel', onEnd);
					surface.classList.remove('is-dragging');
					// DTE06 snap: release at a workspace edge pins the window.
					if (manager && manager.windows[app.appId]?.status === 'open' && !manager.windows[app.appId].maximized) {
						const rect = windowsRoot.getBoundingClientRect();
						const beforeSnap = manager.windows[app.appId].bounds;
						let snapped = manager;
						if (lastY <= rect.top + 6) {
							snapped = toggleMaximizeWindow(manager, app.appId, workspace());
						} else if (lastX <= rect.left + 10) {
							snapped = snapWindow(manager, app.appId, 'left', workspace());
						} else if (lastX >= rect.right - 10) {
							snapped = snapWindow(manager, app.appId, 'right', workspace());
						}
						if (snapped !== manager) {
							recordGeometryEdit(app.appId, beforeSnap, snapped.windows[app.appId].bounds);
							applyManager(snapped);
						}
					}
					persist();
				};
				window.addEventListener('pointermove', onMove);
				window.addEventListener('pointerup', onEnd);
				window.addEventListener('pointercancel', onEnd);
				event.preventDefault();
			});
			app.dragHandle?.addEventListener('dblclick', event => {
				if ((event.target as HTMLElement).closest('button')) return;
				userToggleMax(app);
			});

			/* Resize grip (bottom-right), pointer only; keyboard alternative below. */
			app.resizeGrip?.addEventListener('pointerdown', event => {
				if (!manager || event.button !== 0) return;
				const win = manager.windows[app.appId];
				if (!win || win.status !== 'open' || win.maximized) return;
				const grip = app.resizeGrip!;
				try { grip.setPointerCapture(event.pointerId); } catch { /* capture is best-effort; window listeners drive the resize */ }
				const startX = event.clientX;
				const startY = event.clientY;
				const origin = { ...win.bounds };
				applyManager(focusWindow(manager, app.appId));
				surface.classList.add('is-dragging');
				const onMove = (moveEvent: PointerEvent) => {
					if (!manager) return;
					const before = manager.windows[app.appId].bounds;
					const next = resizeWindow(manager, app.appId, origin.width + moveEvent.clientX - startX, origin.height + moveEvent.clientY - startY, workspace());
					recordGeometryEdit(app.appId, before, next.windows[app.appId].bounds);
					applyManager(next);
				};
				const onEnd = () => {
					window.removeEventListener('pointermove', onMove);
					window.removeEventListener('pointerup', onEnd);
					window.removeEventListener('pointercancel', onEnd);
					surface.classList.remove('is-dragging');
					persist();
				};
				window.addEventListener('pointermove', onMove);
				window.addEventListener('pointerup', onEnd);
				window.addEventListener('pointercancel', onEnd);
				event.preventDefault();
			});

			/* Keyboard window control from the focused title:
			   Alt+Arrows move; Alt+Shift+Left/Right snap to a half,
			   Alt+Shift+Up maximize/restore, Alt+Shift+Down minimize. */
			app.windowTitle?.addEventListener('keydown', event => {
				if (!manager || !event.altKey) return;
				const win = manager.windows[app.appId];
				if (!win || win.status !== 'open') return;
				if (event.shiftKey) {
					if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
						if (win.maximized) return;
						event.preventDefault();
						const next = snapWindow(manager, app.appId, event.key === 'ArrowLeft' ? 'left' : 'right', workspace());
						recordGeometryEdit(app.appId, win.bounds, next.windows[app.appId].bounds);
						applyManager(next);
						persist();
					} else if (event.key === 'ArrowUp') {
						event.preventDefault();
						userToggleMax(app);
					} else if (event.key === 'ArrowDown' && !win.maximized) {
						event.preventDefault();
						userMinimize(app);
					}
					return;
				}
				if (win.maximized) return;
				const step = 16;
				const arrows: Record<string, [number, number]> = {
					ArrowLeft: [-step, 0],
					ArrowRight: [step, 0],
					ArrowUp: [0, -step],
					ArrowDown: [0, step],
				};
				const delta = arrows[event.key];
				if (!delta) return;
				event.preventDefault();
				const next = moveWindow(manager, app.appId, win.bounds.x + delta[0], win.bounds.y + delta[1], workspace());
				recordGeometryEdit(app.appId, win.bounds, next.windows[app.appId].bounds);
				applyManager(next);
				persist();
			});
		}

		/* W06 shortcuts: open/focus the target app singleton at its VFS path
		   (one desktop.open via userOpen; the path event adds no sound). */
		root.addEventListener('click', event => {
			const wrap = (event.target as HTMLElement).closest<HTMLElement>('[data-vdesktop-shortcut]');
			if (!wrap) return;
			const appId = wrap.dataset.shortcutApp ?? '';
			const path = wrap.dataset.shortcutPath ?? '';
			const app = apps.find(a => a.appId === appId);
			if (!app) return;
			userOpen(app);
			if (appId === 'viewer') {
				window.dispatchEvent(new CustomEvent('openmarkdown', { detail: { path } }));
			} else if (appId === 'explorer') {
				window.dispatchEvent(new CustomEvent('openexplorerpath', { detail: { path } }));
			}
		});

		/* Keyboard focus on taskbar buttons: keep the focused button fully
		   visible inside the horizontally scrolling mobile taskbar. */
		root.addEventListener('focusin', event => {
			const target = event.target as HTMLElement;
			if (target.closest?.('.vdesktop-taskbar')) {
				target.scrollIntoView({ block: 'nearest', inline: 'center' });
			}
		});

		/* Cross-app open requests (e.g. File Explorer opening the Markdown
		   viewer): focus/open the existing singleton window in virtual
		   perspective, never a duplicate. User-gesture driven by callers. */
		window.addEventListener('vdesktopopenapp', (event: Event) => {
			if (root.dataset.perspective !== 'virtual') return;
			const appId = (event as CustomEvent<{ appId?: string }>).detail?.appId;
			const app = apps.find(a => a.appId === appId);
			if (app) userOpen(app);
		});

		/* Keep every window reachable when the container changes size. */
		if (typeof ResizeObserver !== 'undefined') {
			let lastWidth = 0;
			let lastHeight = 0;
			new ResizeObserver(entries => {
				const rect = entries[0]?.contentRect;
				if (!rect || !manager || root.dataset.perspective !== 'virtual') return;
				if (Math.abs(rect.width - lastWidth) < 1 && Math.abs(rect.height - lastHeight) < 1) return;
				lastWidth = rect.width;
				lastHeight = rect.height;
				applyManager(clampAllWindows(manager, { width: rect.width, height: rect.height }));
				if (integratedGeometry) return;
				const restored = restoredSize && Math.abs(rect.width - restoredSize.width) < 1 && Math.abs(rect.height - restoredSize.height) < 1;
				restoredSize = null;
				if (!restored) persist();
			}).observe(windowsRoot);
		}

		render();
		root.dataset.vdesktopInstance = instanceId;
		// W09 default: virtual unless the visitor explicitly saved conventional.
		if (savedPerspective !== 'conventional') setPerspective(true, false);
	}
}
