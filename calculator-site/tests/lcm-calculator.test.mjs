// Tests for engines/lcm-calculator.js. Run: node tests/lcm-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net LCM https://www.calculator.net/lcm : LCM(18, 26) = 234 (listing multiples);
//       LCM(21, 14, 38): 21 = 3 × 7, 14 = 2 × 7, 38 = 2 × 19, 3 × 7 × 2 × 19 = 798; GCF method LCM(14, 38) = 266, LCM(266, 21) = 798.
//  [OS] OpenStax Prealgebra 2e 2.5 https://openstax.org/books/prealgebra/pages/2-5-prime-factorization-and-the-least-common-multiple :
//       LCM(12, 18) = 36; LCM(15, 18) = 90 (2·3·3·5); LCM(50, 100) = 100; LCM(15, 20) = 60.
//  [PY] python3 math.lcm / math.gcd, command in each comment.
// Exact integer results, compared as strings.
import assert from 'node:assert/strict';
import { calculate } from '../engines/lcm-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;
const lcm = (s) => txt(calculate({ numbers: s }), 'lcm');

t('CN LCM(18, 26) = 234', () => assert.equal(lcm('18, 26'), '234'));
t('CN LCM(21, 14, 38) = 798 with prime-factor steps 3 × 7, 2 × 7, 2 × 19', () => {
  const r = calculate({ numbers: '21, 14, 38' });
  assert.equal(r.headline.display.text, '798');
  const rows = r.table.rows;
  assert.deepEqual(rows.slice(0, 3), [['21', '3 × 7'], ['14', '2 × 7'], ['38', '2 × 19']]);
  assert.equal(rows.find((x) => x[0] === 'LCM')[1], '2 × 3 × 7 × 19 = 798');
});
t('OS LCM(12, 18) = 36, LCM(15, 18) = 90, LCM(50, 100) = 100, LCM(15, 20) = 60', () => {
  assert.equal(lcm('12 18'), '36'); assert.equal(lcm('15,18'), '90'); assert.equal(lcm('50; 100'), '100'); assert.equal(lcm('15, 20'), '60');
});
t('PY LCM(12, 18, 30) = 180, GCF 6', () => { // python3 -c "import math;print(math.lcm(12,18,30), math.gcd(12,18,30))"
  const r = calculate({ numbers: '12, 18, 30' }); assert.equal(txt(r, 'lcm'), '180'); assert.equal(txt(r, 'gcf'), '6');
});
t('PY LCM(1..50) = 3099044504245996706400 (50 numbers)', () => { // python3 -c "import math;print(math.lcm(*range(1,51)))"
  const r = calculate({ numbers: Array.from({ length: 50 }, (_, i) => i + 1).join(' ') });
  assert.equal(txt(r, 'lcm'), '3099044504245996706400'); // over 18 digits: shown without commas
});
t('PY 30-digit numbers: LCM = 13548070124980948012498094801236261410', () => {
  // python3 -c "import math;print(math.lcm(123456789012345678901234567890, 987654321098765432109876543210))"
  assert.equal(lcm('123456789012345678901234567890, 987654321098765432109876543210'), '13548070124980948012498094801236261410');
});
t('PY very large: LCM(2^64, 3^40, 10^30) (BigInt, factor steps skipped above 10^12)', () => {
  // python3 -c "import math;print(math.lcm(2**64, 3**40, 10**30))"
  const r = calculate({ numbers: `${2n ** 64n}, ${3n ** 40n}, ${10n ** 30n}` });
  assert.equal(txt(r, 'lcm'), '208867102169433344809981968384000000000000000000000000000000');
  assert.ok(r.notes.some((n) => n.includes('10^12')));
});
t('PY two large primes 999999999989 and 999999999959 -> 999999999948000000000451', () => {
  // python3 -c "import math;print(math.lcm(999999999989, 999999999959))"
  const r = calculate({ numbers: '999999999989 999999999959' }); assert.equal(txt(r, 'lcm'), '999999999948000000000451');
  assert.equal(r.table.rows[0][1], '999999999989');
});
t('Negative numbers by size: LCM(-4, 6) = 12 (python3 math.lcm(-4,6) -> 12)', () => assert.equal(lcm('-4, 6'), '12'));
t('Zero in the list gives 0 (python3 math.lcm(0,5) -> 0)', () => assert.equal(calculate({ numbers: '0, 5' }).headline.display.text, '0'));
t('Blank, one number, decimals and junk give a message, never throw', () => {
  for (const s of ['', '7', '1.5, 2', 'abc', '1,,', undefined]) { const r = calculate({ numbers: s }); assert.equal(r.headline.display.text, '–', String(s)); assert.ok(r.summary.length > 10); }
  assert.equal(calculate({ numbers: Array(101).fill(2).join(',') }).headline.display.text, '–');
});

console.log(`${pass} passed`);
