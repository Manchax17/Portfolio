/* W04 Virtual Bash terminal: pure session + interpreter over the W03 VFS.
   No DOM, no real shell, no eval: only the allow-listed commands below run,
   output is plain text, and unsupported syntax (pipes, redirection,
   substitution, separators) is a controlled error. Each session owns its
   cwd/history/output — there is no global cwd. */
import {
	VIRTUAL_HOME,
	listDirectory,
	statPath,
	readFile,
	resolvePath,
	getTree,
	type VirtualFileSystem,
	type VfsError,
} from './virtual-fs.ts';
import {
	buildEffectiveFileSystem,
	copyOverlayPath,
	createOverlayDir,
	createOverlayFile,
	emptyOverlay,
	moveOverlayPath,
	removeOverlayPath,
	type VfsOverlay,
} from './writable-fs.ts';

export const TERMINAL_LIMITS = {
	maxInputLength: 500,
	maxHistory: 100,
	maxOutputLines: 300,
} as const;

export type TerminalLang = 'es' | 'en';

export interface FastfetchInfo {
	name: string;
	alias: string;
	role: string;
	stack: string;
	/** Current theme label/value supplied by the host (e.g. data-theme). */
	theme: string;
}

const FALLBACK_INFO: FastfetchInfo = {
	name: 'Manchax17',
	alias: '@Manchax17',
	role: 'Fullstack Developer',
	stack: 'Astro y TypeScript · Java y Spring Boot',
	theme: 'system',
};

export interface TerminalWritable {
	baseFs: VirtualFileSystem;
	overlay: VfsOverlay;
	/** Persist + notify other apps after a successful mutation. */
	onChange: (overlay: VfsOverlay) => void;
}

export interface TerminalSession {
	/** Effective filesystem (base + overlay when writable); rebuilt on mutation. */
	fs: VirtualFileSystem;
	lang: TerminalLang;
	cwd: string;
	history: string[];
	output: string[];
	info: () => FastfetchInfo;
	/** W10: present when this session may edit the local overlay. */
	writable?: TerminalWritable;
}

export interface CommandContext {
	session: TerminalSession;
	args: string[];
}

/** Typed rich output for fastfetch (W05): the host renders a known,
 *  safe block; arbitrary command output stays plain text lines. */
export interface FastfetchRichOutput {
	kind: 'fastfetch';
	info: FastfetchInfo;
}

export interface CommandResult {
	lines: string[];
	error?: string;
	clear?: boolean;
	rich?: FastfetchRichOutput;
}

export type CommandHandler = (ctx: CommandContext) => CommandResult;

export interface CommandDefinition {
	name: string;
	description: Record<TerminalLang, string>;
	handler: CommandHandler;
}

export type CommandRegistry = Map<string, CommandDefinition>;

const t = (lang: TerminalLang, es: string, en: string): string => (lang === 'es' ? es : en);

const errorText = (lang: TerminalLang, e: VfsError): string => {
	const what =
		e.code === 'ENOENT'
			? t(lang, 'No existe el archivo o directorio', 'No such file or directory')
			: e.code === 'ENOTDIR'
				? t(lang, 'No es un directorio', 'Not a directory')
				: e.code === 'EISDIR'
					? t(lang, 'Es un directorio', 'Is a directory')
					: e.code === 'EPERM'
						? t(lang, 'Operación no permitida (documento oficial protegido)', 'Operation not permitted (protected official document)')
						: e.code === 'EEXIST'
							? t(lang, 'Ya existe', 'Already exists')
							: e.code === 'ENOSPC'
								? t(lang, 'Sin espacio en el workspace local', 'No space in local workspace')
								: t(lang, 'Argumento no válido', 'Invalid argument');
	return `${what}: ${e.path}`;
};

/* ---------------- Command registry ---------------- */

