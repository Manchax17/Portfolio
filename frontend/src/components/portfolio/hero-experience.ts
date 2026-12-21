export type HeroPerspective = 'codec' | 'illustration';
export const HERO_PERSPECTIVE_KEY = 'vf-hero-perspective';

export function getHeroPerspective(): HeroPerspective {
	try {
		return window.localStorage.getItem(HERO_PERSPECTIVE_KEY) === 'illustration' ? 'illustration' : 'codec';
	} catch {
		return 'codec';
	}
}

export function applyHeroPerspective(perspective: HeroPerspective, persist = false): void {
	if (persist) {
		try { window.localStorage.setItem(HERO_PERSPECTIVE_KEY, perspective); } catch { /* Optional persistence. */ }
	}
	window.dispatchEvent(new CustomEvent('heroperspectivechange', { detail: { perspective } }));
}
