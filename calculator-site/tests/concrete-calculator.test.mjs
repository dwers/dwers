// Tests for engines/concrete-calculator.js. Run: node tests/concrete-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [QK]   QUIKRETE Concrete Mix 1101 data sheet https://www.Quikrete.com/PDFs/DATA_SHEET-Concrete Mix 1101.pdf :
//         40 lb about 0.30 cu ft, 60 lb about 0.45 cu ft, 80 lb about 0.60 cu ft.
//  [SK]   SAKRETE Concrete Mix PDS (Canada) https://can.sika.com/dam/dms/ca01/i/Sakrete%20Concrete%20Mix_pds-en.pdf :
//         30 kg yields about 0.014 m3 (25 kg scaled = 0.014*25/30 m3).
//  [NIST] NIST HB44 App. C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : 1 cu ft = 0.028316846592 m3, 1 cu yd = 27 cu ft.
//  [PY]   Every expected value below was worked in python3 with those figures:
//         python3 -c "import math; f3=0.028316846592; y25=0.014*25/30; ft3=<volume>; m3=ft3*f3;
//                     print(ft3, ft3/27, m3, [math.ceil(ft3/y) for y in (0.3,0.45,0.6)], math.ceil(m3/y25))"
// Tolerance: 1e-4 on volumes (exact formulas); bag counts compared exactly.
import assert from 'node:assert/strict';
import { calculate } from '../engines/concrete-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { units: 'imperial', shape: 'slab', length: 10, width: 10, thick: 4, diameter: '', steps: '', rise: '', run: '', count: 1, waste: 0, price: '', priceUnit: 'yd3', currency: 'USD' };
const calc = (o) => calculate({ ...base, ...o });
const check = (name, o, ft3, yd3, m3, b40, b60, b80, b25) => t(name, () => {
  const r = calc(o);
  near(line(r, 'ft3'), ft3, 1e-4, 'cu ft'); near(line(r, 'yd3'), yd3, 1e-5, 'cu yd'); near(line(r, 'm3'), m3, 1e-5, 'm3');
  assert.deepEqual([line(r, 'bag40'), line(r, 'bag60'), line(r, 'bag80'), line(r, 'bag25')], [b40, b60, b80, b25]);
});

// [PY] ft3 = 10*10*4/12
check('Slab 10 x 10 ft, 4 in -> 1.2346 cu yd, 56 x 80 lb, 75 x 60 lb, 112 x 40 lb, 81 x 25 kg', {}, 33.333333, 1.234568, 0.943895, 112, 75, 56, 81);
// [QK] 27 cu ft / 0.60 = 45 bags of 80 lb per cubic yard; [PY] ft3 = 27
check('One cubic yard (27 x 1 ft x 12 in) -> 45 x 80 lb, 60 x 60 lb, 90 x 40 lb', { length: 27, width: 1, thick: 12 }, 27, 1, 0.764555, 90, 60, 45, 66);
// [PY] ft3 = 3*4*0.1/f3
check('Unit switch: metric slab 3 x 4 m, 10 cm -> 1.2 m3, 71 x 80 lb, 103 x 25 kg', { units: 'metric', length: 3, width: 4, thick: 10 }, 42.3776, 1.569541, 1.2, 142, 95, 71, 103);
// [PY] ft3 = 20*2*1.5
check('Footing 20 x 2 ft, 18 in deep -> 2.2222 cu yd', { shape: 'footing', length: 20, width: 2, thick: 18 }, 60, 2.222222, 1.699011, 200, 134, 100, 146);
// [PY] ft3 = math.pi*(0.5)**2*4*8
check('8 round columns 12 in across, 4 ft high -> 0.9308 cu yd', { shape: 'column', length: 4, diameter: 12, count: 8 }, 25.132741, 0.930842, 0.71168, 84, 56, 42, 62);
// [PY] ft3 = math.pi*(0.15)**2*1.2/f3
check('Metric post hole 30 cm across, 1.2 m deep -> 0.0848 m3, 8 x 25 kg', { units: 'metric', shape: 'column', length: 1.2, diameter: 30 }, 2.995496, 0.110944, 0.084823, 10, 7, 5, 8);
// [PY] ft3 = 4*(11/12)*(7/12)*3*4/2  (blocks of 1, 2 and 3 rises)
check('3 steps 4 ft wide, 7 in rise, 11 in run -> 12.83 cu ft', { shape: 'steps', length: 4, steps: 3, rise: 7, run: 11 }, 12.833333, 0.475309, 0.3634, 43, 29, 22, 32);
// [PY] ft3 = 10*10*4/12*1.1
check('Slab 10 x 10 ft, 4 in + 10% waste -> 62 x 80 lb', { waste: 10 }, 36.666667, 1.358025, 1.038284, 123, 82, 62, 89);
// [PY] 36.666667/27*160 = 217.28
t('Cost: slab + 10% at $160 per cubic yard -> $217.28', () => near(line(calc({ waste: 10, price: 160 }), 'cost'), 217.28395, 1e-4, 'cost'));
// [PY] 56 bags * 6.5 = 364
t('Cost per 80 lb bag: 56 bags at $6.50 -> $364', () => near(line(calc({ price: 6.5, priceUnit: 'bag80' }), 'cost'), 364, 1e-9, 'cost'));
// [PY] 1.2 m3 * 120 = 144
t('Cost per cubic metre in GBP: 1.2 m3 at £120 -> £144', () => { const r = calc({ units: 'metric', length: 3, width: 4, thick: 10, price: 120, priceUnit: 'm3', currency: 'GBP' }); near(line(r, 'cost'), 144, 1e-9, 'cost'); assert.equal(r.currency, 'GBP'); });
t('Very large: 1,000 x 1,000 ft x 12 in slab -> 37,037.04 cu yd; over 1e6 m3 cap gives a message', () => {
  near(line(calc({ length: 1000, width: 1000, thick: 12 }), 'yd3'), 37037.037, 1e-3, 'big'); // [PY] 1e6/27
  assert.match(calc({ length: 1e6, width: 1e6, thick: 12 }).summary, /Check the units/);
});
t('Zero thickness gives 0 and 0 bags', () => { const r = calc({ thick: 0 }); assert.equal(line(r, 'ft3'), 0); assert.equal(line(r, 'bag80'), 0); });
t('Blank or bad input gives a friendly message, never throws', () => {
  assert.equal(calc({ length: '' }).headline.display.text, '–');
  assert.match(calc({ thick: '' }).summary, /thickness/);
  assert.match(calc({ shape: 'steps', length: 4 }).summary, /number of steps/);
  assert.match(calc({ width: -2 }).summary, /positive/);
  assert.match(calc({ shape: 'steps', length: 4, steps: 5000, rise: 7, run: 11 }).summary, /1,000/);
});

console.log(`${pass} passed`);