const homeDisplay = (session: TerminalSession, path: string): string =>
	path === VIRTUAL_HOME ? '~' : path === '/' ? '/' : path.startsWith(`${VIRTUAL_HOME}/`) ? `~${path.slice(VIRTUAL_HOME.length)}` : path;

const home = '/home/manchax17';

export function createCommandRegistry(): CommandRegistry {
	const registry: CommandRegistry = new Map();
	const def = (name: string, es: string, en: string, handler: CommandHandler) =>
		registry.set(name, { name, description: { es, en }, handler });

	def('help', 'Mostrar los comandos disponibles', 'Show available commands', ({ session }) => ({
		lines: [
			t(session.lang, 'Comandos disponibles:', 'Available commands:'),
			...[...registry.values()].map(c => `  ${c.name.padEnd(10)} ${c.description[session.lang]}`),
			t(session.lang, 'Sintaxis no soportada: pipes, redirecciones, $() y separadores.', 'Unsupported syntax: pipes, redirection, $() and separators.'),
		],
	}));

	def('ls', 'Listar un directorio (ruta opcional)', 'List a directory (optional path)', ({ session, args }) => {
		if (args.length > 1) return { lines: [], error: t(session.lang, 'ls: demasiados argumentos', 'ls: too many arguments') };
		const target = args[0] ?? session.cwd;
		const listed = listDirectory(session.fs, session.cwd, target);
		if (!listed.ok) return { lines: [], error: `ls: ${errorText(session.lang, listed.error)}` };
		return {
			lines: listed.value.map(node => (node.type === 'directory' ? `${node.name}/` : node.name)),
		};
	});

	def('cd', 'Cambiar de directorio (sin argumentos: home)', 'Change directory (no args: home)', ({ session, args }) => {
		if (args.length > 1) return { lines: [], error: t(session.lang, 'cd: demasiados argumentos', 'cd: too many arguments') };
		const target = args[0] ?? session.fs.home;
		const resolved = resolvePath(session.fs, session.cwd, target);
		if (!resolved.ok) return { lines: [], error: `cd: ${errorText(session.lang, resolved.error)}` };
		const stat = statPath(session.fs, '/', resolved.value);
		if (!stat.ok) return { lines: [], error: `cd: ${errorText(session.lang, stat.error)}` };
		if (stat.value.type !== 'directory') {
			return { lines: [], error: `cd: ${errorText(session.lang, { code: 'ENOTDIR', path: resolved.value, message: '' })}` };
		}
		session.cwd = resolved.value;
		return { lines: [] };
	});

	def('pwd', 'Mostrar el directorio actual', 'Print working directory', ({ session }) => ({
		lines: [session.cwd],
	}));

	def('cat', 'Mostrar el contenido de archivos', 'Print file contents', ({ session, args }) => {
		if (args.length === 0) return { lines: [], error: t(session.lang, 'cat: falta un archivo', 'cat: missing file operand') };
		const lines: string[] = [];
		let firstError: string | undefined;
		for (const arg of args) {
			const read = readFile(session.fs, session.cwd, arg);
			if (!read.ok) {
				firstError ??= `cat: ${errorText(session.lang, read.error)}`;
				continue;
			}
			lines.push(...read.value.replace(/\n$/, '').split('\n'));
		}
		return { lines, error: firstError };
	});

	def('tree', 'Mostrar la estructura de un directorio', 'Show directory structure', ({ session, args }) => {
		if (args.length > 1) return { lines: [], error: t(session.lang, 'tree: demasiados argumentos', 'tree: too many arguments') };
		const target = args[0] ?? session.cwd;
		const tree = getTree(session.fs, session.cwd, target);
		if (!tree.ok) return { lines: [], error: `tree: ${errorText(session.lang, tree.error)}` };
		const lines = tree.value.map(entry => {
			const label = entry.depth === 0 ? homeDisplay(session, entry.path) : entry.name;
			const suffix = entry.type === 'directory' && entry.depth > 0 ? '/' : '';
			return `${'  '.repeat(entry.depth)}${label}${suffix}`;
		});
		return { lines };
	});

	def('clear', 'Limpiar la salida visible', 'Clear visible output', () => ({ lines: [], clear: true }));

	def('whoami', 'Mostrar el alias profesional', 'Print the professional alias', () => ({ lines: ['manchax17'] }));

	def('echo', 'Mostrar texto (sin expansiones)', 'Print text (no expansions)', ({ args }) => ({
		lines: [args.join(' ')],
	}));

	/* W10 writable-workspace commands: they only ever mutate the local
	   overlay (see writable-fs.ts); official documents stay protected. */
	const mutate = (
		cmd: string,
		session: TerminalSession,
		result: ReturnType<typeof createOverlayFile>,
	): CommandResult => {
		if (!session.writable) {
			return { lines: [], error: `${cmd}: ${t(session.lang, 'workspace de solo lectura en esta sesión', 'read-only workspace in this session')}` };
		}
		if (!result.ok) return { lines: [], error: `${cmd}: ${errorText(session.lang, result.error)}` };
		applyOverlayMutation(session, result.value);
		return { lines: [] };
	};
	const parseFlags = (args: string[]): { flags: string[]; rest: string[] } => {
		const flags: string[] = [];
		const rest: string[] = [];
		for (const arg of args) {
			if (arg.startsWith('-') && arg.length > 1 && /^-[a-z]+$/i.test(arg)) flags.push(arg.slice(1));
			else rest.push(arg);
		}
		return { flags, rest };
	};

	def('mkdir', 'Crear un directorio local (-p crea padres)', 'Create a local directory (-p creates parents)', ({ session, args }) => {
		const { flags, rest } = parseFlags(args);
		if (rest.length !== 1) return { lines: [], error: `mkdir: ${t(session.lang, 'uso: mkdir [-p] <dir>', 'usage: mkdir [-p] <dir>')}` };
		if (!session.writable) return mutate('mkdir', session, createOverlayDir(session.fs, emptyOverlay(), session.cwd, rest[0]));
		if (flags.join('').includes('p')) {
			let overlay = session.writable.overlay;
			const resolved = resolvePath(session.fs, session.cwd, rest[0]);
			if (!resolved.ok) return { lines: [], error: `mkdir: ${errorText(session.lang, resolved.error)}` };
			const segments = resolved.value.split('/').filter(Boolean);
			let current = '';
			for (const segment of segments) {
				current += `/${segment}`;
				const stat = statPath(session.fs, '/', current);
				if (stat.ok) {
					if (stat.value.type !== 'directory') return { lines: [], error: `mkdir: ${errorText(session.lang, { code: 'ENOTDIR', path: current, message: '' })}` };
					continue;
				}
				const created = createOverlayDir(session.writable.baseFs, overlay, '/', current);
				if (!created.ok) return { lines: [], error: `mkdir: ${errorText(session.lang, created.error)}` };
				overlay = created.value;
			}
			return mutate('mkdir', session, { ok: true, value: overlay });
		}
		return mutate('mkdir', session, createOverlayDir(session.writable.baseFs, session.writable.overlay, session.cwd, rest[0]));
	});

	def('touch', 'Crear un archivo local vacío', 'Create an empty local file', ({ session, args }) => {
		if (args.length !== 1) return { lines: [], error: `touch: ${t(session.lang, 'uso: touch <archivo>', 'usage: touch <file>')}` };
		if (!session.writable) return mutate('touch', session, createOverlayFile(session.fs, emptyOverlay(), session.cwd, args[0]));
		const resolved = resolvePath(session.fs, session.cwd, args[0]);
		if (!resolved.ok) return { lines: [], error: `touch: ${errorText(session.lang, resolved.error)}` };
		const stat = statPath(session.fs, '/', resolved.value);
		if (stat.ok) {
			return stat.value.type === 'directory'
				? { lines: [], error: `touch: ${errorText(session.lang, { code: 'EISDIR', path: resolved.value, message: '' })}` }
				: { lines: [] };
		}
		return mutate('touch', session, createOverlayFile(session.writable.baseFs, session.writable.overlay, session.cwd, args[0]));
	});

	def('mv', 'Mover o renombrar un archivo local', 'Move or rename a local file', ({ session, args }) => {
		if (args.length !== 2) return { lines: [], error: `mv: ${t(session.lang, 'uso: mv <origen> <destino>', 'usage: mv <source> <dest>')}` };
		if (!session.writable) return mutate('mv', session, moveOverlayPath(session.fs, emptyOverlay(), session.cwd, args[0], args[1]));
		return mutate('mv', session, moveOverlayPath(session.writable.baseFs, session.writable.overlay, session.cwd, args[0], args[1]));
	});

	def('cp', 'Copiar archivos locales (-r para carpetas)', 'Copy local files (-r for directories)', ({ session, args }) => {
		const { flags, rest } = parseFlags(args);
		if (rest.length !== 2) return { lines: [], error: `cp: ${t(session.lang, 'uso: cp [-r] <origen> <destino>', 'usage: cp [-r] <source> <dest>')}` };
		if (!session.writable) return mutate('cp', session, copyOverlayPath(session.fs, emptyOverlay(), session.cwd, rest[0], rest[1], { recursive: true }));
		return mutate('cp', session, copyOverlayPath(session.writable.baseFs, session.writable.overlay, session.cwd, rest[0], rest[1], { recursive: flags.join('').includes('r') }));
	});

	def('rm', 'Borrar archivos locales (-r para carpetas)', 'Remove local files (-r for directories)', ({ session, args }) => {
		const { flags, rest } = parseFlags(args);
		if (rest.length !== 1) return { lines: [], error: `rm: ${t(session.lang, 'uso: rm [-r] <ruta>', 'usage: rm [-r] <path>')}` };
		if (!session.writable) return mutate('rm', session, removeOverlayPath(session.fs, emptyOverlay(), session.cwd, rest[0], { recursive: true }));
		return mutate('rm', session, removeOverlayPath(session.writable.baseFs, session.writable.overlay, session.cwd, rest[0], { recursive: flags.join('').includes('r') }));
	});

	def('reset-ws', 'Restablecer el workspace local (reset-ws --yes)', 'Reset the local workspace (reset-ws --yes)', ({ session, args }) => {
		if (!args.includes('--yes')) {
			return { lines: [], error: `reset-ws: ${t(session.lang, 'escribe reset-ws --yes para confirmar (borra tus cambios locales)', 'run reset-ws --yes to confirm (deletes your local changes)')}` };
		}
		if (!session.writable) return { lines: [], error: `reset-ws: ${t(session.lang, 'workspace de solo lectura en esta sesión', 'read-only workspace in this session')}` };
		applyOverlayMutation(session, emptyOverlay());
		return { lines: [t(session.lang, 'Workspace restablecido a los documentos originales.', 'Workspace reset to the original documents.')] };
	});

	def('fastfetch', 'Información profesional y del entorno virtual', 'Professional and virtual-environment info', ({ session }) => {
		const info = session.info();
		const l = session.lang;
		return {
			lines: [
				'manchax17@pink-noir (virtual)',
				'------------------------------',
				`${t(l, 'Nombre', 'Name')}:      ${info.name}`,
				`${t(l, 'Alias', 'Alias')}:       ${info.alias}`,
				`${t(l, 'Rol', 'Role')}:         ${info.role}`,
				`OS:          Pink Noir Web OS ${t(l, '(entorno virtual)', '(virtual environment)')}`,
				`${t(l, 'Shell', 'Shell')}:       bash ${t(l, '(simulada)', '(simulated)')}`,
				`${t(l, 'Sistema de archivos', 'File system')}: ${t(l, 'Virtual, solo lectura', 'Virtual, read-only')} (${home})`,
				`${t(l, 'Tema', 'Theme')}:        ${info.theme}`,
				`${t(l, 'Runtime', 'Runtime')}:    Web ${t(l, '(Astro, estatico)', '(Astro, static)')}`,
				`${t(l, 'Stack', 'Stack')}:       ${info.stack}`,
			],
			rich: { kind: 'fastfetch', info },
		};
	});

	return registry;
}

