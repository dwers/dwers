// Tests for engines/prime-factorization-calculator.js. Run: node tests/prime-factorization-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Prime Factorization https://calculator.net/prime-factorization-calculator.html :
//       820 ÷ 2 = 410, 410 ÷ 2 = 205, 205 ÷ 5 = 41 -> 820 = 41 × 5 × 2²; table: 60 = 2² × 3 × 5, 97 prime, 121 = 11², 1000 = 2³ × 5³.
//  [OS] OpenStax Prealgebra 2e 2.5 https://openstax.org/books/prealgebra/pages/2-5-prime-factorization-and-the-least-common-multiple :
//       48 = 2⁴·3, 84 = 2²·3·7, 120 = 2³·3·5.
//  [WP] Wikipedia Trial division https://en.wikipedia.org/wiki/Trial_division : 70 = 2 × 5 × 7.
//  [PY] python3 trial division, the one-liner:
//       python3 -c "def f(n):
//         r={};p=2
//         while p*p<=n:
//           while n%p==0: r[p]=r.get(p,0)+1; n//=p
//           p+=1
//         if n>1: r[n]=r.get(n,0)+1
//         return r
//       print(f(N))"
// Exact results compared as strings.
import assert from 'node:assert/strict';
import { calculate } from '../engines/prime-factorization-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id) || {};
const ex = (n) => line(calculate({ n }), 'exponent').text;

t('CN 820 = 2² × 5 × 41 with the ladder 820 ÷ 2, 410 ÷ 2, 205 ÷ 5', () => {
  const r = calculate({ n: '820' });
  assert.equal(r.headline.display.text, '2² × 5 × 41');
  assert.deepEqual(r.table.rows.map((x) => x[1]), ['820 ÷ 2 = 410', '410 ÷ 2 = 205', '205 ÷ 5 = 41', '41 is prime']);
});
t('CN table: 60 = 2² × 3 × 5, 121 = 11², 1000 = 2³ × 5³, 97 is prime', () => {
  assert.equal(ex('60'), '2² × 3 × 5'); assert.equal(ex('121'), '11²'); assert.equal(ex('1000'), '2³ × 5³');
  const r = calculate({ n: '97' }); assert.equal(r.headline.display.text, '97 is prime'); assert.equal(line(r, 'prime').text, 'Yes');
});
t('OS 48 = 2⁴ × 3, 84 = 2² × 3 × 7, 120 = 2³ × 3 × 5', () => { assert.equal(ex('48'), '2⁴ × 3'); assert.equal(ex('84'), '2² × 3 × 7'); assert.equal(ex('120'), '2³ × 3 × 5'); });
t('WP 70 = 2 × 5 × 7; expanded form of 120 = 2 × 2 × 2 × 3 × 5 (OS)', () => { assert.equal(ex('70'), '2 × 5 × 7'); assert.equal(line(calculate({ n: '120' }), 'expanded').text, '2 × 2 × 2 × 3 × 5'); });
t('PY divisors: 120 has 16, 820 divisor sum 1764', () => {
  // python3 -c "print(len([d for d in range(1,121) if 120%d==0]), sum(d for d in range(1,821) if 820%d==0))"
  assert.equal(line(calculate({ n: '120' }), 'divisors').amount, 16); assert.equal(line(calculate({ n: '820' }), 'sigma').text, '1,764');
});
t('PY 600851475143 = 71 × 839 × 1471 × 6857; 1,000,000 typed with commas = 2⁶ × 5⁶', () => {
  assert.equal(ex('600851475143'), '71 × 839 × 1,471 × 6,857'); assert.equal(ex('1,000,000'), '2⁶ × 5⁶');
});
t('PY 2^40 = 1099511627776 -> 2⁴⁰', () => assert.equal(ex('1099511627776'), '2⁴⁰'));
t('PY very large 2^53 - 1 = 9007199254740991 = 6361 × 69431 × 20394401', () => assert.equal(ex('9007199254740991'), '6,361 × 69,431 × 20,394,401'));
t('PY worst case semiprime 9007195909437503 = 94906247 × 94906249 (finishes)', () => assert.equal(ex('9007195909437503'), '94,906,247 × 94,906,249'));
t('PY largest prime below 2^53: 9007199254740881 is prime', () => assert.equal(line(calculate({ n: '9007199254740881' }), 'prime').text, 'Yes'));
t('Negative: -12 = -1 × 2² × 3; 0 and 1 have no factorization', () => {
  assert.equal(ex('-12'), '-1 × 2² × 3');
  assert.match(calculate({ n: '0' }).summary, /no prime factorization/); assert.match(calculate({ n: '1' }).summary, /neither prime nor composite/);
});
t('Blank, decimal, text and too large give a message, never throw', () => {
  for (const s of ['', '12.5', 'abc', '9007199254740992', '1e20', undefined]) assert.equal(calculate({ n: s }).headline.display.text, '–', String(s));
});

console.log(`${pass} passed`);
