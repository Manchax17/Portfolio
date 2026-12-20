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
const documentListeners = new Map();
globalThis.document = { visibilityState: 'visible', addEventListener: (name, fn) => documentListeners.set(name, fn) };
const windowListeners = new Map();
const captureListeners = new Map();
globalThis.addEventListener = (name, fn, capture) => (capture ? captureListeners : windowListeners).set(name, fn);
Object.defineProperty(globalThis, 'navigator', { value: { userActivation: { isActive: true } }, configurable: true });

let initialContextState = 'running';
let createdContexts = 0;
let startedOsc = 0;
let stoppedOsc = 0;
let context;
const gains = [];
class FakeParam {
	constructor(v = 0) { this.value = v; }
	setValueAtTime(v) { this.value = v; }
	linearRampToValueAtTime(v) { this.value = v; }
	setTargetAtTime(v) { this.value = v; }
}
class FakeNode {
	constructor() { this.gain = new FakeParam(1); this.frequency = new FakeParam(440); }
	connect() {}
	disconnect() { this.disconnected = true; }
	start() { startedOsc++; }
	stop() { stoppedOsc++; }
}
class FakeAudioContext {
	constructor() { createdContexts++; context = this; this.currentTime = 0; this.state = initialContextState; this.destination = {}; }
	createGain() { const gain = new FakeNode(); gains.push(gain); return gain; }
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
	playSound: rawPlaySound,
	registerSound,
	getRegisteredSoundIds,
	stopAllVoices,
	initAudioEngine,
} = await import('../src/components/portfolio/audio.ts');

// Exercise public playback inside the same trusted capture/bubble dispatch.
const withGesture = fn => {
	const event = { isTrusted: true, eventPhase: 1 };
	captureListeners.get('click')(event);
	try { return fn(); }
	finally {
		event.eventPhase = 3;
		windowListeners.get('click')?.(event);
		event.eventPhase = 0;
	}
};
initAudioEngine();
const playSound = id => withGesture(() => rawPlaySound(id));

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
check('disable stops active voices', stoppedOsc > stoppedBefore2);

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

// Suspended contexts must never queue effects while resume is pending or rejected.
let resolveResume;
context.state = 'suspended';
context.resume = () => new Promise(resolve => { resolveResume = () => { context.state = 'running'; resolve(); }; });
const beforePending = startedOsc;
check('pending resume rejects current effect', playSound('pet.wake') === false && startedOsc === beforePending);
check('repeated pending action is not queued', playSound('pet.wake') === false && startedOsc === beforePending);
applySoundPreferences({ enabled: false });
applySoundPreferences({ enabled: true });
resolveResume();
await Promise.resolve();
check('resume after re-enable never replays', startedOsc === beforePending);
initAudioEngine();
document.visibilityState = 'hidden';
documentListeners.get('visibilitychange')();
check('hidden document blocks playback', playSound('pet.wake') === false && startedOsc === beforePending);
document.visibilityState = 'visible';
documentListeners.get('visibilitychange')();
check('visibility restoration never replays', startedOsc === beforePending);
context.state = 'suspended';
context.resume = () => Promise.reject(Error('denied'));
check('rejected resume rejects current effect', playSound('pet.confirm') === false && startedOsc === beforePending);
await Promise.resolve();
context.state = 'running';
check('rejected resume never replays on recovery', startedOsc === beforePending);

// Each voice gain must be disconnected immediately on stop and eviction.
stopAllVoices();
const beforeVoiceGain = gains.length;
check('new effect plays after recovery', playSound('pet.cancel') === true);
const voiceGain = gains[beforeVoiceGain];
const beforeStop = stoppedOsc;
stopAllVoices();
check('explicit stop immediately stops active notes', stoppedOsc > beforeStop);
check('explicit stop disconnects voice gain', voiceGain.disconnected === true);
const evictionGains = [];
for (let i = 0; i < 9; i++) {
	registerSound({ id: `evict.${i}`, category: 'pet', notes: [{ freq: 440, at: 0, dur: 5, type: 'square' }] });
	evictionGains.push(gains.length);
	playSound(`evict.${i}`);
}
check('eviction disconnects oldest voice gain', gains[evictionGains[0]].disconnected === true);
stopAllVoices();
registerSound({ id: 'natural.end', category: 'pet', notes: [{ freq: 440, at: 0, dur: 0.01, type: 'square' }] });
const naturalGainIndex = gains.length;
check('short effect plays', playSound('natural.end') === true);
await sleep(120);
check('finished effect disconnects voice gain', gains[naturalGainIndex].disconnected === true);

