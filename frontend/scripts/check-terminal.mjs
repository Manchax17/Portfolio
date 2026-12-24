/**
 * W04 check: terminal session + interpreter (terminal-session.ts over the
 * W03 VFS). Run: node frontend/scripts/check-terminal.mjs (no browser).
 * Covers the 10 commands, registry extensibility, quoting, unsupported
 * syntax, unknown commands, cd-failure cwd preservation, history,
 * completion, limits, session separation, and literal (safe) echo of
 * HTML/JS-looking input. No real shell/filesystem is touched.
 */
import { readFileSync } from 'node:fs';
const {
	createCommandRegistry,
	registerCommand,
	createTerminalSession,
	executeCommand,
	parseCommandLine,
	completeInput,
	promptFor,
	TERMINAL_LIMITS,
	applyOverlayMutation,
} = await import('../src/components/portfolio/virtual-desktop/terminal-session.ts');
const { buildPortfolioVirtualFileSystem } = await import('../src/components/portfolio/virtual-desktop/portfolio-content.ts');

let failures = 0;
const check = (name, ok, detail = '') => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures++;
};
const info = () => ({ name: 'Diego Alejandro Contreras', alias: '@Manchax17', role: 'Fullstack Developer', stack: 'Astro y TypeScript · Java y Spring Boot', theme: 'dark' });
const make = (lang = 'es') => {
	const session = createTerminalSession(buildPortfolioVirtualFileSystem(lang), { lang, info });
	return { session, registry: createCommandRegistry() };
};
const run = (session, registry, raw) => executeCommand(session, registry, raw);

// --- The 10 commands ---
{
	const { session, registry } = make();
	check('help lists 10 commands', run(session, registry, 'help').lines.join(' ').match(/help.*ls.*cd.*pwd.*cat.*tree.*clear.*whoami.*echo.*fastfetch/s) !== null);
	check('whoami', run(session, registry, 'whoami').lines[0] === 'manchax17');
	check('pwd starts home', run(session, registry, 'pwd').lines[0] === '/home/manchax17');
	const ls = run(session, registry, 'ls');
	check('ls home', ls.lines.join(',') === 'about.md,trayectoria.md,technologies.md,projects/');
	check('ls projects/', run(session, registry, 'ls projects/').lines.length === 4);
	check('ls missing -> error', !!run(session, registry, 'ls nope').error);
	check('ls file -> error', !!run(session, registry, 'ls about.md').error);
	check('cd projects', run(session, registry, 'cd projects').error === undefined && session.cwd === '/home/manchax17/projects');
	check('pwd after cd', run(session, registry, 'pwd').lines[0] === '/home/manchax17/projects');
	check('cd ..', run(session, registry, 'cd ..').error === undefined && session.cwd === '/home/manchax17');
	check('cd missing keeps cwd', (() => { const before = session.cwd; const r = run(session, registry, 'cd nope'); return !!r.error && session.cwd === before; })());
	check('cd to file keeps cwd', (() => { const before = session.cwd; const r = run(session, registry, 'cd about.md'); return !!r.error && session.cwd === before; })());
	check('cd no args -> home', run(session, registry, 'cd projects').error === undefined && run(session, registry, 'cd').error === undefined && session.cwd === '/home/manchax17');
	check('cd absolute + ~', run(session, registry, 'cd ~').error === undefined && run(session, registry, 'cd /home/manchax17/projects').error === undefined && session.cwd.endsWith('/projects'));
	check('cat file', run(session, registry, 'cat ../about.md').lines.join('\n').includes('Diego Alejandro Contreras'));
	check('cat dir -> error', !!run(session, registry, 'cat ..').error);
	check('cat missing arg -> error', !!run(session, registry, 'cat').error);
	check('cat multiple files', run(session, registry, 'cat ../about.md ../trayectoria.md').lines.length > 5);
	check('tree home', (() => { const r = run(session, registry, 'tree ~'); return r.lines[0] === '~' && r.lines.some(l => l.includes('projects/')) && r.lines.some(l => l.includes('groundsafe-analytics.md')); })());
	check('echo plain', run(session, registry, 'echo hola mundo').lines[0] === 'hola mundo');
	check('echo empty', run(session, registry, 'echo').lines[0] === '');
	const ff = run(session, registry, 'fastfetch');
	check('fastfetch real+virtual labeled', ff.lines.join('\n').includes('@Manchax17') && ff.lines.join('\n').includes('(virtual)') && ff.lines.join('\n').includes('Pink Noir Web OS') && ff.lines.join('\n').includes('dark'));
	check('fastfetch no invented hardware', !/cpu|gpu|ram|kern|uptime/i.test(ff.lines.join('\n')));
	check('clear empties output, keeps cwd+history', (() => { const r = run(session, registry, 'clear'); return r.clear === true && session.output.length === 0 && session.cwd === '/home/manchax17/projects' && session.history.includes('clear'); })());
}

