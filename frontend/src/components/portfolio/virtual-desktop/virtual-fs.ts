/* W03 Virtual File System: pure, read-only, DOM-free model + operations.
   No access to the real filesystem, network, storage or audio; content is
   data (Markdown strings) whose safe rendering is the future viewer's job
   (W05). The current working directory is NEVER stored here: callers (the
   W04 terminal session) pass `cwd` to every operation. Expected navigation
   failures are typed results, not exceptions. */

export const VIRTUAL_HOME = '/home/manchax17';
export const VIRTUAL_ROOT = '/';

export type VNodeType = 'file' | 'directory';

export interface VFile {
	type: 'file';
	name: string;
	content: string;
}

export interface VDirectory {
	type: 'directory';
	name: string;
	children: readonly VirtualNode[];
}

export type VirtualNode = VFile | VDirectory;

/** Builder input; createVirtualFileSystem deep-copies and freezes it. */
export type VirtualNodeSpec =
	| { type: 'file'; name: string; content: string }
	| { type: 'directory'; name: string; children: VirtualNodeSpec[] };

export interface VirtualFileSystem {
	readonly home: string;
	readonly root: VDirectory;
}

export type VfsErrorCode = 'ENOENT' | 'ENOTDIR' | 'EISDIR' | 'EINVAL' | 'EPERM' | 'EEXIST' | 'ENOSPC';

export interface VfsError {
	code: VfsErrorCode;
	/** Offending input/path as given (normalized when absolute). */
	path: string;
	message: string;
}

export type VfsResult<T> = { ok: true; value: T } | { ok: false; error: VfsError };

export interface VfsStat {
	node: VirtualNode;
	path: string;
	name: string;
	type: VNodeType;
	/** File size in characters; directory child count. No dates are exposed. */
	size: number;
}

export interface VfsTreeEntry {
	path: string;
	name: string;
	type: VNodeType;
	depth: number;
}

const ok = <T>(value: T): VfsResult<T> => ({ ok: true, value });
const err = <T>(code: VfsErrorCode, path: string, message: string): VfsResult<T> => ({
	ok: false,
	error: { code, path, message },
});

const invalidName = (name: string): boolean =>
	name.length === 0 || name === '.' || name === '..' || name.includes('/') || name.includes('\0');

function buildNode(spec: VirtualNodeSpec): VirtualNode {
	if (spec.name !== '/' && invalidName(spec.name)) {
		throw new TypeError(`[virtual-fs] invalid node name: ${JSON.stringify(spec.name)}`);
	}
	if (spec.type === 'file') {
		if (typeof spec.content !== 'string') {
			throw new TypeError(`[virtual-fs] file content must be string: ${spec.name}`);
		}
		return Object.freeze({ type: 'file', name: spec.name, content: spec.content });
	}
	const seen = new Set<string>();
	const children = spec.children.map(child => {
		if (seen.has(child.name)) {
			throw new TypeError(`[virtual-fs] duplicate entry "${child.name}" in "${spec.name}"`);
		}
		seen.add(child.name);
		return buildNode(child);
	});
	return Object.freeze({ type: 'directory', name: spec.name, children: Object.freeze(children) });
}

/** Create an immutable VFS whose root directory (`/`) contains `children`
 *  (the home directory is one of them, at VIRTUAL_HOME). Programmer errors
 *  in the spec (bad/duplicate names) throw; navigation errors never do. */
export function createVirtualFileSystem(children: VirtualNodeSpec[]): VirtualFileSystem {
	const root = buildNode({ type: 'directory', name: '/', children }) as VDirectory;
	return Object.freeze({ home: VIRTUAL_HOME, root });
}

/* ---------------- Path handling ---------------- */

/** Lexically normalize an absolute path: collapse `//`, resolve `.`/`..`
 *  (clamped at the virtual root), drop trailing slashes (except `/`).
 *  Case-sensitive. Assumes input starts with `/`. */
export function normalizePath(path: string): string {
	const parts: string[] = [];
	for (const segment of path.split('/')) {
		if (segment === '' || segment === '.') continue;
		if (segment === '..') {
			parts.pop();
			continue;
		}
		parts.push(segment);
	}
	return parts.length ? `/${parts.join('/')}` : VIRTUAL_ROOT;
}

const isAbsoluteVirtual = (p: string): boolean => p.startsWith('/');

/** Resolve `input` against `cwd` to an absolute virtual path.
 *  Rules: empty/whitespace or `~user` -> EINVAL; `~`/`~/...` expands to the
 *  virtual home; absolute paths ignore `cwd`; relative paths join `cwd`;
 *  `.`/`..` resolve lexically, clamped at `/`. `cwd` must be absolute. */
