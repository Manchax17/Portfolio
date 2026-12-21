/* M01 Motion Foundation — shared ambient-motion preference.
   Single source of truth for M02-M05: <html data-ambient="on|off">, kept in
   sync here, persisted in localStorage, and announced via an `ambientchange`
   CustomEvent so effects can pause/resume without a page reload.
   Default (no stored choice) is OFF since M02-R1: first-time visitors see no
   ambient layer and nothing flashes in before the toggle is pressed.
   Without JS there is no data-ambient attribute and no ambient layer animates
   (the CSS policy in motion.css applies only once JS opts in). */

const STORAGE_KEY = 'vf-ambient';
const MOTION_KEY = 'vf-motion';
const REDUCED = '(prefers-reduced-motion: reduce)';

export type AmbientPreference = 'on' | 'off';
export type MotionPreference = 'system' | 'reduced';

/** Stored motion preference (M04-R1): 'system' (default) or 'reduced'.
 *  A stored 'reduced' can only add reduction — it never overrides an OS
 *  reduced-motion request, and 'system' never cancels one either. */
export const getMotionPreference = (): MotionPreference => {
	try {
		return window.localStorage.getItem(MOTION_KEY) === 'reduced' ? 'reduced' : 'system';
	} catch {
		return 'system';
	}
};

export const applyMotionPreference = (
	preference: MotionPreference,
	persist = false,
): boolean => {
	document.documentElement.dataset.motionPref = preference;
	if (persist) {
		try {
			window.localStorage.setItem(MOTION_KEY, preference);
		} catch {
			/* Persistence is optional. */
		}
	}
	const reduced = prefersReducedMotion();
	window.dispatchEvent(
		new CustomEvent('motionchange', { detail: { preference, reduced } }),
	);
	return reduced;
};

export const prefersReducedMotion = (): boolean =>
	window.matchMedia(REDUCED).matches || getMotionPreference() === 'reduced';

export const isAmbientEnabled = (preference: AmbientPreference): boolean =>
	preference === 'on' && !prefersReducedMotion();

function storedPreference(): AmbientPreference {
	// M02-R1: ambient effects are OFF by default for first-time visitors;
	// only an explicit stored choice (or the toggle) turns them on.
	try {
		return window.localStorage.getItem(STORAGE_KEY) === 'on' ? 'on' : 'off';
	} catch {
		return 'off';
	}
}

export function applyAmbientPreference(preference: AmbientPreference, persist = false): boolean {
	const enabled = isAmbientEnabled(preference);
	document.documentElement.dataset.ambient = enabled ? 'on' : 'off';
	if (persist) {
		try {
			window.localStorage.setItem(STORAGE_KEY, preference);
		} catch {
			/* Persistence is optional. */
		}
	}
	window.dispatchEvent(new CustomEvent('ambientchange', { detail: { enabled } }));
	return enabled;
}

/** Wire any [data-ambient-toggle] control (button/select) added by M02+.
 *  Safe to call when no toggle exists yet: it still applies the stored
 *  preference, reacts to OS reduced-motion changes, and keeps toggles synced. */
export function initAmbientToggle(): void {
	const toggles = Array.from(
		document.querySelectorAll<HTMLElement>('[data-ambient-toggle]'),
	);
	const syncToggles = (enabled: boolean) => {
		const reduced = prefersReducedMotion();
		for (const toggle of toggles) {
			if (toggle instanceof HTMLSelectElement) toggle.value = enabled ? 'on' : 'off';
			else toggle.setAttribute('aria-pressed', String(enabled));
			// Explain the effective state: with OS reduced-motion the stored
			// preference stays, but the effective state is always off.
			const label = toggle.getAttribute('aria-label');
			if (reduced && toggle.dataset.reducedTitle) toggle.title = toggle.dataset.reducedTitle;
			else if (label) toggle.title = label;
			if (toggle instanceof HTMLButtonElement && reduced)
				toggle.setAttribute('aria-disabled', 'true');
			else toggle.removeAttribute('aria-disabled');
		}
	};

	const apply = (preference: AmbientPreference, persist = false) =>
		syncToggles(applyAmbientPreference(preference, persist));

	apply(storedPreference());

	for (const toggle of toggles) {
		if (toggle instanceof HTMLSelectElement) {
			toggle.addEventListener('change', () =>
				apply(toggle.value === 'off' ? 'off' : 'on', true),
			);
		} else {
			toggle.addEventListener('click', () => {
				const current = document.documentElement.dataset.ambient === 'on';
				apply(current ? 'off' : 'on', true);
			});
		}
	}

	window
		.matchMedia(REDUCED)
		.addEventListener('change', () => apply(storedPreference()));
	window.addEventListener('motionchange', () => apply(storedPreference()));
}

/** Reset only the site preference keys owned by M01/M04-R1 (never clear()). */
export const PREFERENCE_KEYS = [STORAGE_KEY, MOTION_KEY, 'vf-hero-perspective', 'vf-theme', 'vf-nav-visible', 'vf-nav-position', 'vf-transitions', 'vf-sound-enabled', 'vf-sound-volume', 'vf-sound-pet', 'vf-sound-disc', 'vf-sound-desktop', 'vf-sound-terminal'] as const;

export function clearPreferenceKeys(): void {
	for (const key of PREFERENCE_KEYS) {
		try {
			window.localStorage.removeItem(key);
		} catch {
			/* ignore */
		}
	}
}
