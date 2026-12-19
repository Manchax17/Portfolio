import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { openBrowser } from './books-browser.mjs';

test('a new editorial priority moves the entry, not its links', async t => {
	const work = await mkdtemp(join(tmpdir(), 'books-priority-'));
	t.after(() => rm(work, { recursive: true, force: true }));
	for (const path of ['src', 'public', 'package.json', 'tsconfig.json', 'astro.config.mjs']) {
		await cp(path, join(work, path), { recursive: true });
	}
	await symlink(resolve('node_modules'), join(work, 'node_modules'), 'dir');
	const model = join(work, 'src/components/portfolio/bookContent.ts');
	const source = await readFile(model, 'utf8');
	const reordered = source.replace("slug: 'policy-iteration', order: 40", "slug: 'policy-iteration', order: 1");
	assert.notEqual(reordered, source);
	await writeFile(model, reordered);
	await promisify(execFile)('npm', ['run', 'build'], {
		cwd: work, env: { ...process.env, PUBLIC_ENABLE_EXPERIMENTS: 'true' },
	});

	const { navigate, evaluate } = await openBrowser(t, join(work, 'dist'));
	const selected = `document.querySelector('[data-book="projects"] [data-bk-spread]:not([hidden])')`;
	for (const locale of ['', '/en']) {
		await navigate(locale);
		assert.equal(await evaluate(`${selected}.querySelector('h3').textContent`), 'Policy Iteration');
		await navigate(locale + '#bk-projects-groundsafe-analytics');
		assert.equal(await evaluate(`${selected}.querySelector('h3').textContent`), 'GroundSafe Analytics');
		assert.equal(await evaluate(`${selected}.querySelector('.bk-count').textContent`), '2 / 4');
		await evaluate(`document.querySelector('[data-book="technologies"] a[href="#bk-projects-policy-iteration"]').click()`);
		await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))');
		assert.equal(await evaluate(`${selected}.querySelector('h3').textContent`), 'Policy Iteration');
	}
});