/** Register (or replace) a command without touching the interpreter. */
export function registerCommand(registry: CommandRegistry, definition: CommandDefinition): void {
	registry.set(definition.name, definition);
}

/* ---------------- Session ---------------- */

export function createTerminalSession(
	fs: VirtualFileSystem,
	options: {
		lang?: TerminalLang;
		info?: () => FastfetchInfo;
		registry?: CommandRegistry;
		/** W10: when present, mutation commands edit the local overlay. */
		writable?: { overlay: VfsOverlay; onChange: (overlay: VfsOverlay) => void };
	} = {},
): TerminalSession {
	const baseFs = options.writable ? fs : fs;
	const overlay = options.writable?.overlay ?? emptyOverlay();
	return {
		fs: options.writable ? buildEffectiveFileSystem(baseFs, overlay) : fs,
		lang: options.lang ?? 'es',
		cwd: fs.home,
		history: [],
		output: [],
		info: options.info ?? (() => FALLBACK_INFO),
		writable: options.writable
			? { baseFs, overlay, onChange: options.writable.onChange }
			: undefined,
	};
}

/** Apply a successful overlay mutation: swap overlay, rebuild the effective
 *  filesystem and notify the host (persist + cross-app sync). */
export function applyOverlayMutation(
	session: TerminalSession,
	next: VfsOverlay,
): void {
	if (!session.writable) return;
	session.writable = { ...session.writable, overlay: next };
	session.fs = buildEffectiveFileSystem(session.writable.baseFs, next);
	session.writable.onChange(next);
}

