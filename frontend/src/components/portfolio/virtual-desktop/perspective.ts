/* W01 perspective switching (ADR-0016): move each application's single
   existing DOM node between its conventional host and its DesktopWindow
   host. Nodes are never cloned or re-rendered, so listeners, timers,
   closure state and the shared AudioContext survive untouched, and no
   application event fires (no involuntary sounds). Session-only:
   persisted app state (vf-pet, vf-disc-player) is the components' own
   business; window layout is not persisted in W01. */
import type { DesktopWindowContract } from './application-registry';

interface AppBinding {
	appId: string;
	view: HTMLElement | null;
	conventionalHost: HTMLElement | null;
	windowFrame: HTMLElement;
	windowHost: HTMLElement;
	windowTitle: HTMLElement | null;
	iconButton: HTMLButtonElement | null;
	taskButton: HTMLButtonElement | null;
	contract: DesktopWindowContract;
}

const moveNode = (node: HTMLElement, target: HTMLElement) => {
	// Moving a focused node drops focus to <body>; remember and restore it.
	const active = document.activeElement;
	const hadFocus = active instanceof HTMLElement && node.contains(active) ? active : null;
	target.appendChild(node);
	if (hadFocus) hadFocus.focus({ preventScroll: true });
};

export function initVirtualDesktops(): void {
	for (const root of document.querySelectorAll<HTMLElement>('[data-virtual-desktop]')) {
		if (root.dataset.ready === 'true') continue;
		root.dataset.ready = 'true';

		const instanceId = root.dataset.virtualDesktop ?? '';
		const toggle = root.querySelector<HTMLButtonElement>('[data-vdesktop-toggle]');
		const surface = root.querySelector<HTMLElement>('[data-vdesktop-surface]');
		const conventional = root.querySelector<HTMLElement>('[data-vdesktop-conventional]');
		const parking = root.querySelector<HTMLElement>('[data-vdesktop-parking]');
		if (!toggle || !surface || !conventional || !parking) continue;

		const apps: AppBinding[] = [];
		for (const frame of root.querySelectorAll<HTMLElement>('[data-vdesktop-window-for]')) {
			const appId = frame.dataset.vdesktopWindowFor ?? '';
			const viewSelector = frame.dataset.viewSelector ?? '';
			const host = frame.querySelector<HTMLElement>('[data-vdesktop-window-host]');
			if (!appId || !viewSelector || !host) continue;
			apps.push({
				appId,
				view: document.querySelector<HTMLElement>(viewSelector),
				conventionalHost: root.querySelector<HTMLElement>(
					`[data-vdesktop-host-for="${appId}"]`,
				),
				windowFrame: frame,
				windowHost: host,
				windowTitle: frame.querySelector<HTMLElement>('[data-vdesktop-window-title]'),
				iconButton: root.querySelector<HTMLButtonElement>(`[data-vdesktop-open="${appId}"]`),
				taskButton: root.querySelector<HTMLButtonElement>(`[data-vdesktop-task="${appId}"]`),
				contract: { appId, status: 'conventional' },
			});
		}

		const render = () => {
			const virtual = root.dataset.perspective === 'virtual';
			surface.hidden = !virtual;
			conventional.hidden = virtual;
			toggle.setAttribute('aria-pressed', String(virtual));
			for (const app of apps) {
				const open = app.contract.status === 'open';
				app.windowFrame.hidden = !open;
				app.iconButton?.setAttribute('aria-pressed', String(open));
				app.taskButton?.setAttribute('aria-pressed', String(open));
			}
		};

		const openApp = (app: AppBinding, focusWindow = true) => {
			if (!app.view) return;
			moveNode(app.view, app.windowHost);
			app.contract.status = 'open';
			render();
			if (focusWindow) app.windowTitle?.focus({ preventScroll: true });
		};

		const closeApp = (app: AppBinding) => {
			if (!app.view) return;
			moveNode(app.view, parking);
			app.contract.status = 'closed';
			render();
			app.iconButton?.focus({ preventScroll: true });
		};

		const setPerspective = (virtual: boolean) => {
			if (root.dataset.perspective === (virtual ? 'virtual' : 'conventional')) return;
			root.dataset.perspective = virtual ? 'virtual' : 'conventional';
			for (const app of apps) {
				if (!app.view) continue;
				if (virtual) {
					moveNode(app.view, app.windowHost);
					app.contract.status = 'open';
				} else {
					if (app.conventionalHost) moveNode(app.view, app.conventionalHost);
					app.contract.status = 'conventional';
				}
			}
			render();
			// Focus stays on the toggle (it lives outside the moved views).
			toggle.focus({ preventScroll: true });
		};

		toggle.addEventListener('click', () => {
			setPerspective(root.dataset.perspective !== 'virtual');
		});

		for (const app of apps) {
			const activate = () => {
				if (app.contract.status === 'open') {
					// Already open: bring its title into focus, never duplicate.
					app.windowTitle?.focus({ preventScroll: true });
				} else {
					openApp(app);
				}
			};
			app.iconButton?.addEventListener('click', activate);
			app.taskButton?.addEventListener('click', activate);
			root
				.querySelector<HTMLButtonElement>(`[data-vdesktop-close="${app.appId}"]`)
				?.addEventListener('click', () => closeApp(app));
		}

		render();
		// Expose the instance id for debugging/tests without affecting apps.
		root.dataset.vdesktopInstance = instanceId;
	}
}
