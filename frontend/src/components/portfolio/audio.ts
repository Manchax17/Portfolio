/* A03 Shared 8-bit audio engine (Web Audio API).
   One lazily-created AudioContext, a central typed registry of original
   synthesized effects, per-category toggles, a master gain, bounded voices,
   and safe-stop semantics. Playback requires a trusted interaction currently
   being dispatched, captured by initAudioEngine().
   Contexts are created/resumed inside playSound(). Future consumers (Virtual Desktop window
   manager, terminal, Codec) register their own categories/effects here. */

export type SoundCategory = 'pet' | 'disc' | 'desktop' | 'terminal' | 'codec';

export interface SoundNote {
	freq: number;
	/** Offset in seconds from effect start. */
	at: number;
	/** Duration in seconds. */
	dur: number;
	type: OscillatorType | 'noise';
	/** Relative level 0..1 (default 1). */
	gain?: number;
}

export interface SoundEffect {
	id: string;
	category: SoundCategory;
	notes: SoundNote[];
}

export interface SoundPreferences {
	enabled: boolean;
	volume: number; // 0..100
	categories: Partial<Record<SoundCategory, boolean>>;
}

export const SOUND_STORAGE_KEYS = {
	enabled: 'vf-sound-enabled',
	volume: 'vf-sound-volume',
	pet: 'vf-sound-pet',
	disc: 'vf-sound-disc',
	desktop: 'vf-sound-desktop',
	terminal: 'vf-sound-terminal',
} as const;

export const DEFAULT_SOUND_PREFERENCES: SoundPreferences = {
	enabled: true,
	volume: 25,
	categories: { pet: true, disc: true, desktop: true, terminal: true },
};

const MAX_VOICES = 8;
const MIN_RETRIGGER_MS = 60;
const GESTURE_RESUME_LIMIT_MS = 1000;
const MASTER_CEILING = 0.6; // volume 100 -> master gain 0.6 (safe headroom)

const host = globalThis as unknown as {
	window?: Window & Record<string, unknown>;
	localStorage?: Storage;
};
const win = (host.window ?? host) as Window & Record<string, unknown>;

function storage(): Storage | undefined {
	try {
		return win.localStorage as Storage | undefined;
	} catch {
		return undefined;
	}
}

const clampVolume = (value: unknown): number => {
	const n = typeof value === 'number' ? value : Number(value);
	if (!Number.isFinite(n)) return DEFAULT_SOUND_PREFERENCES.volume;
	return Math.min(100, Math.max(0, Math.round(n)));
};

let currentPreferences: SoundPreferences = { ...DEFAULT_SOUND_PREFERENCES, categories: { pet: true, disc: true, desktop: true, terminal: true } };
const observed = new Map<string, string | null>();
const unknown = new Set<string>();

export function getSoundPreferences(): SoundPreferences {
	for (const [name, key] of Object.entries(SOUND_STORAGE_KEYS)) {
		try {
			const store = storage();
			if (!store) continue;
			const value = store.getItem(key);
			if (unknown.delete(key)) { observed.set(key, value); continue; }
			if (observed.has(key) && observed.get(key) === value) continue;
			observed.set(key, value);
			if (name === 'enabled') currentPreferences.enabled = value !== 'off';
			else if (name === 'volume') currentPreferences.volume = clampVolume(value ?? undefined);
			else (currentPreferences.categories as Record<string, boolean>)[name] = value !== 'off';
		} catch {
			/* Keep the last known in-memory choice. */
		}
	}
	syncActivePreferences(currentPreferences);
	return { ...currentPreferences, categories: { ...currentPreferences.categories } };
}