const pushOutput = (session: TerminalSession, lines: string[]) => {
	session.output.push(...lines);
	if (session.output.length > TERMINAL_LIMITS.maxOutputLines) {
		session.output.splice(0, session.output.length - TERMINAL_LIMITS.maxOutputLines);
	}
};

/* ---------------- Parsing ---------------- */

export interface ParsedCommand {
	name: string;
	args: string[];
}

/** Tokenize respecting single/double quotes. Returns an error string for
 *  unterminated quotes or unsupported operators (| > < & ; ` $(). */
export function parseCommandLine(
	raw: string,
	lang: TerminalLang,
): { ok: true; value: ParsedCommand | null } | { ok: false; error: string } {
	const unsupported = (ch: string): string =>
		t(lang, `sintaxis no soportada: ${ch}`, `unsupported syntax: ${ch}`);
	const tokens: string[] = [];
	let current = '';
	let inToken = false;
	let quote: '"' | "'" | null = null;
	for (let i = 0; i < raw.length; i++) {
		const ch = raw[i];
		if (quote === "'") {
			if (ch === "'") quote = null;
			else current += ch;
			continue;
		}
		if (quote === '"') {
			if (ch === '"') quote = null;
			else if (ch === '\\' && i + 1 < raw.length) current += raw[++i];
			else if (ch === '$' && raw[i + 1] === '(') return { ok: false, error: unsupported('$(') };
			else if (ch === '`') return { ok: false, error: unsupported('`') };
			else current += ch;
			continue;
		}
		if (ch === '"' || ch === "'") {
			quote = ch;
			inToken = true;
		} else if (ch === '\\' && i + 1 < raw.length) {
			current += raw[++i];
			inToken = true;
		} else if (ch === ' ' || ch === '\t') {
			if (inToken) tokens.push(current);
			current = '';
			inToken = false;
		} else if ('|><;&`'.includes(ch)) {
			return { ok: false, error: unsupported(ch) };
		} else if (ch === '$' && raw[i + 1] === '(') {
			return { ok: false, error: unsupported('$(') };
		} else {
			current += ch;
			inToken = true;
		}
	}
	if (quote === "'") return { ok: false, error: t(lang, 'comilla simple sin cerrar', 'unterminated single quote') };
	if (quote === '"') return { ok: false, error: t(lang, 'comilla doble sin cerrar', 'unterminated double quote') };
	if (inToken) tokens.push(current);
	if (!tokens.length) return { ok: true, value: null };
	return { ok: true, value: { name: tokens[0], args: tokens.slice(1) } };
}

