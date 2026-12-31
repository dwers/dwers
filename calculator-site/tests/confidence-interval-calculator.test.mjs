// Tests for engines/confidence-interval-calculator.js. Run: node tests/confidence-interval-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NIST352] e-Handbook 1.3.5.2 https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm : N = 195, mean 9.261460,
//            s 0.022789, t = 1.9723, 95% interval (9.258242, 9.264679).
//  [NIST-T]  e-Handbook 1.3.6.7.2 t table https://itl.nist.gov/div898/handbook/eda/section3/eda3672.htm (3 decimals).
//  [NIST241] e-Handbook 7.2.4.1 https://itl.nist.gov/div898/handbook/prc/section2/prc241.htm : Wilson lower limit for n = 200,
//            p̂ = 0.13 with z = 1.645 is 0.09577 (the 90% two-sided interval has the same lower limit).
//  [PY]      python3 statistics.NormalDist / math (one-line command in each comment).
// Tolerance: printed rounding for NIST values; 1e-12 relative for Python values.
import assert from 'node:assert/strict';
import { calculate } from '../engines/confidence-interval-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, Math.max(1e-15, Math.abs(b) * 1e-12), msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const tcrit = (n, level) => L(calculate({ type: 'mean_t', n, mean: 0, sd: 1, level }), 'crit');

