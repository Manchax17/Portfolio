import assert from 'node:assert/strict';
import { createPresentationState, transitionPresentation } from '../src/components/portfolio/virtual-desktop/desktop-fullscreen-state.ts';

let count = 0;
function check(name, fn) {
	try { fn(); count++; console.log(`PASS  ${name}`); }
	catch (error) { console.error(`FAIL  ${name}`, error); process.exitCode = 1; }
}
const step = (state, event) => transitionPresentation(state, event);
const request = (state, mode, extra = {}) => step(state, { type: 'request', mode, ...extra });
const observe = (state, owner) => step(state, { type: 'observe', owner });

check('initial perspective maps existing preference and never restores transient modes', () => {
	assert.equal(createPresentationState().mode, 'integrated');
	assert.equal(createPresentationState('virtual').mode, 'integrated');
	assert.equal(createPresentationState('conventional').mode, 'conventional');
	assert.equal(createPresentationState('fullscreen').mode, 'integrated');
});
check('integrated, expanded and conventional transitions are pure and issue no native effects', () => {
	const initial = createPresentationState();
	const a = request(initial, 'expanded');
	assert.equal(initial.mode, 'integrated'); assert.equal(a.state.mode, 'expanded'); assert.deepEqual(a.effects, []);
	assert.equal(request(a.state, 'integrated').state.mode, 'integrated');
	assert.equal(request(a.state, 'conventional').state.mode, 'conventional');
});
check('explicit fullscreen request waits for actual ownership, deduplicates and syncs success', () => {
	const a = request(createPresentationState(), 'fullscreen', { available: true });
	assert.equal(a.state.mode, 'integrated'); assert.deepEqual(a.effects, [{ type: 'request-fullscreen', id: 1 }]);
	assert.deepEqual(request(a.state, 'fullscreen', { available: true }).effects, []);
	const b = step(a.state, { type: 'settled', id: 1, outcome: 'success', owner: 'none' });
	assert.notEqual(b.state.mode, 'fullscreen'); assert.deepEqual(b.effects, []);
	assert.equal(observe(b.state, 'desktop').state.mode, 'fullscreen');
});
check('unavailable and rejected requests degrade once to expanded', () => {
	const a = request(createPresentationState(), 'fullscreen', { available: false });
	assert.equal(a.state.mode, 'expanded'); assert.equal(a.state.notice, 'unavailable'); assert.deepEqual(a.effects, []);
	const b = request(createPresentationState(), 'fullscreen', { available: true });
	const c = step(b.state, { type: 'settled', id: 1, outcome: 'rejected', owner: 'none' });
	assert.equal(c.state.mode, 'expanded'); assert.equal(c.state.notice, 'rejected'); assert.deepEqual(c.effects, []);
	assert.deepEqual(observe(c.state, 'none').effects, []);
});
check('fullscreen exit waits for observation and native escape never reenters', () => {
	let a = request(createPresentationState(), 'fullscreen', { available: true });
	a = step(a.state, { type: 'settled', id: 1, outcome: 'success', owner: 'desktop' });
	const b = request(a.state, 'integrated');
	assert.equal(b.state.mode, 'fullscreen'); assert.deepEqual(b.effects, [{ type: 'exit-fullscreen' }]);
	assert.deepEqual(request(b.state, 'integrated').effects, []);
	const c = observe(b.state, 'none'); assert.equal(c.state.mode, 'integrated'); assert.deepEqual(c.effects, []);
	const d = observe(a.state, 'none'); assert.equal(d.state.mode, 'integrated'); assert.deepEqual(d.effects, []);
});
check('foreign fullscreen is never requested over or exited', () => {
	let a = observe(createPresentationState(), 'foreign');
	a = request(a.state, 'fullscreen', { available: true });
	assert.equal(a.state.mode, 'expanded'); assert.deepEqual(a.effects, []);
	assert.deepEqual(request(a.state, 'integrated').effects, []);
});
check('rapid cancellation compensates late desktop entry without reentry or foreign exit', () => {
	let a = request(createPresentationState(), 'fullscreen', { available: true });
	let b = request(a.state, 'conventional'); assert.deepEqual(b.effects, []);
	b = step(b.state, { type: 'settled', id: 1, outcome: 'success', owner: 'desktop' });
	assert.equal(b.state.mode, 'fullscreen'); assert.deepEqual(b.effects, [{ type: 'exit-fullscreen' }]);
	b = observe(b.state, 'none'); assert.equal(b.state.mode, 'conventional'); assert.deepEqual(b.effects, []);
	let c = request(a.state, 'integrated');
	c = step(c.state, { type: 'settled', id: 1, outcome: 'rejected', owner: 'foreign' });
	assert.equal(c.state.mode, 'integrated'); assert.deepEqual(c.effects, []);
	let d = request(a.state, 'integrated');
	d = step(d.state, { type: 'settled', id: 1, outcome: 'success', owner: 'none' });
	d = observe(d.state, 'none'); assert.deepEqual(d.effects, []);
	d = observe(d.state, 'desktop'); assert.deepEqual(d.effects, [{ type: 'exit-fullscreen' }]);
});
check('stale settlements do not alter newer pending requests', () => {
	let a = request(createPresentationState(), 'fullscreen', { available: true });
	a = step(a.state, { type: 'settled', id: 1, outcome: 'rejected', owner: 'none' });
	a = request(a.state, 'fullscreen', { available: true });
	const b = step(a.state, { type: 'settled', id: 1, outcome: 'rejected', owner: 'none' });
	assert.deepEqual(b.state, a.state); assert.deepEqual(b.effects, []);
});
check('observed entry before settlement and rejected exit stay synchronized without retry', () => {
	let a = request(createPresentationState(), 'fullscreen', { available: true });
	a = observe(a.state, 'desktop'); assert.equal(a.state.mode, 'fullscreen');
	a = request(a.state, 'expanded'); assert.deepEqual(a.effects, [{ type: 'exit-fullscreen' }]);
	a = step(a.state, { type: 'exit-settled', outcome: 'rejected', owner: 'desktop' });
	assert.equal(a.state.mode, 'fullscreen'); assert.deepEqual(a.effects, []);
	assert.deepEqual(observe(a.state, 'desktop').effects, []);
	assert.deepEqual(request(a.state, 'expanded').effects, [{ type: 'exit-fullscreen' }]);
});
check('cancelled request observed before settlement exits once and ignores foreign ownership', () => {
	let a = request(createPresentationState(), 'fullscreen', { available: true });
	a = request(a.state, 'integrated');
	a = observe(a.state, 'desktop'); assert.deepEqual(a.effects, [{ type: 'exit-fullscreen' }]);
	a = observe(a.state, 'foreign'); assert.equal(a.state.mode, 'integrated'); assert.deepEqual(a.effects, []);
	a = step(a.state, { type: 'settled', id: 1, outcome: 'success', owner: 'foreign' });
	assert.deepEqual(a.effects, []);
});
check('rejected compensating exit does not loop on repeated observations', () => {
	let a = request(createPresentationState(), 'fullscreen', { available: true });
	a = request(a.state, 'integrated');
	a = observe(a.state, 'desktop'); assert.deepEqual(a.effects, [{ type: 'exit-fullscreen' }]);
	a = step(a.state, { type: 'exit-settled', outcome: 'rejected', owner: 'desktop' });
	assert.deepEqual(observe(a.state, 'desktop').effects, []);
});
check('settled success without ownership permits a new explicit request', () => {
	let a = request(createPresentationState(), 'fullscreen', { available: true });
	a = step(a.state, { type: 'settled', id: 1, outcome: 'success', owner: 'none' });
	a = observe(a.state, 'none');
	a = request(a.state, 'fullscreen', { available: true });
	assert.deepEqual(a.effects, [{ type: 'request-fullscreen', id: 2 }]);
});
check('cancelled settled success without ownership permits a new explicit request', () => {
	let a = request(createPresentationState(), 'fullscreen', { available: true });
	a = request(a.state, 'integrated');
	a = step(a.state, { type: 'settled', id: 1, outcome: 'success', owner: 'none' });
	a = observe(a.state, 'none');
	a = request(a.state, 'fullscreen', { available: true });
	assert.deepEqual(a.effects, [{ type: 'request-fullscreen', id: 2 }]);
});
console.log(`${count} checks passed`);
