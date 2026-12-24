/** W05 pure application state. Run: node frontend/scripts/check-w05-app-state.mjs */
import assert from 'node:assert/strict';
import {
	createExplorerSession, listCurrent, navigateToPath, goHome, goUp, goBack,
	goForward, canGoBack, canGoForward, selectPath, resolveOpenTarget, breadcrumbsFor,
} from '../src/components/portfolio/virtual-desktop/explorer-session.ts';
import { createMarkdownViewerState, openMarkdownFile, setViewMode, activateTab } from '../src/components/portfolio/virtual-desktop/markdown-viewer.ts';
import { renderMarkdownSafe } from '../src/components/portfolio/virtual-desktop/markdown.ts';
import { createVirtualFileSystem, readFile } from '../src/components/portfolio/virtual-desktop/virtual-fs.ts';
import { buildPortfolioVirtualFileSystem } from '../src/components/portfolio/virtual-desktop/portfolio-content.ts';
import { createCommandRegistry, createTerminalSession, executeCommand } from '../src/components/portfolio/virtual-desktop/terminal-session.ts';

let checks = 0;
let failures = 0;
function check(name, fn) {
	checks++;
	try { fn(); console.log(`PASS  ${name}`); }
	catch (error) { failures++; console.error(`FAIL  ${name}: ${error.message}`); }
}
const home = '/home/manchax17';
const projects = `${home}/projects`;
const fs = buildPortfolioVirtualFileSystem('es');
const ex = createExplorerSession(fs);
const snapshot = () => ({ cwd: ex.cwd, history: [...ex.history], forward: [...ex.forward], selectedPath: ex.selectedPath });

check('initial home and listing', () => {
	assert.equal(ex.cwd, home);
	assert.deepEqual(listCurrent(ex).value.map(n => n.name), ['about.md', 'trayectoria.md', 'technologies.md', 'projects']);
	assert.equal(goBack(ex), null); assert.equal(goForward(ex), null);
});
check('directory target and relative navigation', () => {
	assert.deepEqual(resolveOpenTarget(ex, 'projects/').value, { kind: 'directory', path: projects });
	assert.equal(navigateToPath(ex, 'projects/').value, projects);
	assert.equal(listCurrent(ex).value.length, 4);
	assert.deepEqual(breadcrumbsFor(ex), [{ label: '/', path: '/' }, { label: 'home', path: '/home' }, { label: 'manchax17', path: home }, { label: 'projects', path: projects }]);
});
check('selection and file opening do not navigate', () => {
	const path = `${projects}/transpamplona.md`;
	selectPath(ex, path);
	assert.equal(ex.selectedPath, path);
	assert.deepEqual(resolveOpenTarget(ex, 'transpamplona.md').value, { kind: 'file', path });
	assert.equal(ex.cwd, projects); assert.equal(ex.selectedPath, path);
});
check('invalid paths and types preserve explorer state', () => {
	const before = snapshot();
	for (const [path, code] of [['', 'EINVAL'], ['~other', 'EINVAL'], ['missing', 'ENOENT'], ['../about.md', 'ENOTDIR'], ['../about.md/child', 'ENOTDIR']]) {
		const result = navigateToPath(ex, path);
		assert.equal(result.ok, false); assert.equal(result.error.code, code); assert.deepEqual(snapshot(), before);
	}
	for (const [path, code] of [['missing', 'ENOENT'], ['../about.md/child', 'ENOTDIR'], ['', 'EINVAL']]) {
		const result = resolveOpenTarget(ex, path);
		assert.equal(result.ok, false); assert.equal(result.error.code, code); assert.deepEqual(snapshot(), before);
	}
});
check('back and forward restore navigation and clear selection', () => {
	assert.equal(canGoBack(ex), true); assert.equal(goBack(ex), home);
	assert.equal(ex.selectedPath, null); assert.equal(canGoForward(ex), true);
	selectPath(ex, `${home}/about.md`);
	assert.equal(goForward(ex), projects); assert.equal(ex.selectedPath, null);
	assert.equal(canGoForward(ex), false); assert.equal(goForward(ex), null);
});
check('up, home and new navigation discard forward history', () => {
	assert.equal(goUp(ex), home); assert.equal(goBack(ex), projects);
	assert.equal(navigateToPath(ex, '/home').value, '/home');
	assert.equal(canGoForward(ex), false); assert.equal(goHome(ex), home);
});
check('root boundary and normalized paths', () => {
	assert.equal(navigateToPath(ex, '../../../../..').value, '/');
	assert.equal(goUp(ex), '/'); assert.equal(navigateToPath(ex, '/../../').value, '/');
	assert.deepEqual(breadcrumbsFor(ex), [{ label: '/', path: '/' }]);
	assert.equal(navigateToPath(ex, '~/projects/../.').value, home);
});
check('empty directory listing', () => {
	const emptyFs = createVirtualFileSystem([{ type: 'directory', name: 'empty', children: [] }]);
	const empty = createExplorerSession(emptyFs);
	assert.equal(navigateToPath(empty, '/empty').value, '/empty');
	assert.deepEqual(listCurrent(empty).value, []);
});
check('terminal and explorer cwd are independent in both directions', () => {
	const terminal = createTerminalSession(fs, { lang: 'es' });
	const registry = createCommandRegistry();
	assert.equal(executeCommand(terminal, registry, 'cd projects').error, undefined);
	assert.equal(terminal.cwd, projects); assert.equal(ex.cwd, home);
	assert.equal(navigateToPath(ex, '/').value, '/'); assert.equal(terminal.cwd, projects);
	assert.equal(executeCommand(terminal, registry, 'cd ~').error, undefined);
	assert.equal(terminal.cwd, home); assert.equal(ex.cwd, '/');
});

