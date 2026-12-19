/**
 * A02 regression check: VirtualPet state logic (pure, in pet.ts).
 * Run: node frontend/scripts/check-pet-state.mjs   (no browser needed)
 * Exits 1 on failure. Covers creation, decay rates, clamping, actions,
 * rest-after-7-days, age, and corrupt-storage recovery.
 */
const { createPet, applyDecay, applyAction, parsePet, serializePet, petStatus, petAgeDays, PET_CONFIG } =
	await import('../src/components/portfolio/pet.ts');

let failures = 0;
const check = (name, ok, detail = '') => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures++;
};

const H = 3_600_000;
const D = 24 * H;
const t0 = 1_700_000_000_000;

// Creation defaults
let pet = createPet(t0);
check('default name Bit', pet.name === 'Bit');
check('initial stats', pet.hunger === 80 && pet.happiness === 80 && pet.cleanliness === 90);
check('age 0 at creation', petAgeDays(pet, t0) === 0);
check('age 3 after 3 days', petAgeDays(pet, t0 + 3 * D + 5 * H) === 3);

// Decay rates (owner-approved initial values)
pet = applyDecay(createPet(t0), t0 + 6 * H);
check('hunger -1 after 6h', pet.hunger === 79, `got ${pet.hunger}`);
pet = applyDecay(createPet(t0), t0 + 24 * H);
check('decay after 24h', pet.hunger === 76 && pet.happiness === 78 && pet.cleanliness === 89,
	`h=${pet.hunger} f=${pet.happiness} c=${pet.cleanliness}`);
// Idempotent: applying decay twice to same instant must not double-apply
const once = applyDecay(createPet(t0), t0 + 12 * H);
const twice = applyDecay(once, t0 + 12 * H);
check('decay idempotent (no double-apply on reload)', once.hunger === twice.hunger && once.happiness === twice.happiness);

// Clamping
const fed = applyAction({ ...createPet(t0), hunger: 95 }, 'feed', t0);
check('action clamps at 100', fed.hunger === 100, `got ${fed.hunger}`);
const played = applyAction({ ...createPet(t0), hunger: 3, cleanliness: 2 }, 'play', t0);
check('action clamps at 0', played.hunger === 0 && played.cleanliness === 0);
check('play effects', played.happiness === 100 || played.happiness >= 100, `happiness=${played.happiness}`);

// Long absence -> resting, floors, never death/reset
const rested = applyDecay(createPet(t0), t0 + 30 * D);
check('resting after 30d', rested.resting === true);
// 30d: hunger 80-120→floor 10, happiness 80-60=20, cleanliness 90-30=60
check('stats floored while resting', rested.hunger === PET_CONFIG.floors.hunger && rested.happiness === 20 && rested.cleanliness === 60,
	`h=${rested.hunger} f=${rested.happiness} c=${rested.cleanliness}`);
check('status sleeping while resting', petStatus(rested) === 'sleeping');
const exactly7 = applyDecay(createPet(t0), t0 + 7 * D);
check('resting at exactly 7 days', exactly7.resting === true);
const justUnder = applyDecay(createPet(t0), t0 + 7 * D - 1);
check('not resting just under 7 days', justUnder.resting === false);
// Waking by action
const woke = applyAction(rested, 'feed', t0 + 30 * D);
check('action wakes from rest', woke.resting === false && woke.hunger > PET_CONFIG.floors.hunger);

// Status derivation
check('status hungry', petStatus({ ...createPet(t0), hunger: 20 }) === 'hungry');
check('status dirty', petStatus({ ...createPet(t0), cleanliness: 20 }) === 'dirty');
check('status happy', petStatus({ ...createPet(t0), happiness: 85 }) === 'happy');
check('status normal', petStatus({ ...createPet(t0), hunger: 60, happiness: 50, cleanliness: 60 }) === 'normal');

// Corrupt / incompatible storage recovery
check('null storage -> fresh', parsePet(null, t0).name === 'Bit');
check('garbage -> fresh', parsePet('not-json{{{', t0).hunger === 80);
check('wrong version -> fresh', parsePet(JSON.stringify({ v: 99, hunger: 1 }), t0).hunger === 80);
check('NaN stats -> fresh', parsePet(JSON.stringify({ v: 1, createdAt: t0 * 1e9, lastSeenAt: t0, hunger: 'x', happiness: 1, cleanliness: 1 }), t0).hunger === 80);
const roundTrip = parsePet(serializePet({ ...createPet(t0), name: 'Mochi', hunger: 55 }), t0);
check('round-trip preserves name/stats', roundTrip.name === 'Mochi' && roundTrip.hunger === 55);
const clampedParse = parsePet(JSON.stringify({ v: 1, createdAt: t0, lastSeenAt: t0, hunger: 999, happiness: -5, cleanliness: 50, name: '  ' }), t0);
check('parse clamps + default name', clampedParse.hunger === 100 && clampedParse.happiness === 0 && clampedParse.name === 'Bit');

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log('\nAll pet-state checks passed.');