// A newly created suspended context can complete the first valid gesture once.
initialContextState = 'suspended';
const fresh = await import('../src/components/portfolio/audio.ts?first-gesture');
fresh.initAudioEngine();
let resumes = [];
FakeAudioContext.prototype.resume = function () {
	return new Promise((resolve, reject) => resumes.push({
		resolve: () => { this.state = 'running'; resolve(); }, reject,
	}));
};
const beforeFirst = startedOsc;
withGesture(() => fresh.playSound('pet.wake'));
check('first suspended gesture waits without scheduling', startedOsc === beforeFirst && resumes.length === 1);
resumes.shift().resolve();
await Promise.resolve();
check('first suspended gesture plays once on successful resume', startedOsc === beforeFirst + 2);
await Promise.resolve();
check('first gesture does not replay twice', startedOsc === beforeFirst + 2);
fresh.stopAllVoices();

// Only the latest still-valid gesture may complete a pending resume.
context.state = 'suspended';
let before = startedOsc;
withGesture(() => fresh.playSound('pet.confirm'));
withGesture(() => fresh.playSound('pet.cancel'));
check('pending gestures schedule no notes', startedOsc === before);
resumes.shift().resolve();
await Promise.resolve();
check('superseded gesture never plays', startedOsc === before);
resumes.shift().resolve();
await Promise.resolve();
check('latest gesture plays once', startedOsc === before + 2);
fresh.stopAllVoices();

context.state = 'suspended';
before = startedOsc;
withGesture(() => fresh.playSound('pet.feed'));
fresh.applySoundPreferences({ enabled: false });
fresh.applySoundPreferences({ enabled: true });
resumes.shift().resolve();
await Promise.resolve();
check('disable then enable invalidates pending gesture', startedOsc === before);

context.state = 'suspended';
withGesture(() => fresh.playSound('pet.feed'));
fresh.initAudioEngine();
document.visibilityState = 'hidden';
documentListeners.get('visibilitychange')();
document.visibilityState = 'visible';
resumes.shift().resolve();
await Promise.resolve();
check('hide then show invalidates pending gesture', startedOsc === before);

context.state = 'suspended';
withGesture(() => fresh.playSound('pet.feed'));
captureListeners.get('pointerdown')?.({ isTrusted: true });
resumes.shift().resolve();
await Promise.resolve();
check('new unrelated gesture invalidates pending effect', startedOsc === before);

fresh.registerSound({ id: 'test.expired', category: 'pet', notes: [{ freq: 440, at: 0, dur: 0.01, type: 'square' }] });
context.state = 'suspended';
withGesture(() => fresh.playSound('test.expired'));
navigator.userActivation.isActive = false;
resumes.shift().resolve();
await Promise.resolve();
check('expired gesture never plays on late resume', startedOsc === before);
navigator.userActivation.isActive = true;

fresh.registerSound({ id: 'test.reject', category: 'pet', notes: [{ freq: 440, at: 0, dur: 0.01, type: 'square' }] });
context.state = 'suspended';
withGesture(() => fresh.playSound('test.reject'));
resumes.shift().reject(Error('denied'));
await Promise.resolve();
context.state = 'running';
check('rejected first gesture never plays on later recovery', startedOsc === before);

