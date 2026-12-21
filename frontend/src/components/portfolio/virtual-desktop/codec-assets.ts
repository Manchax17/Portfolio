/* C02 Codec portrait assets: centralized manifest of the owner-approved
   derived WebP frames (320x400, sRGB, <30KB each, shared framing).
   Original photographs are never incorporated — only these derivatives.
   UNKNOWN has no smile frame by design (his state falls back to idle). */
// No motion.ts import here: this module stays pure/node-safe; the host
// view passes `reducedMotion` explicitly (from motion.ts).

export type CodecCharacter = 'unknown' | 'manchax17';
export type PortraitState = 'idle' | 'talk-01' | 'talk-02' | 'blink' | 'smile';

export const PORTRAIT_WIDTH = 320;
export const PORTRAIT_HEIGHT = 400;

export const PORTRAIT_ASSETS: Record<CodecCharacter, Partial<Record<PortraitState, string>>> = {
	unknown: {
		idle: '/codec/unknown-idle.webp',
		'talk-01': '/codec/unknown-talk-01.webp',
		'talk-02': '/codec/unknown-talk-02.webp',
		blink: '/codec/unknown-blink.webp',
	},
	manchax17: {
		idle: '/codec/manchax17-idle.webp',
		'talk-01': '/codec/manchax17-talk-01.webp',
		'talk-02': '/codec/manchax17-talk-02.webp',
		blink: '/codec/manchax17-blink.webp',
		smile: '/codec/manchax17-smile.webp',
	},
};

/** Resolve a frame URL, falling back to idle when a state is unavailable. */
export const portraitUrl = (character: CodecCharacter, state: PortraitState): string =>
	PORTRAIT_ASSETS[character][state] ?? PORTRAIT_ASSETS[character].idle ?? '';

export const allPortraitUrls = (): string[] =>
	Object.values(PORTRAIT_ASSETS).flatMap(frames => Object.values(frames));

/** Preload all frames so state changes never flash unloaded images. */
export function preloadPortraits(): void {
	for (const url of allPortraitUrls()) {
		const img = new Image();
		img.src = url;
	}
}

/* ---------------- Frame selection (pure) ---------------- */

export interface PortraitFrameContext {
	/** A dialogue line is being typed by this speaker (C03 will drive this). */
	writing: boolean;
	/** Milliseconds since the portrait animation started (deterministic). */
	elapsedMs: number;
	reducedMotion?: boolean;
}

const BLINK_PERIOD_MS = 3600;
const BLINK_MS = 150;
const TALK_STEP_MS = 170;
const SMILE_CYCLE_MS = 12000;
const SMILE_START_MS = 8200;
const SMILE_MS = 1100;

/** Deterministic frame for a character at a moment in time.
 *  Priority: reduced-motion -> idle; writing -> talk alternation;
 *  blink window -> blink; smile window (manchax17) -> smile; else idle. */
export function selectPortraitFrame(character: CodecCharacter, ctx: PortraitFrameContext): PortraitState {
	if (ctx.reducedMotion ?? false) return 'idle';
	const t = Math.max(0, ctx.elapsedMs);
	if (ctx.writing) {
		return Math.floor(t / TALK_STEP_MS) % 2 === 0 ? 'talk-01' : 'talk-02';
	}
	if (t % BLINK_PERIOD_MS >= BLINK_PERIOD_MS - BLINK_MS) return 'blink';
	if (character === 'manchax17' && t % SMILE_CYCLE_MS >= SMILE_START_MS && t % SMILE_CYCLE_MS < SMILE_START_MS + SMILE_MS) {
		return 'smile';
	}
	return 'idle';
}
