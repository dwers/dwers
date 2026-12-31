// Tests for engines/average-calculator.js. Run: node tests/average-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [OMNI] Omni Calculator Average https://www.omnicalculator.com/math/average : 24, 55, 17, 87, 100 -> sum 283, mean 56.6;
//         56, 75, 88, 45, 92 -> 71.2; GPA 4,3,3,2 with credits 3,4,4,2 -> 40/13 ≈ 3.08; salaries 4 x 1000 + 16000 -> mean 4000.
//  [GD]   Google Docs AVERAGE.WEIGHTED https://support.google.com/docs/answer/9084098 : values 2,4 weights 1,3 -> 3.5;
//         values 2,4 weights 10,15 -> 3.2; grades 95,90,85,88,82 weights 25,10,15,20,30 -> 87.7.
//  [PY]   python3 statistics (mean, median, multimode) and fractions, command in each comment.
// Exact string comparison of displayed values (4 decimal places unless the value ends sooner).
import assert from 'node:assert/strict';
import { calculate } from '../engines/average-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const R = (list, weights = '', dp = 4) => calculate({ list, weights, dp });
const L = (r, id) => r.lines.find((l) => l.id === id).text;

t('OMNI 24, 55, 17, 87, 100 -> sum 283, mean 56.6; PY median 55', () => {
  // python3 -c "import statistics as S; print(S.mean([24,55,17,87,100]), S.median([24,55,17,87,100]))" -> 56.6 55
  const r = R('24, 55, 17, 87, 100'); assert.equal(r.headline.display.text, '56.6'); assert.equal(L(r, 'sum'), '283'); assert.equal(L(r, 'median'), '55');
  assert.equal(L(r, 'min'), '17'); assert.equal(L(r, 'max'), '100'); assert.equal(L(r, 'range'), '83'); assert.equal(L(r, 'count'), '5');
});
t('OMNI 56, 75, 88, 45, 92 -> 71.2', () => assert.equal(R('56 75 88 45 92').headline.display.text, '71.2'));
t('OMNI salaries 1000 x4 and 16000 -> mean 4,000; PY median 1,000', () => {
  // python3 -c "import statistics as S; print(S.mean([1000,1000,1000,1000,16000]), S.median([1000,1000,1000,1000,16000]))" -> 4000 1000
  const r = R('1000\n1000\n1000\n1000\n16000'); assert.equal(r.headline.display.text, '4,000'); assert.equal(L(r, 'median'), '1,000'); assert.equal(L(r, 'mode'), '1,000 (4 times)');
});
t('PY 1, 2, 2, 3, 12 -> mean 4, median 2, mode 2', () => {
  // python3 -c "import statistics as S; print(S.mean([1,2,2,3,12]), S.median([1,2,2,3,12]), S.multimode([1,2,2,3,12]))" -> 4 2 [2]
  const r = R('1, 2, 2, 3, 12'); assert.equal(r.headline.display.text, '4'); assert.equal(L(r, 'median'), '2'); assert.equal(L(r, 'mode'), '2 (2 times)');
});
t('PY even count median 3, 1, 4, 1, 5, 9 -> 3.5; two modes 1 and 5', () => {
  // python3 -c "import statistics as S; print(S.median([3,1,4,1,5,9]), S.multimode([3,1,4,1,5,9,5]))" -> 3.5 [1, 5]
  assert.equal(L(R('3 1 4 1 5 9'), 'median'), '3.5'); assert.equal(L(R('3 1 4 1 5 9 5'), 'mode'), '1, 5 (each 2 times)');
});
// python3 -c "import statistics as S; from fractions import Fraction as F; print(S.mean([F('0.1'),F('0.2')]))" -> 3/20 = 0.15 (no float error)
t('PY 0.1, 0.2 -> 0.15 exactly', () => assert.equal(R('0.1, 0.2').headline.display.text, '0.15'));
// python3 -c "import statistics as S; print(S.mean([-5,0,5,10]), S.median([-5,0,5,10]))" -> 2.5 2.5 (zero and negatives)
t('PY -5, 0, 5, 10 -> mean 2.5, median 2.5', () => { const r = R('-5 0 5 10'); assert.equal(r.headline.display.text, '2.5'); assert.equal(L(r, 'median'), '2.5'); });
// python3 -c "import statistics as S; from fractions import Fraction as F; print(S.mean([F(1),F(2),F(2)]), round(S.mean([F(1),F(2),F(2)]),4))" -> 5/3 1.6667
t('PY 1, 2, 2 -> 1.6667, exact 1.(6)', () => { const r = R('1 2 2'); assert.equal(r.headline.display.text, '1.6667'); assert.equal(L(r, 'meanExact'), '1.(6)'); });
// python3 -c "import statistics as S; print(S.mean([10**20+1, 10**20+3]))" -> 100000000000000000002
t('PY very large 1e20+1 and 1e20+3 -> mean 100,000,000,000,000,000,002 exactly', () => {
  const r = R('100000000000000000001 100000000000000000003'); assert.equal(r.headline.display.text, '100,000,000,000,000,000,002'); assert.equal(L(r, 'range'), '2');
});
t('GD weighted 2,4 with 1,3 -> 3.5', () => assert.equal(R('2, 4', '1, 3').headline.display.text, '3.5'));
t('GD weighted 2,4 with 10,15 -> 3.2', () => assert.equal(R('2 4', '10 15').headline.display.text, '3.2'));
t('GD weighted grades 95,90,85,88,82 with 25%,10%,15%,20%,30% -> 87.7', () => {
  // python3 -c "from fractions import Fraction as F; x=[95,90,85,88,82]; w=[25,10,15,20,30]; print(F(sum(a*b for a,b in zip(x,w)),sum(w)))" -> 877/10
  const r = R('95, 90, 85, 88, 82', '25, 10, 15, 20, 30'); assert.equal(r.headline.display.text, '87.7'); assert.equal(L(r, 'sumwx'), '8,770');
});
// python3 -c "print(round(40/13,4))" -> 3.0769 (OMNI shows ≈ 3.08)
t('OMNI GPA 4,3,3,2 with credits 3,4,4,2 -> 40/13 = 3.0769', () => assert.equal(R('4 3 3 2', '3 4 4 2').headline.display.text, '3.0769'));
t('Messages: blank, bad number, weight count mismatch, weights summing to 0', () => {
  assert.equal(R('').headline.display.text, '–');
  assert.match(R('1 x').summary, /"x" is not a number/);
  assert.match(R('1 2 3', '1 2').summary, /3 numbers but 2 weights/);
  assert.match(R('1 2', '1 -1').summary, /add up to 0/);
});

// python3 -c "import statistics as S; print(S.mean([10**300,3*10**300])==2*10**300)" -> True
t('PY 1e300 and 3e300 -> mean 2 × 10³⁰⁰ (scientific form for huge values)', () => assert.equal(R('1e300 3e300').headline.display.text, '2 × 10³⁰⁰'));

console.log(`${pass} passed`);
