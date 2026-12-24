/* W10 writable workspace: a local overlay on top of the immutable W03 base
   filesystem. The base (official portfolio documents) is never mutated;
   every visitor change lives in the overlay snapshot persisted in
   localStorage (`vf-vfs-overlay` v1) and is re-validated on load. Official
   nodes are protected (EPERM for delete/move); writing a file at an
   official path creates an editable shadow copy in the overlay (the base
   original is untouched). Pure logic: no DOM here. */
import {
	createVirtualFileSystem,
	listDirectory,
	normalizePath,
	resolvePath,
	statPath,
	type VirtualFileSystem,
	type VirtualNode,
	type VirtualNodeSpec,
	type VfsResult,
} from './virtual-fs.ts';

export const OVERLAY_STORAGE_KEY = 'vf-vfs-overlay';
export const OVERLAY_VERSION = 1;
export const OVERLAY_LIMITS = {
	maxFiles: 100,
	maxDirs: 100,
	maxFileBytes: 50_000,
	maxTotalBytes: 200_000,
} as const;

export interface VfsOverlay {
	version: 1;
	/** Visitor-created or shadow-copied files, absolute path -> content. */
	files: Record<string, string>;
	/** Visitor-created directories (absolute paths, sorted). */
	dirs: string[];
}

export const emptyOverlay = (): VfsOverlay => ({ version: 1, files: {}, dirs: [] });

const ok = <T>(value: T): VfsResult<T> => ({ ok: true, value });
const err = <T>(code: 'ENOENT' | 'ENOTDIR' | 'EISDIR' | 'EINVAL' | 'EPERM' | 'EEXIST' | 'ENOSPC', path: string, message: string): VfsResult<T> => ({
	ok: false,
	error: { code, path, message },
});

const isValidName = (name: string): boolean =>
	name.length > 0 && name !== '.' && name !== '..' && !name.includes('/') && !name.includes('\0');

const parentOf = (path: string): string => {
	const idx = path.lastIndexOf('/');
	return idx <= 0 ? '/' : path.slice(0, idx);
};
const baseNameOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1);

const byteLength = (s: string): number => new TextEncoder().encode(s).length;
const totalBytes = (overlay: VfsOverlay): number =>
	Object.values(overlay.files).reduce((sum, content) => sum + byteLength(content), 0);

/** True when the path exists in the (immutable) base filesystem. */
const inBase = (base: VirtualFileSystem, path: string): boolean => statPath(base, '/', path).ok;

/** True when the path is owned by the overlay (created or shadow copy). */
export const isOverlayPath = (overlay: VfsOverlay, path: string): boolean =>
	path in overlay.files || overlay.dirs.includes(path);

/* ---------------- Effective filesystem ---------------- */

function toSpec(node: VirtualNode): VirtualNodeSpec {
	return node.type === 'file'
		? { type: 'file', name: node.name, content: node.content }
		: { type: 'directory', name: node.name, children: node.children.map(toSpec) };
}

function findSpecDir(children: VirtualNodeSpec[], path: string): VirtualNodeSpec[] | null {
	if (path === '/') return children;
	const [head, ...rest] = path.slice(1).split('/');
	const match = children.find(c => c.name === head && c.type === 'directory') as
		| Extract<VirtualNodeSpec, { type: 'directory' }>
		| undefined;
	if (!match) return null;
	if (!rest.length) return match.children;
	return findSpecDir(match.children, `/${rest.join('/')}`);
}

function upsertSpecFile(children: VirtualNodeSpec[], path: string, content: string): void {
	const parent = findSpecDir(children, parentOf(path));
	if (!parent) return;
	const name = baseNameOf(path);
	const existing = parent.findIndex(c => c.name === name);
	const spec: VirtualNodeSpec = { type: 'file', name, content };
	if (existing >= 0) parent[existing] = spec;
	else parent.push(spec);
}

