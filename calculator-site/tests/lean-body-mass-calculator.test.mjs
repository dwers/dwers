// Tests for engines/lean-body-mass-calculator.js. Run: node tests/lean-body-mass-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net Lean Body Mass https://www.calculator.net/lean-body-mass-calculator.html default table (a man
//        5 ft 10 in, 160 lb reproduces every figure): Boer 127.4 lb (80%, fat 20%), James 129.0 lb (81%, 19%),
//        Hume 120.4 lb (75%, 25%).
//  [PMC] Table of LBM equations https://pmc.ncbi.nlm.nih.gov/articles/PMC10993957/table/T2 (same coefficients).
//  [PY]  python3, e.g. python3 -c "print(0.252*60+0.473*165-48.3, 1.07*60-148*(60/165)**2, 0.29569*60+0.41813*165-43.2933)"
//        -> 44.865 44.630 43.440
// Tolerance: 0.05 lb against page values shown to 0.1; 0.001 against Python.
import assert from 'node:assert/strict';
import { calculate } from '../engines/lean-body-mass-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id);
const c = (o) => calculate({ units: 'metric', sex: 'male', height: 175, heightIn: '', weight: 70, ...o });
const cn = () => c({ units: 'imperial', height: 5, heightIn: 10, weight: 160 });

t('CN Boer 127.4 lb', () => near(cn().headline.amount, 127.4, 0.06, 'boer'));
t('CN James 129.0 lb', () => near(L(cn(), 'james').amount, 129.0, 0.05, 'james'));
t('CN Hume 120.4 lb', () => near(L(cn(), 'hume').amount, 120.4, 0.05, 'hume'));
t('CN table shares 80% / 81% / 75% and body fat 20% / 19% / 25%', () => { const rows = cn().table.rows; assert.deepEqual(rows.map((r) => [r[2], r[3]]), [['80%', '20%'], ['81%', '19%'], ['75%', '25%']]); });
t('PY woman 165 cm, 60 kg: Boer 44.865, James 44.630, Hume 43.440 kg', () => { const r = c({ sex: 'female', height: 165, weight: 60 }); near(r.headline.amount, 44.865, 0.001, 'b'); near(L(r, 'james').amount, 44.6298, 0.001, 'j'); near(L(r, 'hume').amount, 43.4396, 0.001, 'h'); });
t('PY man 180 cm, 80 kg: Boer 61.42, James 62.716, Hume 57.787 kg', () => { const r = c({ height: 180, weight: 80 }); near(r.headline.amount, 61.42, 0.001, 'b'); near(L(r, 'james').amount, 62.716, 0.001, 'j'); near(L(r, 'hume').amount, 57.7866, 0.001, 'h'); });
t('PY very heavy man 175 cm, 150 kg: Boer 88.575; James past its peak (131.6 kg) is flagged', () => { const r = c({ weight: 150 }); near(r.headline.amount, 88.575, 0.001, 'b'); near(L(r, 'james').amount, 70.959, 0.001, 'j'); assert.ok(r.notes.some((n) => /James formula gives less lean mass/.test(n))); });
t('Unit switch: metric 177.8 cm / 72.575 kg equals the imperial result in kg', () => near(c({ height: 177.8, weight: 160 * 0.45359237 }).headline.amount, cn().headline.amount * 0.45359237, 1e-9, 'same'));
t('Impossible result (tiny height) does not throw and says to check', () => { const r = c({ height: 50, weight: 5 }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /impossible/); });
t('Blank and zero inputs give a dash and a message, never throw', () => { for (const o of [{ weight: '' }, { weight: 0 }, { height: '' }, { height: 0 }]) { const r = c(o); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter your/); } assert.doesNotThrow(() => calculate({})); });
t('Notes name the formulas and say not medical advice', () => assert.ok(c({}).notes.some((n) => /not medical advice/.test(n) && /Boer/.test(n))));

console.log(`${pass} passed`);
