/**
 * W05 check: File Explorer session, safe Markdown rendering/viewer state,
 * and fastfetch rich output. Run: node frontend/scripts/check-professional-apps.mjs
 * Covers explorer navigation/history/selection/open-errors and independence
 * from the terminal cwd, Markdown blocks/inline/link-safety (dangerous
 * protocols rejected, HTML stays text), cat<->viewer content equality,
 * Preview/Source state, and fastfetch structured output preserving the
 * plain-text lines of other commands.
 */
const {
	createExplorerSession,
	listCurrent,
	navigateToPath,
	goHome,
	goUp,
	goBack,
	goForward,
	canGoBack,
	canGoForward,
	selectPath,
	resolveOpenTarget,
	breadcrumbsFor,
} = await import('../src/components/portfolio/virtual-desktop/explorer-session.ts');
const { renderMarkdownSafe, parseInline, isSafeHref } = await import('../src/components/portfolio/virtual-desktop/markdown.ts');
const { createMarkdownViewerState, openMarkdownFile, setViewMode, activateTab, closeTab, MAX_VIEWER_TABS } = await import('../src/components/portfolio/virtual-desktop/markdown-viewer.ts');
const { buildPortfolioVirtualFileSystem } = await import('../src/components/portfolio/virtual-desktop/portfolio-content.ts');
const { readFile, createVirtualFileSystem } = await import('../src/components/portfolio/virtual-desktop/virtual-fs.ts');
const { createCommandRegistry, createTerminalSession, executeCommand } = await import('../src/components/portfolio/virtual-desktop/terminal-session.ts');

let failures = 0;
const check = (name, ok, detail = '') => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures++;
};
const H = '/home/manchax17';
const fs = buildPortfolioVirtualFileSystem('es');

// --- Explorer navigation ---
{
	const ex = createExplorerSession(fs);
	check('explorer starts at home', ex.cwd === H);
	check('list home', listCurrent(ex).value.map(n => n.name).join(',') === 'about.md,trayectoria.md,technologies.md,projects');
	check('navigate projects/', navigateToPath(ex, 'projects/').ok && ex.cwd === `${H}/projects`);
	check('list projects = 4', listCurrent(ex).value.length === 4);
	check('breadcrumbs', breadcrumbsFor(ex).map(c => c.label).join('/') === '//projects' || breadcrumbsFor(ex).map(c => c.label).join(',') === '/,home,manchax17,projects');
	check('select entry', (() => { selectPath(ex, `${H}/projects/transpamplona.md`); return ex.selectedPath === `${H}/projects/transpamplona.md`; })());
	const target = resolveOpenTarget(ex, 'transpamplona.md');
	check('open file target', target.ok && target.value.kind === 'file' && target.value.path === `${H}/projects/transpamplona.md`);
	check('open dir target', resolveOpenTarget(ex, '..').value.kind === 'directory');
	check('open missing -> ENOENT', resolveOpenTarget(ex, 'nope.md').error?.code === 'ENOENT');
	check('navigate to file -> ENOTDIR', navigateToPath(ex, '../about.md').error?.code === 'ENOTDIR');
	check('history back', canGoBack(ex) && goBack(ex) === H && ex.cwd === H);
	check('history forward', canGoForward(ex) && goForward(ex) === `${H}/projects`);
	check('goUp', goUp(ex) === H);
	check('goHome', navigateToPath(ex, 'projects').ok && goHome(ex) === H);
	check('breadcrumbs home', breadcrumbsFor(ex).at(-1).path === H);
}
{
	// Independence from terminal cwd
	const ex = createExplorerSession(fs);
	const term = createTerminalSession(fs, { lang: 'es' });
	const registry = createCommandRegistry();
	executeCommand(term, registry, 'cd projects');
	navigateToPath(ex, 'projects');
	check('explorer independent of terminal cwd', term.cwd === `${H}/projects` && ex.cwd === `${H}/projects`);
	executeCommand(term, registry, 'cd ~');
	check('terminal cd does not move explorer', ex.cwd === `${H}/projects` && term.cwd === H);
}

// --- Markdown rendering (safe subset) ---
{
	const md = ['# Título', '', 'Un **negrita** y *cursiva* con `código`.', '', '- uno', '- dos [link](https://example.com)', '', '```', 'const x = "<b>";', '```', '', 'Visita https://github.com/Manchax17 ahora.'].join('\n');
	const blocks = renderMarkdownSafe(md);
	check('heading block', blocks[0].type === 'heading' && blocks[0].level === 1);
	const para = blocks.find(b => b.type === 'paragraph');
	check('inline bold/italic/code', !!para && para.segments.some(s => s.bold) && para.segments.some(s => s.italic) && para.segments.some(s => s.code));
	check('list block with safe link', (() => { const l = blocks.find(b => b.type === 'list'); return !!l && l.items.length === 2 && l.items[1].some(s => s.href === 'https://example.com'); })());
	check('code fence keeps raw text', (() => { const c = blocks.find(b => b.type === 'code'); return !!c && c.text.includes('"<b>"'); })());
	check('bare URL becomes link', blocks.some(b => b.type === 'paragraph' && b.segments.some(s => s.href === 'https://github.com/Manchax17')));
	check('HTML stays text', (() => { const b = renderMarkdownSafe('<script>alert(1)</script>'); return b[0].type === 'paragraph' && b[0].segments.map(s => s.text).join('') === '<script>alert(1)</script>' && !b[0].segments.some(s => s.href); })());
	check('dangerous protocols rejected as literal', (() => {
		for (const bad of ['javascript:alert(1)', 'data:text/html;base64,x', 'vbscript:x']) {
			const segs = parseInline(`[x](${bad})`);
			if (segs.some(s => s.href)) return false;
			if (!segs.map(s => s.text).join('').includes(bad)) return false;
		}
		return true;
	})());
	check('isSafeHref matrix', isSafeHref('https://a.b') && isSafeHref('http://a.b') && isSafeHref('mailto:a@b.c') && !isSafeHref('javascript:1') && !isSafeHref('data:x') && !isSafeHref('//evil.com'));
	check('relative/fragment links not auto-linked', !parseInline('[x](/path)').some(s => s.href) && !parseInline('[x](#sec)').some(s => s.href));
	const portfolioBlocks = renderMarkdownSafe(readFile(fs, '/', `${H}/projects/policy-iteration.md`).value);
	check('real project file renders heading+list', portfolioBlocks[0].type === 'heading' && portfolioBlocks.some(b => b.type === 'list'));
}

