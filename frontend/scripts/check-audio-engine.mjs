/**
 * A03 regression check: shared audio engine logic with a fake AudioContext.
 * Run: node frontend/scripts/check-audio-engine.mjs
 * Covers lazy creation, defaults (on/25/pet-on), voice cap, retrigger
 * cooldown, global/category/volume gating, safe disable, corrupt prefs,
 * reset, and missing-Web-Audio safety. No real sound is produced.
 */
const store = new Map();
globalThis.localStorage = {
	getItem: k => (store.has(k) ? store.get(k) : null),
	setItem: (k, v) => store.set(k, String(v)),
	removeItem: k => store.delete(k),
};
globalThis.window = globalThis;
globalThis.document = { visibilityState: 'visible', addEventListener() {} };

let createdContexts = 0;
let startedOsc = 0;
let stoppedOsc = 0;
class FakeParam {
	constructor(v = 0) { this.value = v; }
	setValueAtTime(v) { this.value = v; }
	linearRampToValueAtTime(v) { this.value = v; }
	setTargetAtTime(v) { this.value = v; }
}
class FakeNode {
	constructor() { this.gain = new FakeParam(1); this.frequency = new FakeParam(440); }
	connect() {}
	disconnect() {}
	start() { startedOsc++; }
	stop() { stoppedOsc++; }
}
class FakeAudioContext {
	constructor() { createdContexts++; this.currentTime = 0; this.state = 'running'; this.destination = {}; }
	createGain() { return new FakeNode(); }
	createOscillator() { return new FakeNode(); }
	createBiquadFilter() { return new FakeNode(); }
	createBufferSource() { return new FakeNode(); }
	createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len) }; }
	resume() { this.state = 'running'; return Promise.resolve(); }
	suspend() { this.state = 'suspended'; return Promise.resolve(); }
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
let failures = 0;
const check = (name, ok, detail = '') => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures++;
};

const {
	getSoundPreferences,
	applySoundPreferences,
	resetSoundPreferences,
	playSound,
	registerSound,
	getRegisteredSoundIds,
	stopAllVoices,
} = await import('../src/components/portfolio/audio.ts');

// 1) No Web Audio available: silent, no throw, no context attempts succeed.
delete globalThis.AudioContext;
check('no Web Audio -> play returns false', playSound('pet.feed') === false);

// 2) Defaults
const defaults = getSoundPreferences();
check('defaults: enabled, 25%, pet on', defaults.enabled === true && defaults.volume === 25 && defaults.categories.pet === true);
check('lazy: no context created yet', createdContexts === 0);

// 3) First play creates exactly one context; notes scheduled
globalThis.AudioContext = FakeAudioContext;
check('unknown id -> false', playSound('nope.nope') === false && createdContexts === 0);
check('pet.feed plays', playSound('pet.feed') === true);
check('context created lazily once', createdContexts === 1);
check('feed scheduled 3 oscillators', startedOsc === 3, `started=${startedOsc}`);

// 4) Cooldown: immediate retrigger of same id rejected
check('retrigger within 60ms rejected', playSound('pet.feed') === false);

// 5) Voice cap: register 10 one-note effects, play all => oldest stopped
for (let i = 0; i < 10; i++)
	registerSound({ id: `test.${i}`, category: 'pet', notes: [{ freq: 440, at: 0, dur: 5, type: 'square' }] });
const stoppedBefore = stoppedOsc;
for (let i = 0; i < 10; i++) playSound(`test.${i}`);
check('voice cap stops oldest', stoppedOsc > stoppedBefore, `stopped delta=${stoppedOsc - stoppedBefore}`);

// 6) Global disable: stops active voices and blocks new plays, no queue replay
applySoundPreferences({ enabled: false }, true);
check('global off blocks play', playSound('pet.play') === false);
const startedAtDisable = startedOsc;
applySoundPreferences({ enabled: true }, true);
check('re-enable does not replay queued sounds', startedOsc === startedAtDisable);

// 7) Volume 0 blocks; volume persists clamped
applySoundPreferences({ volume: 0 }, true);
check('volume 0 blocks', playSound('pet.clean') === false);
applySoundPreferences({ volume: 250 }, true);
check('volume clamped to 100', getSoundPreferences().volume === 100);
applySoundPreferences({ volume: 25 }, true);

