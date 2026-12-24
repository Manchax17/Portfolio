/* DTE05 Markdown viewer state (pure): one viewer instance, many open
   documents as tabs. `path`/`name`/`content`/`mode` mirror the active tab
   for backwards compatibility with the W05 component/tests; tabs keep
   their own Preview/Source mode for the session. Opening an already-open
   document activates its tab instead of duplicating it. */
import { readFile, statPath, type VirtualFileSystem, type VfsResult } from './virtual-fs.ts';
import { renderMarkdownSafe, type MarkdownBlock } from './markdown.ts';

export type MarkdownViewMode = 'preview' | 'source';

export const MAX_VIEWER_TABS = 8;

export interface ViewerTab {
	path: string;
	name: string;
	content: string;
	mode: MarkdownViewMode;
}

export interface MarkdownViewerState {
	tabs: ViewerTab[];
	activePath: string | null;
	// Mirrors of the active tab (backwards compatible with W05 consumers).
	path: string | null;
	name: string | null;
	content: string | null;
	mode: MarkdownViewMode;
	error: string | null;
}

export function createMarkdownViewerState(): MarkdownViewerState {
	return { tabs: [], activePath: null, path: null, name: null, content: null, mode: 'preview', error: null };
}

const syncMirror = (state: MarkdownViewerState) => {
	const active = state.tabs.find(tab => tab.path === state.activePath) ?? null;
	state.path = active?.path ?? null;
	state.name = active?.name ?? null;
	state.content = active?.content ?? null;
	state.mode = active?.mode ?? 'preview';
};

/** Open (or re-activate) a document tab. Returns its rendered blocks. */
export function openMarkdownFile(
	state: MarkdownViewerState,
	fs: VirtualFileSystem,
	path: string,
): VfsResult<MarkdownBlock[]> {
	const stat = statPath(fs, '/', path);
	if (!stat.ok) {
		state.error = stat.error.message;
		return stat;
	}
	const absolute = stat.value.path;
	if (stat.value.type !== 'file') {
		state.error = `is a directory: ${absolute}`;
		return {
			ok: false,
			error: { code: 'EISDIR', path: absolute, message: state.error },
		};
	}
	if (!absolute.toLowerCase().endsWith('.md')) {
		state.error = `not a Markdown file: ${absolute}`;
		return { ok: false, error: { code: 'EINVAL', path: absolute, message: state.error } };
	}
	const read = readFile(fs, '/', absolute);
	if (!read.ok) {
		state.error = read.error.message;
		return read;
	}
	state.error = null;
	const existing = state.tabs.find(tab => tab.path === absolute);
	if (existing) {
		existing.content = read.value;
		state.activePath = absolute;
	} else {
		state.tabs.push({ path: absolute, name: stat.value.name, content: read.value, mode: 'preview' });
		state.activePath = absolute;
		while (state.tabs.length > MAX_VIEWER_TABS) {
			const oldestClosable = state.tabs.findIndex(tab => tab.path !== state.activePath);
			if (oldestClosable === -1) break;
			state.tabs.splice(oldestClosable, 1);
		}
	}
	syncMirror(state);
	const active = state.tabs.find(tab => tab.path === absolute);
	return { ok: true, value: renderMarkdownSafe(active?.content ?? read.value) };
}

export function activateTab(state: MarkdownViewerState, path: string): boolean {
	if (!state.tabs.some(tab => tab.path === path)) return false;
	state.activePath = path;
	state.error = null;
	syncMirror(state);
	return true;
}

/** Close a tab; closing the active one activates its neighbour (previous,
 *  else next, else none). Returns the closed path or null. */
export function closeTab(state: MarkdownViewerState, path: string): string | null {
	const index = state.tabs.findIndex(tab => tab.path === path);
	if (index === -1) return null;
	const wasActive = state.activePath === path;
	state.tabs.splice(index, 1);
	if (wasActive) {
		const neighbour = state.tabs[Math.min(index, state.tabs.length - 1)] ?? null;
		state.activePath = neighbour?.path ?? null;
	}
	syncMirror(state);
	return path;
}

export const setViewMode = (state: MarkdownViewerState, mode: MarkdownViewMode): void => {
	const active = state.tabs.find(tab => tab.path === state.activePath);
	if (active) active.mode = mode;
	state.mode = mode;
};
