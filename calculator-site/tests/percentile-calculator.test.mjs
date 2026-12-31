// Tests for engines/percentile-calculator.js. Run: node tests/percentile-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [MS]   Microsoft PERCENTILE.INC https://support.microsoft.com/office/percentile-inc-function-680f9539-45eb-410b-9a5e-c1355e5fe2ed :
//         data 1, 3, 2, 4; =PERCENTILE.INC(A2:A5,0.3) -> 1.9.
//  [MSR]  Microsoft PERCENTRANK.INC https://support.microsoft.com/en-us/Excel/functions/percentrank-inc-function :
//         data 13,12,11,8,4,3,2,1,1,1; x=2 -> 0.333, x=4 -> 0.555, x=8 -> 0.666, x=5 -> 0.583 (3 digits, truncated).
//  [NIST] e-Handbook 7.2.6.2 https://www.itl.nist.gov/div898/handbook/prc/section2/prc262.htm : 12 wafer resistivities,
//         90th percentile = 95.1981 by (N+1)p and 95.1957 by R7 (Excel's method).
//  [WPR]  Wikipedia Percentile rank https://en.wikipedia.org/wiki/Percentile_rank : 10 scores, 5 below 4 and 2 equal to 4 -> 60%;
//         9 below 7 and 1 equal -> 95%; 9 below 6 and none equal -> 90% (the list 1,2,3,3,3,4,4,5,5,7 has exactly these counts).
//  [PY]   python3 statistics.quantiles(method='inclusive') (R7) / 'exclusive' and a nearest-rank search with fractions; commands in comments.
import assert from 'node:assert/strict';
import { calculate } from '../engines/percentile-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const T = (r, id) => (r.lines.find((l) => l.id === id) || { text: '' }).text;
const pc = (data, p, o = {}) => calculate({ data, find: 'percentile', p, x: '', method: 'inc', rankMethod: 'excel', ...o });
const rk = (data, x, o = {}) => calculate({ data, find: 'rank', p: '', x, method: 'inc', rankMethod: 'excel', ...o });
const WAFER = '95.1772, 95.1567, 95.1937, 95.1959, 95.1442, 95.0610, 95.1591, 95.1195, 95.1065, 95.0925, 95.1990, 95.1682';
const MSR = '13 12 11 8 4 3 2 1 1 1';

