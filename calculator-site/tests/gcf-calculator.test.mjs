// Tests for engines/gcf-calculator.js. Run: node tests/gcf-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [WP] Wikipedia, Euclidean algorithm https://en.wikipedia.org/wiki/Euclidean_algorithm :
//       1071 = 2 × 462 + 147; 462 = 3 × 147 + 21; 147 = 7 × 21 + 0 -> GCD 21.
//  [CN] Calculator.net GCF https://www.calculator.net/gcf-calculator.html : GCF(16, 88, 104) = 2 × 2 × 2 = 8 (prime factors);
//       GCF(268442, 178296) = 2 with remainders 90146, 88150, 1996, 326 (88150 - 1996 × 44), 40 (1996 - 326 × 6), 6 (326 - 40 × 8), 4, 2, 0;
//       GCF(268442, 178296, 66888) = 2.
//  [PY] python3 math.gcd, command in each comment.
// Exact integer results.
import assert from 'node:assert/strict';
import { calculate } from '../engines/gcf-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;
const gcf = (s) => txt(calculate({ numbers: s }), 'gcf');

t('WP 1071, 462 -> 21 with the three Euclid steps', () => {
  const r = calculate({ numbers: '1071, 462' });
  assert.equal(r.headline.display.text, '21');
  const steps = r.table.rows.filter((x) => x[0].startsWith('Step')).map((x) => x[1]);
  assert.deepEqual(steps, ['1071 = 2 × 462 + 147', '462 = 3 × 147 + 21', '147 = 7 × 21 + 0']);
});
t('CN 16, 88, 104 -> 8; common primes 2³', () => {
  const r = calculate({ numbers: '16, 88, 104' });
  assert.equal(gcf('16, 88, 104'), '8');
  assert.equal(r.table.rows.find((x) => x[0].startsWith('Common'))[1], '2³ = 8');
});
t('CN 268442, 178296 -> 2 with remainders 90146, 88150, 1996, 326, 40, 6, 4, 2, 0', () => {
  const r = calculate({ numbers: '268442, 178296' });
  assert.equal(r.headline.display.text, '2');
  const rems = r.table.rows.filter((x) => x[0].startsWith('Step')).map((x) => x[1].split(' + ')[1]);
  assert.deepEqual(rems, ['90146', '88150', '1996', '326', '40', '6', '4', '2', '0']);
  assert.ok(r.table.rows.some((x) => x[1] === '88150 = 44 × 1996 + 326'));
});
t('CN 268442, 178296, 66888 -> 2', () => assert.equal(gcf('268442 178296 66888'), '2'));
t('PY coprime 8, 15 -> 1 (python3 -c "import math;print(math.gcd(8,15))")', () => {
  const r = calculate({ numbers: '8, 15' }); assert.equal(txt(r, 'gcf'), '1'); assert.equal(txt(r, 'coprime'), 'Yes');
});
t('PY 100 multiples of 7919 -> 7919 (python3 -c "import math;print(math.gcd(*[i*7919 for i in range(1,101)]))")', () => {
  assert.equal(gcf(Array.from({ length: 100 }, (_, i) => (i + 1) * 7919).join(',')), '7,919');
});
t('PY 20-digit: gcd(12345678901234567890, 98765432109876543210) = 900000000090', () => {
  // python3 -c "import math;print(math.gcd(12345678901234567890,98765432109876543210))"
  assert.equal(gcf('12345678901234567890, 98765432109876543210'), '900,000,000,090');
});
t('PY very large: gcd(2^100·3^50, 2^80·3^70·5) = 2^80·3^50 = 867885413170065858204611327680832512371745357824', () => {
  // python3 -c "import math;print(math.gcd(2**100*3**50,2**80*3**70*5))"
  const r = calculate({ numbers: `${2n ** 100n * 3n ** 50n} ${2n ** 80n * 3n ** 70n * 5n}` });
  assert.equal(txt(r, 'gcf'), '867885413170065858204611327680832512371745357824');
});
t('PY 500-digit numbers: gcd(9...9, 8...87) = 3, table stays within 60 rows', () => {
  // python3 -c "import math;print(math.gcd(int('9'*500),int('8'*499+'7')))"
  const r = calculate({ numbers: '9'.repeat(500) + ', ' + '8'.repeat(499) + '7' });
  assert.equal(txt(r, 'gcf'), '3'); assert.ok(r.table.rows.length <= 60);
});
t('Negatives and zeros: GCF(-12, 18) = 6, GCF(0, 12) = 12 (python3 math.gcd(-12,18), math.gcd(0,12))', () => {
  assert.equal(gcf('-12, 18'), '6'); assert.equal(gcf('0, 12'), '12');
});
t('Blank, one number, all zeros, decimals and text give a message, never throw', () => {
  for (const s of ['', '5', '0 0', '2.5 5', 'twelve', undefined]) assert.equal(calculate({ numbers: s }).headline.display.text, '–', String(s));
});

console.log(`${pass} passed`);