export function applySoundPreferences(
	partial: Partial<SoundPreferences>,
	persist = false,
): SoundPreferences {
	const previous = getSoundPreferences();
	const prefs = { ...previous, ...partial, categories: { ...previous.categories, ...partial.categories } };
	playGeneration++;
	prefs.volume = clampVolume(prefs.volume);
	currentPreferences = { ...prefs, categories: { ...prefs.categories } };
	const values = [partial.enabled === undefined ? undefined : prefs.enabled ? 'on' : 'off',
		partial.volume === undefined ? undefined : String(prefs.volume),
		partial.categories?.pet === undefined ? undefined : prefs.categories.pet ? 'on' : 'off',
		partial.categories?.disc === undefined ? undefined : prefs.categories.disc ? 'on' : 'off',
		partial.categories?.desktop === undefined ? undefined : prefs.categories.desktop ? 'on' : 'off',
		partial.categories?.terminal === undefined ? undefined : prefs.categories.terminal ? 'on' : 'off'];
	Object.values(SOUND_STORAGE_KEYS).forEach((key, i) => {
		if (values[i] !== undefined && !observed.has(key)) unknown.add(key);
	});
	if (persist) {
		Object.values(SOUND_STORAGE_KEYS).forEach((key, i) => {
			const value = values[i];
			if (value === undefined) return;
			try {
				const store = storage();
				if (!store) return;
				store.setItem(key, value);
				observed.set(key, value);
				unknown.delete(key);
			} catch {
				/* Persistence is optional. */
			}
		});
	}
	syncActivePreferences(currentPreferences);
	try {
		win.dispatchEvent?.(
			new CustomEvent('soundchange', { detail: prefs }),
		);
	} catch {
		/* events are best-effort */
	}
	return prefs;
}

export function resetSoundPreferences(): SoundPreferences {
	for (const key of Object.values(SOUND_STORAGE_KEYS)) {
		try {
			const store = storage();
			if (store) { store.removeItem(key); observed.set(key, null); unknown.delete(key); }
		} catch {
			/* ignore */
		}
	}
	currentPreferences.categories = {};
	return applySoundPreferences({ ...DEFAULT_SOUND_PREFERENCES });
}

export const isCategoryEnabled = (
	prefs: SoundPreferences,
	category: SoundCategory,
): boolean =>
	prefs.enabled && prefs.volume > 0 && (prefs.categories[category] ?? true);

export const isEffectivelyEnabled = (prefs = getSoundPreferences()): boolean =>
	prefs.enabled && prefs.volume > 0;

/* ---------------- Registry ---------------- */

const registry = new Map<string, SoundEffect>();

export function registerSound(effect: SoundEffect): void {
	registry.set(effect.id, effect);
}

export function getRegisteredSoundIds(): string[] {
	return [...registry.keys()];
}

const note = (
	freq: number,
	at: number,
	dur = 0.09,
	type: OscillatorType | 'noise' = 'square',
	gain = 1,
): SoundNote => ({ freq, at, dur, type, gain });

/* Pet catalog — original short motifs (first consumer of the engine). */
registerSound({
	id: 'pet.feed',
	category: 'pet',
	notes: [note(659, 0), note(784, 0.08), note(1047, 0.16, 0.14)],
});
registerSound({
	id: 'pet.play',
	category: 'pet',
	notes: [
		note(523, 0, 0.08, 'triangle'),
		note(659, 0.08, 0.08, 'triangle'),
		note(784, 0.16, 0.08, 'triangle'),
		note(659, 0.24, 0.08, 'triangle'),
		note(880, 0.32, 0.12, 'triangle'),
	],
});
registerSound({
	id: 'pet.clean',
	category: 'pet',
	notes: [
		note(1568, 0, 0.07, 'sine'),
		note(1319, 0.07, 0.07, 'sine'),
		note(1175, 0.14, 0.07, 'sine'),
		note(0, 0.02, 0.25, 'noise', 0.35),
	],
});
registerSound({
	id: 'pet.wake',
	category: 'pet',
	notes: [note(440, 0, 0.1, 'triangle'), note(660, 0.11, 0.16, 'triangle')],
});
registerSound({
	id: 'pet.confirm',
	category: 'pet',
	notes: [note(880, 0, 0.08, 'sine'), note(1175, 0.09, 0.14, 'sine')],
});
registerSound({
	id: 'pet.cancel',
	category: 'pet',
	notes: [note(330, 0, 0.09), note(233, 0.1, 0.14)],
});