function ensureSpecDir(children: VirtualNodeSpec[], path: string): void {
	if (path === '/') return;
	const parentPath = parentOf(path);
	const parent = findSpecDir(children, parentPath);
	if (!parent) return;
	const name = baseNameOf(path);
	if (!parent.some(c => c.name === name)) {
		parent.push({ type: 'directory', name, children: [] });
	}
}

/** Build the effective read-only filesystem seen by apps: base + overlay. */
export function buildEffectiveFileSystem(base: VirtualFileSystem, overlay: VfsOverlay): VirtualFileSystem {
	const rootChildren: VirtualNodeSpec[] = base.root.children.map(toSpec);
	for (const dir of [...overlay.dirs].sort()) ensureSpecDir(rootChildren, dir);
	for (const path of Object.keys(overlay.files).sort()) {
		ensureSpecDir(rootChildren, parentOf(path));
		upsertSpecFile(rootChildren, path, overlay.files[path]);
	}
	return createVirtualFileSystem(rootChildren);
}

/* ---------------- Overlay mutations (pure, immutable results) ---------------- */

function limitsCheck(overlay: VfsOverlay, extraBytes = 0, extraFiles = 0): string | null {
	if (Object.keys(overlay.files).length + extraFiles > OVERLAY_LIMITS.maxFiles) return 'overlay file limit exceeded';
	if (overlay.dirs.length > OVERLAY_LIMITS.maxDirs) return 'overlay directory limit exceeded';
	if (totalBytes(overlay) + extraBytes > OVERLAY_LIMITS.maxTotalBytes) return 'overlay storage limit exceeded';
	return null;
}

function resolveAgainst(effective: VirtualFileSystem, cwd: string, input: string): VfsResult<string> {
	const resolved = resolvePath(effective, cwd, input);
	if (!resolved.ok) return resolved;
	if (!isValidName(baseNameOf(resolved.value)) && resolved.value !== '/') {
		return err('EINVAL', input, `invalid name: ${input}`);
	}
	return resolved;
}

/** Create an empty visitor file (touch semantics are handled by callers). */
export function createOverlayFile(
	base: VirtualFileSystem,
	overlay: VfsOverlay,
	cwd: string,
	input: string,
	content = '',
): VfsResult<VfsOverlay> {
	const effective = buildEffectiveFileSystem(base, overlay);
	const resolved = resolveAgainst(effective, cwd, input);
	if (!resolved.ok) return resolved;
	const path = resolved.value;
	if (path === '/') return err('EISDIR', path, `is a directory: ${path}`);
	if (existsIn(effective, path)) return err('EEXIST', path, `file exists: ${path}`);
	const parentStat = statPath(effective, '/', parentOf(path));
	if (!parentStat.ok) return err('ENOENT', parentOf(path), `no such directory: ${parentOf(path)}`);
	if (parentStat.value.type !== 'directory') return err('ENOTDIR', parentOf(path), `not a directory: ${parentOf(path)}`);
	if (byteLength(content) > OVERLAY_LIMITS.maxFileBytes) return err('ENOSPC', path, 'file too large for local workspace');
	const limit = limitsCheck(overlay, byteLength(content), 1);
	if (limit) return err('ENOSPC', path, limit);
	return ok({ ...overlay, files: { ...overlay.files, [path]: content } });
}

/** Create a visitor directory (parents must exist in the effective tree). */
export function createOverlayDir(
	base: VirtualFileSystem,
	overlay: VfsOverlay,
	cwd: string,
	input: string,
): VfsResult<VfsOverlay> {
	const effective = buildEffectiveFileSystem(base, overlay);
	const resolved = resolveAgainst(effective, cwd, input);
	if (!resolved.ok) return resolved;
	const path = resolved.value;
	if (existsIn(effective, path)) return err('EEXIST', path, `already exists: ${path}`);
	const parentStat = statPath(effective, '/', parentOf(path));
	if (!parentStat.ok) return err('ENOENT', parentOf(path), `no such directory: ${parentOf(path)}`);
	if (parentStat.value.type !== 'directory') return err('ENOTDIR', parentOf(path), `not a directory: ${parentOf(path)}`);
	if (overlay.dirs.length + 1 > OVERLAY_LIMITS.maxDirs) return err('ENOSPC', path, 'overlay directory limit exceeded');
	return ok({ ...overlay, dirs: [...overlay.dirs, path].sort() });
}