t('MS PERCENTILE.INC(1,3,2,4; 0.3) = 1.9', () => near(pc('1, 3, 2, 4', 30).headline.amount, 1.9, 1e-12, 'inc'));
// NIST R7 95.1957; PY: python3 -c "import statistics as s;w=[...wafer...];print(s.quantiles(w,n=10,method='inclusive')[8], s.quantiles(w,n=10,method='exclusive')[8])" -> 95.19568 95.19807
t('NIST wafers 90th: R7 95.1957, (N+1)p 95.1981', () => {
  const r = pc(WAFER, 90); near(r.headline.amount, 95.19568, 1e-9, 'R7'); near(L(r, 'nist'), 95.19807, 1e-9, 'nist');
  near(pc(WAFER, 90, { method: 'nist' }).headline.amount, 95.1981, 5e-5, 'nist rounded');
});
// PY nearest rank on 15,20,35,40,50 (smallest v with count(<=v)/N >= P/100, Fractions): P5->15, P30->20, P40->20, P50->35, P100->50
t('PY nearest rank on 15, 20, 35, 40, 50', () => {
  for (const [p, e] of [[5, 15], [30, 20], [40, 20], [50, 35], [100, 50], [20, 15]]) assert.equal(pc('15 20 35 40 50', p, { method: 'nearest' }).headline.amount, e, `P${p}`);
});
// PY: python3 -c "import statistics as s;print(s.quantiles([15,20,35,40,50],n=5,method='inclusive')[1], s.median([15,20,35,40,50]))" -> 29.0 35
t('PY PERCENTILE.INC 40th of 15..50 = 29, 50th = median 35', () => { near(pc('15 20 35 40 50', 40).headline.amount, 29, 1e-12, 'p40'); near(pc('15 20 35 40 50', 50).headline.amount, 35, 1e-12, 'p50'); });
// PY: python3 -c "import statistics as s;print(s.quantiles([10,20,30,40,50,60,70,80],n=4,method='inclusive'))" -> [27.5, 45.0, 62.5]
t('PY quartiles of 10..80: 27.5, 45, 62.5; 0th = min, 100th = max', () => {
  const d = '10,20,30,40,50,60,70,80'; near(pc(d, 25).headline.amount, 27.5, 1e-12, 'q1'); near(pc(d, 50).headline.amount, 45, 1e-12, 'q2'); near(pc(d, 75).headline.amount, 62.5, 1e-12, 'q3');
  assert.equal(pc(d, 0).headline.amount, 10); assert.equal(pc(d, 100).headline.amount, 80); assert.equal(pc(d, 0, { method: 'nearest' }).headline.amount, 10);
});
// PY: python3 -c "import statistics as s,math;b=list(range(1,100001));print(s.quantiles(b,n=100,method='inclusive')[98], b[math.ceil(99*100000/100)-1])" -> 99000.01 99000
t('PY very large list 1..100000: 99th = 99000.01 (INC), 99000 (nearest rank)', () => {
  const d = Array.from({ length: 100000 }, (_, i) => i + 1).join(','); const r = pc(d, 99);
  near(r.headline.amount, 99000.01, 1e-6, 'inc'); assert.equal(L(r, 'nearest'), 99000);
});
// PY: python3 -c "import statistics as s;print(s.quantiles([1e15,2e15,3e15,4e15],n=4,method='inclusive'))" -> [1.75e15, 2.5e15, 3.25e15]
t('PY huge values: 25th of 1e15..4e15 = 1.75e15', () => near(pc('1e15 2e15 3e15 4e15', 25).headline.amount, 1.75e15, 1, 'huge'));
t('MSR PERCENTRANK.INC: 2 -> 0.333, 4 -> 0.555, 8 -> 0.666, 5 -> 0.583', () => {
  for (const [x, full, shown] of [[2, 1 / 3, '0.333'], [4, 5 / 9, '0.555'], [8, 2 / 3, '0.666'], [5, 7 / 12, '0.583']]) {
    const r = rk(MSR, String(x)); near(r.headline.amount, full * 100, 1e-9, `x=${x}`); assert.ok(T(r, 'excel').includes(`Excel shows ${shown}`), `shown ${x}`);
  }
});
t('WPR textbook rank on 1,2,3,3,3,4,4,5,5,7: 4 -> 60%, 7 -> 95%, 6 -> 90%', () => {
  const d = '1,2,3,3,3,4,4,5,5,7';
  for (const [x, e] of [[4, 60], [7, 95], [6, 90]]) near(rk(d, String(x), { rankMethod: 'mid' }).headline.amount, e, 1e-9, `x=${x}`);
});
t('Outside the list PERCENTRANK.INC is #N/A, textbook rank used; blanks and bad input give messages', () => {
  const r = rk('1 2 3', '10'); assert.equal(T(r, 'excel'), 'Not defined (#N/A)'); near(r.headline.amount, 100, 1e-9, 'all below'); assert.ok(r.notes.length);
  assert.equal(pc('', 50).headline.display.text, '–');
  assert.match(pc('1, 2, x', 50).summary, /not a number/);
  assert.match(pc('1 2 3', '').summary, /Enter the percentile/);
  assert.match(pc('1 2 3', 120).summary, /0 to 100/);
  assert.match(rk('1 2 3', '').summary, /Enter the value/);
  assert.equal(pc('7', 30).headline.amount, 7); // single value: every method returns it
  assert.equal(pc('0 0 0', 50).headline.amount, 0);
});

console.log(`${pass} passed`);