/* Disc catalog — A04 original short control blips (not music). */
registerSound({
	id: 'disc.play',
	category: 'disc',
	notes: [note(523, 0, 0.07, 'triangle'), note(784, 0.07, 0.1, 'triangle')],
});
registerSound({
	id: 'disc.pause',
	category: 'disc',
	notes: [note(784, 0, 0.07, 'triangle'), note(523, 0.07, 0.1, 'triangle')],
});
registerSound({
	id: 'disc.next',
	category: 'disc',
	notes: [note(659, 0, 0.06), note(988, 0.06, 0.09)],
});
registerSound({
	id: 'disc.prev',
	category: 'disc',
	notes: [note(988, 0, 0.06), note(659, 0.06, 0.09)],
});
registerSound({
	id: 'disc.select',
	category: 'disc',
	notes: [note(880, 0, 0.07, 'sine')],
});
registerSound({
	id: 'disc.seek',
	category: 'disc',
	notes: [note(0, 0, 0.05, 'noise', 0.3)],
});
registerSound({
	id: 'disc.end',
	category: 'disc',
	notes: [note(784, 0, 0.07, 'triangle'), note(1047, 0.07, 0.11, 'triangle')],
});

/* Desktop catalog — W02 original discreet window blips (not continuous). */
registerSound({
	id: 'desktop.open',
	category: 'desktop',
	notes: [note(659, 0, 0.06, 'triangle'), note(880, 0.06, 0.09, 'triangle')],
});
registerSound({
	id: 'desktop.close',
	category: 'desktop',
	notes: [note(880, 0, 0.06, 'triangle'), note(659, 0.06, 0.09, 'triangle')],
});
registerSound({
	id: 'desktop.minimize',
	category: 'desktop',
	notes: [note(784, 0, 0.06, 'triangle'), note(587, 0.06, 0.09, 'triangle')],
});
registerSound({
	id: 'desktop.maximize',
	category: 'desktop',
	notes: [note(587, 0, 0.06, 'triangle'), note(1047, 0.06, 0.1, 'triangle')],
});
registerSound({
	id: 'desktop.restore',
	category: 'desktop',
	notes: [note(1047, 0, 0.06, 'triangle'), note(784, 0.06, 0.09, 'triangle')],
});

/* Terminal catalog — W04 discreet per-command blips (never per keystroke). */
registerSound({
	id: 'terminal.ok',
	category: 'terminal',
	notes: [note(880, 0, 0.05, 'triangle')],
});
registerSound({
	id: 'terminal.error',
	category: 'terminal',
	notes: [note(330, 0, 0.07, 'triangle'), note(262, 0.07, 0.09, 'triangle')],
});

/* ---------------- Engine ---------------- */

let ctx: AudioContext | null = null;
let masterGainNode: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
interface Voice {
	id: string;
	nodes: AudioScheduledSourceNode[];
	connected: AudioNode[];
	category: SoundCategory;
	gain: GainNode;
	startedAt: number;
}
const voices = new Set<Voice>();
const lastPlayedAt = new Map<string, number>();
let playGeneration = 0;

const AudioContextCtor = (): (typeof AudioContext) | undefined => {
	const ctor = (win.AudioContext ?? win.webkitAudioContext) as
		| (typeof AudioContext)
		| undefined;
	return ctor;
};

function syncActivePreferences(prefs: SoundPreferences): void {
	try {
		if (masterGainNode) masterGainNode.gain.value = (prefs.volume / 100) * MASTER_CEILING;
	} catch { /* unavailable audio node */ }
	for (const voice of voices) {
		if (!isCategoryEnabled(prefs, voice.category)) releaseVoice(voice, true);
	}
}

function ensureContext(): AudioContext | null {
	if (ctx) return ctx;
	const Ctor = AudioContextCtor();
	if (!Ctor) return null;
	try {
		ctx = new Ctor();
		masterGainNode = ctx.createGain();
		const prefs = getSoundPreferences();
		masterGainNode.gain.value = (prefs.volume / 100) * MASTER_CEILING;
		masterGainNode.connect(ctx.destination);
		return ctx;
	} catch {
		try { masterGainNode?.disconnect(); } catch { /* unavailable */ }
		try { if (ctx) void ctx.close().catch(() => undefined); } catch { /* unavailable */ }
		masterGainNode = null;
		ctx = null;
		return null;
	}
}