// --- Parser: quotes, syntax errors, unknown ---
{
	const { session, registry } = make();
	check('double quotes keep spaces', run(session, registry, 'echo "hola mundo"').lines[0] === 'hola mundo');
	check('single quotes literal', run(session, registry, "echo 'a  b'").lines[0] === 'a  b');
	check('unterminated quote -> error', !!run(session, registry, 'echo "abc').error);
	check('pipe unsupported', !!run(session, registry, 'ls | cat').error);
	check('redirect unsupported', !!run(session, registry, 'echo x > f.md').error);
	check('separator unsupported', !!run(session, registry, 'ls; pwd').error);
	check('substitution unsupported outside quotes', !!run(session, registry, 'echo $(whoami)').error);
	check('dollar literal inside echo args', run(session, registry, 'echo $HOME').lines[0] === '$HOME');
	check('unknown command', run(session, registry, 'sudo ls').error?.includes('no encontrado'));
	check('empty input no-op', (() => { const r = run(session, registry, '   '); return r.lines.length === 0 && !r.error; })());
	check('parseCommandLine direct', (() => { const p = parseCommandLine('ls "a b"', 'es'); return p.ok && p.value.name === 'ls' && p.value.args[0] === 'a b'; })());
}

// --- HTML/JS input is literal text ---
{
	const { session, registry } = make();
	check('unquoted HTML treated as unsupported operator', !!run(session, registry, 'echo <script>alert(1)</script>').error);
	const r = run(session, registry, 'echo "<script>alert(1)</script>"');
	check('quoted HTML echoed literally as text', r.lines[0] === '<script>alert(1)</script>');
	const src = readFileSync(new URL('../src/components/portfolio/virtual-desktop/terminal-session.ts', import.meta.url), 'utf8');
	check('no eval/Function/real-fs in session module', !['eval(', 'new Function', 'node:fs', 'child_process'].some(b => src.includes(b)));
}

// --- Registry extensibility ---
{
	const { session, registry } = make();
	registerCommand(registry, {
		name: 'hola',
		description: { es: 'Saludar', en: 'Greet' },
		handler: () => ({ lines: ['¡Hola!'] }),
	});
	check('custom command runs', run(session, registry, 'hola').lines[0] === '¡Hola!');
	check('help includes custom command', run(session, registry, 'help').lines.join('\n').includes('hola'));
}

// --- History, limits, prompts ---
{
	const { session, registry } = make();
	run(session, registry, 'pwd');
	run(session, registry, 'pwd');
	check('history dedupes consecutive', session.history.filter(h => h === 'pwd').length === 1);
	for (let i = 0; i < TERMINAL_LIMITS.maxHistory + 10; i++) run(session, registry, `echo ${i}`);
	check('history capped', session.history.length <= TERMINAL_LIMITS.maxHistory);
	const long = run(session, registry, `echo ${'x'.repeat(600)}`);
	check('input truncated to limit', long.echo.length <= TERMINAL_LIMITS.maxInputLength + 40);
	check('output capped', session.output.length <= TERMINAL_LIMITS.maxOutputLines);
}
{
	const { session } = make();
	check('prompt at home', promptFor(session) === 'manchax17@pink-noir:~$');
	session.cwd = '/home/manchax17/projects';
	check('prompt in subdir', promptFor(session) === 'manchax17@pink-noir:~/projects$');
}