/* ---------------- Execution ---------------- */

export interface ExecuteResult {
	/** Echo line rendered by the host UI (prompt + raw input). */
	echo: string;
	lines: string[];
	error?: string;
	clear?: boolean;
	rich?: FastfetchRichOutput;
}

export function promptFor(session: TerminalSession): string {
	return `manchax17@pink-noir:${homeDisplay(session, session.cwd)}$`;
}

export function executeCommand(
	session: TerminalSession,
	registry: CommandRegistry,
	rawInput: string,
): ExecuteResult {
	const raw = rawInput.slice(0, TERMINAL_LIMITS.maxInputLength);
	const echo = `${promptFor(session)} ${raw}`;
	const parsed = parseCommandLine(raw, session.lang);
	if (!parsed.ok) {
		pushOutput(session, [parsed.error]);
		return { echo, lines: [], error: parsed.error };
	}
	if (!parsed.value) return { echo, lines: [] };
	const { name, args } = parsed.value;

	if (session.history[session.history.length - 1] !== raw) {
		session.history.push(raw);
		if (session.history.length > TERMINAL_LIMITS.maxHistory) {
			session.history.splice(0, session.history.length - TERMINAL_LIMITS.maxHistory);
		}
	}

	const command = registry.get(name);
	if (!command) {
		const error = `${name}: ${t(session.lang, 'comando no encontrado (prueba help)', 'command not found (try help)')}`;
		pushOutput(session, [error]);
		return { echo, lines: [], error };
	}

	const result = command.handler({ session, args });
	if (result.clear) {
		session.output = [];
		return { echo, lines: [], clear: true, error: result.error };
	}
	pushOutput(session, result.lines);
	if (result.error) pushOutput(session, [result.error]);
	return { echo, lines: result.lines, error: result.error, rich: result.rich };
}

