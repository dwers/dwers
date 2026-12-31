// Tests for engines/stair-calculator.js. Run: node tests/stair-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [BOISE] City of Boise handout https://www.cityofboise.org/media/14405/437-treads-risers_march-2022.pdf : IRC R311.7.5.1 riser
//          not more than 7 3/4 in (196 mm); R311.7.5.2 tread not less than 10 in (254 mm); R311.7.5.3 nosing unless tread >= 11 in (279 mm).
//  [HD]    Home Depot https://www.homedepot.com/c/ah/how-to-measure-stair-stringers/9ba683603be9fa5395fab90122fef874 :
//          50 3/4 in rise / 7 3/4 = 6.55 -> 7 risers of 7 1/4 in; 11 in treads.
//  [CARP]  Carpentry Refresher https://pressbooks.pub/carpentryrefresher/?p=2017 : 2800 mm / 180 mm -> 16 risers of 175 mm;
//          2573 mm -> 14 risers (~183.8 mm), 13 treads; 3415 mm run / 13 -> ~262.7 mm; stringer 187 x 273 mm step x 15 risers -> 4963.6 mm;
//          sqrt(2473^2 + 3588^2) -> 4357.7 mm.
//  [PY]    python3 -c "import math;r=50.75/7;d=66/6;print(7*math.hypot(r,d), math.hypot(50.75,66), math.degrees(math.atan2(r,d)))"
//          -> 92.2201848838 83.2560057894 33.3885135761 (and similar one-liners for the other [PY] values)
// Tolerance: 1e-6 for python values; half the last printed digit for textbook values.
import assert from 'node:assert/strict';
import { calculate } from '../engines/stair-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || { amount: NaN };
const calc = (o) => calculate({ units: 'ft', rise: 50.75, run: 66, maxRiser: '', ...o });

t('HD 50 3/4 in rise -> 7 risers of 7 1/4 in; 6 treads of 11 in in 66 in; no warnings', () => {
  const r = calc({}); assert.equal(r.headline.amount, 7); near(L(r, 'riser').amount, 7.25, 1e-12, 'riser'); assert.equal(L(r, 'riserFrac').text, '7 1/4 in');
  assert.equal(L(r, 'treads').amount, 6); near(L(r, 'tread').amount, 11, 1e-12, 'tread'); assert.equal(r.notes.length, 0); assert.ok(r.summary.includes('meets'));
});
t('PY HD stair: stringer 92.2201849 in, straight line 83.2560058 in, angle 33.3885136°', () => {
  const r = calc({}); near(L(r, 'stringer').amount, 92.2201848838, 1e-6, 'stringer'); near(L(r, 'straight').amount, 83.2560057894, 1e-6, 'straight'); near(L(r, 'angle').amount, 33.3885135761, 1e-6, 'angle');
});
t('CARP 2800 mm with 180 mm maximum -> 16 risers of 175 mm, 15 treads', () => {
  const r = calc({ units: 'm', rise: 2800, run: 3930, maxRiser: 180 }); assert.equal(r.headline.amount, 16); near(L(r, 'riser').amount, 175, 1e-9, 'riser'); assert.equal(L(r, 'treads').amount, 15);
});
t('CARP 2573 mm at the IRC 196 mm -> 14 risers of 183.8 mm, 13 treads; 3415 mm run -> 262.7 mm treads', () => {
  const r = calc({ units: 'm', rise: 2573, run: 3415 }); assert.equal(r.headline.amount, 14); near(L(r, 'riser').amount, 183.8, 0.05, 'riser'); assert.equal(L(r, 'treads').amount, 13); near(L(r, 'tread').amount, 262.7, 0.05, 'tread');
});
t('CARP stringer: 15 risers of 187 mm, 14 treads of 273 mm -> 4963.6 mm; straight line PY 4740.8553 mm', () => {
  const r = calc({ units: 'm', rise: 2805, run: 3822 }); assert.equal(r.headline.amount, 15); near(L(r, 'stringer').amount, 4963.6, 0.05, 'stringer'); near(L(r, 'straight').amount, 4740.8553026, 1e-6, 'straight');
});
t('CARP Pythagoras check: sqrt(2473^2 + 3588^2) -> 4357.7 mm', () => near(L(calc({ units: 'm', rise: 2473, run: 3588 }), 'straight').amount, 4357.7, 0.05, 'straight'));
t('BOISE + PY tread warning: 100 in rise, 100 in run -> 13 risers 7.6923 in, 12 treads 8.3333 in < 10 in', () => {
  const r = calc({ rise: 100, run: 100 }); assert.equal(r.headline.amount, 13); near(L(r, 'tread').amount, 8.333333333, 1e-6, 'tread');
  assert.ok(r.notes[0].includes('R311.7.5.2') && r.notes[0].includes('10 in')); assert.ok(r.summary.includes('does not meet'));
});
t('BOISE riser warning: 48 in rise with 8 in risers allowed -> 6 risers of 8 in > 7 3/4 in', () => {
  const r = calc({ rise: 48, run: 55, maxRiser: 8 }); assert.equal(r.headline.amount, 6); near(L(r, 'riser').amount, 8, 1e-12, 'riser'); assert.ok(r.notes[0].includes('R311.7.5.1'));
});
t('BOISE metric limits: 196 mm riser exactly passes; 253 mm tread warns; 260 mm tread gets the nosing note', () => {
  const ok = calc({ units: 'm', rise: 1960, run: 9 * 260 }); assert.equal(ok.headline.amount, 10); assert.ok(ok.notes.every((n) => !n.startsWith('Warning'))); assert.ok(ok.notes.some((n) => n.includes('R311.7.5.3')));
  assert.ok(calc({ units: 'm', rise: 1960, run: 9 * 253 }).notes[0].includes('254 mm'));
});
t('PY very large: 1,000 in rise, 1,290 in run -> 130 risers, 129 treads of 10 in, stringer 1640.1219467 in', () => {
  const r = calc({ rise: 1000, run: 1290 }); assert.equal(r.headline.amount, 130); near(L(r, 'tread').amount, 10, 1e-9, 'tread'); near(L(r, 'stringer').amount, 1640.1219466857, 1e-6, 'stringer');
  assert.equal(r.table, undefined);
});
t('One step: 6 in rise -> 1 riser, no treads', () => { const r = calc({ rise: 6, run: 0 }); assert.equal(r.headline.amount, 1); assert.equal(L(r, 'treads').amount, 0); assert.ok(r.notes[0].includes('single step')); });
t('Blank, zero and bad inputs give messages, never throw', () => {
  assert.equal(calc({ rise: '' }).headline.display.text, '–');
  assert.ok(calc({ run: '' }).summary.includes('total run'));
  assert.ok(calc({ rise: 0 }).summary.includes('more than zero'));
  assert.ok(calc({ run: 0 }).summary.includes('above zero'));
  assert.ok(calc({ rise: 1e9 }).summary.includes('Check the units'));
  assert.equal(calc({ rise: 'abc' }).headline.display.text, '–');
});

console.log(`${pass} passed`);