export function resolvePath(
	fs: VirtualFileSystem,
	cwd: string,
	input: string,
): VfsResult<string> {
	if (typeof input !== 'string' || input.trim() === '') {
		return err('EINVAL', String(input ?? ''), 'empty path');
	}
	if (!isAbsoluteVirtual(cwd)) {
		return err('EINVAL', cwd, 'cwd must be an absolute virtual path');
	}
	const trimmed = input.trim();
	if (trimmed === '~') return ok(fs.home);
	if (trimmed.startsWith('~/')) return ok(normalizePath(`${fs.home}/${trimmed.slice(2)}`));
	if (trimmed.startsWith('~')) return err('EINVAL', input, 'unknown home expansion');
	if (isAbsoluteVirtual(trimmed)) return ok(normalizePath(trimmed));
	return ok(normalizePath(`${cwd}/${trimmed}`));
}

/* ---------------- Lookups ---------------- */

const segmentsOf = (absolutePath: string): string[] =>
	absolutePath === VIRTUAL_ROOT ? [] : absolutePath.slice(1).split('/');

const joinPath = (base: string, name: string): string =>
	base === VIRTUAL_ROOT ? `/${name}` : `${base}/${name}`;

/** Walk an absolute path. Mid-path files -> ENOTDIR; missing -> ENOENT. */
function walk(fs: VirtualFileSystem, absolutePath: string): VfsResult<VirtualNode> {
	let node: VirtualNode = fs.root;
	for (const segment of segmentsOf(absolutePath)) {
		if (node.type !== 'directory') {
			return err('ENOTDIR', absolutePath, `not a directory: ${absolutePath}`);
		}
		const child = node.children.find(c => c.name === segment);
		if (!child) return err('ENOENT', absolutePath, `no such file or directory: ${absolutePath}`);
		node = child;
	}
	return ok(node);
}

const statOf = (path: string, node: VirtualNode): VfsStat => ({
	node,
	path,
	name: node.type === 'directory' && path === VIRTUAL_ROOT ? '/' : node.name,
	type: node.type,
	size: node.type === 'file' ? node.content.length : node.children.length,
});

/** Resolve + stat in one step (relative inputs resolve against `cwd`). */
export function statPath(
	fs: VirtualFileSystem,
	cwd: string,
	input: string,
): VfsResult<VfsStat> {
	const resolved = resolvePath(fs, cwd, input);
	if (!resolved.ok) return resolved;
	const found = walk(fs, resolved.value);
	if (!found.ok) return found;
	return ok(statOf(resolved.value, found.value));
}

export const exists = (fs: VirtualFileSystem, cwd: string, input: string): boolean =>
	statPath(fs, cwd, input).ok;

export const isDirectory = (fs: VirtualFileSystem, cwd: string, input: string): boolean => {
	const s = statPath(fs, cwd, input);
	return s.ok && s.value.type === 'directory';
};

export const isFile = (fs: VirtualFileSystem, cwd: string, input: string): boolean => {
	const s = statPath(fs, cwd, input);
	return s.ok && s.value.type === 'file';
};

/** List a directory's entries (array copy; nodes themselves are frozen). */
export function listDirectory(
	fs: VirtualFileSystem,
	cwd: string,
	input: string,
): VfsResult<readonly VirtualNode[]> {
	const s = statPath(fs, cwd, input);
	if (!s.ok) return s;
	if (s.value.type !== 'directory') {
		return err('ENOTDIR', s.value.path, `not a directory: ${s.value.path}`);
	}
	return ok([...(s.value.node as VDirectory).children]);
}

/** Read a file's Markdown content as data (never rendered here). */
export function readFile(
	fs: VirtualFileSystem,
	cwd: string,
	input: string,
): VfsResult<string> {
	const s = statPath(fs, cwd, input);
	if (!s.ok) return s;
	if (s.value.type === 'directory') {
		return err('EISDIR', s.value.path, `is a directory: ${s.value.path}`);
	}
	return ok((s.value.node as VFile).content);
}

/** Recursive listing in deterministic tree order (including the root entry). */
export function getTree(
	fs: VirtualFileSystem,
	cwd: string,
	input: string,
): VfsResult<readonly VfsTreeEntry[]> {
	const s = statPath(fs, cwd, input);
	if (!s.ok) return s;
	const entries: VfsTreeEntry[] = [];
	const visit = (node: VirtualNode, path: string, depth: number) => {
		entries.push({
			path,
			name: depth === 0 ? path : node.name,
			type: node.type,
			depth,
		});
		if (node.type === 'directory') {
			for (const child of node.children) {
				visit(child, joinPath(path, child.name), depth + 1);
			}
		}
	};
	visit(s.value.node, s.value.path, 0);
	return ok(entries);
}

/** Basic metadata only (name/path/type/size) — no invented dates. */
export const getMetadata = statPath;
