/**
 * W10 check: writable overlay filesystem (writable-fs.ts over the W03 base).
 * Run: node frontend/scripts/check-writable-fs.mjs (no browser needed)
 * Covers: create/write/shadow officials, EPERM protection, mkdir/touch,
 * mv/cp/rm semantics, limits, effective-tree building, immutable base,
 * and safe persistence parsing (corrupt/version mismatch -> empty).
 */
const {
	emptyOverlay,
	buildEffectiveFileSystem,
	createOverlayFile,
	createOverlayDir,
	writeOverlayFile,
	moveOverlayPath,
	copyOverlayPath,
	removeOverlayPath,
	isOverlayPath,
	parseOverlay,
	serializeOverlay,
	listEffective,
	OVERLAY_LIMITS,
} = await import('../src/components/portfolio/virtual-desktop/writable-fs.ts');
const { buildPortfolioVirtualFileSystem } = await import('../src/components/portfolio/virtual-desktop/portfolio-content.ts');
const { readFile, statPath } = await import('../src/components/portfolio/virtual-desktop/virtual-fs.ts');

let failures = 0;
const check = (name, ok, detail = '') => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures++;
};
const H = '/home/manchax17';
const base = buildPortfolioVirtualFileSystem('es');
let ov = emptyOverlay();

check('empty overlay = base tree', readFile(buildEffectiveFileSystem(base, ov), '/', `${H}/about.md`).ok);
check('official not overlay-owned', !isOverlayPath(ov, `${H}/about.md`));

// create file + dir
let r = createOverlayFile(base, ov, H, 'notas.md', '# Notas');
check('create file in home', r.ok); ov = r.value;
check('created file readable in effective, absent in base', readFile(buildEffectiveFileSystem(base, ov), '/', `${H}/notas.md`).value === '# Notas' && !readFile(base, '/', `${H}/notas.md`).ok);
check('create duplicate -> EEXIST', createOverlayFile(base, ov, H, 'notas.md').error?.code === 'EEXIST');
check('create in missing dir -> ENOENT', createOverlayFile(base, ov, H, 'nope/x.md').error?.code === 'ENOENT');
r = createOverlayDir(base, ov, H, 'borradores');
check('mkdir', r.ok); ov = r.value;
check('mkdir existing -> EEXIST', createOverlayDir(base, ov, H, 'borradores').error?.code === 'EEXIST');
check('mkdir official path -> EEXIST (exists)', createOverlayDir(base, ov, H, 'projects').error?.code === 'EEXIST');

// write official -> shadow copy; base untouched
const baseAbout = readFile(base, '/', `${H}/about.md`).value;
r = writeOverlayFile(base, ov, H, 'about.md', '# Mi copia');
check('write official creates shadow', r.ok); ov = r.value;
check('shadow wins in effective, base intact', readFile(buildEffectiveFileSystem(base, ov), '/', `${H}/about.md`).value === '# Mi copia' && readFile(base, '/', `${H}/about.md`).value === baseAbout);

// protections
check('rm official (unshadowed) -> EPERM', removeOverlayPath(base, ov, H, 'technologies.md').error?.code === 'EPERM');
check('mv official -> EPERM', moveOverlayPath(base, ov, H, 'technologies.md', 'tech.md').error?.code === 'EPERM');
check('rm shadow reveals official again', (() => { const res = removeOverlayPath(base, ov, H, 'about.md'); return res.ok && readFile(buildEffectiveFileSystem(base, res.value), '/', `${H}/about.md`).value === baseAbout; })());

// mv visitor file
r = moveOverlayPath(base, ov, H, 'notas.md', 'borradores/notas.md');
check('mv file into dir', r.ok && readFile(buildEffectiveFileSystem(base, r.value), '/', `${H}/borradores/notas.md`).ok && !readFile(buildEffectiveFileSystem(base, r.value), '/', `${H}/notas.md`).ok);
ov = r.value;
// cp official file (allowed: creates overlay copy), then edit copy
r = copyOverlayPath(base, ov, H, 'technologies.md', 'copia-tech.md');
check('cp official file creates overlay copy', r.ok && readFile(buildEffectiveFileSystem(base, r.value), '/', `${H}/copia-tech.md`).value === readFile(base, '/', `${H}/technologies.md`).value);
ov = r.value;
check('cp dir without -r -> EISDIR', copyOverlayPath(base, ov, H, 'projects', 'mis-proyectos').error?.code === 'EISDIR');
r = copyOverlayPath(base, ov, H, 'projects', 'mis-proyectos', { recursive: true });
check('cp -r dir copies tree', r.ok && readFile(buildEffectiveFileSystem(base, r.value), '/', `${H}/mis-proyectos/policy-iteration.md`).ok);
ov = r.value;

// rm semantics
check('rm non-empty dir without -r -> EISDIR', removeOverlayPath(base, ov, H, 'mis-proyectos').error?.code === 'EISDIR');
r = removeOverlayPath(base, ov, H, 'mis-proyectos', { recursive: true });
check('rm -r deletes overlay subtree, base projects intact', r.ok && statPath(base, '/', `${H}/projects`).ok && !statPath(buildEffectiveFileSystem(base, r.value), '/', `${H}/mis-proyectos`).ok);
ov = r.value;
check('rm missing -> ENOENT', removeOverlayPath(base, ov, H, 'nope.md').error?.code === 'ENOENT');

// limits
check('oversize file -> ENOSPC', writeOverlayFile(base, ov, H, 'grande.md', 'x'.repeat(OVERLAY_LIMITS.maxFileBytes + 1)).error?.code === 'ENOSPC');
{
	let big = { ...ov };
	for (let i = 0; i < OVERLAY_LIMITS.maxFiles + 5; i++) {
		const res = createOverlayFile(base, big, H, `f${i}.md`, 'x');
		if (res.ok) big = res.value;
	}
	check('file count limit enforced', Object.keys(big.files).length <= OVERLAY_LIMITS.maxFiles);
}

// listEffective annotations
{
	const listed = listEffective(base, ov, H, '.');
	const byName = Object.fromEntries(listed.value.map(e => [e.node.name, e]));
	check('listEffective marks overlay-owned', byName['borradores']?.overlayOwned === true && byName['technologies.md']?.overlayOwned === false && byName['about.md']?.overlayOwned === true);
	check('listEffective shadow flag', (() => { const w = writeOverlayFile(base, ov, H, 'about.md', 'shadow'); if (!w.ok) return false; const l = listEffective(base, w.value, H, '.'); return l.value.find(e => e.node.name === 'about.md')?.shadowedOfficial === true; })());
}

// persistence
{
	const raw = serializeOverlay(ov);
	const parsed = parseOverlay(raw);
	check('round-trip preserves files+dirs', parsed.files[`${H}/borradores/notas.md`] === '# Notas' && parsed.dirs.includes(`${H}/borradores`));
	check('corrupt JSON -> empty', parseOverlay('not-json{{').files && Object.keys(parseOverlay('not-json{{').files).length === 0);
	check('wrong version -> empty', Object.keys(parseOverlay(JSON.stringify({ version: 99, files: { '/x.md': 'y' }, dirs: [] })).files).length === 0);
	check('null -> empty', Object.keys(parseOverlay(null).files).length === 0);
	const evil = parseOverlay(JSON.stringify({ version: 1, files: { '/x.md': 42, 'relative.md': 'bad', '/ok.md': 'ok' }, dirs: ['/fine', 7] }));
	check('evil entries filtered', evil.files['/ok.md'] === 'ok' && !('/x.md' in evil.files) && !('relative.md' in evil.files));
}

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