// --- Completion ---
{
	const { session, registry } = make();
	check('complete command unique', completeInput(session, registry, 'whoa') === 'whoami ');
	check('complete path file', completeInput(session, registry, 'cat abou') === 'cat about.md ');
	check('complete path dir adds slash', completeInput(session, registry, 'ls proj') === 'ls projects/');
	check('complete inside projects/', completeInput(session, registry, 'cat projects/groun') === 'cat projects/groundsafe-analytics.md ');
	check('complete no match keeps input', completeInput(session, registry, 'cat zzz') === 'cat zzz');
	check('complete ambiguous command -> common prefix', completeInput(session, registry, 'c') === 'c' || completeInput(session, registry, 'c') === 'ca');
}

// --- Session separation + EN ---
{
	const a = make('es');
	const b = make('en');
	run(a.session, a.registry, 'cd projects');
	check('sessions independent cwd', a.session.cwd.endsWith('/projects') && b.session.cwd === '/home/manchax17');
	check('EN whoami/help errors localized', run(b.session, b.registry, 'nope').error?.includes('not found') === true);
	check('EN ls works', run(b.session, b.registry, 'ls').lines.length === 4);
}

// --- W10 writable commands ---
{
	const { emptyOverlay: _e } = await import('../src/components/portfolio/virtual-desktop/writable-fs.ts');
	const changes = [];
	const session = createTerminalSession(buildPortfolioVirtualFileSystem('es'), {
		lang: 'es',
		info,
		writable: { overlay: _e(), onChange: ov => changes.push(ov) },
	});
	const registry = createCommandRegistry();
	check('help lists writable commands', run(session, registry, 'help').lines.join(' ').includes('mkdir') && run(session, registry, 'help').lines.join(' ').includes('reset-ws'));
	check('mkdir+touch+ls', run(session, registry, 'mkdir notas').error === undefined && run(session, registry, 'touch notas/idea.md').error === undefined && run(session, registry, 'ls notas').lines[0] === 'idea.md');
	check('persist callback fired per mutation', changes.length >= 2);
	check('cat visitor file', run(session, registry, 'cat notas/idea.md').lines.length === 1);
	check('mv visitor file', run(session, registry, 'mv notas/idea.md notas/idea2.md').error === undefined && run(session, registry, 'ls notas').lines[0] === 'idea2.md');
	check('cp official creates copy', run(session, registry, 'cp about.md copia.md').error === undefined && run(session, registry, 'cat copia.md').lines.join(' ').includes('Diego'));
	check('rm official -> protected error', /protegido/.test(run(session, registry, 'rm about.md').error ?? ''));
	check('mv official -> protected error', /protegido/.test(run(session, registry, 'mv technologies.md x.md').error ?? ''));
	check('cp dir without -r -> error', !!run(session, registry, 'cp projects copia-proyectos').error);
	check('cp -r dir works', run(session, registry, 'cp -r projects copia-proyectos').error === undefined && run(session, registry, 'ls copia-proyectos').lines.length === 4);
	check('rm dir without -r -> error', !!run(session, registry, 'rm copia-proyectos').error);
	check('reset-ws without --yes refuses', !!run(session, registry, 'reset-ws').error && run(session, registry, 'ls').lines.some(l => l.startsWith('notas')));
	check('reset-ws --yes restores originals', run(session, registry, 'reset-ws --yes').error === undefined && !run(session, registry, 'ls').lines.some(l => l.startsWith('notas')));
	check('mkdir -p nested', run(session, registry, 'mkdir -p a/b/c').error === undefined && run(session, registry, 'ls a/b').lines[0] === 'c/');
	const ro = createTerminalSession(buildPortfolioVirtualFileSystem('es'), { lang: 'es', info });
	check('read-only session rejects mkdir', !!run(ro, createCommandRegistry(), 'mkdir x').error);
}
console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
