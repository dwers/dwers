// Tests for engines/p-value-calculator.js. Run: node tests/p-value-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NIST-T]   t table https://itl.nist.gov/div898/handbook/eda/section3/eda3672.htm (df 10: 0.975 -> 2.228; df 5: 0.99 -> 3.365; df 1: 0.995 -> 63.657)
//  [NIST-CHI] chi-square table https://itl.nist.gov/div898/handbook/eda/section3/eda3674.htm (df 1: 0.95 -> 3.841; df 10: 0.99 -> 23.209; df 100: 0.95 -> 124.342)
//  [NIST-F]   F table https://itl.nist.gov/div898/handbook/eda/section3/eda3673.htm (alpha 0.05: (5,10) 3.326, (1,1) 161.448, (10,100) 1.927; (5,10) alpha 0.01 5.636)
//  [PY]       python3 closed forms that do not use the incomplete beta or gamma functions (Abramowitz and Stegun 26.7.3/26.7.4 for t,
//             the Poisson sum and erfc series for chi-square, (1 + 2F/d2)^(-d2/2) for F with d1 = 2). Command in each comment.
// NIST tables are checked by bracketing: the p-value must be on the right side of alpha at the critical value ± 0.0005 (its rounding).
// Python values: 1e-12 relative (1e-9 where the Python closed form itself loses digits).
import assert from 'node:assert/strict';
import { calculate } from '../engines/p-value-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg, r = 1e-12) => near(a, b, Math.abs(b) * r, msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const P = (dist, stat, df1, df2, tail = 'right') => calculate({ dist, stat, df1, df2, tail }).headline.amount;
const bracket = (dist, crit, df1, df2, alpha, tail = 'right') => {
  assert.ok(P(dist, crit - 0.0005, df1, df2, tail) > alpha, `${dist} p at ${crit} - 0.0005 should exceed ${alpha}`);
  assert.ok(P(dist, crit + 0.0005, df1, df2, tail) < alpha, `${dist} p at ${crit} + 0.0005 should be below ${alpha}`);
};