/* ---------------- Completion ---------------- */

/** Complete the last token: command names first, then VFS paths.
 *  Returns the completed input, or the original when nothing matches. */
export function completeInput(session: TerminalSession, registry: CommandRegistry, input: string): string {
	const hasSpace = /\s/.test(input);
	if (!hasSpace) {
		const matches = [...registry.keys()].filter(name => name.startsWith(input) && input.length > 0);
		if (matches.length === 1) return `${matches[0]} `;
		if (matches.length > 1) {
			let prefix = matches[0];
			for (const m of matches) while (!m.startsWith(prefix)) prefix = prefix.slice(0, -1);
			return prefix.length > input.length ? prefix : input;
		}
		return input;
	}
	const lastSpace = Math.max(input.lastIndexOf(' '), input.lastIndexOf('\t'));
	const head = input.slice(0, lastSpace + 1);
	const partial = input.slice(lastSpace + 1);
	const slash = partial.lastIndexOf('/');
	const dirPart = slash >= 0 ? partial.slice(0, slash + 1) : '';
	const basePart = slash >= 0 ? partial.slice(slash + 1) : partial;
	const dirToList = dirPart ? dirPart : '.';
	const listed = listDirectory(session.fs, session.cwd, dirToList);
	if (!listed.ok) return input;
	const matches = listed.value.filter(node => node.name.startsWith(basePart));
	if (matches.length !== 1) return input;
	const only = matches[0];
	return `${head}${dirPart}${only.name}${only.type === 'directory' ? '/' : ' '}`;
}
