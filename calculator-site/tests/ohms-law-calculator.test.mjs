// Tests for engines/ohms-law-calculator.js. Run: node tests/ohms-law-calculator.test.mjs
// Expected values: separate python3 computation of V = I x R and P = V x I (NIST SP 330 unit relations
// https://www.nist.gov/pml/special-publication-330/sp-330-section-2). Commands are in each comment.
// Tolerance: relative 1e-9 (exact formulas, no rounding).
import assert from 'node:assert/strict';
import { calculate } from '../engines/ohms-law-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const rel = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { known: 'VR', voltage: '', vUnit: 'V', current: '', iUnit: 'A', resistance: '', rUnit: 'ohm', power: '', pUnit: 'W' };
const c = (name, o, exp) => t(name, () => { const r = calculate({ ...base, ...o }); for (const [k, x] of Object.entries(exp)) rel(line(r, k), x, k); });

// python3 -c "print(12/6, 144/6)"  -> 2.0 24.0
c('V=12 V, R=6 Ω -> I=2 A, P=24 W', { known: 'VR', voltage: 12, resistance: 6 }, { current: 2, power: 24 });
// python3 -c "print(5/0.025, 5*0.025)" -> 200.0 0.125 (current entered as 25 mA: unit switch)
c('V=5 V, I=25 mA -> R=200 Ω, P=0.125 W', { known: 'VI', voltage: 5, current: 25, iUnit: 'mA' }, { resistance: 200, power: 0.125 });
// python3 -c "print(1500/120, 120**2/1500)" -> 12.5 9.6
c('V=120 V, P=1500 W -> I=12.5 A, R=9.6 Ω', { known: 'VP', voltage: 120, power: 1500 }, { current: 12.5, resistance: 9.6 });
// python3 -c "print(0.002*4700, 0.002**2*4700)" -> 9.4 0.0188 (kΩ unit)
c('I=2 mA, R=4.7 kΩ -> V=9.4 V, P=0.0188 W', { known: 'IR', current: 2, iUnit: 'mA', resistance: 4.7, rUnit: 'kohm' }, { voltage: 9.4, power: 0.0188 });
// python3 -c "print(2300/10, 2300/100)" -> 230.0 23.0 (kW unit)
c('I=10 A, P=2.3 kW -> V=230 V, R=23 Ω', { known: 'IP', current: 10, power: 2.3, pUnit: 'kW' }, { voltage: 230, resistance: 23 });
// python3 -c "import math;print(math.sqrt(0.25*220), math.sqrt(0.25/220))" -> 7.416198487095663 0.033709993123162106
c('R=220 Ω, P=0.25 W -> V=7.4162 V, I=0.03371 A', { known: 'RP', resistance: 220, power: 0.25 }, { voltage: 7.416198487095663, current: 0.033709993123162106 });
// python3 -c "print(11000/2e6, 11000**2/2e6)" -> 0.0055 60.5 (kV and MΩ, large values)
c('V=11 kV, R=2 MΩ -> I=5.5 mA, P=60.5 W', { known: 'VR', voltage: 11, vUnit: 'kV', resistance: 2, rUnit: 'Mohm' }, { current: 0.0055, power: 60.5 });
// python3 -c "print(2000/230, 230**2/2000)" -> 8.695652173913043 26.45
c('V=230 V, P=2000 W -> I=8.6957 A, R=26.45 Ω', { known: 'VP', voltage: 230, power: 2000 }, { current: 8.695652173913043, resistance: 26.45 });
t('Headline is the first unknown (current for V and R) with unit A', () => {
  const r = calculate({ ...base, voltage: 12, resistance: 6 }); assert.equal(r.headline.label, 'Current'); assert.equal(r.headline.display.unit, 'A'); rel(r.headline.amount, 2, 'I');
});
t('Blank, zero and negative inputs give a friendly message, no throw', () => {
  for (const o of [{}, { voltage: 0, resistance: 6 }, { voltage: 12, resistance: -1 }, { voltage: 'abc', resistance: 5 }]) {
    const r = calculate({ ...base, ...o }); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 5);
  }
});
t('Huge values are refused, not Infinity', () => { const r = calculate({ ...base, voltage: 1e16, resistance: 1 }); assert.equal(r.headline.display.text, '–'); });

console.log(`${pass} passed`);
