/* A04 Disc Player state: pure logic (catalog, navigation, simulated
   progress, safe persistence parsing), independent of any view/container
   so the same state can later render inside Virtual Desktop windows
   (W07) or the conventional perspective without duplication.
   Virtual-only player: no real audio is ever produced here; control
   effects are dispatched by the component and played via audio.ts. */

export const DISC_PLAYER_STORAGE_KEY = 'vf-disc-player';

export interface Disc {
	id: string;
	title: string;
	/** Simulated duration in seconds (display/progress only, no audio). */
	durationSec: number;
}

/** Owner-approved catalog (original abstract designs, no real covers). */
export const DISCS: readonly Disc[] = [
	{ id: 'pink-horizon', title: 'Pink Horizon', durationSec: 204 },
	{ id: 'midnight-terminal', title: 'Midnight Terminal', durationSec: 178 },
	{ id: 'sakura-memories', title: 'Sakura Memories', durationSec: 252 },
	{ id: 'noir-desktop', title: 'Noir Desktop', durationSec: 221 },
] as const;

export interface DiscPlayerState {
	v: 1;
	discIndex: number;
	/** Simulated elapsed seconds, clamped to the current disc duration. */
	positionSec: number;
	/** Visual simulation state only. Never restored as playing. */
	playing: boolean;
}

export const createDiscPlayerState = (): DiscPlayerState => ({
	v: 1,
	discIndex: 0,
	positionSec: 0,
	playing: false,
});

const clampPosition = (index: number, position: unknown): number => {
	const duration = DISCS[index]?.durationSec ?? DISCS[0].durationSec;
	const n = typeof position === 'number' && Number.isFinite(position) ? position : 0;
	return Math.min(duration, Math.max(0, n));
};

const clampIndex = (index: unknown): number => {
	const n = typeof index === 'number' && Number.isFinite(index) ? Math.trunc(index) : 0;
	return Math.min(DISCS.length - 1, Math.max(0, n));
};

/** Parse persisted state; any corruption falls back to a safe initial
 *  state (first disc, position 0, paused). `playing` is never restored. */
export function parseDiscPlayer(raw: string | null): DiscPlayerState {
	if (!raw) return createDiscPlayerState();
	try {
		const data = JSON.parse(raw) as Partial<DiscPlayerState>;
		if (data.v !== 1) return createDiscPlayerState();
		const discIndex = clampIndex(data.discIndex);
		return {
			v: 1,
			discIndex,
			positionSec: clampPosition(discIndex, data.positionSec),
			playing: false,
		};
	} catch {
		return createDiscPlayerState();
	}
}

export const serializeDiscPlayer = (state: DiscPlayerState): string =>
	JSON.stringify({ v: 1, discIndex: state.discIndex, positionSec: state.positionSec });

export function loadDiscPlayer(): DiscPlayerState {
	try {
		return parseDiscPlayer(window.localStorage.getItem(DISC_PLAYER_STORAGE_KEY));
	} catch {
		return createDiscPlayerState();
	}
}

export function saveDiscPlayer(state: DiscPlayerState): void {
	try {
		window.localStorage.setItem(DISC_PLAYER_STORAGE_KEY, serializeDiscPlayer(state));
	} catch {
		/* Persistence is optional. */
	}
}

export const currentDisc = (state: DiscPlayerState): Disc => DISCS[clampIndex(state.discIndex)];

export function selectDisc(state: DiscPlayerState, index: number): DiscPlayerState {
	return { ...state, discIndex: clampIndex(index), positionSec: 0 };
}

export const nextDisc = (state: DiscPlayerState): DiscPlayerState =>
	selectDisc(state, (clampIndex(state.discIndex) + 1) % DISCS.length);

export const previousDisc = (state: DiscPlayerState): DiscPlayerState =>
	selectDisc(state, (clampIndex(state.discIndex) - 1 + DISCS.length) % DISCS.length);

export function seekDisc(state: DiscPlayerState, positionSec: number): DiscPlayerState {
	return { ...state, positionSec: clampPosition(state.discIndex, positionSec) };
}

/** Advance the simulated position by dtSec. Returns the next state; when
 *  the end is reached it advances to the following disc (wrapping) and
 *  reports `ended` so the view can emit its control effect. */
export function tickDiscPlayer(
	state: DiscPlayerState,
	dtSec: number,
): { state: DiscPlayerState; ended: boolean } {
	if (!state.playing) return { state, ended: false };
	const disc = currentDisc(state);
	const position = state.positionSec + Math.max(0, dtSec);
	if (position >= disc.durationSec) {
		return { state: { ...nextDisc(state), playing: true }, ended: true };
	}
	return { state: { ...state, positionSec: position }, ended: false };
}

export const formatDiscTime = (sec: number): string => {
	const total = Math.max(0, Math.round(Number.isFinite(sec) ? sec : 0));
	const m = Math.floor(total / 60);
	const s = total % 60;
	return `${m}:${String(s).padStart(2, '0')}`;
};
