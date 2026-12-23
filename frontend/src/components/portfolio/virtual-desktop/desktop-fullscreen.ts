import { createPresentationState, transitionPresentation } from './desktop-fullscreen-state';

/** Present the existing desktop without persisting transient modes or rebuilding apps. */
export function initDesktopPresentation(root: HTMLElement, geometry: { enter: () => void; exit: () => void }) {
	const expand = root.querySelector<HTMLButtonElement>('[data-vdesktop-expand]');
	const fullscreen = root.querySelector<HTMLButtonElement>('[data-vdesktop-fullscreen]');
	const exit = root.querySelector<HTMLButtonElement>('[data-vdesktop-exit-expanded]');
	const status = root.querySelector<HTMLElement>('[data-vdesktop-status]');
	if (!expand || !fullscreen || !exit) return { perspective: (_virtual: boolean) => {} };
	let state = createPresentationState(root.dataset.perspective === 'conventional' ? 'conventional' : 'virtual');
	let scrollY = 0;
	let overflow = '';
	let returnFocus: HTMLElement | null = null;
	let placeholder: HTMLElement | null = null;
	let geometryPrepared = false;
	const movedSettings: { node: HTMLElement; placeholder: Comment }[] = [];
	const owner = () => document.fullscreenElement === root ? 'desktop' : document.fullscreenElement ? 'foreign' : 'none';
	const transient = (mode: string) => mode === 'expanded' || mode === 'fullscreen';
	const moveSettings = () => {
		const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		for (const node of document.querySelectorAll<HTMLElement>('[data-settings-backdrop], [data-settings]')) {
			const marker = document.createComment('desktop settings');
			node.before(marker);
			movedSettings.push({ node, placeholder: marker });
			root.append(node);
		}
		if (focused && root.contains(focused)) focused.focus({ preventScroll: true });
	};
	const restoreSettings = () => {
		const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		for (const item of movedSettings.splice(0)) item.placeholder.replaceWith(item.node);
		focused?.focus({ preventScroll: true });
	};
	const render = (previous: typeof state.mode) => {
		const mode = state.mode;
		const settingsFocused = movedSettings.some(item => item.node.contains(document.activeElement));
		if (!transient(previous) && transient(mode)) {
			returnFocus ??= document.activeElement instanceof HTMLElement ? document.activeElement : expand;
			scrollY = window.scrollY;
			overflow = document.body.style.overflow;
			if (!geometryPrepared) { geometry.enter(); geometryPrepared = true; }
			document.body.classList.add('vdesktop-expanded');
			document.body.style.overflow = 'hidden';
		}
		if (previous === 'fullscreen' && mode !== 'fullscreen') restoreSettings();
		if (mode === 'expanded' && !placeholder) {
			// Fixed descendants otherwise remain clipped by the page ancestor.
			placeholder = document.createElement('div');
			placeholder.setAttribute('aria-hidden', 'true');
			placeholder.style.height = `${root.getBoundingClientRect().height}px`;
			root.before(placeholder);
			document.body.appendChild(root);
		}
		root.dataset.presentation = mode;
		expand.hidden = transient(mode);
		fullscreen.hidden = mode === 'fullscreen';
		exit.hidden = !transient(mode) && !state.pending;
		if (mode === 'fullscreen' && previous !== 'fullscreen') moveSettings();
		if (transient(previous) && !transient(mode)) {
			placeholder?.replaceWith(root);
			placeholder = null;
			document.body.classList.remove('vdesktop-expanded');
			// A mobile settings sheet may still own the scroll lock. Hand its
			// underlying value back before it later closes.
			window.dispatchEvent(new CustomEvent('vdesktopscrollrestore', { detail: { overflow, scrollY } }));
			const sheetOpen = document.querySelector('[data-settings-panel].is-open') && window.matchMedia('(max-width: 48rem)').matches;
			document.body.style.overflow = sheetOpen ? 'hidden' : overflow;
			geometry.exit();
			geometryPrepared = false;
			if (!sheetOpen) window.scrollTo({ top: scrollY, behavior: 'instant' });
			if (!settingsFocused) returnFocus?.focus({ preventScroll: true });
			returnFocus = null;
		}
		const exitLabel = mode === 'fullscreen' ? exit.dataset.exitFullscreen : exit.dataset.exitExpanded;
		if (exitLabel) { exit.setAttribute('aria-label', exitLabel); exit.title = exitLabel; }
		if (status) {
			if (state.notice) status.textContent = status.dataset.unavailable ?? '';
			else if (mode !== previous) status.textContent = mode === 'fullscreen' ? status.dataset.fullscreen ?? '' : mode === 'expanded' ? status.dataset.expanded ?? '' : status.dataset.integrated ?? '';
		}
		if (!transient(previous) && transient(mode)) exit.focus({ preventScroll: true });
	};
	type PresentationEvent = Parameters<typeof transitionPresentation>[1];
	const dispatch = (event: PresentationEvent) => {
		const previous = state.mode;
		const result = transitionPresentation(state, event);
		state = result.state;
		render(previous);
		if (geometryPrepared && !transient(state.mode) && !state.pending) {
			geometry.exit();
			geometryPrepared = false;
		}
		for (const effect of result.effects) {
			if (effect.type === 'request-fullscreen') {
				// Capture integrated geometry before the browser changes the viewport.
				if (!geometryPrepared) { geometry.enter(); geometryPrepared = true; }
				try {
					Promise.resolve(root.requestFullscreen()).then(
						() => dispatch({ type: 'settled', id: effect.id, outcome: 'success', owner: owner() }),
						() => dispatch({ type: 'settled', id: effect.id, outcome: 'rejected', owner: owner() }),
					);
				} catch { dispatch({ type: 'settled', id: effect.id, outcome: 'rejected', owner: owner() }); }
			} else if (owner() === 'desktop') {
				try {
					Promise.resolve(document.exitFullscreen()).then(
						() => dispatch({ type: 'exit-settled', outcome: 'success', owner: owner() }),
						() => dispatch({ type: 'exit-settled', outcome: 'rejected', owner: owner() }),
					);
				} catch { dispatch({ type: 'exit-settled', outcome: 'rejected', owner: owner() }); }
			}
		}
	};
	root.dataset.presentation = state.mode;
	expand.addEventListener('click', () => dispatch({ type: 'request', mode: 'expanded' }));
	fullscreen.addEventListener('click', event => {
		if (!event.isTrusted) return;
		if (!transient(state.mode) && !state.pending) returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : fullscreen;
		dispatch({ type: 'observe', owner: owner() });
		dispatch({ type: 'request', mode: 'fullscreen', available: document.fullscreenEnabled === true && typeof root.requestFullscreen === 'function' });
	});
	exit.addEventListener('click', () => dispatch({ type: 'request', mode: 'integrated' }));
	document.addEventListener('fullscreenchange', () => dispatch({ type: 'observe', owner: owner() }));
	document.addEventListener('fullscreenerror', () => {
		if (state.pending && owner() !== 'desktop') dispatch({ type: 'settled', id: state.pending.id, outcome: 'rejected', owner: owner() });
	});
	document.addEventListener('keydown', event => {
		if (event.key !== 'Escape' || !transient(state.mode)) return;
		const menu = root.querySelector<HTMLElement>('[data-vdesktop-menu]');
		const calendar = root.querySelector<HTMLElement>('[data-tray-calendar-panel]');
		const volume = root.querySelector<HTMLElement>('[data-tray-volume-panel]');
		const settings = document.querySelector<HTMLElement>('[data-settings-panel]');
		if ((menu && !menu.hidden) || (calendar && !calendar.hidden) || (volume && !volume.hidden) || settings?.classList.contains('is-open')) {
			if (state.mode === 'fullscreen') event.preventDefault();
			return;
		}
		event.preventDefault();
		dispatch({ type: 'request', mode: 'integrated' });
	}, true);
	return { perspective: (virtual: boolean) => dispatch({ type: 'request', mode: virtual ? 'integrated' : 'conventional' }) };
}
