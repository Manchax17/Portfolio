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

export type NavPosition = 'left' | 'right';
export interface NavPreferences {
	visible: boolean;
	position: NavPosition;
}

const NAV_VISIBLE_KEY = 'vf-nav-visible';
const NAV_POSITION_KEY = 'vf-nav-position';

export const DEFAULT_NAV_PREFERENCES: NavPreferences = { visible: true, position: 'left' };

export const getNavPreferences = (): NavPreferences => {
	try {
		return {
			visible: window.localStorage.getItem(NAV_VISIBLE_KEY) !== 'off',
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
	// Theme: back to system through the existing Layout select mechanism
	// (its change handler applies and persists 'system').
	const themeSelect = document.querySelector<HTMLSelectElement>('[data-theme-select]');
	if (themeSelect && themeSelect.value !== 'system') {
		themeSelect.value = 'system';
		themeSelect.dispatchEvent(new Event('change', { bubbles: true }));
	}
	applyAmbientPreference('off');
	applyMotionPreference('system');
	resetSoundPreferences(); // A03: sound defaults (on, 25%, pet on)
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
	document
		.querySelector<HTMLInputElement>('button[data-nav-toggle]')
		?.setAttribute('aria-pressed', String(nav.visible));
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
	const volumeInput = document.querySelector<HTMLInputElement>('[data-sound-volume]');
	const volumeOutput = document.querySelector<HTMLOutputElement>('[data-sound-volume-output]');
	volumeInput?.addEventListener('input', () => {
		const volume = Number(volumeInput.value);
		applySoundPreferences({ volume }, true);
		if (volumeOutput) volumeOutput.textContent = `${volume}%`;
	});

	const setOpen = (open: boolean, focusPanel = true) => {
		panel.classList.toggle('is-open', open);
		gear.setAttribute('aria-expanded', String(open));
		if (open && focusPanel) {
			panel.querySelector<HTMLElement>('input,button,a,[tabindex]')?.focus();
		}
		if (!open) gear.focus({ preventScroll: true });
	};
	const isOpen = () => panel.classList.contains('is-open');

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

	const navToggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
	navToggle?.addEventListener('click', () => {
		const prefs = getNavPreferences();
		const next = { ...prefs, visible: !prefs.visible };
		applyNavPreferences(next, true);
		navToggle.setAttribute('aria-pressed', String(next.visible));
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

	document
		.querySelector<HTMLButtonElement>('[data-settings-reset]')
		?.addEventListener('click', resetPreferences);
}