function getNoiseBuffer(context: AudioContext): AudioBuffer {
	if (noiseBuffer) return noiseBuffer;
	const length = Math.floor(context.sampleRate * 0.5);
	const buffer = context.createBuffer(1, length, context.sampleRate);
	const data = buffer.getChannelData(0);
	for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
	noiseBuffer = buffer;
	return buffer;
}

function releaseVoice(voice: Voice, stop: boolean): void {
	voices.delete(voice);
	if (stop) voice.nodes.forEach(n => {
		try { n.stop(); } catch { /* already stopped */ }
	});
	for (const node of voice.connected) {
		try { node.disconnect(); } catch { /* already released */ }
	}
	try { voice.gain.disconnect(); } catch { /* already released */ }
}

export function stopAllVoices(): void {
	playGeneration++;
	for (const voice of voices) releaseVoice(voice, true);
}

/** Play during dispatch of a trusted interaction captured by initAudioEngine().
 *  Returns true only for synchronous playback; a suspended context may play
 *  after resume within 1 second while that gesture remains eligible. */
export function playSound(id: string): boolean {
	const activation = typeof navigator !== 'undefined' ? navigator.userActivation : undefined;
	if (!trustedGesture || trustedGesture.eventPhase === 0 || (activation && !activation.isActive)) return false;
	return playAuthorizedSound(id, trustedGestureAt);
}

function playAuthorizedSound(id: string, gestureAt: number): boolean {
	const effect = registry.get(id);
	if (!effect) return false;
	const prefs = getSoundPreferences();
	if (!isCategoryEnabled(prefs, effect.category)) return false;

	const generation = ++playGeneration;
	const nowMs = Date.now();
	if (nowMs - (lastPlayedAt.get(id) ?? 0) < MIN_RETRIGGER_MS) return false;

	if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return false;
	const context = ensureContext();
	if (!context || !masterGainNode) return false;
	if (context.state !== 'running') {
		if (context.state === 'suspended') {
			try {
				void context.resume().then(() => {
					if (generation !== playGeneration || context.state !== 'running' ||
						performance.now() - gestureAt > GESTURE_RESUME_LIMIT_MS ||
						(typeof navigator !== 'undefined' && navigator.userActivation && !navigator.userActivation.isActive)) return;
					playAuthorizedSound(id, gestureAt);
				}).catch(() => undefined);
			} catch { /* unavailable */ }
		}
		return false;
	}
	while (voices.size >= MAX_VOICES) {
		const oldest = voices.values().next().value as Voice;
		releaseVoice(oldest, true);
	}

	let voice: Voice | undefined;
	try {
		const gain = context.createGain();
		voice = { id, nodes: [], connected: [], category: effect.category, gain, startedAt: context.currentTime };
		gain.gain.value = 1;
		gain.connect(masterGainNode);
		const endAt = context.currentTime + Math.max(...effect.notes.map(n => n.at + n.dur)) + 0.05;

		for (const n of effect.notes) {
			const start = context.currentTime + n.at;
			const stop = start + n.dur;
			const noteGain = context.createGain();
			voice.connected.push(noteGain);
			const level = Math.max(0, Math.min(1, n.gain ?? 1)) * 0.7;
			noteGain.gain.setValueAtTime(0, start);
			noteGain.gain.linearRampToValueAtTime(level, start + 0.008);
			noteGain.gain.setValueAtTime(level, Math.max(start + 0.008, stop - 0.015));
			noteGain.gain.linearRampToValueAtTime(0, stop);
			noteGain.connect(gain);
			if (n.type === 'noise') {
				const bufferSource = context.createBufferSource();
				voice.nodes.push(bufferSource);
				voice.connected.push(bufferSource);
				bufferSource.buffer = getNoiseBuffer(context);
				const filter = context.createBiquadFilter();
				voice.connected.push(filter);
				filter.type = 'bandpass';
				filter.frequency.value = 2400;
				bufferSource.connect(filter);
				filter.connect(noteGain);
				bufferSource.start(start);
				bufferSource.stop(stop);
			} else {
				const osc = context.createOscillator();
				voice.nodes.push(osc);
				voice.connected.push(osc);
				osc.type = n.type;
				osc.frequency.value = n.freq;
				osc.connect(noteGain);
				osc.start(start);
				osc.stop(stop);
			}
		}

		const scheduledVoice = voice;
		voices.add(scheduledVoice);
		window.setTimeout(() => {
			if (voices.has(scheduledVoice)) releaseVoice(scheduledVoice, false);
		}, Math.max(0, (endAt - context.currentTime) * 1000) + 30);
		lastPlayedAt.set(id, nowMs);
		return true;
	} catch {
		if (voice) releaseVoice(voice, true);
		return false;
	}
}

