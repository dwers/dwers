// Tests for engines/matrix-calculator.js. Run: node tests/matrix-calculator.test.mjs
// Sources (opened 2026-12-31): [MW] MathWorld Determinant https://mathworld.wolfram.com/Determinant.html (ad − bc; 3x3 expansion;
// det(AB) = det(A)det(B)), Matrix Inverse https://mathworld.wolfram.com/MatrixInverse.html ([a b; c d]⁻¹ = 1/(ad − bc)[d −b; −c a];
// invertible iff det ≠ 0), Matrix Rank https://mathworld.wolfram.com/MatrixRank.html (max number of independent rows).
// [PY] python3 fractions: a separate script (det by cofactors, inverse by Gauss–Jordan on [A | I], rank by elimination,
// products by sum of row × column); its printed results are quoted in each comment.
import assert from 'node:assert/strict';
import { calculate } from '../engines/matrix-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const T = (r, id) => (r.lines.find((l) => l.id === id) || { text: '' }).text;
const calc = (op, A, B = '') => calculate({ op, A, B });
const show = (rows) => `[${rows.map((r) => r.join(', ')).join('; ')}]`;

// MW 2x2 formula; PY: det A -2, inv [['-2','1'],['3/2','-1/2']]
t('MW/PY det [1 2; 3 4] = −2 and inverse [−2, 1; 3/2, −1/2]', () => {
  assert.equal(calc('det', '1 2; 3 4').headline.display.text, '-2');
  const r = calc('inv', '1 2; 3 4'); assert.equal(r.headline.display.text, show([['-2', '1'], ['3/2', '-1/2']])); assert.equal(T(r, 'check'), 'Identity matrix ✓'); assert.equal(T(r, 'dec'), '[-2, 1; 1.5, -0.5]');
});
// PY: det C 6, inv C [['2/3','1/6','-1/2'],['0','1/2','-1/2'],['-1/3','-1/3','1']], rank 3
t('PY 3x3 [2 0 1; 1 3 2; 1 1 2]: det 6, exact inverse, rank 3', () => {
  const A = '2 0 1; 1 3 2; 1 1 2';
  assert.equal(calc('det', A).headline.amount, 6);
  assert.equal(calc('inv', A).headline.display.text, show([['2/3', '1/6', '-1/2'], ['0', '1/2', '-1/2'], ['-1/3', '-1/3', '1']]));
  assert.equal(calc('rank', A).headline.amount, 3);
});
// PY: det E -306, inv E [['3/17','-1/306','-7/306'],['1/17','-20/153','13/153'],['-2/17','23/153','8/153']]
t('PY [6 1 1; 4 −2 5; 2 8 7]: det −306, inverse with /306 and /153', () => {
  const A = '6,1,1; 4,-2,5; 2,8,7';
  assert.equal(calc('det', A).headline.amount, -306);
  assert.equal(calc('inv', A).headline.display.text, show([['3/17', '-1/306', '-7/306'], ['1/17', '-20/153', '13/153'], ['-2/17', '23/153', '8/153']]));
});
// PY: det C0 0, rank C0 2 ; det S 0, rank S 2 ; rank R1 1
t('MW/PY singular matrices: no inverse; ranks 2, 2 and 1', () => {
  assert.match(calc('inv', '2 0 1; 1 3 2; 1 1 1').summary, /no inverse/); assert.equal(calc('rank', '2 0 1; 1 3 2; 1 1 1').headline.amount, 2);
  assert.equal(calc('det', '1 2 3; 4 5 6; 7 8 9').headline.amount, 0); assert.equal(calc('rank', '[[1,2,3],[4,5,6],[7,8,9]]').headline.amount, 2);
  assert.equal(calc('rank', '1 2 3; 2 4 6; 3 6 9').headline.amount, 1); assert.equal(calc('rank', '0 0; 0 0').headline.amount, 0);
});
// PY: det D 1/60, inv D [['12','-20'],['-15','30']] (fraction entries)
t('PY fraction entries [1/2 1/3; 1/4 1/5]: det 1/60, inverse [12, −20; −15, 30]', () => {
  assert.equal(calc('det', '1/2 1/3; 1/4 1/5').headline.display.text, '1/60');
  assert.equal(calc('inv', '0.5 1/3; 0.25 0.2').headline.display.text, show([['12', '-20'], ['-15', '30']]));
});
// PY: AB [['19','22'],['43','50']], BA [['23','34'],['31','46']]; det(AB) = 4 = (-2)(-2)
t('PY A × B and B × A for [1 2; 3 4], [5 6; 7 8]', () => {
  const r = calc('mul', '1 2; 3 4', '5 6; 7 8'); assert.equal(r.headline.display.text, '[19, 22; 43, 50]'); assert.equal(T(r, 'ba'), '[23, 34; 31, 46]'); assert.equal(T(r, 'det'), '4 = -2 × -2');
});
// PY: A+B [[6,8],[10,12]], A-B [[-4,-4],[-4,-4]]
t('PY A + B and A − B', () => { assert.equal(calc('add', '1 2; 3 4', '5 6; 7 8').headline.display.text, '[6, 8; 10, 12]'); assert.equal(calc('sub', '1 2; 3 4', '5 6; 7 8').headline.display.text, '[-4, -4; -4, -4]'); });
// PY: C x S [['9','12','15'],['27','33','39'],['19','23','27']]
t('PY 3x3 product [2 0 1; 1 3 2; 1 1 2] × [1 2 3; 4 5 6; 7 8 9]', () => assert.equal(calc('mul', '2 0 1\n1 3 2\n1 1 2', '1 2 3\n4 5 6\n7 8 9').headline.display.text, '[9, 12, 15; 27, 33, 39; 19, 23, 27]'));
t('MW transpose of [1 2 3; 4 5 6; 7 8 9] and a symmetric matrix', () => { assert.equal(calc('transpose', '1 2 3; 4 5 6; 7 8 9').headline.display.text, '[1, 4, 7; 2, 5, 8; 3, 6, 9]'); assert.equal(T(calc('transpose', '1 2; 2 1'), 'sym'), 'Yes (Aᵀ = A)'); });
// PY: det G 999999999999999999999999 (very large entries, exact)
t('PY very large entries [1e12 1; 1 1e12]: det = 10^24 − 1 exactly', () => assert.equal(calc('det', '1000000000000 1; 1 1000000000000').headline.display.text, '999999999999999999999999'));
t('Zero matrix, bad shapes and blanks give messages', () => {
  assert.equal(calc('det', '0 0; 0 0').headline.amount, 0);
  assert.equal(calc('det', '').headline.display.text, '–');
  assert.match(calc('det', '1 2 3; 4 5 6').summary, /square/);
  assert.match(calc('det', '5').summary, /2 or 3 rows/);
  assert.match(calc('det', '1 x; 3 4').summary, /not a number/);
  assert.match(calc('add', '1 2; 3 4', '1 2 3; 4 5 6; 7 8 9').summary, /same size/);
  assert.match(calc('mul', '1 2; 3 4', '').summary, /Enter matrix B/);
});

console.log(`${pass} passed`);