/** Write (create or update) a visitor file. Writing at an official path
 *  creates an editable shadow copy in the overlay; the base is untouched. */
export function writeOverlayFile(
	base: VirtualFileSystem,
	overlay: VfsOverlay,
	cwd: string,
	input: string,
	content: string,
): VfsResult<VfsOverlay> {
	const effective = buildEffectiveFileSystem(base, overlay);
	const resolved = resolveAgainst(effective, cwd, input);
	if (!resolved.ok) return resolved;
	const path = resolved.value;
	if (path === '/') return err('EISDIR', path, `is a directory: ${path}`);
	const stat = statPath(effective, '/', path);
	if (stat.ok && stat.value.type === 'directory') return err('EISDIR', path, `is a directory: ${path}`);
	if (!stat.ok) {
		const parentStat = statPath(effective, '/', parentOf(path));
		if (!parentStat.ok) return err('ENOENT', parentOf(path), `no such directory: ${parentOf(path)}`);
		if (parentStat.value.type !== 'directory') return err('ENOTDIR', parentOf(path), `not a directory: ${parentOf(path)}`);
	}
	if (byteLength(content) > OVERLAY_LIMITS.maxFileBytes) return err('ENOSPC', path, 'file too large for local workspace');
	const previous = overlay.files[path] ?? '';
	const extraFiles = path in overlay.files ? 0 : 1;
	const limit = limitsCheck(overlay, byteLength(content) - byteLength(previous), extraFiles);
	if (limit && byteLength(previous) === 0) return err('ENOSPC', path, limit);
	if (limit) return err('ENOSPC', path, limit);
	return ok({ ...overlay, files: { ...overlay.files, [path]: content } });
}

const existsIn = (fs: VirtualFileSystem, path: string): boolean => statPath(fs, '/', path).ok;

function rewritePrefix(path: string, from: string, to: string): string {
	return path === from ? to : path.startsWith(`${from}/`) ? to + path.slice(from.length) : path;
}

/** Move/rename an overlay-owned node (official nodes are EPERM). Moving a
 *  shadow copy of an official file moves only the overlay entry. */
export function moveOverlayPath(
	base: VirtualFileSystem,
	overlay: VfsOverlay,
	cwd: string,
	fromInput: string,
	toInput: string,
): VfsResult<VfsOverlay> {
	const effective = buildEffectiveFileSystem(base, overlay);
	const fromRes = resolveAgainst(effective, cwd, fromInput);
	if (!fromRes.ok) return fromRes;
	const from = fromRes.value;
	if (!existsIn(effective, from)) return err('ENOENT', from, `no such file or directory: ${from}`);
	if (!isOverlayPath(overlay, from)) return err('EPERM', from, `official documents are protected: ${from}`);
	let toRes = resolveAgainst(effective, cwd, toInput);
	if (!toRes.ok) return toRes;
	let to = toRes.value;
	const toStat = statPath(effective, '/', to);
	if (toStat.ok && toStat.value.type === 'directory') to = normalizePath(`${to}/${baseNameOf(from)}`);
	if (existsIn(effective, to)) return err('EEXIST', to, `destination exists: ${to}`);
	if (to === from || to.startsWith(`${from}/`)) return err('EINVAL', to, 'cannot move a path into itself');
	const parentStat = statPath(effective, '/', parentOf(to));
	if (!parentStat.ok) return err('ENOENT', parentOf(to), `no such directory: ${parentOf(to)}`);
	if (parentStat.value.type !== 'directory') return err('ENOTDIR', parentOf(to), `not a directory: ${parentOf(to)}`);

	const files: Record<string, string> = {};
	for (const [p, content] of Object.entries(overlay.files)) files[rewritePrefix(p, from, to)] = content;
	const dirs = overlay.dirs
		.map(d => rewritePrefix(d, from, to))
		.filter((d, i, arr) => arr.indexOf(d) === i)
		.sort();
	if (!(to in files) && !dirs.includes(to)) {
		// Moving a file into a directory keeps it a file; the map above covers it.
	}
	return ok({ version: 1, files, dirs });
}

