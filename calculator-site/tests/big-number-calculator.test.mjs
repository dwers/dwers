// Tests for engines/big-number-calculator.js. Run: node tests/big-number-calculator.test.mjs
// Independent check: Python 3 arbitrary-precision ints and the decimal module (ROUND_HALF_UP), run 2026-12-31.
// Each case quotes the python3 expression whose printed value is the expected answer. Exact string comparison
// (thousands separators removed), so no tolerance.
import assert from 'node:assert/strict';
import { calculate } from '../engines/big-number-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const txt = (r, id) => ((r.lines.find((l) => l.id === id) || {}).text || '').replace(/,/g, '');
const X = '123456789012345678901234567890', Y = '987654321098765432109876543210';
const run = (o) => calculate({ x: X, y: Y, op: 'mul', places: 20, ...o });
const eq = (name, o, expected) => t(name, () => assert.equal(txt(run(o), 'result'), expected));

// python3 -c "print(123456789012345678901234567890+987654321098765432109876543210)"
eq('add two 30-digit numbers', { op: 'add' }, '1111111110111111111011111111100');
// python3 -c "print(123456789012345678901234567890-987654321098765432109876543210)"
eq('subtract to a negative', { op: 'sub' }, '-864197532086419753208641975320');
// python3 -c "print(123456789012345678901234567890*987654321098765432109876543210)"
eq('multiply defaults (60 digits)', {}, '121932631137021795226185032733622923332237463801111263526900');
// python3 -c "from decimal import *; getcontext().prec=200; print((Decimal(1)/Decimal(7)).quantize(Decimal('1e-50'),ROUND_HALF_UP))"
eq('1 / 7 to 50 places', { x: '1', y: '7', op: 'div', places: 50 }, '0.14285714285714285714285714285714285714285714285714');
// python3 -c "from decimal import *; getcontext().prec=200; print((Decimal(2)/Decimal(3)).quantize(Decimal('1e-20'),ROUND_HALF_UP))"
eq('2 / 3 to 20 places rounds half up', { x: '2', y: '3', op: 'div' }, '0.66666666666666666667');
// python3 -c "from decimal import *; print((Decimal(-7)/Decimal(2)).quantize(Decimal('1'),ROUND_HALF_UP))"  -> -4
eq('-7 / 2 to 0 places (half away from zero)', { x: '-7', y: '2', op: 'div', places: 0 }, '-4');
// python3 -c "from decimal import *; getcontext().prec=200; print(Decimal(2).sqrt().quantize(Decimal('1e-100'),ROUND_HALF_UP))"
eq('sqrt 2 to 100 places', { x: '2', op: 'sqrt', places: 100 }, '1.4142135623730950488016887242096980785696718753769480731766797379907324784621070388503875343276415727');
t('2^1000 exact: 302 digits, first and last 20 digits', () => {
  // python3 -c "s=str(2**1000); print(len(s), s[:20], s[-20:])"  -> 302 10715086071862673209 24386837205668069376
  const s = txt(run({ x: '2', y: '1000', op: 'pow' }), 'result');
  assert.equal(s.length, 302); assert.equal(s.slice(0, 20), '10715086071862673209'); assert.equal(s.slice(-20), '24386837205668069376');
});
// python3 -c "from decimal import *; print(Decimal(1)/Decimal(2**10))"
eq('negative power 2^-10', { x: '2', y: '-10', op: 'pow' }, '0.0009765625');
// python3 -c "print((10**100+7)%97)"
eq('(10^100 + 7) mod 97', { x: '1' + '0'.repeat(99) + '7', y: '97', op: 'mod' }, '16');
t('-17 mod 5: truncated -2, floored 3', () => {
  // python3 -c "print(-17 - int(-17/5)*5, (-17)%5)"  -> -2 3
  const r = run({ x: '-17', y: '5', op: 'mod' }); assert.equal(txt(r, 'result'), '-2'); assert.equal(txt(r, 'floormod'), '3');
});
// python3 -c "from decimal import *; print(int(Decimal('3.5e19'))+1)"
eq('E-notation 3.5e19 + 1', { x: '3.5e19', y: '1', op: 'add' }, '35000000000000000001');
// python3 -c "from decimal import *; print(Decimal('0.1')-Decimal('12345678901234567890.25'))"
eq('decimals 0.1 - 12345678901234567890.25', { x: '0.1', y: '12345678901234567890.25', op: 'sub' }, '-12345678901234567890.15');
t('very large: 500 nines x 500 eights = 1000 digits', () => {
  // python3 -c "p=int('9'*500)*int('8'*500); s=str(p); print(len(s), s[:15], s[-15:])" -> 1000 888888888888888 111111111111112
  const s = txt(run({ x: '9'.repeat(500), y: '8'.repeat(500) }), 'result');
  assert.equal(s.length, 1000); assert.equal(s.slice(0, 15), '888888888888888'); assert.equal(s.slice(-15), '111111111111112');
});
// python3 -c "print(len(str(99**99)))" -> 198
t('99^99 has 198 digits', () => assert.equal(txt(run({ x: '99', y: '99', op: 'pow' }), 'result').length, 198));
// python3 -c "from decimal import *; print(Decimal(-16).copy_abs().sqrt())" -> 4 (shown with i)
t('sqrt of -16 is 4 i, exact', () => { const r = run({ x: '-16', op: 'sqrt' }); assert.equal(r.headline.display.text, '4 i'); assert.equal(txt(r, 'rounded'), 'Exact'); });
// python3 -c "print(0**0)" -> 1
eq('zero: 0^0 = 1', { x: '0', y: '0', op: 'pow' }, '1');
eq('zero: 0 x Y = 0', { x: '0' }, '0');
t('blank X, bad input, divide by 0, huge power give messages', () => {
  for (const o of [{ x: '' }, { x: 'abc' }, { y: '0', op: 'div' }, { y: '0', op: 'mod' }, { x: '0', y: '-1', op: 'pow' }, { x: '7', y: '1000000', op: 'pow' }, { y: '', op: 'add' }]) {
    const r = run(o); assert.equal(r.headline.display.text, '–', JSON.stringify(o)); assert.ok(r.summary.length > 5);
  }
});

console.log(`${pass} passed`);
