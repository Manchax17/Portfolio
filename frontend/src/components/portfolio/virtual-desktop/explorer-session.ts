/* W05 File Explorer session: pure navigation state over the W03 VFS,
   independent of the terminal cwd. History (back/forward), selection and
   read-only listing; opening a directory navigates, opening a file is
   resolved to a viewer target for the host to dispatch. */
import {
	listDirectory,
	resolvePath,
	statPath,
	type VirtualFileSystem,
	type VirtualNode,
	type VfsResult,
} from './virtual-fs.ts';

export interface ExplorerSession {
	readonly fs: VirtualFileSystem;
	cwd: string;
	history: string[];
	forward: string[];
	selectedPath: string | null;
}

export type ExplorerOpenTarget =
	| { kind: 'directory'; path: string }
	| { kind: 'file'; path: string };

export function createExplorerSession(fs: VirtualFileSystem): ExplorerSession {
	return { fs, cwd: fs.home, history: [], forward: [], selectedPath: null };
}

export function listCurrent(session: ExplorerSession): VfsResult<readonly VirtualNode[]> {
	return listDirectory(session.fs, '/', session.cwd);
}

const navigateTo = (session: ExplorerSession, path: string) => {
	if (path === session.cwd) return;
	session.history.push(session.cwd);
	session.forward = [];
	session.cwd = path;
	session.selectedPath = null;
};

/** Navigate to a directory by absolute or relative path (VFS resolution). */
export function navigateToPath(session: ExplorerSession, input: string): VfsResult<string> {
	const resolved = resolvePath(session.fs, session.cwd, input);
	if (!resolved.ok) return resolved;
	const stat = statPath(session.fs, '/', resolved.value);
	if (!stat.ok) return stat;
	if (stat.value.type !== 'directory') {
		return {
			ok: false,
			error: { code: 'ENOTDIR', path: resolved.value, message: `not a directory: ${resolved.value}` },
		};
	}
	navigateTo(session, resolved.value);
	return { ok: true, value: session.cwd };
}

export const goHome = (session: ExplorerSession): string => {
	navigateTo(session, session.fs.home);
	return session.cwd;
};

export const goUp = (session: ExplorerSession): string => {
	const parent = session.cwd === '/' ? '/' : session.cwd.slice(0, session.cwd.lastIndexOf('/')) || '/';
	navigateTo(session, parent);
	return session.cwd;
};

export function goBack(session: ExplorerSession): string | null {
	const previous = session.history.pop();
	if (previous === undefined) return null;
	session.forward.push(session.cwd);
	session.cwd = previous;
	session.selectedPath = null;
	return session.cwd;
}

export function goForward(session: ExplorerSession): string | null {
	const next = session.forward.pop();
	if (next === undefined) return null;
	session.history.push(session.cwd);
	session.cwd = next;
	session.selectedPath = null;
	return session.cwd;
}

export const canGoBack = (session: ExplorerSession): boolean => session.history.length > 0;
export const canGoForward = (session: ExplorerSession): boolean => session.forward.length > 0;

export function selectPath(session: ExplorerSession, absolutePath: string): void {
	session.selectedPath = absolutePath;
}

/** Resolve an entry for opening: directories navigate, files go to viewer. */
export function resolveOpenTarget(
	session: ExplorerSession,
	input: string,
): VfsResult<ExplorerOpenTarget> {
	const resolved = resolvePath(session.fs, session.cwd, input);
	if (!resolved.ok) return resolved;
	const stat = statPath(session.fs, '/', resolved.value);
	if (!stat.ok) return stat;
	return {
		ok: true,
		value:
			stat.value.type === 'directory'
				? { kind: 'directory', path: resolved.value }
				: { kind: 'file', path: resolved.value },
	};
}

/** Breadcrumb segments for the current directory (root .. cwd). */
export function breadcrumbsFor(session: ExplorerSession): { label: string; path: string }[] {
	const segments = session.cwd === '/' ? [] : session.cwd.slice(1).split('/');
	const crumbs = [{ label: '/', path: '/' }];
	let acc = '';
	for (const segment of segments) {
		acc += `/${segment}`;
		crumbs.push({ label: segment, path: acc });
	}
	return crumbs;
}