// A trusted handler must work without the optional UserActivation API.
Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });
const fallback = await import('../src/components/portfolio/audio.ts?no-user-activation');
fallback.initAudioEngine();
const beforeFallback = startedOsc;
check('no activation API causes no autoplay', startedOsc === beforeFallback);
check('public playback without activation API rejects absent gesture', fallback.playSound('pet.feed') === false && startedOsc === beforeFallback && resumes.length === 0);
captureListeners.get('click')({ isTrusted: false });
check('public playback without activation API rejects synthetic gesture', fallback.playSound('pet.feed') === false && startedOsc === beforeFallback && resumes.length === 0);
windowListeners.get('petaction')({ detail: { action: 'feed' } });
check('untrusted pet event cannot start audio', startedOsc === beforeFallback && resumes.length === 0);
withGesture(() => windowListeners.get('petaction')({ detail: { action: 'feed' } }));
check('trusted first gesture without activation API waits for resume', startedOsc === beforeFallback && resumes.length === 1);
resumes.shift()?.resolve();
await Promise.resolve();
check('trusted first gesture without activation API plays exactly one effect', startedOsc === beforeFallback + 3);
await Promise.resolve();
check('fallback does not replay first effect', startedOsc === beforeFallback + 3);
fallback.stopAllVoices();
const afterFallback = startedOsc;
const gesture = action => withGesture(() => windowListeners.get('petaction')({ detail: { action } }));
fallback.applySoundPreferences({ enabled: false });
gesture('play');
check('fallback respects disabled control', startedOsc === afterFallback && resumes.length === 0);
fallback.applySoundPreferences({ enabled: true });
context.state = 'suspended';
gesture('play');
check('fallback pending resume schedules nothing', startedOsc === afterFallback);
fallback.applySoundPreferences({ volume: 0 });
fallback.applySoundPreferences({ volume: 25 });
resumes.shift().resolve();
await Promise.resolve();
check('fallback invalidation prevents stale replay', startedOsc === afterFallback);
context.state = 'suspended';
gesture('clean');
resumes.shift().reject(Error('denied'));
await Promise.resolve();
context.state = 'running';
check('fallback rejected resume never replays', startedOsc === afterFallback);
captureListeners.get('click')({ isTrusted: false });
windowListeners.get('petaction')({ detail: { action: 'clean' } });
check('fallback rejects synthetic gesture', startedOsc === afterFallback);
// Reproduce category isolation, externally changed volume, and node failures.
const probe = await import('../src/components/portfolio/audio.ts?advisories');
initialContextState = 'running';
Object.defineProperty(globalThis, 'navigator', { value: { userActivation: { isActive: true } }, configurable: true });
probe.initAudioEngine();
probe.resetSoundPreferences();
probe.registerSound({ id: 'probe.pet', category: 'pet', notes: [{ freq: 440, at: 0, dur: 5, type: 'square' }] });
probe.registerSound({ id: 'probe.desktop', category: 'desktop', notes: [{ freq: 440, at: 0, dur: 5, type: 'square' }] });
const masterIndex = gains.length;
withGesture(() => probe.playSound('probe.pet'));
const petGain = gains[masterIndex + 1];
withGesture(() => probe.playSound('probe.desktop'));
const desktopGain = gains[masterIndex + 3];
probe.applySoundPreferences({ categories: { pet: false } });
check('category disable stops only its active voices', petGain.disconnected === true && !desktopGain.disconnected);
store.set('vf-sound-volume', '80');
probe.getSoundPreferences();
check('external volume refresh updates master gain', gains[masterIndex].gain.value === 0.48);
probe.stopAllVoices();
probe.applySoundPreferences({ categories: { desktop: false } });
check('reset restores all category defaults', probe.resetSoundPreferences().categories.desktop !== false);

const originalCreateOscillator = context.createOscillator;
let createdSources = [];
context.createOscillator = () => {
	const source = originalCreateOscillator.call(context);
	createdSources.push(source);
	if (createdSources.length === 2) source.stop = () => { throw Error('stop scheduling failed'); };
	return source;
};
probe.registerSound({ id: 'probe.failure', category: 'pet', notes: [
	{ freq: 440, at: 0, dur: 5, type: 'square' },
	{ freq: 550, at: 0, dur: 5, type: 'square' },
] });
let failureResult;
try { failureResult = withGesture(() => probe.playSound('probe.failure')); } catch { failureResult = 'threw'; }
check('node operation failure is contained', failureResult === false);
check('node operation failure cleans prior started source', createdSources[0]?.disconnected === true);
context.createOscillator = originalCreateOscillator;
probe.stopAllVoices();