t('NIST352 example: n 195, mean 9.261460, s 0.022789 -> 95% (9.258242, 9.264679)', () => {
  const r = calculate({ type: 'mean_t', n: 195, mean: 9.261460, sd: 0.022789, level: '95' });
  near(L(r, 'lower'), 9.258242, 1.5e-6, 'lower'); near(L(r, 'upper'), 9.264679, 1.5e-6, 'upper'); near(L(r, 'crit'), 1.9723, 5e-5, 't');
});
t('NIST-T table: t for 80/90/95/98/99% at df 30, 5, 10, 20, 100', () => {
  near(tcrit(31, '80'), 1.310, 5e-4, 'df30 0.90'); near(tcrit(6, '90'), 2.015, 5e-4, 'df5 0.95'); near(tcrit(11, '95'), 2.228, 5e-4, 'df10 0.975');
  near(tcrit(21, '98'), 2.528, 5e-4, 'df20 0.99'); near(tcrit(101, '99'), 2.626, 5e-4, 'df100 0.995'); near(tcrit(2, '99'), 63.657, 5e-4, 'df1 0.995');
});
// PY: python3 -c "import math;print(math.tan(math.pi*0.475));q=0.95;print(math.sqrt(2*q*q/(1-q*q)))" -> 12.706204736174696 4.302652729749464
t('PY closed forms: df 1 (Cauchy) t = 12.7062047, df 2 t = 4.3026527 at 95%', () => {
  near(tcrit(2, '95'), 12.706204736174696, 1e-11, 'df1'); near(tcrit(3, '95'), 4.302652729749464, 1e-12, 'df2');
});
// PY (A&S 26.7.4 closed form for even df, then bisection; independent of the engine's incomplete beta):
// python3 -c "import math
// v=1000;c=lambda t:math.cos(math.atan(t/math.sqrt(v)));A=lambda t:math.sin(math.atan(t/math.sqrt(v)))*sum(math.prod((2*k-1)/(2*k) for k in range(1,j+1))*c(t)**(2*j) for j in range(v//2));lo,hi=0.0,10.0
// for i in range(100): m=(lo+hi)/2; (lo,hi)=(m,hi) if (1-A(m))/2>0.025 else (lo,m)
// print(lo)" -> 1.9623390808264183
t('PY df 1000, 95%: t = 1.96233908; over 10 million df the z value is used with a note', () => {
  near(tcrit(1001, '95'), 1.9623390808264183, 1e-10, 'df1000');
  const r = calculate({ type: 'mean_t', n: 2e7, mean: 0, sd: 1, level: '95' });
  near(L(r, 'crit'), 1.959963984540054, 1e-12, 'z'); assert.ok(r.notes.some((x) => /10 million/.test(x)));
});
// PY: python3 -c "from statistics import NormalDist as N;import math;z=N().inv_cdf(0.975);print(50-z*10/math.sqrt(30),50+z*10/math.sqrt(30))" -> 46.421611712565685 53.578388287434315
t('PY z interval: n 30, mean 50, σ 10, 95% -> 46.4216117 to 53.5783883', () => {
  const r = calculate({ type: 'mean_z', n: 30, mean: 50, sd: 10, level: '95' });
  rel(L(r, 'lower'), 46.421611712565685, 'lower'); rel(L(r, 'upper'), 53.578388287434315, 'upper');
});
// Python helper for the proportion cases (returns Wald lo, Wald hi, Wilson lo, Wilson hi):
// python3 -c "from statistics import NormalDist as N;import math
// def ci(x,n,L): z=N().inv_cdf(1-(1-L)/2);p=x/n;se=math.sqrt(p*(1-p)/n);d=1+z*z/n;c=(p+z*z/(2*n))/d;h=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return p-z*se,p+z*se,c-h,c+h
// print(ci(26,200,.90))"
t('NIST241 Wilson lower limit 0.09577 (n 200, p̂ 0.13, z 1.645); PY 90% limits', () => {
  const r = calculate({ type: 'prop', n: 200, successes: 26, level: '90' });
  near(L(r, 'wilson_lo'), 0.09577, 5e-6, 'NIST lower');
  rel(L(r, 'wilson_hi'), 0.1741041506736882, 'wilson hi'); rel(L(r, 'wald_lo'), 0.09088497956933994, 'wald lo'); rel(L(r, 'wald_hi'), 0.16911502043066007, 'wald hi');
});
// PY: ci(26,200,.95) -> (0.08339157841009281, 0.1766084215899072, 0.09028202279669321, 0.18366351872248404)
t('PY 26 of 200 at 95%: Wald 0.0833916-0.1766084, Wilson 0.0902820-0.1836635; Wald shown first when chosen', () => {
  const r = calculate({ type: 'prop', n: 200, successes: 26, level: '95', method: 'wald' });
  rel(L(r, 'wald_lo'), 0.08339157841009281, 'wald lo'); rel(L(r, 'wald_hi'), 0.1766084215899072, 'wald hi');
  rel(L(r, 'wilson_lo'), 0.09028202279669321, 'wilson lo'); rel(L(r, 'wilson_hi'), 0.18366351872248404, 'wilson hi');
  assert.match(r.headline.label, /Wald/); assert.equal(r.headline.display.text, '8.33916% to 17.6608%');
});
// PY: ci(0,20,.95) -> (0.0, 0.0, 1.4e-17, 0.1611251580528193); ci(4,20,.99) -> (-0.030389176846851246, 0.4303891768468513, 0.06156108002705063, 0.4879021606322014)
t('PY zero successes and a Wald limit below 0 (with notes)', () => {
  const a = calculate({ type: 'prop', n: 20, successes: 0, level: '95' });
  near(L(a, 'wilson_lo'), 0, 1e-15, 'lo'); rel(L(a, 'wilson_hi'), 0.1611251580528193, 'hi'); assert.ok(a.notes.some((x) => /Wilson/.test(x)));
  const b = calculate({ type: 'prop', n: 20, successes: 4, level: '99' });
  rel(L(b, 'wald_lo'), -0.030389176846851246, 'wald lo'); rel(L(b, 'wilson_lo'), 0.06156108002705063, 'wilson lo'); rel(L(b, 'wilson_hi'), 0.4879021606322014, 'wilson hi');
  assert.ok(b.notes.some((x) => /outside 0 to 100%/.test(x)));
});
// PY: ci(500000,1000000,.98) -> (0.4988368260629796, 0.5011631739370204, 0.4988368292104541, 0.5011631707895459)
t('PY very large sample: 500,000 of 1,000,000 at 98%', () => {
  const r = calculate({ type: 'prop', n: 1000000, successes: 500000, level: '98' });
  rel(L(r, 'wald_lo'), 0.4988368260629796, 'wald'); rel(L(r, 'wilson_lo'), 0.4988368292104541, 'wilson lo'); rel(L(r, 'wilson_hi'), 0.5011631707895459, 'wilson hi');
});
t('Zero SD gives a zero-width interval with a note', () => {
  const r = calculate({ type: 'mean_t', n: 10, mean: 5, sd: 0, level: '95' }); assert.equal(L(r, 'lower'), 5); assert.equal(L(r, 'upper'), 5); assert.ok(r.notes.length);
});
t('Bad input gives friendly messages, never throws', () => {
  assert.equal(calculate({ type: 'mean_t', n: '', mean: 1, sd: 1, level: '95' }).headline.display.text, '–');
  assert.match(calculate({ type: 'prop', n: 10, successes: 11, level: '95' }).summary, /cannot be more/);
  assert.match(calculate({ type: 'mean_t', n: 1, mean: 3, sd: 1, level: '95' }).summary, /at least 2/);
  assert.match(calculate({ type: 'mean_z', n: 2.5, mean: 3, sd: 1, level: '95' }).summary, /whole number/);
  assert.ok(!/NaN|undefined/.test(JSON.stringify(calculate({}))));
});

console.log(`${pass} passed`);
