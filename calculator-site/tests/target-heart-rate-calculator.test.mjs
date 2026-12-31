// Tests for engines/target-heart-rate-calculator.js. Run: node tests/target-heart-rate-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CDC] CDC "Target Heart Rate and Estimated Maximum Heart Rate" text as reproduced (public domain) at
//        https://courses.lumenlearning.com/suny-monroecc-hed110/chapter/aerobic-muscle-strengthening-and-bone-strengthening-activity/ :
//        age 50 -> max 170, moderate 85-119 bpm; age 35 -> max 185, vigorous 130-157 bpm.
//  [AHA] https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates chart (50-85% zone, max):
//        20: 100-170/200; 30: 95-162/190; 45: 88-149/175; 50: 85-145/170; 70: 75-128/150.
//  [TAN] Tanaka 2001 https://webs.um.es/jlyuste/documts/tanaka.pdf : HRmax = 208 - 0.7 x age.
//  [KAR] Karvonen https://bcmj.org/node/747 : target = resting + (max - resting) x K.
//  [PY]  python3 -c "m=208-0.7*60; print(m,m*.5,m*.7,m*.85)" -> 166.0 83.0 116.2 141.1
//        python3 -c "m=180;r=60; print(r+(m-r)*.5, r+(m-r)*.7, r+(m-r)*.85)" -> 120.0 144.0 162.0
//        python3 -c "m=208-0.7*30;r=50; print(m, r+(m-r)*.5, r+(m-r)*.7, r+(m-r)*.85)" -> 187.0 118.5 145.9 166.45
// Rounding: whole bpm, halves up (as the AHA chart: 87.5 -> 88, 161.5 -> 162).
import assert from 'node:assert/strict';
import { calculate } from '../engines/target-heart-rate-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const calc = (o) => calculate({ age: 40, formula: 'cdc', resting: '', ...o });

t('CDC age 50: max 170, moderate 85–119', () => { const r = calc({ age: 50 }); assert.equal(L(r, 'max').amount, 170); assert.equal(r.headline.display.text, '85–119 bpm'); });
t('CDC age 35: vigorous 130–157', () => assert.equal(L(calc({ age: 35 }), 'vigorous').text, '130–157 bpm'));
for (const [age, lo, hi, max] of [[20, 100, 170, 200], [30, 95, 162, 190], [45, 88, 149, 175], [50, 85, 145, 170], [70, 75, 128, 150]]) {
  t(`AHA chart age ${age}: 50-85% ${lo}-${hi}, max ${max}`, () => {
    const r = calc({ age }); assert.equal(L(r, 'max').amount, max);
    assert.equal(L(r, 'moderate').text.split('–')[0], String(lo)); assert.equal(L(r, 'vigorous').text, `${L(r, 'vigorous').text.split('–')[0]}–${hi} bpm`);
  });
}
t('Tanaka age 60: max 166, moderate 83–116, vigorous 116–141', () => { const r = calc({ age: 60, formula: 'tanaka' }); assert.equal(L(r, 'max').amount, 166); assert.equal(L(r, 'moderate').text, '83–116 bpm'); assert.equal(L(r, 'vigorous').text, '116–141 bpm'); assert.equal(L(r, 'other_max').amount, 160); });
t('Karvonen age 40 (max 180), resting 60: moderate 120–144, vigorous 144–162', () => { const r = calc({ resting: 60 }); assert.equal(L(r, 'reserve').amount, 120); assert.equal(L(r, 'k_moderate').text, '120–144 bpm'); assert.equal(L(r, 'k_vigorous').text, '144–162 bpm'); assert.equal(r.table.columns.length, 3); });
t('Karvonen + Tanaka age 30, resting 50: max 187, 119–146 and 146–166', () => { const r = calc({ age: 30, formula: 'tanaka', resting: 50 }); assert.equal(L(r, 'max').amount, 187); assert.equal(L(r, 'k_moderate').text, '119–146 bpm'); assert.equal(L(r, 'k_vigorous').text, '146–166 bpm'); });
t('Resting rate above maximum is ignored with a note', () => { const r = calc({ age: 100, resting: 130 }); assert.equal(L(r, 'k_moderate').text, undefined); assert.ok(r.notes.some((n) => /Karvonen method/.test(n))); });
t('Zero, blank and very large age -> friendly message', () => { for (const a of [0, '', 150]) assert.equal(calc({ age: a }).headline.display.text, '–'); });
t('Medical note names the formulas', () => assert.match(calc({}).notes[0], /not medical advice.*220 - age.*Tanaka/));

console.log(`${pass} passed`);