// Public playback must reject calls outside an active interaction.
navigator.userActivation.isActive = false;
probe.registerSound({ id: 'probe.gesture', category: 'desktop', notes: [{ freq: 440, at: 0, dur: 5, type: 'square' }] });
const gestureBefore = startedOsc;
const ungated = probe.playSound('probe.gesture');
check('public playback rejects inactive gesture', ungated === false && startedOsc === gestureBefore);
navigator.userActivation.isActive = true;
check('public playback accepts active gesture', withGesture(() => probe.playSound('probe.gesture')) === true && startedOsc === gestureBefore + 1);
probe.stopAllVoices();

// A failed noise buffer initialization must not poison the next attempt.
const originalCreateBuffer = context.createBuffer;
let bufferAttempts = 0;
context.createBuffer = () => {
	bufferAttempts++;
	return { getChannelData: () => {
		if (bufferAttempts === 1) throw Error('buffer access failed');
		return new Float32Array(32);
	} };
};
probe.registerSound({ id: 'probe.noise', category: 'pet', notes: [{ freq: 0, at: 0, dur: 0.01, type: 'noise' }] });
check('noise buffer initialization failure is contained', withGesture(() => probe.playSound('probe.noise')) === false);
check('noise buffer initialization retries', withGesture(() => probe.playSound('probe.noise')) === true && bufferAttempts === 2);
context.createBuffer = originalCreateBuffer;
probe.stopAllVoices();

// Visibility handling must contain synchronous Web Audio failures.
probe.initAudioEngine();
navigator.userActivation.isActive = false;
probe.registerSound({ id: 'probe.inactive-trusted', category: 'desktop', notes: [{ freq: 440, at: 0, dur: 1, type: 'square' }] });
const beforeInactiveTrusted = startedOsc;
check('available activation API rejects inactive trusted event', withGesture(() => probe.playSound('probe.inactive-trusted')) === false && startedOsc === beforeInactiveTrusted);
navigator.userActivation.isActive = true;
context.state = 'running';
const originalSuspend = context.suspend;
context.suspend = () => { throw Error('suspend failed'); };
document.visibilityState = 'hidden';
let visibilityThrew = false;
try { documentListeners.get('visibilitychange')(); } catch { visibilityThrew = true; }
check('synchronous suspend failure is contained', !visibilityThrew);
document.visibilityState = 'visible';
context.suspend = originalSuspend;

// A pending trusted gesture has a bounded monotonic lifetime without UserActivation.
const originalPerformance = Object.getOwnPropertyDescriptor(globalThis, 'performance');
let monotonicNow = 1000;
Object.defineProperty(globalThis, 'performance', { value: { now: () => monotonicNow }, configurable: true });
Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });
initialContextState = 'suspended';
const deadline = await import('../src/components/portfolio/audio.ts?gesture-deadline');
deadline.initAudioEngine();
for (const id of ['immediate', 'boundary', 'expired', 'disabled', 'superseded', 'newer']) {
	deadline.registerSound({ id: `deadline.${id}`, category: 'desktop', notes: [{ freq: 440, at: 0, dur: 0.01, type: 'square' }] });
}
const deadlineGesture = id => withGesture(() => deadline.playSound(`deadline.${id}`));
let deadlineBefore = startedOsc;
check('fallback gesture waits for resume', deadlineGesture('immediate') === false && startedOsc === deadlineBefore);
resumes.shift().resolve();
await Promise.resolve();
check('fallback immediate resume plays once', startedOsc === deadlineBefore + 1);
deadline.stopAllVoices();
context.state = 'suspended';
deadlineBefore = startedOsc;
deadlineGesture('boundary');
monotonicNow += 1000;
resumes.shift().resolve();
await Promise.resolve();
check('fallback resume at one second remains eligible', startedOsc === deadlineBefore + 1);
deadline.stopAllVoices();
context.state = 'suspended';
deadlineBefore = startedOsc;
deadlineGesture('expired');
monotonicNow += 1001;
resumes.shift().resolve();
await Promise.resolve();
check('fallback resume after one second is discarded', startedOsc === deadlineBefore);
deadline.stopAllVoices();
deadlineBefore = startedOsc;
context.state = 'suspended';
deadlineGesture('disabled');
deadline.applySoundPreferences({ enabled: false });
deadline.applySoundPreferences({ enabled: true });
resumes.shift().resolve();
await Promise.resolve();
check('fallback disable and re-enable invalidates pending gesture', startedOsc === deadlineBefore);
deadlineBefore = startedOsc;
context.state = 'suspended';
deadlineGesture('superseded');
deadlineGesture('newer');
resumes.shift().resolve();
await Promise.resolve();
check('fallback newer interaction supersedes pending gesture', startedOsc === deadlineBefore);
resumes.shift().resolve();
await Promise.resolve();
check('fallback newer interaction may complete', startedOsc === deadlineBefore + 1);
deadline.stopAllVoices();
if (originalPerformance) Object.defineProperty(globalThis, 'performance', originalPerformance);