const viewer = createMarkdownViewerState();
const doc = `${projects}/groundsafe-analytics.md`;
check('viewer initial state and validated path', () => {
	assert.deepEqual(viewer, { tabs: [], activePath: null, path: null, name: null, content: null, mode: 'preview', error: null });
	const result = openMarkdownFile(viewer, fs, `${home}/projects/../projects/groundsafe-analytics.md`);
	assert.equal(result.ok, true); assert.equal(viewer.path, doc); assert.equal(viewer.name, 'groundsafe-analytics.md');
	assert.equal(viewer.content, readFile(fs, '/', doc).value);
	assert.deepEqual(result.value, renderMarkdownSafe(viewer.content));
});
check('source and preview mode; reopen updates same state', () => {
	setViewMode(viewer, 'source'); assert.equal(viewer.mode, 'source');
	const result = openMarkdownFile(viewer, fs, `${home}/technologies.md`);
	assert.equal(result.ok, true); assert.equal(viewer.path, `${home}/technologies.md`);
	assert.equal(viewer.content, readFile(fs, '/', viewer.path).value); assert.equal(viewer.mode, 'preview'); // DTE05: each new tab starts in preview
	assert.equal(activateTab(viewer, doc), true); assert.equal(viewer.mode, 'source'); // per-tab mode remembered
	setViewMode(viewer, 'preview'); assert.equal(viewer.mode, 'preview');
});
check('rejected documents preserve previous document and mode', () => {
	setViewMode(viewer, 'source');
	const before = { path: viewer.path, name: viewer.name, content: viewer.content, mode: viewer.mode };
	const synthetic = createVirtualFileSystem([{ type: 'file', name: 'payload.txt', content: 'text' }]);
	for (const [targetFs, path, code, message] of [
		[fs, `${home}/missing.md`, 'ENOENT', `no such file or directory: ${home}/missing.md`],
		[fs, projects, 'EISDIR', `is a directory: ${projects}`],
		[synthetic, '/payload.txt', 'EINVAL', 'not a Markdown file: /payload.txt'],
		[fs, '', 'EINVAL', 'empty path'],
	]) {
		const result = openMarkdownFile(viewer, targetFs, path);
		assert.equal(result.ok, false); assert.equal(result.error.code, code); assert.equal(result.error.message, message);
		assert.equal(viewer.error, message);
		assert.deepEqual({ path: viewer.path, name: viewer.name, content: viewer.content, mode: viewer.mode }, before);
	}
	assert.equal(openMarkdownFile(viewer, fs, doc).ok, true); assert.equal(viewer.error, null);
});

console.log(`\n${checks - failures}/${checks} checks passed`);
process.exitCode = failures ? 1 : 0;
