// Tests for engines/molarity-calculator.js. Run: node tests/molarity-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [OS] OpenStax Chemistry 2e, 3.3 Molarity https://openstax.org/books/chemistry-2e/pages/3-3-molarity : worked examples 3.16-3.21
//       and their "check your learning" answers (3 significant figures; molar masses as used there).
//  [PY] python3 one-liners, e.g. python3 -c "print(5.844/(1*0.1))" -> 58.44 (commands in comments).
// Tolerance: half a unit in the last printed digit for OpenStax; 1e-9 relative for python.
import assert from 'node:assert/strict';
import { calculate } from '../engines/molarity-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const base = { mode: 'mass', molarity: '', concUnit: 'M', mass: '', massUnit: 'g', volume: '', volUnit: 'L', mw: '', dilFind: 'c2', c1: '', v1: '', c2: '', v2: '' };
const h = (o) => calculate({ ...base, ...o }).headline.amount;

t('OS 3.16: 25.2 g acetic acid (60.05) in 0.500 L -> 0.839 M', () => near(h({ mode: 'molarity', mass: 25.2, mw: 60.05, volume: 0.5 }), 0.839, 0.0005, 'M'));
t('OS 3.16 check: 6.52 g CoCl2 (128.9) in 75.0 mL -> 0.674 M (mL unit)', () => near(h({ mode: 'molarity', mass: 6.52, mw: 128.9, volume: 75, volUnit: 'mL' }), 0.674, 0.0005, 'M'));
t('OS 3.17: 0.250 L of 5.30 M NaCl (58.44) -> 77.4 g', () => near(h({ mode: 'mass', molarity: 5.3, volume: 0.25, mw: 58.44 }), 77.4, 0.05, 'g'));
t('OS 3.17 check: 250.0 mL of 0.200 M CaCl2 (110.98) -> 5.55 g', () => near(h({ mode: 'mass', molarity: 0.2, volume: 250, volUnit: 'mL', mw: 110.98 }), 5.55, 0.005, 'g'));
t('OS 3.18: 75.6 g acetic acid at 0.839 M -> 1.50 L; check: 66.0 g KBr (119.0) at 1.50 M -> 0.370 L', () => {
  near(h({ mode: 'volume', mass: 75.6, mw: 60.05, molarity: 0.839 }), 1.50, 0.005, 'L'); near(h({ mode: 'volume', mass: 66, mw: 119.0, molarity: 1.5 }), 0.370, 0.0005, 'L');
});
t('OS 3.19: 0.850 L of 5.00 M to 1.80 L -> 2.36 M; check: 25.0 mL of 2.04 M to 500.0 mL -> 0.102 M', () => {
  near(h({ mode: 'dilution', dilFind: 'c2', c1: 5, v1: 0.85, v2: 1.8 }), 2.36, 0.005, 'C2'); near(h({ mode: 'dilution', dilFind: 'c2', c1: 2.04, v1: 25, v2: 500 }), 0.102, 0.0005, 'C2');
});
t('OS 3.20: 11 mL of 0.45 M to 0.12 M -> 41 mL; check: 0.250 L 1.88 M to 0.125 M -> 3.76 L', () => {
  near(h({ mode: 'dilution', dilFind: 'v2', c1: 0.45, v1: 11, c2: 0.12 }), 41, 0.5, 'V2'); near(h({ mode: 'dilution', dilFind: 'v2', c1: 1.88, v1: 0.25, c2: 0.125 }), 3.76, 0.005, 'V2');
});
t('OS 3.21: 5.00 L of 0.100 M from 1.59 M stock -> 0.314 L of stock', () => near(h({ mode: 'dilution', dilFind: 'v1', c1: 1.59, c2: 0.1, v2: 5 }), 0.314, 0.0005, 'V1'));
// [PY] python3 -c "print(0.1*5/0.25)" -> 2.0 (find C1)
t('PY find C1: 0.25 L stock made up to 5 L at 0.1 M -> C1 = 2 M', () => near(h({ mode: 'dilution', dilFind: 'c1', v1: 0.25, c2: 0.1, v2: 5 }), 2, 1e-12, 'C1'));
// [PY] python3 -c "print(5.844/(1*0.1))" -> 58.44
t('PY molar mass: 5.844 g in 100 mL at 1 M -> 58.44 g/mol', () => near(h({ mode: 'mw', mass: 5.844, molarity: 1, volume: 100, volUnit: 'mL' }), 58.44, 1e-9, 'MW'));
// [PY] python3 -c "print(50*1e-3*0.2*180.16*1e3)" -> 1801.6 mg (50 mM glucose, 200 mL, result in mg)
t('PY 50 mM glucose (180.16) in 200 mL -> 1801.6 mg (mM and mg units)', () => near(h({ mode: 'mass', molarity: 50, concUnit: 'mM', volume: 200, volUnit: 'mL', mw: 180.16, massUnit: 'mg' }), 1801.6, 1e-6, 'mg'));
// [PY] python3 -c "print(1e6*1e3*58.44)" -> 58440000000.0 (very large)
t('PY very large: 1,000 M x 1,000,000 L x 58.44 -> 5.844e10 g, with a warning', () => { const r = calculate({ ...base, molarity: 1000, volume: 1e6, mw: 58.44 }); near(r.headline.amount, 5.844e10, 1, 'g'); assert.ok(r.notes.length); });
t('Blank, zero and negative inputs give a message, no throw', () => {
  for (const o of [{}, { mode: 'molarity', mass: 1, mw: 0, volume: 1 }, { mode: 'volume', mass: -1, mw: 1, molarity: 1 }, { mode: 'dilution', c1: 1, v1: '' , v2: 2 }, { mode: 'dilution', dilFind: 'v1', c1: 0, c2: 1, v2: 1 }]) {
    const r = calculate({ ...base, ...o }); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 5);
  }
});

console.log(`${pass} passed`);
