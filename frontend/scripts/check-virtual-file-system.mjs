/**
 * W03 check: Virtual File System (virtual-fs.ts + portfolio-content.ts).
 * Run: node frontend/scripts/check-virtual-file-system.mjs (no browser)
 * Covers tree construction from real portfolio data (ES/EN), path
 * normalization/resolution (., .., ~, //, trailing slash, root clamp),
 * stat/list/read/tree/metadata, typed errors (ENOENT/ENOTDIR/EISDIR/
 * EINVAL), case sensitivity, immutability, and invalid-tree rejection.
 * Also asserts no real-FS/network APIs are used by the modules.
 */
import { readFileSync } from 'node:fs';
const {
	VIRTUAL_HOME,
	createVirtualFileSystem,
	normalizePath,
	resolvePath,
	statPath,
	exists,
	isFile,
	isDirectory,
	listDirectory,
	readFile,
	getTree,
	getMetadata,
} = await import('../src/components/portfolio/virtual-desktop/virtual-fs.ts');
const { buildPortfolioVirtualFileSystem } = await import('../src/components/portfolio/virtual-desktop/portfolio-content.ts');
const { getBooks } = await import('../src/components/portfolio/bookContent.ts');
const { getExperimentCopy } = await import('../src/experiments/visual-foundation/copy.ts');

let failures = 0;
const check = (name, ok, detail = '') => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures++;
};
const H = VIRTUAL_HOME;
const fsEs = buildPortfolioVirtualFileSystem('es');
const fsEn = buildPortfolioVirtualFileSystem('en');

// --- Tree from real data (ES) ---
check('home is /home/manchax17', H === '/home/manchax17' && fsEs.home === H);
check('root + home exist', isDirectory(fsEs, '/', '/') && isDirectory(fsEs, '/', H));
const homeEntries = listDirectory(fsEs, H, '.');
check('home lists 4 entries', homeEntries.ok && homeEntries.value.map(n => n.name).join(',') === 'about.md,trayectoria.md,technologies.md,projects', JSON.stringify(homeEntries.value?.map(n => n.name)));
const projNames = ['groundsafe-analytics.md', 'pamplona-conecta.md', 'transpamplona.md', 'policy-iteration.md'];
const projList = listDirectory(fsEs, H, 'projects/');
check('projects/ has the 4 real project files', projList.ok && projList.value.map(n => n.name).join(',') === projNames.join(','));
const realProjects = getBooks('es').books.find(b => b.key === 'projects').pages;
check('project files match bookContent slugs', projList.ok && projList.value.every((n, i) => n.name === `${realProjects[i].slug}.md`));

// --- Content correspondence ---
const copyEs = getExperimentCopy('es');
const about = readFile(fsEs, H, 'about.md');
check('about.md from copy.ts', about.ok && about.value.includes(copyEs.immersive.files.about.heading) && about.value.includes(copyEs.alias) && about.value.startsWith('# '));
const traj = readFile(fsEs, H, '~/trayectoria.md');
check('trayectoria.md via ~', traj.ok && traj.value.includes(copyEs.immersive.files.trayectoria.body[0]));
const tech = readFile(fsEs, H, 'technologies.md');
check('technologies.md includes stack', tech.ok && tech.value.includes(copyEs.immersive.stack));
const gs = readFile(fsEs, H, 'projects/groundsafe-analytics.md');
check('project file from bookContent', gs.ok && gs.value.includes('# GroundSafe Analytics') && gs.value.includes('- Python') && gs.value.includes('github.com/Manchax17/ElectronicCircuits1'));
const aboutEn = readFile(fsEn, H, 'about.md');
check('EN about localized', aboutEn.ok && aboutEn.value.includes(getExperimentCopy('en').immersive.files.about.heading) && getExperimentCopy('en').immersive.files.about.heading !== copyEs.immersive.files.about.heading);
check('EN project summary localized', (() => { const r = readFile(fsEn, H, 'projects/pamplona-conecta.md'); return r.ok && r.value.includes(getBooks('en').books[0].pages[1].summary); })());

// --- Path normalization / resolution ---
check('normalize collapses //', normalizePath('//home//manchax17//about.md') === '/home/manchax17/about.md');
check('normalize dots', normalizePath('/home/./manchax17/projects/../technologies.md') === '/home/manchax17/technologies.md');
check('normalize trailing slash', normalizePath('/home/manchax17/projects/') === '/home/manchax17/projects');
check('normalize root', normalizePath('/') === '/' && normalizePath('/..') === '/' && normalizePath('/../..') === '/');
check('resolve absolute', resolvePath(fsEs, H, '/home/manchax17/about.md').value === '/home/manchax17/about.md');
check('resolve relative ./', resolvePath(fsEs, H, './about.md').value === '/home/manchax17/about.md');
check('resolve bare relative', resolvePath(fsEs, H, 'projects/').value === '/home/manchax17/projects');
check('resolve ../', resolvePath(fsEs, `${H}/projects`, '../technologies.md').value === '/home/manchax17/technologies.md');
check('resolve ~', resolvePath(fsEs, '/', '~').value === H);
check('resolve ~/projects/', resolvePath(fsEs, '/', '~/projects/').value === `${H}/projects`);
check('resolve above root clamps', resolvePath(fsEs, H, '../../..').value === '/');
check('resolve .. from root stays root', resolvePath(fsEs, '/', '..').value === '/');
check('resolve empty -> EINVAL', resolvePath(fsEs, H, '').error?.code === 'EINVAL');
check('resolve blank -> EINVAL', resolvePath(fsEs, H, '   ').error?.code === 'EINVAL');
check('resolve ~user -> EINVAL', resolvePath(fsEs, H, '~root/x').error?.code === 'EINVAL');
check('resolve relative cwd -> EINVAL', resolvePath(fsEs, 'projects', 'x.md').error?.code === 'EINVAL');
check('case-sensitive names', exists(fsEs, H, 'About.md') === false && exists(fsEs, H, 'about.md') === true);

