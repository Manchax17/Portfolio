import { createPresentationState, transitionPresentation } from './desktop-fullscreen-state';

/** Transient presentation of the existing desktop; native fullscreen is added separately. */
export function initDesktopPresentation(root: HTMLElement, geometry: { enter: () => void; exit: () => void }) {
	const expand = root.querySelector<HTMLButtonElement>('[data-vdesktop-expand]');
	const exit = root.querySelector<HTMLButtonElement>('[data-vdesktop-exit-expanded]');
	const status = root.querySelector<HTMLElement>('[data-vdesktop-status]');
	if (!expand || !exit) return { perspective: (_virtual: boolean) => {} };
	let state = createPresentationState(root.dataset.perspective === 'conventional' ? 'conventional' : 'virtual');
	let scrollY = 0;
	let overflow = '';
	let returnFocus: HTMLElement | null = null;
	let placeholder: HTMLElement | null = null;
	const setMode = (mode: 'expanded' | 'integrated' | 'conventional') => {
		const previous = state.mode;
		state = transitionPresentation(state, { type: 'request', mode }).state;
		if (previous === state.mode) return;
		if (status && (state.mode === 'expanded' || previous === 'expanded')) {
			status.textContent = state.mode === 'expanded' ? status.dataset.expanded ?? '' : status.dataset.integrated ?? '';
		}
		if (state.mode === 'expanded') {
			returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : expand;
			scrollY = window.scrollY;
			overflow = document.body.style.overflow;
			geometry.enter();
			// A fixed descendant of the page is clipped by its overflow: clip.
			// Temporarily relocate the existing desktop, not its app nodes, to
			// the document's top-level stacking context and preserve its slot.
			placeholder = document.createElement('div');
			placeholder.setAttribute('aria-hidden', 'true');
			placeholder.style.height = `${root.getBoundingClientRect().height}px`;
			root.before(placeholder);
			document.body.appendChild(root);
			root.dataset.presentation = state.mode;
			document.body.classList.add('vdesktop-expanded');
			document.body.style.overflow = 'hidden';
			expand.hidden = true;
			exit.hidden = false;
			exit.focus({ preventScroll: true });
		} else {
			root.dataset.presentation = state.mode;
			if (previous === 'expanded') {
				placeholder?.replaceWith(root);
				placeholder = null;
				document.body.classList.remove('vdesktop-expanded');
				document.body.style.overflow = overflow;
				expand.hidden = false;
				exit.hidden = true;
				geometry.exit();
				window.scrollTo({ top: scrollY, behavior: 'instant' });
				returnFocus?.focus({ preventScroll: true });
			}
		}
	};
	root.dataset.presentation = state.mode;
	expand.addEventListener('click', () => setMode('expanded'));
	exit.addEventListener('click', () => setMode('integrated'));
	// Capture before the existing document listeners close a panel. The same
	// Escape must not both close that panel and leave the expanded desktop.
	document.addEventListener('keydown', event => {
		if (event.key !== 'Escape' || state.mode !== 'expanded') return;
		const menu = root.querySelector<HTMLElement>('[data-vdesktop-menu]');
		const calendar = root.querySelector<HTMLElement>('[data-tray-calendar-panel]');
		const volume = root.querySelector<HTMLElement>('[data-tray-volume-panel]');
		const settings = document.querySelector<HTMLElement>('[data-settings-panel]');
		if ((menu && !menu.hidden) || (calendar && !calendar.hidden) || (volume && !volume.hidden) || settings?.classList.contains('is-open')) return;
		event.preventDefault();
		setMode('integrated');
	}, true);
	return { perspective: (virtual: boolean) => setMode(virtual ? 'integrated' : 'conventional') };
}
