// Tests for engines/waist-to-hip-ratio-calculator.js. Run: node tests/waist-to-hip-ratio-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [B360] bmi360.net WHR calculator https://bmi360.net/waist-to-hip-ratio-calculator/ : worked example, woman with a 30-inch
//         waist and 40-inch hips -> 0.75, below the WHO 0.85 cut-off; 36-inch waist, same hips -> 0.90, at or above it.
//         Quotes WHO report (2008 consultation) Table A1: men 0.90 or more, women 0.85 or more = substantially increased risk.
//  [MDC]  MDCalc https://www.mdcalc.com/calc/10658/waist-to-hip-ratio : men >= 0.90, women >= 0.85.
//  [PY]   python3 -c "from decimal import *; w,h,c='94','102','0.90'; r=Decimal(w)/Decimal(h); print(r, r.quantize(Decimal('0.01'),ROUND_HALF_UP)>=Decimal(c), Decimal(h)*Decimal(c), Decimal(w)-Decimal(h)*Decimal(c))"
//         (same command with each case's waist, hip and cut-off; values in each comment).
// Tolerance 1e-9 (exact division).
import assert from 'node:assert/strict';
import { calculate } from '../engines/waist-to-hip-ratio-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9, `${msg}: got ${a}, expected ${b}`);
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const run = (o) => calculate({ units: 'metric', sex: 'female', waist: 80, hip: 100, ...o });
const c = (name, o, ratio, high, atCut, gap) => t(name, () => {
  const r = run(o); near(r.headline.amount, ratio, 'ratio');
  assert.equal(L(r, 'risk').text, high ? 'Substantially increased risk (WHO)' : 'Below the WHO cut-off');
  if (atCut !== undefined) near(L(r, 'waistAtCut').amount, atCut, 'waist at cut-off');
  if (gap !== undefined) { near(L(r, 'gap').amount, Math.abs(gap), 'gap'); assert.match(L(r, 'gap').label, gap >= 0 ? /above/ : /below/); }
});

c('B360 woman 30 in / 40 in = 0.75, below', { units: 'imperial', waist: 30, hip: 40 }, 0.75, false, 34, -4);
c('B360 woman 36 in / 40 in = 0.90, at or above', { units: 'imperial', waist: 36, hip: 40 }, 0.9, true, 34, 2);
c('PY woman 80 cm / 100 cm = 0.80, below (waist at cut-off 85)', {}, 0.8, false, 85, -5);
c('PY man 94 / 102 = 0.921569, above (cut-off waist 91.8)', { sex: 'male', waist: 94, hip: 102 }, 94 / 102, true, 91.8, 2.2);
c('PY man 91 / 101 = 0.90099 shows 0.90, at cut-off', { sex: 'male', waist: 91, hip: 101 }, 91 / 101, true, 90.9, 0.1);
c('PY woman 84.5 / 100 = 0.845 shows 0.85 (half up), at cut-off', { waist: 84.5, hip: 100 }, 0.845, true, 85, -0.5);
c('PY woman 84.4 / 100 = 0.844 shows 0.84, below', { waist: 84.4, hip: 100 }, 0.844, false, 85, -0.6);
c('PY man 85 / 100 = 0.85 is below the men\'s 0.90 (sex switch)', { sex: 'male', waist: 85, hip: 100 }, 0.85, false, 90, -5);
c('PY very large: man 102 / 98 = 1.040816', { sex: 'male', waist: 102, hip: 98 }, 102 / 98, true, 88.2, 13.8);
t('cm and inches give the same ratio (unit switch)', () => near(run({ units: 'imperial', waist: 31.5, hip: 39.37 }).headline.amount, run({ waist: 31.5 * 2.54, hip: 39.37 * 2.54 }).headline.amount, 'same'));
t('cut-off lines: MDC men 0.90, women 0.85', () => { assert.equal(L(run({ sex: 'male' }), 'cutoff').amount, 0.9); assert.equal(L(run({}), 'cutoff').amount, 0.85); });
t('not medical advice note', () => assert.ok(run({}).notes.some((n) => /not medical advice/.test(n))));
t('blank, zero or text inputs give a message', () => {
  for (const o of [{ waist: '' }, { waist: 0 }, { hip: '' }, { hip: 0 }, { waist: 'abc' }, { waist: '', hip: '' }]) { const r = run(o); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter your/); }
});
t('implausible values add a check-the-units note', () => assert.ok(run({ waist: 80, hip: 30 }).notes.some((n) => /unusual/.test(n))));

console.log(`${pass} passed`);
