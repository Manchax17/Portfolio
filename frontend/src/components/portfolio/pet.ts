/* A02 VirtualPet state: pure logic (decay, actions, persistence parsing).
   DOM/storage wiring lives in VirtualPet.astro; this module is unit-tested
   by frontend/scripts/check-pet-state.mjs. Events for A03: the component
   dispatches window CustomEvent('petaction', { detail: { action, state } }). */

export const PET_STORAGE_KEY = 'vf-pet';

/** Centralized, adjustable parameters (approved initial values). */
export const PET_CONFIG = {
	version: 1,
	defaultName: 'Bit',
	initial: { hunger: 80, happiness: 80, cleanliness: 90 },
	/** Points lost per hour of absence. */
	decayPerHour: { hunger: 1 / 6, happiness: 1 / 12, cleanliness: 1 / 24 },
	/** After this gap the pet rests instead of decaying further. */
	restAfterMs: 7 * 24 * 60 * 60 * 1000,
	/** Floors the stats never drop below while resting (no death, ever). */
	floors: { hunger: 10, happiness: 15, cleanliness: 10 },
	actions: {
		feed: { hunger: 25, happiness: 5, cleanliness: 0 },
		play: { hunger: -8, happiness: 25, cleanliness: -6 },
		clean: { hunger: 0, happiness: 3, cleanliness: 35 },
	},
} as const;

export type PetAction = keyof typeof PET_CONFIG.actions;
export type PetStatus = 'normal' | 'happy' | 'hungry' | 'dirty' | 'sleeping';

export interface PetState {
	v: 1;
	name: string;
	createdAt: number;
	lastSeenAt: number;
	hunger: number;
	happiness: number;
	cleanliness: number;
	resting: boolean;
}

const clampStat = (value: number) => Math.min(100, Math.max(0, Math.round(value)));

export const createPet = (now: number): PetState => ({
	v: 1,
	name: PET_CONFIG.defaultName,
	createdAt: now,
	lastSeenAt: now,
	...PET_CONFIG.initial,
	resting: false,
});

/** Apply time-based decay up to `now`. Idempotent for a given timestamp pair:
 *  lastSeenAt always advances to `now`, so reloading never double-applies. */
export function applyDecay(state: PetState, now: number): PetState {
	const elapsed = Math.max(0, now - state.lastSeenAt);
	if (elapsed >= PET_CONFIG.restAfterMs) {
		// Long absence: time still passes (decay applies) but stats stop at
		// safe floors — the pet rests instead of decaying to zero. No death.
		const hours = elapsed / 3_600_000;
		return {
			...state,
			resting: true,
			hunger: Math.max(PET_CONFIG.floors.hunger, clampStat(state.hunger - hours * PET_CONFIG.decayPerHour.hunger)),
			happiness: Math.max(PET_CONFIG.floors.happiness, clampStat(state.happiness - hours * PET_CONFIG.decayPerHour.happiness)),
			cleanliness: Math.max(PET_CONFIG.floors.cleanliness, clampStat(state.cleanliness - hours * PET_CONFIG.decayPerHour.cleanliness)),
			lastSeenAt: now,
		};
	}
	const hours = elapsed / 3_600_000;
	return {
		...state,
		resting: false,
		hunger: clampStat(state.hunger - hours * PET_CONFIG.decayPerHour.hunger),
		happiness: clampStat(state.happiness - hours * PET_CONFIG.decayPerHour.happiness),
		cleanliness: clampStat(state.cleanliness - hours * PET_CONFIG.decayPerHour.cleanliness),
		lastSeenAt: now,
	};
}

export function applyAction(state: PetState, action: PetAction, now: number): PetState {
	const delta = PET_CONFIG.actions[action];
	const decayed = applyDecay(state, now);
	return {
		...decayed,
		resting: false,
		hunger: clampStat(decayed.hunger + delta.hunger),
		happiness: clampStat(decayed.happiness + delta.happiness),
		cleanliness: clampStat(decayed.cleanliness + delta.cleanliness),
		lastSeenAt: now,
	};
}

export const petStatus = (state: PetState): PetStatus => {
	if (state.resting) return 'sleeping';
	if (state.hunger < 35) return 'hungry';
	if (state.cleanliness < 35) return 'dirty';
	if (state.happiness >= 70) return 'happy';
	return 'normal';
};

export const petAgeDays = (state: PetState, now: number): number =>
	Math.max(0, Math.floor((now - state.createdAt) / 86_400_000));

const isFiniteNumber = (v: unknown): v is number =>
	typeof v === 'number' && Number.isFinite(v);

/** Parse persisted state; any corruption falls back to a fresh pet. */
export function parsePet(raw: string | null, now: number): PetState {
	if (!raw) return createPet(now);
	try {
		const data = JSON.parse(raw) as Partial<PetState>;
		if (
			data.v !== 1 ||
			!isFiniteNumber(data.createdAt) ||
			!isFiniteNumber(data.lastSeenAt) ||
			!isFiniteNumber(data.hunger) ||
			!isFiniteNumber(data.happiness) ||
			!isFiniteNumber(data.cleanliness)
		) {
			return createPet(now);
		}
		return {
			v: 1,
			name: typeof data.name === 'string' && data.name.trim() ? data.name.slice(0, 24) : PET_CONFIG.defaultName,
			createdAt: Math.min(data.createdAt, now),
			lastSeenAt: Math.min(data.lastSeenAt, now),
			hunger: clampStat(data.hunger),
			happiness: clampStat(data.happiness),
			cleanliness: clampStat(data.cleanliness),
			resting: data.resting === true,
		};
	} catch {
		return createPet(now);
	}
}

export const serializePet = (state: PetState): string => JSON.stringify(state);

export function loadPet(now: number = Date.now()): PetState {
	let raw: string | null = null;
	try {
		raw = window.localStorage.getItem(PET_STORAGE_KEY);
	} catch {
		/* storage unavailable: ephemeral pet */
	}
	const decayed = applyDecay(parsePet(raw, now), now);
	savePet(decayed);
	return decayed;
}

export function savePet(state: PetState): void {
	try {
		window.localStorage.setItem(PET_STORAGE_KEY, serializePet(state));
	} catch {
		/* Persistence is optional. */
	}
}
