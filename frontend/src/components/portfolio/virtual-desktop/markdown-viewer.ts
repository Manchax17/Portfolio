/* W05 Markdown viewer state (pure): the single viewer instance's current
   document, preview/source mode, and safe opening via the W03 VFS.
   Opening the same viewer again updates this state; it never creates a
   second instance. Content is consumed verbatim from readFile, identical
   to what `cat` prints in the terminal. */
import { readFile, statPath, type VirtualFileSystem, type VfsResult } from './virtual-fs.ts';
import { renderMarkdownSafe, type MarkdownBlock } from './markdown.ts';

export type MarkdownViewMode = 'preview' | 'source';

export interface MarkdownViewerState {
	path: string | null;
	name: string | null;
	content: string | null;
	mode: MarkdownViewMode;
	error: string | null;
}

export function createMarkdownViewerState(): MarkdownViewerState {
	return { path: null, name: null, content: null, mode: 'preview', error: null };
}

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
	if (stat.value.type !== 'file') {
		state.error = `is a directory: ${stat.value.path}`;
		return {
			ok: false,
			error: { code: 'EISDIR', path: stat.value.path, message: state.error },
		};
	}
	if (!stat.value.name.toLowerCase().endsWith('.md')) {
		state.error = `not a Markdown file: ${stat.value.path}`;
		return {
			ok: false,
			error: { code: 'EINVAL', path: stat.value.path, message: state.error },
		};
	}
	const read = readFile(fs, '/', stat.value.path);
	if (!read.ok) {
		state.error = read.error.message;
		return read;
	}
	state.path = stat.value.path;
	state.name = stat.value.name;
	state.content = read.value;
	state.error = null;
	return { ok: true, value: renderMarkdownSafe(read.value) };
}

export const setViewMode = (state: MarkdownViewerState, mode: MarkdownViewMode): void => {
	state.mode = mode;
};