// --- Stat / types / metadata ---
check('stat file', statPath(fsEs, H, 'about.md').value?.type === 'file');
check('stat dir', statPath(fsEs, H, 'projects').value?.type === 'directory');
const meta = getMetadata(fsEs, H, 'about.md');
check('metadata size = content length, no dates', meta.ok && meta.value.size === about.value.length && !('mtime' in meta.value) && !('atime' in meta.value));
const metaDir = getMetadata(fsEs, H, 'projects');
check('dir metadata size = child count', metaDir.ok && metaDir.value.size === 4);
check('isFile/isDirectory', isFile(fsEs, H, 'about.md') && isDirectory(fsEs, H, 'projects') && !isFile(fsEs, H, 'projects'));

// --- Errors ---
check('ENOENT missing', statPath(fsEs, H, 'nope.md').error?.code === 'ENOENT');
check('ENOENT missing nested', statPath(fsEs, H, 'projects/nope.md').error?.code === 'ENOENT');
check('EISDIR read dir', readFile(fsEs, H, 'projects').error?.code === 'EISDIR');
check('ENOTDIR list file', listDirectory(fsEs, H, 'about.md').error?.code === 'ENOTDIR');
check('ENOTDIR through file', statPath(fsEs, H, 'about.md/deeper').error?.code === 'ENOTDIR');
check('read missing -> ENOENT not throw', (() => { try { return readFile(fsEs, H, 'nope').error?.code === 'ENOENT'; } catch { return false; } })());
check('errors are typed results', (() => { const r = statPath(fsEs, H, 'nope'); return r.ok === false && r.error.code && r.error.path && r.error.message; })());

// --- Tree walk ---
const tree = getTree(fsEs, H, '~');
check('tree includes root of walk + 8 nodes', tree.ok && tree.value.length === 9, `len=${tree.value?.length}`);
check('tree paths deterministic', tree.ok && tree.value[1].path === `${H}/about.md` && tree.value.at(-1).path === `${H}/projects/policy-iteration.md`);
const treeAll = getTree(fsEs, '/', '/');
check('tree from virtual root', treeAll.ok && treeAll.value[0].path === '/' && treeAll.value.some(e => e.path === `${H}/projects/transpamplona.md`));

// --- Immutability ---
check('tree is frozen', Object.isFrozen(fsEs.root) && Object.isFrozen(fsEs.root.children));
check('list returns a copy', (() => { const a = listDirectory(fsEs, H, '.').value; const b = listDirectory(fsEs, H, '.').value; return a !== b && a.length === b.length; })());
check('mutating returned list does not affect fs', (() => { const a = [...listDirectory(fsEs, H, '.').value]; a.push({ type: 'file', name: 'evil.md', content: '' }); return !exists(fsEs, H, 'evil.md'); })());
check('spec mutation after create does not leak', (() => {
	const spec = [{ type: 'file', name: 'x.md', content: 'x' }];
	const vfs = createVirtualFileSystem(spec);
	spec.push({ type: 'file', name: 'y.md', content: 'y' });
	spec[0].content = 'hacked';
	return exists(vfs, '/', 'x.md') && !exists(vfs, '/', 'y.md') && readFile(vfs, '/', 'x.md').value === 'x';
})());
check('invalid spec names rejected', (() => {
	for (const bad of ['', '.', '..', 'a/b']) {
		try { createVirtualFileSystem([{ type: 'file', name: bad, content: '' }]); return false; } catch { /* expected */ }
	}
	return true;
})());
check('duplicate spec names rejected', (() => {
	try { createVirtualFileSystem([{ type: 'file', name: 'a.md', content: '' }, { type: 'file', name: 'a.md', content: '' }]); return false; } catch { return true; }
})());

// --- No real FS / network / eval in the modules ---
for (const rel of ['frontend/src/components/portfolio/virtual-desktop/virtual-fs.ts', 'frontend/src/components/portfolio/virtual-desktop/portfolio-content.ts']) {
	const src = readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8');
	const banned = ['node:fs', 'from \'fs\'', 'fetch(', 'localStorage', 'eval(', 'new Function', 'child_process', 'XMLHttpRequest'];
	check(`clean module: ${rel.split('/').pop()}`, banned.every(b => !src.includes(b)));
}

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
