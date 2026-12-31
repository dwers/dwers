// Tests for engines/permutation-combination-calculator.js. Run: node tests/permutation-combination-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [OSP] OpenStax Precalculus 11.5 https://openstax.org/books/precalculus/pages/11-5-counting-principles : P(12, 9) = 79,833,600;
//        C(5, 2) = C(5, 3) = 10; P(4, 3) = 24; C(4, 3) = 4; 9 swimmers, first three places = 504.
//  [OSC] OpenStax Contemporary Mathematics 7.3 https://openstax.org/books/contemporary-mathematics/pages/7-3-combinations :
//        8C3 = 56, 12C5 = 792, 15C9 = 5,005, 52C2 = 1,326, 21C6 = 54,264, 38C5 printed as 501,492 (a typo: python3 -c "import math;print(math.comb(38,5))" -> 501942, so 501,942 is tested), 28C8 = 3,108,105.
//  [MIF] Math is Fun https://www.mathsisfun.com/combinatorics/combinations-permutations.html : 10³ = 1,000; 16P3 = 3,360;
//        16C3 = 16C13 = 560; 3 scoops from 5 flavours with repetition = 35; 16! = 20,922,789,888,000.
//  [PY]  python3 math.comb / math.perm (exact integers); command in each comment.
// All values are exact integers, compared as strings.
import assert from 'node:assert/strict';
import { calculate } from '../engines/permutation-combination-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const txt = (r, id) => (r.lines.find((l) => l.id === id) || { text: '' }).text;
const c = (n, r, type = 'ncr') => calculate({ n, r, type });

t('OSC combinations: 56, 792, 5,005, 1,326, 54,264, 3,108,105; PY 38C5 = 501,942', () => {
  assert.equal(c(8, 3).headline.display.text, '56'); assert.equal(c(12, 5).headline.display.text, '792'); assert.equal(c(15, 9).headline.display.text, '5,005');
  assert.equal(c(52, 2).headline.display.text, '1,326'); assert.equal(c(21, 6).headline.display.text, '54,264'); assert.equal(c(38, 5).headline.display.text, '501,942');
  assert.equal(c(28, 8).headline.display.text, '3,108,105');
});
t('OSP permutations and combinations: P(12,9) 79,833,600; P(9,3) 504; P(4,3) 24; C(4,3) 4; C(5,2) = C(5,3) = 10', () => {
  assert.equal(c(12, 9, 'npr').headline.display.text, '79,833,600'); assert.equal(c(9, 3, 'npr').headline.display.text, '504');
  assert.equal(txt(c(4, 3), 'npr'), '24'); assert.equal(txt(c(4, 3), 'ncr'), '4'); assert.equal(txt(c(5, 2), 'ncr'), '10'); assert.equal(txt(c(5, 3), 'ncr'), '10');
});
t('MIF all four cases: 10³ = 1,000; 16P3 3,360; 16C3 = 16C13 = 560; 5 flavours 3 scoops with repetition 35; 16P16 = 16!', () => {
  assert.equal(c(10, 3, 'npr_rep').headline.display.text, '1,000'); assert.equal(txt(c(16, 3), 'npr'), '3,360');
  assert.equal(txt(c(16, 3), 'ncr'), '560'); assert.equal(txt(c(16, 13), 'ncr'), '560');
  assert.equal(c(5, 3, 'ncr_rep').headline.display.text, '35'); assert.equal(txt(c(16, 16), 'npr'), '20,922,789,888,000');
});
// PY: python3 -c "import math;print(math.comb(100,50),math.comb(49,6),math.comb(52,5),math.comb(60,30))" -> 100891344545564193334812497256 13983816 2598960 118264581564861424
t('PY exact big values: C(100,50) all 30 digits; C(49,6) 13,983,816; C(52,5) 2,598,960; C(60,30) beyond 2^53', () => {
  const r = c(100, 50); assert.equal(txt(r, 'ncr'), '100,891,344,545,564,193,334,812,497,256'); assert.equal(r.headline.display.text, '1.008913445 × 10^29');
  assert.equal(txt(c(49, 6), 'ncr'), '13,983,816'); assert.equal(txt(c(52, 5), 'ncr'), '2,598,960'); assert.equal(txt(c(60, 30), 'ncr'), '118,264,581,564,861,424');
});
// PY: python3 -c "import math;print(math.comb(1000000000,2),1000000000**2)" -> 499999999500000000 1000000000000000000
t('PY very large n: C(1e9, 2) and (1e9)² exactly', () => {
  assert.equal(txt(c(1e9, 2), 'ncr'), '499,999,999,500,000,000'); assert.equal(txt(c(1e9, 2), 'npr_rep'), '1,000,000,000,000,000,000');
});
// PY: python3 -c "import math,sys;sys.set_int_max_str_digits(0);s=str(math.perm(1000,500));print(len(s),s[:12])" -> 1434 329788636409
t('PY P(1000, 500) has 1,434 digits starting 3297886364 (over 1,000 digits, so not written out)', () => {
  const r = c(1000, 500, 'npr'); assert.match(txt(r, 'npr'), /^1,434 digits/);
  assert.equal(r.headline.display.text, '3.297886364 × 10^1,433');
});
// PY: python3 -c "import math,sys;sys.set_int_max_str_digits(0);s=str(math.comb(66000,33000));print(len(s),s[:12]);s=str(math.comb(200000,100000));print(len(s),s[:8])" -> 19866 296401414190 / 60204 17805628
t('PY huge answers: C(66000, 33000) exact with 19,866 digits; C(200000, 100000) approximate, 60,204 digits', () => {
  const a = c(66000, 33000); assert.equal(a.headline.display.text, '2.964014142 × 10^19,865'); assert.match(txt(a, 'ncr'), /^19,866 digits/);
  const b = c(200000, 100000); assert.equal(b.headline.display.text, '≈ 1.78056 × 10^60,203'); assert.match(txt(b, 'ncr'), /About 60,204 digits/);
});
t('Zero and r > n: C(0,0) = 1; C(3,5) = P(3,5) = 0 with a note, but with repetition C(7,5) = 21 and 3⁵ = 243', () => {
  assert.equal(c(0, 0).headline.display.text, '1');
  const r = c(3, 5); assert.equal(txt(r, 'ncr'), '0'); assert.equal(txt(r, 'npr'), '0'); assert.equal(txt(r, 'ncr_rep'), '21'); assert.equal(txt(r, 'npr_rep'), '243'); assert.ok(r.notes.length);
});
t('Bad and blank inputs give friendly messages, never throw', () => {
  assert.match(c(5.5, 2).summary, /whole numbers/); assert.match(c(-1, 2).summary, /whole numbers/);
  assert.match(c(2e9, 2).summary, /limited/); assert.match(calculate({ n: 10, r: '', type: 'ncr' }).summary, /both n and r/);
  assert.ok(!/NaN|undefined/.test(JSON.stringify(calculate({}))));
});

console.log(`${pass} passed`);
