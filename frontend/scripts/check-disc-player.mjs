/**
 * A04 check: Disc Player pure state logic (disc-player.ts).
 * Run: node frontend/scripts/check-disc-player.mjs  (no browser needed)
 * Exits 1 on failure. Covers catalog, initial paused state, navigation,
 * selection, seek clamping, simulated end-of-disc advance, formatting,
 * and corrupt-storage recovery (playing is never restored).
 */
const {
	DISCS,
	createDiscPlayerState,
	parseDiscPlayer,
	serializeDiscPlayer,
	currentDisc,
	selectDisc,
	nextDisc,
	previousDisc,
	seekDisc,
	tickDiscPlayer,
	formatDiscTime,
} = await import('../src/components/portfolio/disc-player.ts');

let failures = 0;
const check = (name, ok, detail = '') => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures++;
};

// Catalog (owner-approved)
check('catalog has 4 discs', DISCS.length === 4);
check('catalog titles', DISCS.map(d => d.title).join('|') === 'Pink Horizon|Midnight Terminal|Sakura Memories|Noir Desktop');
check('catalog ids', DISCS.map(d => d.id).join('|') === 'pink-horizon|midnight-terminal|sakura-memories|noir-desktop');
check('all durations positive', DISCS.every(d => d.durationSec > 0));

// Initial state: paused, first disc, position 0 (no autoplay)
const s0 = createDiscPlayerState();
check('initial paused', s0.playing === false);
check('initial disc 0 position 0', s0.discIndex === 0 && s0.positionSec === 0);
check('currentDisc is Pink Horizon', currentDisc(s0).title === 'Pink Horizon');

// Navigation wraps and resets position, keeps playing flag as-is
const s1 = nextDisc({ ...s0, positionSec: 42 });
check('next advances + resets position', s1.discIndex === 1 && s1.positionSec === 0);
const sWrap = nextDisc({ ...s0, discIndex: 3 });
check('next wraps to first', sWrap.discIndex === 0);
const sPrev = previousDisc(s0);
check('previous wraps to last', sPrev.discIndex === 3 && sPrev.positionSec === 0);
const sSel = selectDisc({ ...s0, positionSec: 9 }, 2);
check('select disc resets position', sSel.discIndex === 2 && sSel.positionSec === 0);
check('select clamps out-of-range', selectDisc(s0, 99).discIndex === 3 && selectDisc(s0, -5).discIndex === 0);

// Seek clamps to [0, duration]
check('seek clamps high', seekDisc(s0, 99999).positionSec === DISCS[0].durationSec);
check('seek clamps low', seekDisc(s0, -10).positionSec === 0);
check('seek sets position', seekDisc(s0, 61).positionSec === 61);

// Tick: paused no-op; playing advances; end advances disc (wrapping)
const pausedTick = tickDiscPlayer(s0, 10);
check('tick paused is no-op', pausedTick.state.positionSec === 0 && pausedTick.ended === false);
const playing = { ...s0, playing: true };
const t1 = tickDiscPlayer(playing, 30);
check('tick playing advances', t1.state.positionSec === 30 && t1.ended === false);
const tEnd = tickDiscPlayer({ ...playing, positionSec: DISCS[0].durationSec - 1 }, 5);
check('tick at end advances disc', tEnd.ended === true && tEnd.state.discIndex === 1 && tEnd.state.positionSec === 0);
check('tick at end keeps playing', tEnd.state.playing === true);
const tWrap = tickDiscPlayer({ ...playing, discIndex: 3, positionSec: DISCS[3].durationSec - 1 }, 5);
check('tick at last disc wraps', tWrap.ended === true && tWrap.state.discIndex === 0);

// Formatting
check('format 0', formatDiscTime(0) === '0:00');
check('format 65', formatDiscTime(65) === '1:05');
check('format 204', formatDiscTime(204) === '3:24');
check('format negative/NaN safe', formatDiscTime(-3) === '0:00' && formatDiscTime(NaN) === '0:00');

// Persistence: round-trip restores selection+position, never playing
const saved = serializeDiscPlayer({ v: 1, discIndex: 2, positionSec: 77, playing: true });
const restored = parseDiscPlayer(saved);
check('round-trip selection+position', restored.discIndex === 2 && restored.positionSec === 77);
check('round-trip never playing', restored.playing === false);
check('serialize omits playing', !saved.includes('playing'));

// Corrupt data falls back safely
for (const raw of [null, '', 'not-json', '{}', '{"v":2,"discIndex":1}', '{"v":1,"discIndex":"x","positionSec":"y"}', '{"v":1,"discIndex":99,"positionSec":99999}']) {
	const p = parseDiscPlayer(raw);
	check(`corrupt safe: ${JSON.stringify(raw)?.slice(0, 40)}`, p.playing === false && p.discIndex >= 0 && p.discIndex <= 3 &&
		p.positionSec >= 0 && p.positionSec <= DISCS[p.discIndex].durationSec);
}
check('corrupt index clamps', parseDiscPlayer('{"v":1,"discIndex":99,"positionSec":99999}').discIndex === 3);

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
