// Tests for engines/factor-calculator.js. Run: node tests/factor-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CS] CalculatorSoup Factors Calculator https://calculatorsoup.com/calculators/math/factors.php :
//       48 -> 1, 2, 3, 4, 6, 8, 12, 16, 24, 48 (10 factors), pairs 1 × 48, 2 × 24, 3 × 16, 4 × 12, 6 × 8;
//       18 -> pairs (1, 18), (2, 9), (3, 6); 16 -> 1, 2, 4, 8, 16; -6 -> pairs (1, -6), (-1, 6), (2, -3), (-2, 3).
//  [CM] Cuemath Factors of 36 https://www.cuemath.com/numbers/factors-of-36 : 1, 2, 3, 4, 6, 9, 12, 18, 36; negative pairs
//       (-1, -36) ... (-6, -6); 36 = 2² × 3²; sum of factors 91.
//  [PY] python3, command in each comment.
import assert from 'node:assert/strict';
import { calculate } from '../engines/factor-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id) || {};

t('CS 48: ten factors and five pairs', () => {
  const r = calculate({ n: '48', negatives: false });
  assert.equal(line(r, 'factors').text, '1, 2, 3, 4, 6, 8, 12, 16, 24, 48'); assert.equal(line(r, 'count').amount, 10);
  assert.deepEqual(r.table.rows.map((x) => x[1]), ['1 × 48', '2 × 24', '3 × 16', '4 × 12', '6 × 8']);
});
t('CS 18 pairs (1, 18), (2, 9), (3, 6); 16 -> 1, 2, 4, 8, 16', () => {
  assert.deepEqual(calculate({ n: '18' }).table.rows.map((x) => x[1]), ['1 × 18', '2 × 9', '3 × 6']);
  assert.equal(line(calculate({ n: '16' }), 'factors').text, '1, 2, 4, 8, 16');
});
t('CS -6 pairs (1, -6), (-1, 6), (2, -3), (-2, 3)', () => {
  assert.deepEqual(calculate({ n: '-6' }).table.rows.map((x) => [x[1], x[2]]), [['1 × -6', '-1 × 6'], ['2 × -3', '-2 × 3']]);
});
t('CM 36: factors, 2² × 3², sum 91, perfect square, negative pairs', () => {
  const r = calculate({ n: '36', negatives: true });
  assert.equal(line(r, 'factors').text, '±1, ±2, ±3, ±4, ±6, ±9, ±12, ±18, ±36'); assert.equal(line(r, 'count').amount, 18);
  assert.equal(line(r, 'prime').text, '2² × 3²'); assert.equal(line(r, 'sum').text, '91'); assert.match(line(r, 'type').text, /perfect square/);
  assert.deepEqual(r.table.rows.map((x) => x[2]), ['-1 × -36', '-2 × -18', '-3 × -12', '-4 × -9', '-6 × -6']);
});
t('PY perfect numbers 6 and 28, prime 97, abundant 12', () => {
  // python3 -c "print([n for n in (6,28,12,97) if sum(d for d in range(1,n) if n%d==0)==n])"  -> [6, 28]
  assert.match(line(calculate({ n: '28' }), 'type').text, /perfect/); assert.match(line(calculate({ n: '6' }), 'type').text, /perfect/);
  assert.equal(line(calculate({ n: '97' }), 'type').text, 'prime, deficient'); assert.match(line(calculate({ n: '12' }), 'type').text, /abundant/);
});
t('PY 8648640 has 448 factors, sum 40965120, 224 pairs', () => {
  // python3 -c "n=8648640;d=[i for i in range(1,n+1) if n%i==0];print(len(d),sum(d))"
  const r = calculate({ n: '8,648,640' }); assert.equal(line(r, 'count').amount, 448); assert.equal(line(r, 'sum').text, '40,965,120'); assert.equal(line(r, 'pairs').amount, 224);
  assert.equal(r.table.rows.length, 60); assert.ok(r.notes.some((x) => x.includes('first 60')));
});
t('PY very large 2^53 - 1: 8 factors 1, 6361, 69431, 20394401, 441650591, 129728784761, 1416003655831, 9007199254740991', () => {
  // python3: products of the primes 6361, 69431, 20394401 (see verify note)
  assert.equal(line(calculate({ n: '9007199254740991' }), 'factors').text, '1, 6,361, 69,431, 20,394,401, 441,650,591, 129,728,784,761, 1,416,003,655,831, 9,007,199,254,740,991');
});
t('PY 963761198400 has 6720 factors, sum 5531765944320; list capped at 1000', () => {
  // python3 -c "import math;F={2:6,3:4,5:2,7:1,11:1,13:1,17:1,19:1,23:1};print(math.prod(e+1 for e in F.values()),math.prod((p**(e+1)-1)//(p-1) for p,e in F.items()))"
  const r = calculate({ n: '963761198400' }); assert.equal(line(r, 'count').amount, 6720); assert.equal(line(r, 'sum').text, '5,531,765,944,320');
  assert.match(line(r, 'factors').text, /5,720 more\)$/); assert.equal(r.headline.display.text, '6,720 factors');
});
t('1 has the single factor 1; 0 gives a message', () => {
  assert.equal(line(calculate({ n: '1' }), 'factors').text, '1'); assert.equal(calculate({ n: '0' }).headline.display.text, '–');
});
t('Blank, decimal, text and too large give a message, never throw', () => {
  for (const s of ['', '4.5', 'x', '9007199254740992', undefined]) assert.equal(calculate({ n: s }).headline.display.text, '–', String(s));
});

console.log(`${pass} passed`);