/** Copy a file (or recursively a directory with recursive=true) into overlay. */
export function copyOverlayPath(
	base: VirtualFileSystem,
	overlay: VfsOverlay,
	cwd: string,
	fromInput: string,
	toInput: string,
	options: { recursive?: boolean } = {},
): VfsResult<VfsOverlay> {
	const effective = buildEffectiveFileSystem(base, overlay);
	const fromRes = resolveAgainst(effective, cwd, fromInput);
	if (!fromRes.ok) return fromRes;
	const from = fromRes.value;
	const stat = statPath(effective, '/', from);
	if (!stat.ok) return err('ENOENT', from, `no such file or directory: ${from}`);
	let toRes = resolveAgainst(effective, cwd, toInput);
	if (!toRes.ok) return toRes;
	let to = toRes.value;
	const toStat = statPath(effective, '/', to);
	if (toStat.ok && toStat.value.type === 'directory') to = normalizePath(`${to}/${baseNameOf(from)}`);
	if (existsIn(effective, to)) return err('EEXIST', to, `destination exists: ${to}`);
	const parentStat = statPath(effective, '/', parentOf(to));
	if (!parentStat.ok) return err('ENOENT', parentOf(to), `no such directory: ${parentOf(to)}`);
	if (parentStat.value.type !== 'directory') return err('ENOTDIR', parentOf(to), `not a directory: ${parentOf(to)}`);

	const files = { ...overlay.files };
	const dirs = [...overlay.dirs];
	if (stat.value.type === 'file') {
		const content = (stat.value.node as Extract<VirtualNode, { type: 'file' }>).content;
		files[to] = content;
	} else {
		if (!options.recursive) return err('EISDIR', from, `is a directory (use -r): ${from}`);
		dirs.push(to);
		const listed = listRelativeFiles(effective, from);
		for (const rel of listed) {
			const srcPath = normalizePath(`${from}/${rel}`);
			const srcStat = statPath(effective, '/', srcPath);
			if (srcStat.ok && srcStat.value.type === 'file') {
				files[replacePrefix(srcPath, from, to)] = (srcStat.value.node as Extract<VirtualNode, { type: 'file' }>).content;
			} else if (srcStat.ok) {
				dirs.push(replacePrefix(srcPath, from, to));
			}
		}
	}
	const limit = limitsCheck({ version: 1, files, dirs: [...new Set(dirs)].sort() });
	if (limit) return err('ENOSPC', to, limit);
	return ok({ version: 1, files, dirs: [...new Set(dirs)].sort() });
}

const replacePrefix = (path: string, from: string, to: string): string =>
	path === from ? to : to + path.slice(from.length);

function listRelativeFiles(fs: VirtualFileSystem, dirAbs: string): string[] {
	const out: string[] = [];
	const walk = (node: VirtualNode, rel: string) => {
		if (node.type !== 'directory') return;
		for (const child of node.children) {
			const childRel = rel ? `${rel}/${child.name}` : child.name;
			out.push(childRel);
			walk(child, childRel);
		}
	};
	const stat = statPath(fs, '/', dirAbs);
	if (stat.ok) walk(stat.value.node, '');
	return out;
}

/** Delete an overlay-owned file or directory (recursive for directories).
 *  Official nodes are EPERM; deleting a shadow copy reveals the official. */
