/* M04-R1 Portfolio settings: coordinates theme (Layout), ambient (M01),
   motion preference (M01) and section-navigator preferences from one panel.
   Storage keys are only ever the site's own (see PREFERENCE_KEYS in motion.ts);
   reset removes exactly those keys. */
import {
	applyAmbientPreference,
	applyMotionPreference,
	clearPreferenceKeys,
	getMotionPreference,
	type MotionPreference,
} from './motion';
import {
	applySoundPreferences,
	getSoundPreferences,
	initAudioEngine,
	resetSoundPreferences,
} from './audio';
import {
	applyTransitionsPreference,
	getTransitionsPreference,
	isTransitionsEnabled,
} from './transitions';

import { applyHeroPerspective } from './hero-experience';

export type NavPosition = 'left' | 'right';
export interface NavPreferences {
	visible: boolean;
	position: NavPosition;
}

const NAV_VISIBLE_KEY = 'vf-nav-visible';
const NAV_POSITION_KEY = 'vf-nav-position';

/** M05: the side navigator is OFF by default for first-time visitors;
 *  only an explicitly stored 'on' shows it. */
export const DEFAULT_NAV_PREFERENCES: NavPreferences = { visible: false, position: 'left' };

export const getNavPreferences = (): NavPreferences => {
	try {
		return {
			visible: window.localStorage.getItem(NAV_VISIBLE_KEY) === 'on',
			position: window.localStorage.getItem(NAV_POSITION_KEY) === 'right' ? 'right' : 'left',
		};
	} catch {
		return { ...DEFAULT_NAV_PREFERENCES };
	}
};

export function applyNavPreferences(prefs: NavPreferences, persist = false): void {
	const root = document.documentElement;
	root.dataset.nav = prefs.visible ? 'on' : 'off';
	root.dataset.navPosition = prefs.position;
	if (persist) {
		try {
			window.localStorage.setItem(NAV_VISIBLE_KEY, prefs.visible ? 'on' : 'off');
			window.localStorage.setItem(NAV_POSITION_KEY, prefs.position);
		} catch {
			/* Persistence is optional. */
		}
	}
	window.dispatchEvent(new CustomEvent('navchange', { detail: prefs }));
}

export function resetPreferences(): void {
	clearPreferenceKeys();
	applyHeroPerspective('codec');
	// Theme: back to system through the existing Layout select mechanism
	// (its change handler applies and persists 'system').
	const themeSelect = document.querySelector<HTMLSelectElement>('[data-theme-select]');
	if (themeSelect && themeSelect.value !== 'system') {
		themeSelect.value = 'system';
		themeSelect.dispatchEvent(new Event('change', { bubbles: true }));
	}
	applyAmbientPreference('off');
	applyMotionPreference('system');
	resetSoundPreferences(); // A03/A04: sound defaults (on, 25%, pet+disc on)
	applyTransitionsPreference('on');
	applyNavPreferences({ ...DEFAULT_NAV_PREFERENCES });
	syncControls();
}

function syncControls(): void {
	const themeSelect = document.querySelector<HTMLSelectElement>('[data-theme-select]');
	const themeValue = (themeSelect?.value ?? 'system') as 'system' | 'light' | 'dark';
	document
		.querySelectorAll<HTMLInputElement>('input[name="settings-theme"]')
		.forEach(input => {
			input.checked = input.value === themeValue;
		});
	const motion = getMotionPreference();
	document
		.querySelectorAll<HTMLInputElement>('input[name="settings-motion"]')
		.forEach(input => {
			input.checked = input.value === motion;
		});
	const nav = getNavPreferences();
	const positionGroup = document.querySelector<HTMLElement>('[data-nav-position-group]');
	if (positionGroup) positionGroup.hidden = !nav.visible;
	document
		.querySelector<HTMLButtonElement>('button[data-nav-toggle]')
		?.setAttribute('aria-pressed', String(nav.visible));
	document
		.querySelector<HTMLButtonElement>('button[data-transitions-toggle]')
		?.setAttribute('aria-pressed', String(isTransitionsEnabled(getTransitionsPreference())));
	document
		.querySelectorAll<HTMLInputElement>('input[name="settings-nav-position"]')
		.forEach(input => {
			input.checked = input.value === nav.position;
		});
	const sound = getSoundPreferences();
	document
		.querySelector<HTMLButtonElement>('[data-sound-toggle]')
		?.setAttribute('aria-pressed', String(sound.enabled));
	document
		.querySelector<HTMLButtonElement>('[data-pet-sound-toggle]')
		?.setAttribute('aria-pressed', String(sound.categories.pet ?? true));
	document
		.querySelector<HTMLButtonElement>('[data-disc-sound-toggle]')
		?.setAttribute('aria-pressed', String(sound.categories.disc ?? true));
	document
		.querySelector<HTMLButtonElement>('[data-desktop-sound-toggle]')
		?.setAttribute('aria-pressed', String(sound.categories.desktop ?? true));
	document
		.querySelector<HTMLButtonElement>('[data-terminal-sound-toggle]')
		?.setAttribute('aria-pressed', String(sound.categories.terminal ?? true));
	const volumeInput = document.querySelector<HTMLInputElement>('[data-sound-volume]');
	const volumeOutput = document.querySelector<HTMLOutputElement>('[data-sound-volume-output]');
	if (volumeInput) volumeInput.value = String(sound.volume);
	if (volumeOutput) volumeOutput.textContent = `${sound.volume}%`;
}

