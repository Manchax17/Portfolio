// Pure presentation transitions. Before a request, the caller observes the actual
// owner; it executes request effects during the gesture and rechecks ownership
// before any exit effect, never exiting another element's fullscreen session.
// Settlements carry a fresh ownership snapshot; observations never request entry.
export type PresentationMode = 'integrated' | 'conventional' | 'expanded' | 'fullscreen';
type NonFullscreenMode = Exclude<PresentationMode, 'fullscreen'>;
type Owner = 'none' | 'desktop' | 'foreign';
type Effect = { type: 'request-fullscreen'; id: number } | { type: 'exit-fullscreen' };
export interface PresentationState {
	mode: PresentationMode;
	target: NonFullscreenMode;
	owner: Owner;
	pending: { id: number; cancelled: boolean; settled: boolean } | null;
	exiting: boolean;
	nextId: number;
	notice: 'unavailable' | 'rejected' | null;
}
type Event =
	| { type: 'request'; mode: NonFullscreenMode }
	| { type: 'request'; mode: 'fullscreen'; available: boolean }
	| { type: 'observe'; owner: Owner }
	| { type: 'settled'; id: number; outcome: 'success' | 'rejected'; owner: Owner }
	| { type: 'exit-settled'; outcome: 'success' | 'rejected'; owner: Owner };

// Existing saved perspectives use 'virtual' / 'conventional'; transient modes
// are deliberately not accepted as initial preferences.
export function createPresentationState(preference?: string | null): PresentationState {
	const mode = preference === 'conventional' ? 'conventional' : 'integrated';
	return { mode, target: mode, owner: 'none', pending: null, exiting: false, nextId: 1, notice: null };
}

export function transitionPresentation(state: PresentationState, event: Event): { state: PresentationState; effects: Effect[] } {
	let next = { ...state };
	const effects: Effect[] = [];
	const sync = (owner: Owner) => {
		next.owner = owner;
		next.mode = owner === 'desktop' ? 'fullscreen' : next.target;
		if (owner !== 'desktop') next.exiting = false;
		if (owner === 'desktop' && next.pending?.cancelled && !next.exiting) {
			next.exiting = true;
			effects.push({ type: 'exit-fullscreen' });
		}
	};

	if (event.type === 'request') {
		if (event.mode === 'fullscreen') {
			if (next.owner !== 'desktop' && (!next.pending || next.pending.settled)) {
				if (!event.available || next.owner === 'foreign') {
					next.target = 'expanded'; next.mode = 'expanded'; next.notice = 'unavailable';
				} else {
					const id = next.nextId++;
					next.pending = { id, cancelled: false, settled: false }; next.notice = null;
					effects.push({ type: 'request-fullscreen', id });
				}
			}
		} else {
			next.target = event.mode; next.notice = null;
			if (next.pending) next.pending = { ...next.pending, cancelled: true };
			if (next.owner === 'desktop') {
				if (!next.exiting) { next.exiting = true; effects.push({ type: 'exit-fullscreen' }); }
			} else next.mode = event.mode;
		}
	} else if (event.type === 'observe') {
		sync(event.owner);
		if (event.owner === 'desktop' && next.pending && !next.pending.cancelled) next.pending = null;
	} else if (event.type === 'settled') {
		if (next.pending?.id === event.id) {
			const cancelled = next.pending.cancelled;
			if (event.outcome === 'rejected' && !cancelled && event.owner !== 'desktop') {
				next.target = 'expanded'; next.notice = 'rejected';
			}
			sync(event.owner);
			if (event.outcome === 'rejected' || event.owner !== 'none') next.pending = null;
			else next.pending = { ...next.pending, settled: true };
		}
	} else {
		next.exiting = false;
		// A rejected exit must not be retried without another explicit request.
		if (event.outcome === 'rejected' && event.owner === 'desktop') next.pending = null;
		next.owner = event.owner;
		next.mode = event.owner === 'desktop' ? 'fullscreen' : next.target;
	}
	return { state: next, effects };
}
