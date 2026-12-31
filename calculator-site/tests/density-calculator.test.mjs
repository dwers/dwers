// Tests for engines/density-calculator.js. Run: node tests/density-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NIST] SP 811 B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 :
//         lb/ft³ = 16.01846 kg/m³; lb/in³ = 27,679.90 kg/m³; lb/gal (US) = 119.8264 kg/m³; g/cm³ = 1,000 kg/m³ (exact);
//         UK gallon = 4.54609 L (exact); US gallon = 3.785412 L.
//  [PY]   python3 with LB=0.45359237; IN3=0.0254**3; FT3=0.3048**3; GAL=231*IN3 (commands in comments).
// Tolerance: NIST's printed digits (7 significant figures); 1e-9 relative for python.
import assert from 'node:assert/strict';
import { calculate } from '../engines/density-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, 1e-9 * Math.max(1, Math.abs(b)), msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { mode: 'density', mass: '', massUnit: 'kg', volume: '', volUnit: 'L', density: '', densUnit: 'kgm3' };
const calc = (o) => calculate({ ...base, ...o });

t('NIST 1 lb in 1 ft³ = 16.01846 kg/m³', () => near(calc({ mass: 1, massUnit: 'lb', volume: 1, volUnit: 'ft3' }).headline.amount, 16.01846, 0.000005, 'lb/ft3'));
t('NIST 1 lb in 1 in³ = 27,679.90 kg/m³', () => near(calc({ mass: 1, massUnit: 'lb', volume: 1, volUnit: 'in3' }).headline.amount, 27679.90, 0.005, 'lb/in3'));
t('NIST 1 lb in 1 US gal = 119.8264 kg/m³', () => near(calc({ mass: 1, massUnit: 'lb', volume: 1, volUnit: 'galUS' }).headline.amount, 119.8264, 0.00005, 'lb/gal'));
t('NIST 1 g/cm³ = 1,000 kg/m³; UK gallon of 1 kg/L liquid = 4.54609 kg', () => {
  rel(calc({ mode: 'density', mass: 1, massUnit: 'g', volume: 1, volUnit: 'mL' }).headline.amount, 1000, 'g/cm3');
  rel(calc({ mode: 'mass', density: 1, densUnit: 'kgL', volume: 1, volUnit: 'galUK' }).headline.amount, 4.54609, 'UK gal');
});
// [PY] print(1000/(LB/FT3), 1000/(LB/GAL)) -> 62.42796057614462 8.34540445201933
t('PY 1 g/cm³ -> 62.42796 lb/ft³, 8.345404 lb/US gal', () => { const r = calc({ mass: 1, massUnit: 'g', volume: 1, volUnit: 'mL' }); rel(line(r, 'lbft3'), 62.42796057614462, 'lbft3'); rel(line(r, 'lbgal'), 8.34540445201933, 'lbgal'); });
// [PY] print(250/92) -> 2.717391304347826 (g/cm³ unit)
t('PY 250 g stone displacing 92 mL -> 2.71739 g/cm³', () => rel(calc({ mass: 250, massUnit: 'g', volume: 92, volUnit: 'mL', densUnit: 'gcm3' }).headline.amount, 2.717391304347826, 'g/cm3'));
// [PY] print(0.5*7850, 0.5*7850/LB) -> 3925.0 8653.143790756445
t('PY mass of 0.5 m³ of steel at 7,850 kg/m³ -> 3,925 kg = 8,653.14 lb', () => { const r = calc({ mode: 'mass', density: 7850, volume: 0.5, volUnit: 'm3' }); rel(r.headline.amount, 3925, 'kg'); rel(line(r, 'lb'), 8653.143790756445, 'lb'); });
// [PY] print(10*GAL*745/LB) -> 62.17326316754402 (gasoline-like 0.745 g/cm³, 10 US gal, in lb)
t('PY 10 US gal at 0.745 g/cm³ -> 62.1733 lb', () => rel(calc({ mode: 'mass', density: 0.745, densUnit: 'gcm3', volume: 10, volUnit: 'galUS', massUnit: 'lb' }).headline.amount, 62.17326316754402, 'lb'));
// [PY] volume: 1000 lb at 100 lb/ft³ -> 10 ft³ ; 1 kg at 13.534 g/cm³ -> 73.88798581350672 mL
t('PY volume: 1,000 lb at 100 lb/ft³ -> 10 ft³; 1 kg of mercury (13.534 g/cm³) -> 73.888 mL', () => {
  rel(calc({ mode: 'volume', mass: 1000, massUnit: 'lb', density: 100, densUnit: 'lbft3', volUnit: 'ft3' }).headline.amount, 10, 'ft3');
  rel(calc({ mode: 'volume', mass: 1, density: 13.534, densUnit: 'gcm3', volUnit: 'mL' }).headline.amount, 73.88798581350672, 'mL');
});
t('Very large: 1e12 kg in 1 mL flagged as denser than any element', () => { const r = calc({ mass: 1e12, volume: 1, volUnit: 'mL' }); assert.ok(r.notes.length); });
t('Zero mass -> 0 density; blank, zero volume and negative give a message, no throw', () => {
  assert.equal(calc({ mass: 0, volume: 1 }).headline.amount, 0);
  for (const o of [{}, { mass: 1 }, { mass: 1, volume: 0 }, { mass: -1, volume: 1 }, { mode: 'volume', mass: 1, density: 0 }, { mode: 'mass', density: 1e16, volume: 1 }]) { const r = calc(o); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 5); }
});

console.log(`${pass} passed`);
