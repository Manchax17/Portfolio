/**
 * C02 check: portrait manifest + frame selection (codec-assets.ts) and the
 * incorporated WebP resources in frontend/public/codec/.
 * Run: node frontend/scripts/check-codec-portraits.mjs (no browser needed)
 * Covers: 9 approved frames exist, WebP magic, <30KB, 320x400 (VP8X parse),
 * manifest coverage/fallbacks, deterministic frame selection (idle/blink/
 * talk alternation/smile/reduced-motion).
 */
import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const {
	PORTRAIT_ASSETS,
	PORTRAIT_WIDTH,
	PORTRAIT_HEIGHT,
	portraitUrl,
	allPortraitUrls,
	selectPortraitFrame,
} = await import('../src/components/portfolio/virtual-desktop/codec-assets.ts');

let failures = 0;
const check = (name, ok, detail = '') => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures++;
};

const pubDir = join(dirname(fileURLToPath(import.meta.url)), '../public');
const expected = [
	'manchax17-idle.webp', 'manchax17-talk-01.webp', 'manchax17-talk-02.webp', 'manchax17-blink.webp', 'manchax17-smile.webp',
	'unknown-idle.webp', 'unknown-talk-01.webp', 'unknown-talk-02.webp', 'unknown-blink.webp',
];
function webpSize(buf) {
	// VP8X: width-1/height-1 as 24-bit LE at offsets 24/27.
	if (buf.toString('ascii', 12, 16) === 'VP8X') {
		return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
	}
	return null;
}
for (const name of expected) {
	const path = join(pubDir, 'codec', name);
	const exists = existsSync(path);
	check(`exists ${name}`, exists);
	if (!exists) continue;
	const buf = readFileSync(path);
	const size = statSync(path).size;
	check(`${name} is WebP`, buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP');
	check(`${name} <30KB`, size < 30 * 1024, `${size}B`);
	const dims = webpSize(buf);
	check(`${name} is 320x400`, dims !== null && dims[0] === PORTRAIT_WIDTH && dims[1] === PORTRAIT_HEIGHT, dims ? dims.join('x') : 'no VP8X');
}

check('manifest covers 9 urls', allPortraitUrls().length === 9, `${allPortraitUrls().length}`);
check('manifest paths match public files', allPortraitUrls().every(url => existsSync(join(pubDir, url))));
check('unknown smile falls back to idle', portraitUrl('unknown', 'smile') === '/codec/unknown-idle.webp');
check('manchax17 smile resolves', portraitUrl('manchax17', 'smile') === '/codec/manchax17-smile.webp');

// Frame selection (deterministic)
const at = (character, elapsedMs, writing = false, reducedMotion = false) =>
	selectPortraitFrame(character, { writing, elapsedMs, reducedMotion });
check('idle at start', at('manchax17', 0) === 'idle');
check('blink window near period end', at('manchax17', 3550) === 'blink' && at('unknown', 3550) === 'blink');
check('smile window manchax17 only', at('manchax17', 8600) === 'smile' && at('unknown', 8600) === 'idle');
check('writing alternates talk frames', at('manchax17', 0, true) === 'talk-01' && at('manchax17', 170, true) === 'talk-02' && at('manchax17', 340, true) === 'talk-01');
check('writing beats blink/smile', at('manchax17', 8600, true) !== 'idle');
check('reduced motion always idle', at('manchax17', 8600, true, true) === 'idle' && at('unknown', 3550, false, true) === 'idle');
check('negative elapsed clamped', at('manchax17', -500) === 'idle');

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