/* ---------------- Pet adapter + lifecycle ---------------- */

let initialized = false;
let trustedGesture: Event | null = null;
let trustedGestureAt = 0;

/** Subscribe the pet adapter: petaction (A02) + petrename (A02-R1).
 *  Plays strictly in reaction to user interactions already dispatched by
 *  VirtualPet; decay/load/state restores never emit these events. */
export function initAudioEngine(): void {
	if (initialized) return;
	initialized = true;
	if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;

	// A later trusted gesture must not make an earlier pending resume valid again.
	for (const type of ['keydown', 'keyup', 'mousedown', 'pointerdown', 'pointerup', 'touchend', 'click']) {
		window.addEventListener(type, event => {
			trustedGesture = event.isTrusted ? event : null;
			if (event.isTrusted) {
				trustedGestureAt = performance.now();
				playGeneration++;
			}
			window.setTimeout(() => { if (trustedGesture === event) trustedGesture = null; }, 0);
		}, true);
	}

	window.addEventListener('petaction', (event: Event) => {
		if (!trustedGesture) return;
		const detail = (event as CustomEvent<{ action?: string; wasResting?: boolean }>).detail;
		if (!detail?.action) return;
		if (detail.wasResting) {
			playSound('pet.wake');
			return;
		}
		const map: Record<string, string> = {
			feed: 'pet.feed',
			play: 'pet.play',
			clean: 'pet.clean',
		};
		const id = map[detail.action];
		if (id) playSound(id);
	});
	// A04 Disc Player: play strictly in reaction to control interactions
	// dispatched by DiscPlayer during a trusted gesture (never on load,
	// tick, restore, or seek input). 'end' auto-advance is not a gesture.
	window.addEventListener('discplayercontrol', (event: Event) => {
		if (!trustedGesture) return;
		const detail = (event as CustomEvent<{ action?: string }>).detail;
		const map: Record<string, string> = {
			play: 'disc.play',
			pause: 'disc.pause',
			next: 'disc.next',
			prev: 'disc.prev',
			select: 'disc.select',
			seek: 'disc.seek',
		};
		const id = detail?.action ? map[detail.action] : undefined;
		if (id) playSound(id);
	});
	// W02 window manager: sounds only for user-initiated window actions
	// dispatched during a trusted gesture (never on restore/layout/perspective).
	window.addEventListener('desktopaction', (event: Event) => {
		if (!trustedGesture) return;
		const detail = (event as CustomEvent<{ action?: string }>).detail;
		const map: Record<string, string> = {
			open: 'desktop.open',
			close: 'desktop.close',
			minimize: 'desktop.minimize',
			maximize: 'desktop.maximize',
			restore: 'desktop.restore',
		};
		const id = detail?.action ? map[detail.action] : undefined;
		if (id) playSound(id);
	});
	// W04 terminal: one blip per executed command, gesture required.
	window.addEventListener('terminalaction', (event: Event) => {
		if (!trustedGesture) return;
		const detail = (event as CustomEvent<{ ok?: boolean }>).detail;
		if (detail?.ok === true) playSound('terminal.ok');
		else if (detail?.ok === false) playSound('terminal.error');
	});
	window.addEventListener('petrename', (event: Event) => {
		if (!trustedGesture) return;
		const detail = (event as CustomEvent<{ result?: string }>).detail;
		if (detail?.result === 'confirm') playSound('pet.confirm');
		else if (detail?.result === 'cancel') playSound('pet.cancel');
	});
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'hidden') {
			stopAllVoices();
			try {
				if (ctx?.state === 'running') void ctx.suspend().catch(() => undefined);
			} catch { /* unavailable */ }
		}
	});
}