export function initSettings(): void {
	const root = document.querySelector<HTMLElement>('[data-settings]');
	const gear = document.querySelector<HTMLButtonElement>('[data-settings-button]');
	const panel = document.querySelector<HTMLElement>('[data-settings-panel]');
	if (!root || !gear || !panel) return;

	initAudioEngine();
	// DTE03: tray volume changes (soundchange) reflect here immediately.
	window.addEventListener('soundchange', syncControls);
	applyNavPreferences(getNavPreferences());
	syncControls();

	const soundToggle = document.querySelector<HTMLButtonElement>('[data-sound-toggle]');
	soundToggle?.addEventListener('click', () => {
		const next = applySoundPreferences(
			{ enabled: !getSoundPreferences().enabled },
			true,
		);
		soundToggle.setAttribute('aria-pressed', String(next.enabled));
	});
	const petSoundToggle =
		document.querySelector<HTMLButtonElement>('[data-pet-sound-toggle]');
	petSoundToggle?.addEventListener('click', () => {
		const prefs = getSoundPreferences();
		const next = applySoundPreferences(
			{ categories: { pet: !(prefs.categories.pet ?? true) } },
			true,
		);
		petSoundToggle.setAttribute('aria-pressed', String(next.categories.pet ?? true));
	});
	const discSoundToggle =
		document.querySelector<HTMLButtonElement>('[data-disc-sound-toggle]');
	discSoundToggle?.addEventListener('click', () => {
		const prefs = getSoundPreferences();
		const next = applySoundPreferences(
			{ categories: { disc: !(prefs.categories.disc ?? true) } },
			true,
		);
		discSoundToggle.setAttribute('aria-pressed', String(next.categories.disc ?? true));
	});
	const desktopSoundToggle =
		document.querySelector<HTMLButtonElement>('[data-desktop-sound-toggle]');
	desktopSoundToggle?.addEventListener('click', () => {
		const prefs = getSoundPreferences();
		const next = applySoundPreferences(
			{ categories: { desktop: !(prefs.categories.desktop ?? true) } },
			true,
		);
		desktopSoundToggle.setAttribute('aria-pressed', String(next.categories.desktop ?? true));
	});
	const terminalSoundToggle =
		document.querySelector<HTMLButtonElement>('[data-terminal-sound-toggle]');
	terminalSoundToggle?.addEventListener('click', () => {
		const prefs = getSoundPreferences();
		const next = applySoundPreferences(
			{ categories: { terminal: !(prefs.categories.terminal ?? true) } },
			true,
		);
		terminalSoundToggle.setAttribute('aria-pressed', String(next.categories.terminal ?? true));
	});
	const volumeInput = document.querySelector<HTMLInputElement>('[data-sound-volume]');
	const volumeOutput = document.querySelector<HTMLOutputElement>('[data-sound-volume-output]');
	volumeInput?.addEventListener('input', () => {
		const volume = Number(volumeInput.value);
		applySoundPreferences({ volume }, true);
		if (volumeOutput) volumeOutput.textContent = `${volume}%`;
	});
	const backdrop = document.querySelector<HTMLElement>('[data-settings-backdrop]');
	const mobileQuery = window.matchMedia('(max-width: 48rem)');
	let savedScroll: number | undefined;
	let savedOverflow = '';
	// The desktop may release its own lock while this mobile sheet remains open.
	window.addEventListener('vdesktopscrollrestore', event => {
		if (savedScroll === undefined) return;
		const detail = (event as CustomEvent<{ overflow: string; scrollY: number }>).detail;
		savedOverflow = detail.overflow;
		savedScroll = detail.scrollY;
	});

	const setOpen = (open: boolean, focusPanel = true) => {
		panel.classList.toggle('is-open', open);
		backdrop?.classList.toggle('is-visible', open && mobileQuery.matches);
		gear.setAttribute('aria-expanded', String(open));
		if (open && mobileQuery.matches) {
			// Bottom-sheet mode: lock background scroll, restore on close.
			savedScroll = window.scrollY;
			savedOverflow = document.body.style.overflow;
			document.body.style.overflow = 'hidden';
		}
		if (!open && savedScroll !== undefined) {
			document.body.style.overflow = savedOverflow;
			window.scrollTo(0, savedScroll);
			savedScroll = undefined;
		}
		if (open && focusPanel) {
			panel.querySelector<HTMLElement>('input,button,a,[tabindex]')?.focus();
		}
		if (!open) {
			// The global gear is visually suppressed in transient desktop modes;
			// return to the existing launcher, or its taskbar action if parked.
			const launcher = document.querySelector<HTMLElement>('[data-settings-launcher]');
			const task = document.querySelector<HTMLElement>('[data-vdesktop-task-settings]');
			const target = getComputedStyle(gear).visibility !== 'hidden' ? gear
				: launcher?.getClientRects().length ? launcher : task;
			target?.focus({ preventScroll: true });
		}
	};
	const isOpen = () => panel.classList.contains('is-open');

	mobileQuery.addEventListener('change', () => {
		if (!isOpen()) return;
		backdrop?.classList.toggle('is-visible', mobileQuery.matches);
		if (!mobileQuery.matches && savedScroll !== undefined) {
			document.body.style.overflow = savedOverflow;
			window.scrollTo(0, savedScroll);
			savedScroll = undefined;
		}
	});

	gear.addEventListener('click', () => setOpen(!isOpen()));
	document.addEventListener('keydown', (event: KeyboardEvent) => {
		if (event.key === 'Escape' && isOpen()) setOpen(false);
	});
	document.addEventListener('pointerdown', (event: PointerEvent) => {
		if (isOpen() && !root.contains(event.target as Node)) setOpen(false, false);
	});

	// Theme radios bridge to the existing [data-theme-select] (Layout owns it).
	const themeSelect = document.querySelector<HTMLSelectElement>('[data-theme-select]');
	document
		.querySelectorAll<HTMLInputElement>('input[name="settings-theme"]')
		.forEach(input =>
			input.addEventListener('change', () => {
				if (themeSelect && input.checked) {
					themeSelect.value = input.value;
					themeSelect.dispatchEvent(new Event('change', { bubbles: true }));
				}
			}),
		);

	document
		.querySelectorAll<HTMLInputElement>('input[name="settings-motion"]')
		.forEach(input =>
			input.addEventListener('change', () => {
				if (input.checked) applyMotionPreference(input.value as MotionPreference, true);
			}),
		);

	document
		.querySelector<HTMLButtonElement>('[data-settings-close]')
		?.addEventListener('click', () => setOpen(false));

	const navToggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
	navToggle?.addEventListener('click', () => {
		const prefs = getNavPreferences();
		const next = { ...prefs, visible: !prefs.visible };
		applyNavPreferences(next, true);
		navToggle.setAttribute('aria-pressed', String(next.visible));
		const positionGroup = document.querySelector<HTMLElement>('[data-nav-position-group]');
		if (positionGroup) positionGroup.hidden = !next.visible;
	});

	document
		.querySelectorAll<HTMLInputElement>('input[name="settings-nav-position"]')
		.forEach(input =>
			input.addEventListener('change', () => {
				if (input.checked)
					applyNavPreferences(
						{ ...getNavPreferences(), position: input.value as NavPosition },
						true,
					);
			}),
		);

	const transitionsToggle =
		document.querySelector<HTMLButtonElement>('[data-transitions-toggle]');
	transitionsToggle?.addEventListener('click', () => {
		const next = getTransitionsPreference() === 'on' ? 'off' : 'on';
		transitionsToggle.setAttribute(
			'aria-pressed',
			String(applyTransitionsPreference(next, true)),
		);
	});

	document
		.querySelector<HTMLButtonElement>('[data-settings-reset]')
		?.addEventListener('click', resetPreferences);
}