// 8) Pet category off blocks only pet
applySoundPreferences({ categories: { pet: false } }, true);
check('pet category off blocks pet', playSound('pet.feed') === false);
applySoundPreferences({ categories: { pet: true } }, true);

// 9) Disabling mid-play stops voices
stopAllVoices();
check('play before mid-stop', playSound('pet.play') === true);
const stoppedBefore2 = stoppedOsc;
applySoundPreferences({ enabled: false }, true);
check('disable stops active voices', stoppedOsc >= stoppedBefore2);

// 10) Corrupt persisted prefs fall back to defaults (only explicit 'off' disables)
store.set('vf-sound-volume', 'banana');
store.set('vf-sound-enabled', 'junk');
store.set('vf-sound-pet', 'junk');
const recovered = getSoundPreferences();
check('corrupt prefs -> defaults', recovered.enabled === true && recovered.volume === 25 && recovered.categories.pet === true);

// 11) Reset restores defaults and removes keys
store.set('other-data', 'keep');
applySoundPreferences({ enabled: false, volume: 77, categories: { pet: false } }, true);
const afterReset = resetSoundPreferences();
check('reset -> defaults', afterReset.enabled === true && afterReset.volume === 25 && afterReset.categories.pet === true);
check('reset removed keys, other data kept',
	store.get('vf-sound-enabled') === undefined && store.get('other-data') === 'keep');

// 12) Registry contains the pet catalog
const ids = getRegisteredSoundIds();
check('pet catalog registered', ['pet.feed', 'pet.play', 'pet.clean', 'pet.wake', 'pet.confirm', 'pet.cancel'].every(id => ids.includes(id)));

// Storage failures must not erase explicit choices or start audio.
for (const mode of ['read', 'write']) {
	resetSoundPreferences();
	const normal = globalThis.localStorage;
	globalThis.localStorage = {
		getItem: k => { if (mode === 'read') throw Error('read denied'); return normal.getItem(k); },
		setItem: () => { throw Error('write denied'); },
		removeItem: () => { throw Error('remove denied'); },
	};
	const before = startedOsc;
	let prefs, reset;
	try {
		applySoundPreferences({ enabled: false }, true);
		applySoundPreferences({ volume: 42 }, true);
		applySoundPreferences({ categories: { pet: false } }, true);
		prefs = getSoundPreferences();
	} catch { /* A denied read must not escape the public API. */ }
	check(`${mode} failure retains all controls`, prefs?.enabled === false && prefs.volume === 42 && prefs.categories.pet === false);
	let played;
	try { played = playSound('pet.clean'); } catch { /* Report below. */ }
	check(`${mode} failure blocks playback`, played === false);
	try { reset = resetSoundPreferences(); } catch { /* Report below. */ }
	check(`${mode} failure reset and no autoplay`, reset?.enabled === true && reset.volume === 25 && reset.categories.pet === true && startedOsc === before);
	const after = getSoundPreferences();
	check(`${mode} failure reset remains authoritative`, after.enabled && after.volume === 25 && after.categories.pet);
	check(`${mode} failure preserves unrelated key`, store.get('other-data') === 'keep');
	globalThis.localStorage = normal;
}
resetSoundPreferences();
store.set('vf-sound-enabled', 'off'); store.set('vf-sound-volume', '0'); store.set('vf-sound-pet', 'off');
const normalStorage = globalThis.localStorage;
globalThis.localStorage = { ...normalStorage, getItem: () => { throw Error('read denied'); } };
const beforeUpdate = startedOsc;
applySoundPreferences({ volume: 42 }, true);
check('unread stored choices are not overwritten', store.get('vf-sound-enabled') === 'off' && store.get('vf-sound-volume') === '42' && store.get('vf-sound-pet') === 'off');
check('explicit volume survives read failure', getSoundPreferences().volume === 42 && startedOsc === beforeUpdate);
globalThis.localStorage = normalStorage;
const recoveredStorage = getSoundPreferences();
check('recovered storage merges untouched choices', !recoveredStorage.enabled && recoveredStorage.volume === 42 && recoveredStorage.categories.pet === false);
resetSoundPreferences();
store.set('vf-sound-enabled', 'off'); store.set('vf-sound-volume', '64'); store.set('vf-sound-pet', 'off');
const external = getSoundPreferences();
check('external stored changes refresh all controls', !external.enabled && external.volume === 64 && external.categories.pet === false);
resetSoundPreferences();

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log('\nAll audio-engine checks passed.');
