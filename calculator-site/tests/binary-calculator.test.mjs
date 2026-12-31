// Tests for engines/binary-calculator.js. Run: node tests/binary-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Binary Calculator https://www.calculator.net/binary-calculator.html :
//       addition result 100100 (10111 + 1101 with carries), 10111 × 11 = 1000101, 10101 ÷ 11 = 111 (no remainder),
//       10010 = (1 × 2^4) + (1 × 2^1) = 18, 10111 = 16 + 4 + 2 + 1 = 23.
//  [WP] Wikipedia Two's complement https://en.wikipedia.org/wiki/Two%27s_complement :
//       -5 in 8 bits = 1111 1011; 8-bit range -128..127; -1 = 1111 1111; -128 = 1000 0000.
//  [PY] python3 int(x, 2), bin(), format(), command in each comment.
import assert from 'node:assert/strict';
import { calculate } from '../engines/binary-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;
const run = (a, op, b = '', bits = '8') => calculate({ a, op, b, bits });

t('CN 10111 + 1101 = 100100 (23 + 13 = 36)', () => { const r = run('10111', 'add', '1101'); assert.equal(r.headline.display.text, '100100'); assert.equal(txt(r, 'result_dec'), '36'); });
t('CN 10111 × 11 = 1000101 (69)', () => assert.equal(run('10111', 'mul', '11').headline.display.text, '1000101'));
t('CN 10101 ÷ 11 = 111 remainder 0', () => { const r = run('10101', 'div', '11'); assert.equal(r.headline.display.text, '111'); assert.equal(txt(r, 'remainder'), '0'); });
t('CN 10010 -> 18 with place values; 10111 -> 23', () => {
  const r = run('10010', 'to-dec'); assert.equal(r.headline.display.text, '18');
  assert.deepEqual(r.table.rows.map((x) => x[2]), ['1 × 16 = 16', '0 × 8 = 0', '0 × 4 = 0', '1 × 2 = 2', '0 × 1 = 0', '18']);
  assert.equal(run('10111', 'to-dec').headline.display.text, '23');
});
t('PY decimal 18 -> 10010 by repeated division, remainders 0,1,0,0,1 (python3 -c "print(bin(18))")', () => {
  const r = run('18', 'from-dec'); assert.equal(r.headline.display.text, '10010'); assert.deepEqual(r.table.rows.slice(0, 5).map((x) => x[2]), ['0', '1', '0', '0', '1']);
});
t("WP subtraction to a negative: 101 - 1010 = -101 (-5), 8-bit two's complement 1111 1011", () => {
  const r = run('101', 'sub', '1010', '8'); assert.equal(r.headline.display.text, '-101'); assert.equal(txt(r, 'twos'), '1111 1011');
});
t("WP 8-bit range: -128 -> 1000 0000, -1 -> 1111 1111, 128 does not fit; PY 64-bit -1 = 64 ones", () => {
  assert.equal(txt(run('-10000000', 'to-dec', '', '8'), 'twos'), '1000 0000');
  assert.equal(txt(run('0', 'sub', '1', '8'), 'twos'), '1111 1111');
  const r = run('10000000', 'to-dec', '', '8'); assert.equal(txt(r, 'twos'), undefined); assert.ok(r.notes[0].includes('does not fit'));
  assert.equal(txt(run('-1', 'to-dec', '', '64'), 'twos'), Array(16).fill('1111').join(' ')); // python3 -c "print(format((1<<64)-1,'064b'))"
});
t('PY 110111 ÷ 101 = 1011 r 0; 1111 ÷ 100 = 11 r 11 (python3 -c "print(divmod(0b110111,0b101), divmod(0b1111,0b100))")', () => {
  assert.equal(run('110111', 'div', '101').headline.display.text, '1011');
  const r = run('1111', 'div', '100'); assert.equal(r.headline.display.text, '11 R 11'); assert.equal(txt(r, 'remainder_dec'), '3');
});
t('PY very large: 1000 ones × (1011 x 200) has 1800 bits, starts 1011101110, ends 0001000101', () => {
  // python3 -c "a=int('1'*1000,2);b=int('1011'*200,2);print(len(bin(a*b))-2, bin(a*b)[2:12], bin(a*b)[-10:])"
  const r = run('1'.repeat(1000), 'mul', '1011'.repeat(200)); const s = r.headline.display.text;
  assert.equal(s.length, 1800); assert.equal(s.slice(0, 10), '1011101110'); assert.equal(s.slice(-10), '0001000101');
});
t('Spaces, 0b prefix and zero: 0b1011 0110 + 0 = 10110110 (182)', () => { const r = run('0b1011 0110', 'add', '0'); assert.equal(r.headline.display.text, '10110110'); assert.equal(txt(r, 'result_dec'), '182'); });
t('Bad input gives a message, never throws', () => {
  assert.equal(run('102', 'add', '1').headline.display.text, '–'); assert.equal(run('1.1', 'add', '1').headline.display.text, '–');
  assert.equal(run('', 'add', '1').headline.display.text, '–'); assert.equal(run('101', 'add', '').headline.display.text, '–');
  assert.equal(run('101', 'div', '0').headline.display.text, '–'); assert.equal(run('12a', 'from-dec').headline.display.text, '–');
});

console.log(`${pass} passed`);
