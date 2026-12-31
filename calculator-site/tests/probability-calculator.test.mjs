// Tests for engines/probability-calculator.js. Run: node tests/probability-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [OS] OpenStax Introductory Statistics 3.3 https://openstax.org/books/introductory-statistics/pages/3-3-two-basic-rules-of-probability :
//       P(A AND B) = P(A)P(B) for independent events; P(A OR B) = P(A) + P(B) - P(A AND B); P(B') = 1 - P(B) (0.143 -> 0.857).
//  [PY] python3 fractions (exact) and math.expm1/log1p; command in each comment.
// Tolerance: 1e-12 relative.
import assert from 'node:assert/strict';
import { calculate } from '../engines/probability-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, Math.max(1e-300, Math.abs(b) * 1e-12), msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ format: 'decimal', trials: 0, focus: 'and', ...o });

// PY: python3 -c "from fractions import Fraction as F;a,b=F(6,10),F(35,100);print(float(a*b),float(a+b-a*b),float(a+b-2*a*b),float((1-a)*(1-b)))" -> 0.21 0.74 0.53 0.26
t('PY 0.6 and 0.35: and 0.21, or 0.74, exactly one 0.53, neither 0.26', () => {
  const r = calc({ pa: 0.6, pb: 0.35 });
  rel(r.headline.amount, 0.21, 'and'); rel(L(r, 'or'), 0.74, 'or'); rel(L(r, 'exactly'), 0.53, 'exactly'); rel(L(r, 'neither'), 0.26, 'neither');
  rel(L(r, 'notA'), 0.4, 'notA'); rel(L(r, 'notB'), 0.65, 'notB');
});
t('OS complement: P(B) 0.143 -> P(not B) 0.857', () => rel(L(calc({ pa: 0.5, pb: 0.143 }), 'notB'), 0.857, 'notB'));
// PY: python3 -c "from fractions import Fraction as F;a,b=F(1,2),F(1,4);print(float(a*b),float(a+b-a*b))" -> 0.125 0.625
t('PY percentages 50% and 25%: and 12.5%, or 62.5% (headline switch)', () => {
  const r = calc({ pa: 50, pb: 25, format: 'percent', focus: 'or' });
  rel(r.headline.amount, 0.625, 'or'); rel(L(r, 'and'), 0.125, 'and'); assert.equal(r.headline.display.text, '62.5%');
});
// PY: python3 -c "from fractions import Fraction as F;print(float(1-F(5,6)**4),float(F(1,6)**4))" -> 0.5177469135802469 0.0007716049382716049
t('PY at least one six in 4 rolls: 0.5177469; all four sixes 0.000771605', () => {
  const r = calc({ pa: 1 / 6, pb: 0, trials: 4, focus: 'atleast' });
  rel(r.headline.amount, 0.5177469135802469, 'atleast'); rel(L(r, 'all'), 0.0007716049382716049, 'all'); rel(L(r, 'expected'), 4 / 6, 'expected');
});
// PY: python3 -c "from fractions import Fraction as F;print(float(1-F(35,36)**24))" -> 0.49140387613090325
t('PY de Méré double sixes in 24 throws: 0.4914039', () => rel(calc({ pa: 1 / 36, trials: 24, focus: 'atleast' }).headline.amount, 0.49140387613090325, 'atleast'));
// PY: python3 -c "from fractions import Fraction as F;print(float(1-F(99,100)**100),float(1-F(99,100)**300))" -> 0.6339676587267705 0.9509591059287141
t('PY 1-in-100 chance: 100 tries 63.397%, 300 tries 95.096%', () => {
  rel(L(calc({ pa: 1, pb: 0, format: 'percent', trials: 100 }), 'atleast'), 0.6339676587267705, '100');
  rel(L(calc({ pa: 0.01, trials: 300 }), 'atleast'), 0.9509591059287141, '300');
});
// PY: python3 -c "import math;from fractions import Fraction as F;print(-math.expm1(1e6*math.log1p(-1e-6)),float(1-(1-F(1,10**12))**3))" -> 0.632120742768355 2.999999999997e-12
t('PY very large n (1e6 trials at 1e-6) and very small p (3 trials at 1e-12) stay accurate', () => {
  rel(L(calc({ pa: 1e-6, trials: 1e6 }), 'atleast'), 0.632120742768355, 'big n');
  rel(L(calc({ pa: 1e-12, trials: 3 }), 'atleast'), 2.999999999997e-12, 'tiny p');
});
t('Zero and certain events: P(A) 0 gives and 0, or = P(B); P(A) 1 gives at least once 1', () => {
  const r = calc({ pa: 0, pb: 0.3 }); assert.equal(r.headline.amount, 0); rel(L(r, 'or'), 0.3, 'or');
  assert.equal(L(calc({ pa: 1, pb: 0.3, trials: 5 }), 'atleast'), 1);
});
t('Bad and blank inputs give friendly messages, never throw', () => {
  assert.match(calc({ pa: 1.5, pb: 0.2 }).summary, /between 0 to 1.*Percentages/);
  assert.match(calc({ pa: 0.5, pb: 0.2, trials: 2.5 }).summary, /whole number/);
  assert.equal(calc({ pa: '' }).headline.display.text, '–');
  assert.ok(calc({ pa: 0.5, pb: 0.2, focus: 'atleast' }).notes.length); // no trials yet
  assert.ok(!/NaN|undefined/.test(JSON.stringify(calculate({}))));
});

console.log(`${pass} passed`);
