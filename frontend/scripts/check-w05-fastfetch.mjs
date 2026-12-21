/** W05 fastfetch contract. Run: node frontend/scripts/check-w05-fastfetch.mjs */
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { getExperimentCopy } from '../src/experiments/visual-foundation/copy.ts';
import { buildPortfolioVirtualFileSystem, getFastfetchBaseInfo } from '../src/components/portfolio/virtual-desktop/portfolio-content.ts';
import { createVirtualFileSystem, readFile } from '../src/components/portfolio/virtual-desktop/virtual-fs.ts';
import { createCommandRegistry, createTerminalSession, executeCommand } from '../src/components/portfolio/virtual-desktop/terminal-session.ts';

let checks = 0;
let failures = 0;
const check = (name, ok) => {
	checks++;
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
	if (!ok) failures++;
};

for (const lang of ['es', 'en']) {
	const copy = getExperimentCopy(lang);
	const base = getFastfetchBaseInfo(lang);
	const expected = {
		name: `${copy.nameFirst} ${copy.nameLast.replace(/\.$/, '')}`,
		alias: copy.alias,
		role: copy.role,
		stack: copy.immersive.stack,
	};
	check(`${lang}: professional data matches portfolio copy`, isDeepStrictEqual(base, expected) && Object.values(expected).every(Boolean));
	let theme = 'dark';
	const fs = buildPortfolioVirtualFileSystem(lang);
	const session = createTerminalSession(fs, { lang, info: () => ({ ...base, theme }) });
	const registry = createCommandRegistry();
	const run = raw => executeCommand(session, registry, raw);
	const ff = run('fastfetch');
	const text = ff.lines.join('\n');
	check(`${lang}: fastfetch structured data`, !ff.error && isDeepStrictEqual(ff.rich, { kind: 'fastfetch', info: { ...expected, theme: 'dark' } }));
	check(`${lang}: professional values appear as text`, Object.values(expected).every(value => text.includes(value)));
	check(`${lang}: virtual system and shell labeled`, text.includes('Pink Noir Web OS') && /\bvirtual\b/i.test(text) && /\bbash\b/i.test(text) && (lang === 'es' ? text.includes('simulada') : text.includes('simulated')));
	check(`${lang}: virtual read-only filesystem and web runtime`, (lang === 'es' ? text.includes('Virtual, solo lectura') : text.includes('Virtual, read-only')) && text.includes(fs.home) && text.includes(lang === 'es' ? 'Web (Astro, estatico)' : 'Web (Astro, static)'));
	check(`${lang}: theme in textual output`, text.includes(`${lang === 'es' ? 'Tema' : 'Theme'}:        dark`));
	check(`${lang}: no hardware, visitor OS, uptime or version claims`, !/\b(cpu|gpu|ram|kernel|uptime|windows|linux|macos|versi[oó]n|version)\b|\bv?\d+\.\d+(?:\.\d+)?\b/i.test(text));
	theme = 'light';
	const light = run('fastfetch');
	check(`${lang}: theme is read on each invocation`, light.rich?.info.theme === 'light' && light.lines.join('\n').includes(`${lang === 'es' ? 'Tema' : 'Theme'}:        light`) && ff.rich?.info.theme === 'dark');
	const payload = '<script>alert(1)</script>';
	const echo = run(`echo '${payload}'`);
	check(`${lang}: echo and visitor input remain literal text`, echo.echo.endsWith(`echo '${payload}'`) && isDeepStrictEqual(echo.lines, [payload]) && !echo.error && echo.rich === undefined);
	const about = readFile(fs, fs.home, 'about.md');
	const cat = run('cat about.md');
	check(`${lang}: cat preserves VFS text without rich output`, about.ok && isDeepStrictEqual(cat.lines, about.value.replace(/\n$/, '').split('\n')) && !cat.error && cat.rich === undefined);
	const htmlFs = createVirtualFileSystem([{ type: 'file', name: 'payload.txt', content: payload }]);
	const htmlSession = createTerminalSession(htmlFs, { lang });
	const htmlCat = executeCommand(htmlSession, registry, 'cat /payload.txt');
	check(`${lang}: cat HTML remains literal text`, isDeepStrictEqual(htmlCat.lines, [payload]) && !htmlCat.error && htmlCat.rich === undefined);
	const pwd = run('pwd');
	const missing = run('missing-command');
	check(`${lang}: existing CLI success and localized error stay plain`, isDeepStrictEqual(pwd.lines, [fs.home]) && pwd.rich === undefined && missing.lines.length === 0 && missing.rich === undefined && missing.error === (lang === 'es' ? 'missing-command: comando no encontrado (prueba help)' : 'missing-command: command not found (try help)'));
	const invalid = run('echo <b>x</b>');
	check(`${lang}: unsupported unquoted HTML remains an error`, !!invalid.error && invalid.lines.length === 0 && invalid.rich === undefined);
}

// This structural check complements the public API checks; it does not execute a browser.
const terminal = readFileSync(new URL('../src/components/portfolio/virtual-desktop/Terminal.astro', import.meta.url), 'utf8');
check('renderer uses textContent for lines and fastfetch values', terminal.includes('line.textContent = text') && terminal.includes('v.textContent = value'));
check('renderer dispatches only the known fastfetch kind', terminal.includes("if (result.rich?.kind === 'fastfetch') appendFastfetchBlock(result.rich.info)") && !/\binnerHTML\s*=|insertAdjacentHTML\s*\(/.test(terminal));
console.log(`\n${checks - failures}/${checks} PASS${failures ? `; ${failures} FAILURE(S)` : ''}`);
process.exitCode = failures ? 1 : 0;