// Transient activation can outlast the trusted event dispatch.
Object.defineProperty(globalThis, 'navigator', { value: { userActivation: { isActive: true } }, configurable: true });
initialContextState = 'running';
const dispatchProbe = await import('../src/components/portfolio/audio.ts?dispatch-gate');
dispatchProbe.initAudioEngine();
dispatchProbe.registerSound({ id: 'dispatch.desktop', category: 'desktop', notes: [{ freq: 440, at: 0, dur: 1, type: 'square' }] });
const clickEvent = { isTrusted: true, eventPhase: 1 };
captureListeners.get('click')(clickEvent);
const dispatchBefore = startedOsc;
check('desktop public playback during trusted dispatch', dispatchProbe.playSound('dispatch.desktop') === true && startedOsc === dispatchBefore + 1);
clickEvent.eventPhase = 3;
windowListeners.get('click')?.(clickEvent);
clickEvent.eventPhase = 0;
const timerBefore = startedOsc;
await Promise.resolve();
check('microtask after dispatch cannot use lingering activation', dispatchProbe.playSound('pet.feed') === false && startedOsc === timerBefore);
await sleep(0);
check('timer after dispatch cannot use lingering activation', dispatchProbe.playSound('pet.feed') === false && startedOsc === timerBefore);
dispatchProbe.stopAllVoices();

// Key release is a valid trusted gesture for future shared-engine consumers.
dispatchProbe.registerSound({ id: 'dispatch.keyup', category: 'desktop', notes: [{ freq: 440, at: 0, dur: 1, type: 'square' }] });
const keyup = { isTrusted: true, eventPhase: 1 };
const keyupBefore = startedOsc;
captureListeners.get('keyup')?.(keyup);
check('desktop playback during trusted keyup', dispatchProbe.playSound('dispatch.keyup') === true && startedOsc === keyupBefore + 1);
keyup.eventPhase = 0;
check('playback after keyup dispatch is rejected', dispatchProbe.playSound('pet.feed') === false && startedOsc === keyupBefore + 1);
captureListeners.get('keyup')?.({ isTrusted: false, eventPhase: 1 });
check('synthetic keyup cannot authorize playback', dispatchProbe.playSound('pet.feed') === false && startedOsc === keyupBefore + 1);
await sleep(0);
check('timer after keyup cannot authorize playback', dispatchProbe.playSound('pet.feed') === false && startedOsc === keyupBefore + 1);
dispatchProbe.stopAllVoices();
context.state = 'suspended';
const pendingKeyup = { isTrusted: true, eventPhase: 1 };
captureListeners.get('keyup')?.(pendingKeyup);
dispatchProbe.playSound('pet.wake');
pendingKeyup.eventPhase = 0;
check('keyup resume remains pending', resumes.length === 1 && startedOsc === keyupBefore + 1);
captureListeners.get('keyup')?.({ isTrusted: true, eventPhase: 1 });
resumes.shift()?.resolve();
await Promise.resolve();
check('new keyup invalidates pending resume', startedOsc === keyupBefore + 1);
if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log('\nAll audio-engine checks passed.');
