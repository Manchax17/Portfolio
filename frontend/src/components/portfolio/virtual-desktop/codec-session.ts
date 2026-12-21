/* C03 Codec session: pure, deterministic state machine over a dialogue.
   No DOM, timers or audio here: the host view drives ticks and translates
   the returned semantic events into UI (and, from C04, sounds).
   Invalid/repeated actions are safe no-ops, so rapid clicks can never
   create parallel calls or inconsistent states. */
import type { CodecCharacter } from './codec-assets.ts';
import type { CodecDialogue } from './codec-dialogues.ts';

export type CodecStatus = 'idle' | 'connecting' | 'writing' | 'awaiting' | 'ended';

/** Semantic events for future audio (C04): emitted alongside transitions. */
export type CodecSessionEvent =
	| 'call-started'
	| 'connected'
	| 'writing-unknown'
	| 'writing-manchax17'
	| 'advanced'
	| 'ended';

export interface CodecTransition {
	changed: boolean;
	events: CodecSessionEvent[];
}

export interface CodecSession {
	readonly dialogue: CodecDialogue;
	status: CodecStatus;
	lineIndex: number;
	/** Characters of the current line already visible. */
	shownChars: number;
}

export function createCodecSession(dialogue: CodecDialogue): CodecSession {
	return { dialogue, status: 'idle', lineIndex: 0, shownChars: 0 };
}

const currentLine = (session: CodecSession) => session.dialogue.lines[session.lineIndex] ?? null;

export const activeSpeaker = (session: CodecSession): CodecCharacter | null =>
	session.status === 'writing' || session.status === 'awaiting'
		? (currentLine(session)?.speaker ?? null)
		: null;

export const visibleText = (session: CodecSession): string => {
	const line = currentLine(session);
	if (!line) return '';
	if (session.status === 'awaiting') return line.text;
	return line.text.slice(0, session.shownChars);
};

const writingEvent = (session: CodecSession): CodecSessionEvent | null => {
	const speaker = currentLine(session)?.speaker;
	return speaker === 'unknown' ? 'writing-unknown' : speaker === 'manchax17' ? 'writing-manchax17' : null;
};

const noChange = (): CodecTransition => ({ changed: false, events: [] });

function beginLine(session: CodecSession): CodecTransition {
	session.status = 'writing';
	session.shownChars = 0;
	const ev = writingEvent(session);
	return { changed: true, events: ev ? [ev] : [] };
}

/** idle|ended -> connecting (fresh transcript). Never starts a second call. */
export function startCall(session: CodecSession): CodecTransition {
	if (session.status !== 'idle' && session.status !== 'ended') return noChange();
	session.lineIndex = 0;
	session.shownChars = 0;
	session.status = 'connecting';
	return { changed: true, events: ['call-started'] };
}

/** connecting -> writing the first line. */
export function connectionEstablished(session: CodecSession): CodecTransition {
	if (session.status !== 'connecting') return noChange();
	return { ...beginLine(session), events: ['connected', ...(writingEvent(session) ? [writingEvent(session)!] : [])] };
}

/** Advance typing by `chars`; completing the line lands in awaiting. */
export function tickWriting(session: CodecSession, chars = 1): CodecTransition {
	if (session.status !== 'writing') return noChange();
	const line = currentLine(session);
	if (!line) return noChange();
	session.shownChars = Math.min(line.text.length, session.shownChars + Math.max(0, Math.trunc(chars)));
	if (session.shownChars >= line.text.length) session.status = 'awaiting';
	return { changed: true, events: [] };
}

/** writing -> awaiting with the full line visible, immediately. */
export function completeLine(session: CodecSession): CodecTransition {
	if (session.status !== 'writing') return noChange();
	const line = currentLine(session);
	if (!line) return noChange();
	session.shownChars = line.text.length;
	session.status = 'awaiting';
	return { changed: true, events: [] };
}

/** writing -> complete line; awaiting -> next line (or ended at the last). */
export function advance(session: CodecSession): CodecTransition {
	if (session.status === 'writing') return completeLine(session);
	if (session.status !== 'awaiting') return noChange();
	if (session.lineIndex >= session.dialogue.lines.length - 1) {
		session.status = 'ended';
		return { changed: true, events: ['advanced', 'ended'] };
	}
	session.lineIndex += 1;
	const begun = beginLine(session);
	return { changed: true, events: ['advanced', ...begun.events] };
}

/** Restart typing the current line (writing/awaiting), or the last line
 *  after the call ended. Idle/connecting: no-op. */
export function replayLine(session: CodecSession): CodecTransition {
	if (session.status === 'writing' || session.status === 'awaiting') {
		return { ...beginLine(session), changed: true };
	}
	if (session.status === 'ended' && session.dialogue.lines.length) {
		session.lineIndex = session.dialogue.lines.length - 1;
		return beginLine(session);
	}
	return noChange();
}

/** Any active state -> ended (transcript position is kept for display). */
export function endCall(session: CodecSession): CodecTransition {
	if (session.status === 'idle' || session.status === 'ended') return noChange();
	session.status = 'ended';
	return { changed: true, events: ['ended'] };
}
