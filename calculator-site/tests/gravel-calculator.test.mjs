// Tests for engines/gravel-calculator.js. Run: node tests/gravel-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NM]    New Mexico EMNRD conversion factors (from BLM H-3890-1) https://www.emnrd.nm.gov/mmd/wp-content/uploads/sites/5/ConvFctrs.pdf :
//          short tons per cubic yard: gravel 1/4-2 in 1.42, sand 1.45, limestone 1.3, pit run 1.62, base course 1.25, top soil 0.8.
//  [MO]    Missouri DOT 450 Estimate Factors https://epg.modot.org/files/archive/b/bf/20090421171137%21450_Estimate_Factors.pdf : 1.40 tons/yd3 loose aggregate.
//  [NIST]  NIST Handbook 44 Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : ft = 0.3048 m, ft3 = 0.028316846592 m3,
//          yd3 = 27 ft3, short ton = 907.18474 kg, metric ton = 1,000 kg.
//  [PY]    python3 -c "import math;F=0.3048;M3=0.028316846592;KG=907.18474
//          def run(L,W,D,metric=False,circle=False,tpy=1.42,waste=0):
//           Lf=L/F if metric else L;Wf=W/F if metric else W;Df=D/100/F if metric else D/12;a=math.pi*(Lf/2)**2 if circle else Lf*Wf
//           ft3=a*Df*(1+waste/100);yd=ft3/27;m3=ft3*M3;t=yd*tpy;return ft3,yd,m3,t,t*KG/1000"   (values in each case)
// Tolerance: 1e-5 on volumes and weights (unit conversions only); rounded-up buy amounts exact.
import assert from 'node:assert/strict';
import { calculate } from '../engines/gravel-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ units: 'imperial', shape: 'rect', length: 10, width: 20, depth: 3, material: 'gravel', customDensity: '', waste: 0, price: '', priceUnit: 'ton', currency: 'USD', ...o });
const chk = (r, [ft3, yd3, m3, tons, tonnes]) => { near(line(r, 'ft3'), ft3, 1e-5, 'ft3'); near(line(r, 'yd3'), yd3, 1e-5, 'yd3'); near(line(r, 'm3'), m3, 1e-5, 'm3'); near(line(r, 'tons'), tons, 1e-5, 'tons'); near(line(r, 'tonnes'), tonnes, 1e-5, 'tonnes'); };

t('PY+NM 10 ft x 20 ft x 3 in gravel 1.42: 50 ft3, 1.851852 yd3, 2.629630 tons, 2.385560 t; headline in tons', () => {
  const r = calc({}); chk(r, [50, 1.851852, 1.415842, 2.62963, 2.38556]); near(r.headline.amount, 2.62963, 1e-5, 'headline'); assert.equal(r.headline.display.unit, 'tons');
  near(line(r, 'tonsBuy'), 2.7, 0, 'buy tons'); near(line(r, 'tonnesBuy'), 2.4, 0, 'buy tonnes');
});
t('PY metric 6 m x 3 m x 7.5 cm gravel: 1.35 m3, 2.507341 tons, 2.274622 t; headline in tonnes', () => {
  const r = calc({ units: 'metric', length: 6, width: 3, depth: 7.5 }); chk(r, [47.6748, 1.765733, 1.35, 2.507341, 2.274622]); near(r.headline.amount, 2.274622, 1e-5, 'headline'); assert.equal(r.headline.display.unit, 'tonnes');
});
t('PY+MO circle 12 ft across, 4 in deep, crushed stone 1.40: 37.699112 ft3, 1.954769 tons', () => chk(calc({ shape: 'circle', length: 12, width: '', depth: 4, material: 'stone' }), [37.699112, 1.396263, 1.06752, 1.954769, 1.773336]));
t('PY+NM 10 x 10 ft, 4 in sand 1.45 with 10% extra: 36.666667 ft3, 1.969136 tons', () => chk(calc({ length: 10, width: 10, depth: 4, material: 'sand', waste: 10 }), [36.666667, 1.358025, 1.038284, 1.969136, 1.78637]));
t('PY+NM metric 5 x 4 m, 10 cm topsoil 0.8: 2 m3, 2.092721 tons, 1.898485 t', () => chk(calc({ units: 'metric', length: 5, width: 4, depth: 10, material: 'topsoil' }), [70.629333, 2.615901, 2, 2.092721, 1.898485]));
t('PY custom density 1.6 t/m3 (metric) on 1.35 m3 -> 2.16 t', () => { const r = calc({ units: 'metric', length: 6, width: 3, depth: 7.5, material: 'custom', customDensity: 1.6 }); near(line(r, 'tonnes'), 2.16, 1e-9, 'tonnes'); near(line(r, 'tons'), 2.380992, 1e-5, 'tons'); });
t('PY very large 1,000 x 1,000 ft x 12 in pit run 1.62: 37,037.037 yd3, 60,000 tons, 54,431.0844 t', () => chk(calc({ length: 1000, width: 1000, depth: 12, material: 'pitrun' }), [1e6, 37037.037037, 28316.846592, 60000, 54431.0844]));
t('PY cost: 2.7 tons to buy at $45 a ton = $121.50; per cubic yard 1.9 x $60 = $114.00', () => {
  near(line(calc({ price: 45, priceUnit: 'ton' }), 'cost'), 121.5, 1e-9, 'per ton');
  near(line(calc({ price: 60, priceUnit: 'yd3' }), 'cost'), 114, 1e-9, 'per yd3');
});
t('NIST density shown: 1.42 tons/yd3 is 1.685 t/m3 (1 ton/yd3 = 1.1866 t/m3)', () => assert.match(calc({}).lines.find((l) => l.id === 'density').text, /1\.685 t\/m³/));
t('Blank, zero, negative and silly inputs: friendly messages, no throw', () => {
  assert.equal(calc({ length: '' }).headline.display.text, '–');
  assert.match(calc({ width: '' }).summary, /width/);
  assert.match(calc({ depth: '' }).summary, /depth/);
  assert.match(calc({ length: -5 }).summary, /positive/);
  near(calc({ depth: 0 }).headline.amount, 0, 0, 'zero depth');
  assert.match(calc({ material: 'custom', customDensity: 9 }).summary, /higher than any natural stone/);
  assert.ok(calc({ material: 'custom', customDensity: '' }).notes.some((n) => /1\.42/.test(n)));
  assert.match(calc({ length: 1e6, width: 1e6, depth: 120 }).summary, /billion/);
});

console.log(`${pass} passed`);