// --- Viewer state + cat correspondence ---
{
	const viewer = createMarkdownViewerState();
	const opened = openMarkdownFile(viewer, fs, `${H}/projects/groundsafe-analytics.md`);
	check('viewer opens file', opened.ok && viewer.name === 'groundsafe-analytics.md' && viewer.path === `${H}/projects/groundsafe-analytics.md`);
	check('viewer content == cat content', viewer.content === readFile(fs, '/', `${H}/projects/groundsafe-analytics.md`).value);
	check('viewer mode preview default', viewer.mode === 'preview');
	setViewMode(viewer, 'source');
	check('viewer source mode', viewer.mode === 'source');
	setViewMode(viewer, 'preview');
	const reOpened = openMarkdownFile(viewer, fs, `${H}/technologies.md`);
	check('viewer updates in place', reOpened.ok && viewer.name === 'technologies.md');
	check('viewer missing file error', !openMarkdownFile(viewer, fs, `${H}/nope.md`).ok);
	check('viewer dir -> EISDIR', openMarkdownFile(viewer, fs, `${H}/projects`).error?.code === 'EISDIR');
	const synthetic = createVirtualFileSystem([{ type: 'file', name: 'payload.txt', content: '<script>alert(1)</script>' }]);
	const before = { path: viewer.path, name: viewer.name, content: viewer.content, mode: viewer.mode };
	const rejected = openMarkdownFile(viewer, synthetic, '/payload.txt');
	check('viewer rejects non-Markdown without replacing document', !rejected.ok && rejected.error?.code === 'EINVAL' && rejected.error?.message === 'not a Markdown file: /payload.txt' && viewer.error === rejected.error.message && Object.entries(before).every(([key, value]) => viewer[key] === value));
}

// --- Fastfetch rich output ---
{
	const session = createTerminalSession(fs, {
		lang: 'es',
		info: () => ({ name: 'Diego Alejandro Contreras', alias: '@Manchax17', role: 'Fullstack Developer', stack: 'Astro y TypeScript · Java y Spring Boot', theme: 'dark' }),
	});
	const registry = createCommandRegistry();
	const ff = executeCommand(session, registry, 'fastfetch');
	check('fastfetch rich block typed', ff.rich?.kind === 'fastfetch' && ff.rich.info.alias === '@Manchax17' && ff.rich.info.theme === 'dark');
	check('fastfetch text lines preserved', ff.lines.join('\n').includes('Pink Noir Web OS') && ff.lines[0].includes('manchax17@pink-noir'));
	const echo = executeCommand(session, registry, 'echo <b>x</b>');
	check('echo has no rich output (plain text path)', echo.rich === undefined);
	const cat = executeCommand(session, registry, 'cat about.md');
	check('cat has no rich output', cat.rich === undefined && cat.lines.length > 0);
}

// --- DTE05 viewer tabs ---
{
	const v = createMarkdownViewerState();
	openMarkdownFile(v, fs, `${H}/about.md`);
	openMarkdownFile(v, fs, `${H}/projects/transpamplona.md`);
	check('tabs: two open, second active', v.tabs.length === 2 && v.activePath === `${H}/projects/transpamplona.md` && v.name === 'transpamplona.md');
	setViewMode(v, 'source');
	check('mode set on active tab', v.mode === 'source' && v.tabs[1].mode === 'source' && v.tabs[0].mode === 'preview');
	check('activateTab switches + keeps per-tab mode', activateTab(v, `${H}/about.md`) && v.mode === 'preview' && v.name === 'about.md');
	check('reopen same doc activates, no duplicate tab', (openMarkdownFile(v, fs, `${H}/about.md`).ok && v.tabs.length === 2 && v.activePath === `${H}/about.md`));
	check('close active activates neighbour', closeTab(v, `${H}/about.md`) === `${H}/about.md` && v.activePath === `${H}/projects/transpamplona.md` && v.tabs.length === 1);
	check('close last tab -> empty state', closeTab(v, `${H}/projects/transpamplona.md`) !== null && v.tabs.length === 0 && v.activePath === null && v.content === null);
	check('close unknown tab returns null', closeTab(v, `${H}/about.md`) === null);
	check('open missing adds no tab', !openMarkdownFile(v, fs, `${H}/nope.md`).ok && v.tabs.length === 0);
	for (let i = 0; i < MAX_VIEWER_TABS + 3; i++) openMarkdownFile(v, fs, `${H}/projects/${['groundsafe-analytics','pamplona-conecta','transpamplona','policy-iteration'][i % 4]}.md`);
	check('tab cap enforced', v.tabs.length <= MAX_VIEWER_TABS);
}
console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
