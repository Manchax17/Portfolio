import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';

// Serve only the built pages and assets used by these tests, on an ephemeral loopback port.
export async function openBrowser(t, dist = resolve(process.env.BOOKS_DIST || 'dist')) {
	const types = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', webp: 'image/webp' };
	const server = createServer(async (req, res) => {
		let { pathname } = new URL(req.url, 'http://localhost');
		if (/^\/experiments\/interactive-books(?:\/en)?\/?$/.test(pathname)) {
			pathname = pathname.replace(/\/?$/, '/index.html');
		} else if (!/^\/(?:_astro|projects)\/[\w.-]+\.(?:css|js|webp)$/.test(pathname)) {
			return res.writeHead(404).end();
		}
		try {
			const data = await readFile(join(dist, pathname));
			res.writeHead(200, { 'Content-Type': types[pathname.split('.').at(-1)] }).end(data);
		} catch {
			res.writeHead(404).end();
		}
	});
	server.listen(0, '127.0.0.1');
	await once(server, 'listening');
	const url = `http://127.0.0.1:${server.address().port}/experiments/interactive-books`;
	const profile = await mkdtemp(join(tmpdir(), 'books-profile-'));
	const chrome = spawn('google-chrome-stable', [
		'--headless', '--disable-background-networking', '--no-first-run', '--disable-sync',
		'--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
	]);
	t.after(async () => {
		server.close();
		if (chrome.exitCode === null && !chrome.signalCode) {
			const closed = once(chrome, 'close');
			chrome.kill();
			await closed;
		}
		await rm(profile, { recursive: true, force: true, maxRetries: 3 });
	});
	const lines = createInterface({ input: chrome.stderr });
	let port;
	for await (const line of lines) {
		port = line.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/)?.[1];
		if (port) break;
	}
	if (!port) throw new Error('Chrome did not expose a DevTools endpoint');
	const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
	const socket = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl);
	await once(socket, 'open');
	let id = 0;
	const waiting = new Map();
	socket.onmessage = ({ data }) => {
		const { id, method, error, result } = JSON.parse(data);
		const key = id ?? method;
		const pending = waiting.get(key);
		if (pending) {
			waiting.delete(key);
			if (error) pending.reject(new Error(error.message));
			else pending.resolve(result);
		}
	};
	const wait = key => new Promise((resolve, reject) => waiting.set(key, { resolve, reject }));
	function send(method, params = {}) {
		const result = wait(++id);
		socket.send(JSON.stringify({ id, method, params }));
		return result;
	}
	await send('Page.enable');
	async function evaluate(expression) {
		const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
		if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || expression);
		return response.result.value;
	}
	async function navigate(suffix = '') {
		// Separate documents even when only the fragment differs from the preceding case.
		for (const target of ['about:blank', url + suffix]) {
			const loaded = wait('Page.loadEventFired');
			await send('Page.navigate', { url: target });
			await loaded;
		}
	}
	async function viewport(width, height = 960) {
		await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
	}
	let evidence;
	async function capture(name) {
		if (!process.env.BOOKS_EVIDENCE) return;
		if (!evidence) {
			evidence = await mkdtemp(join(tmpdir(), 'books-evidence-'));
			t.diagnostic(evidence);
		}
		const { data } = await send('Page.captureScreenshot');
		await writeFile(join(evidence, name + '.png'), Buffer.from(data, 'base64'));
	}
	return { send, evaluate, navigate, viewport, capture, wait };
}