export function removeOverlayPath(
	base: VirtualFileSystem,
	overlay: VfsOverlay,
	cwd: string,
	input: string,
	options: { recursive?: boolean } = {},
): VfsResult<VfsOverlay> {
	const effective = buildEffectiveFileSystem(base, overlay);
	const resolved = resolveAgainst(effective, cwd, input);
	if (!resolved.ok) return resolved;
	const path = resolved.value;
	if (!existsIn(effective, path)) return err('ENOENT', path, `no such file or directory: ${path}`);
	if (!isOverlayPath(overlay, path)) return err('EPERM', path, `official documents are protected: ${path}`);
	const stat = statPath(effective, '/', path);
	if (stat.ok && stat.value.type === 'directory') {
		const prefix = `${path}/`;
		const hasChildren =
			Object.keys(overlay.files).some(p => p.startsWith(prefix)) || overlay.dirs.some(d => d.startsWith(prefix));
		if (hasChildren && !options.recursive) return err('EISDIR', path, `directory not empty (use -r): ${path}`);
		const files: Record<string, string> = {};
		for (const [p, content] of Object.entries(overlay.files)) {
			if (p !== path && !p.startsWith(prefix)) files[p] = content;
		}
		return ok({ version: 1, files, dirs: overlay.dirs.filter(d => d !== path && !d.startsWith(prefix)) });
	}
	const files = { ...overlay.files };
	delete files[path];
	return ok({ ...overlay, files });
}

/* ---------------- Persistence ---------------- */

export const serializeOverlay = (overlay: VfsOverlay): string => JSON.stringify(overlay);

/** Parse persisted overlay; ANY corruption/version mismatch discards to an
 *  empty overlay (the base filesystem is never affected). */
export function parseOverlay(raw: string | null): VfsOverlay {
	if (!raw) return emptyOverlay();
	try {
		const data = JSON.parse(raw) as Partial<VfsOverlay>;
		if (data.version !== OVERLAY_VERSION || typeof data.files !== 'object' || data.files === null || !Array.isArray(data.dirs)) {
			return emptyOverlay();
		}
		const files: Record<string, string> = {};
		for (const [path, content] of Object.entries(data.files)) {
			if (typeof content === 'string' && path.startsWith('/') && byteLength(content) <= OVERLAY_LIMITS.maxFileBytes) {
				files[normalizePath(path)] = content;
			}
		}
		const dirs = [...new Set(data.dirs.filter(d => typeof d === 'string' && d.startsWith('/')))].map(normalizePath).sort();
		if (Object.keys(files).length > OVERLAY_LIMITS.maxFiles || dirs.length > OVERLAY_LIMITS.maxDirs) return emptyOverlay();
		const candidate: VfsOverlay = { version: 1, files, dirs };
		if (totalBytes(candidate) > OVERLAY_LIMITS.maxTotalBytes) return emptyOverlay();
		return candidate;
	} catch {
		return emptyOverlay();
	}
}

export function loadOverlay(): VfsOverlay {
	try {
		return parseOverlay(window.localStorage.getItem(OVERLAY_STORAGE_KEY));
	} catch {
		return emptyOverlay();
	}
}

export function saveOverlay(overlay: VfsOverlay): boolean {
	try {
		window.localStorage.setItem(OVERLAY_STORAGE_KEY, serializeOverlay(overlay));
		return true;
	} catch {
		return false;
	}
}

/** List an effective directory annotating overlay ownership per entry. */
export function listEffective(
	base: VirtualFileSystem,
	overlay: VfsOverlay,
	cwd: string,
	input: string,
): VfsResult<readonly { node: VirtualNode; overlayOwned: boolean; shadowedOfficial: boolean }[]> {
	const effective = buildEffectiveFileSystem(base, overlay);
	const listed = listDirectory(effective, cwd, input);
	if (!listed.ok) return listed;
	const resolved = resolvePath(effective, cwd, input);
	const dirAbs = resolved.ok ? resolved.value : cwd;
	return ok(
		listed.value.map(node => {
			const childAbs = normalizePath(`${dirAbs}/${node.name}`);
			return {
				node,
				overlayOwned: isOverlayPath(overlay, childAbs),
				shadowedOfficial: isOverlayPath(overlay, childAbs) && inBase(base, childAbs),
			};
		}),
	);
}