// PY: python3 -c "import math;print(0.5*math.erfc(1.96/math.sqrt(2))*2,0.5*math.erfc(-(-3.2)/math.sqrt(2)),0.5*math.erfc(9/math.sqrt(2)))" -> 0.04999579029644087 0.0006871379379158485 1.1285884059538422e-19
t('PY z: two-tailed 1.96 = 0.0499958; left tail of -3.2 = 0.000687138; right tail of 9 = 1.12859e-19', () => {
  rel(calculate({ dist: 'z', stat: 1.96, tail: 'auto' }).headline.amount, 0.04999579029644087, 'two');
  rel(P('z', -3.2, '', '', 'left'), 0.0006871379379158485, 'left'); rel(P('z', 9), 1.1285884059538422e-19, 'right');
});
t('NIST-T critical values bracket alpha: df 10 two-tailed 0.05 at 2.228; df 5 right 0.01 at 3.365; df 1 right 0.005 at 63.657', () => {
  bracket('t', 2.228, 10, '', 0.05, 'two'); bracket('t', 3.365, 5, '', 0.01); bracket('t', 63.657, 1, '', 0.005);
});
// PY df 3: python3 -c "import math;t=2.0;th=math.atan(t/math.sqrt(3));print((1-2/math.pi*(th+math.sin(th)*math.cos(th)))/2)" -> 0.06966298427942152
// PY df 5: python3 -c "import math;t=-1.2;th=math.atan(abs(t)/math.sqrt(5));c=math.cos(th);print((1-2/math.pi*(th+math.sin(th)*(c+2/3*c**3)))/2)" -> 0.14194552835305113
// PY df 2: python3 -c "import math;t=3.0;print(0.5*(1-t/math.sqrt(t*t+2)))" -> 0.047732983133354556
// PY df 4: python3 -c "import math;t=1.5;th=math.atan(t/2);s,c=math.sin(th),math.cos(th);print(1-s*(1+c*c/2))" -> 0.20799999999999996 (two-tailed)
t('PY t closed forms: df 3 right of 2 = 0.069663; df 5 left of -1.2 = 0.141946; df 2 right of 3 = 0.047733; df 4 two-tailed 1.5 = 0.208', () => {
  rel(P('t', 2, 3), 0.06966298427942152, 'df3'); rel(P('t', -1.2, 5, '', 'left'), 0.14194552835305113, 'df5');
  rel(P('t', 3, 2), 0.047732983133354556, 'df2'); rel(calculate({ dist: 't', stat: 1.5, df1: 4, tail: 'auto' }).headline.amount, 0.208, 'df4');
});
// PY: python3 -c "import math;print(math.atan(1e-8)/math.pi)" -> 3.183098861837907e-09 (df 1, Cauchy: right tail = atan(1/t)/pi)
// PY (numerical integration of the t density, u = 1/t substitution, Simpson 200,000 steps) df 25, t = 10 -> 1.6032054604462514e-10
t('PY extreme t: df 1 at t = 1e8 -> 3.1831e-9; df 25 at t = 10 -> 1.60321e-10', () => {
  rel(P('t', 1e8, 1), 3.183098861837907e-09, 'cauchy', 1e-9); rel(P('t', 10, 25), 1.6032054604462514e-10, 'df25', 1e-9);
});
t('NIST-CHI critical values bracket alpha: df 1 at 3.841 (0.05); df 10 at 23.209 (0.01); df 100 at 124.342 (0.05)', () => {
  bracket('chi2', 3.841, 1, '', 0.05); bracket('chi2', 23.209, 10, '', 0.01); bracket('chi2', 124.342, 100, '', 0.05);
});
// PY even df: python3 -c "import math;x=18.307;print(math.exp(-x/2)*sum((x/2)**i/math.factorial(i) for i in range(5)))" -> 0.05000058909139812
// PY: same with x=100, range(25) (df 50) -> 3.454931382984864e-05; x=500, range(5) (df 10) -> 4.414736099913731e-101
// PY odd df 3: python3 -c "import math;x=0.5;print(math.erfc(math.sqrt(x/2))+2*math.exp(-x/2)/math.sqrt(2*math.pi)*math.sqrt(x))" -> 0.918891411654676
t('PY chi-square closed forms: 18.307/df10 0.0500006; 100/df50 3.45493e-5; 500/df10 4.41474e-101; 0.5/df3 0.918891', () => {
  rel(P('chi2', 18.307, 10), 0.05000058909139812, 'df10'); rel(P('chi2', 100, 50), 3.454931382984864e-05, 'df50');
  rel(P('chi2', 500, 10), 4.414736099913731e-101, 'tiny'); rel(P('chi2', 0.5, 3), 0.918891411654676, 'df3');
  rel(P('chi2', 0.5, 3, '', 'left'), 1 - 0.918891411654676, 'df3 left', 1e-11);
});
t('NIST-F critical values bracket alpha: (5,10) 3.326 at 0.05 and 5.636 at 0.01; (1,1) 161.448; (10,100) 1.927', () => {
  bracket('f', 3.326, 5, 10, 0.05); bracket('f', 5.636, 5, 10, 0.01); bracket('f', 161.448, 1, 1, 0.05); bracket('f', 1.927, 10, 100, 0.05);
});
// PY: python3 -c "f=3.0;d2=10;print((1+2*f/d2)**(-d2/2))" -> 0.09536743164062497 (F with d1 = 2)
t('PY F(2, 10) at 3: right tail 0.0953674; F(1, 3) at 4 equals the t(3) two-tailed p at 2 (0.139326)', () => {
  rel(P('f', 3, 2, 10), 0.09536743164062497, 'f2');
  rel(P('f', 4, 1, 3), 2 * 0.06966298427942152, 'F = t²');
});
t('Zero statistic: z 0 two-tailed 1; t 0 right 0.5; chi-square 0 right 1; F 0 right 1', () => {
  assert.equal(calculate({ dist: 'z', stat: 0, tail: 'auto' }).headline.amount, 1); rel(P('t', 0, 7), 0.5, 't0');
  assert.equal(P('chi2', 0, 4), 1); assert.equal(P('f', 0, 3, 4), 1);
});
t('Significance lines and auto tail: chi-square defaults to right, t to two-tailed', () => {
  const r = calculate({ dist: 'chi2', stat: 3.9, df1: 1, tail: 'auto' }); assert.match(r.headline.label, /Right/); assert.equal(r.lines.find((l) => l.id === 'sig05').text, 'Yes');
  assert.match(calculate({ dist: 't', stat: 1, df1: 9, tail: 'auto' }).headline.label, /Two/);
});
t('Bad and blank inputs give friendly messages, never throw', () => {
  assert.match(calculate({ dist: 't', stat: 2, df1: '', tail: 'two' }).summary, /degrees of freedom/);
  assert.match(calculate({ dist: 'f', stat: 2, df1: 3, df2: 0, tail: 'right' }).summary, /df2/);
  assert.match(calculate({ dist: 'chi2', stat: -1, df1: 3, tail: 'right' }).summary, /cannot be negative/);
  assert.match(calculate({ dist: 't', stat: 2, df1: 1e8, tail: 'two' }).summary, /limited/);
  assert.equal(calculate({ dist: 'z', stat: '', tail: 'two' }).headline.display.text, '–');
  assert.ok(!/NaN|undefined/.test(JSON.stringify(calculate({}))));
});

console.log(`${pass} passed`);
