import assert from 'node:assert/strict';
import { getHeroPerspective, applyHeroPerspective } from '../src/components/portfolio/hero-experience.ts';

const values = new Map();
const events = [];
globalThis.window = {
 localStorage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) },
 dispatchEvent: event => events.push(event),
};
globalThis.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init.detail; } };
assert.equal(getHeroPerspective(), 'codec');
values.set('vf-hero-perspective', 'invalid');
assert.equal(getHeroPerspective(), 'codec');
applyHeroPerspective('illustration', true);
assert.equal(getHeroPerspective(), 'illustration');
assert.equal(events.at(-1).detail.perspective, 'illustration');
applyHeroPerspective('codec');
assert.equal(values.get('vf-hero-perspective'), 'illustration');
console.log('PASS hero perspective preference default, validation, persistence and event');
