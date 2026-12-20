/* M05 Section transitions: one-shot, subtle reveal of [data-reveal] blocks.
   CSS (motion.css) owns the hidden state and only exists while
   html[data-transitions='on']; this module observes visibility once per
   element. Turning the preference (or reduced-motion) off flips the dataset
   and the CSS completes everything instantly — nothing stays hidden. */
import { prefersReducedMotion } from './motion';

const KEY = 'vf-transitions';

export type TransitionsPreference = 'on' | 'off';

/** Default ON (M05 proposal); an explicit stored 'off' is respected.
 *  Effective state additionally requires no reduced motion (OS or stored). */
export const getTransitionsPreference = (): TransitionsPreference => {
	try {
		return window.localStorage.getItem(KEY) === 'off' ? 'off' : 'on';
	} catch {
		return 'on';
	}
};

export const isTransitionsEnabled = (
	preference: TransitionsPreference = getTransitionsPreference(),
): boolean => preference === 'on' && !prefersReducedMotion();

export function applyTransitionsPreference(
	preference: TransitionsPreference,
	persist = false,
): boolean {
	const enabled = isTransitionsEnabled(preference);
	document.documentElement.dataset.transitions = enabled ? 'on' : 'off';
	if (persist) {
		try {
			window.localStorage.setItem(KEY, preference);
		} catch {
			/* Persistence is optional. */
		}
	}
	window.dispatchEvent(
		new CustomEvent('transitionschange', { detail: { preference, enabled } }),
	);
	return enabled;
}

export function initSectionTransitions(): void {
	const enabled = applyTransitionsPreference(getTransitionsPreference());
	const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
	if (!enabled || targets.length === 0) return;

	const reveal = (el: HTMLElement) => el.classList.add('is-revealed');

	if (!('IntersectionObserver' in window)) {
		targets.forEach(reveal);
		return;
	}

	const observer = new IntersectionObserver(
		entries => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					reveal(entry.target as HTMLElement);
					observer.unobserve(entry.target);
				}
			}
		},
		{ threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
	);
	const observePending = () =>
		targets
			.filter(el => !el.classList.contains('is-revealed'))
			.forEach(el => observer.observe(el));
	observePending();

	// Safety net: rescue only elements stuck in the viewport if observation
	// missed them (e.g. deep-link jumps). Below-fold elements stay hidden
	// until the observer sees them — revealing everything here would defeat
	// the transitions entirely.
	window.setTimeout(() => {
		for (const el of targets) {
			const rect = el.getBoundingClientRect();
			if (rect.bottom > 0 && rect.top < window.innerHeight) reveal(el);
		}
	}, 2500);

	// OS reduced-motion switching on mid-session completes everything via CSS
	// (dataset flips to 'off'); stop observing so nothing re-hides.
	window
		.matchMedia('(prefers-reduced-motion: reduce)')
		.addEventListener('change', (event: MediaQueryListEvent) => {
			if (event.matches) observer.disconnect();
		});
	window.addEventListener('transitionschange', (event: Event) => {
		if ((event as CustomEvent<{ enabled: boolean }>).detail?.enabled) observePending();
		else observer.disconnect();
	});
}
