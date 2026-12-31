// Tests for engines/hex-calculator.js. Run: node tests/hex-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Hex Calculator https://www.calculator.net/hex-calculator.html :
//       8AB + B78 = 1423 (B + 8 = 19); 5DC - 3AF = 22D; FA × C3 = BE6E; FACE ÷ 12 = DEF;
//       2AA = 2 × 256 + 10 × 16 + 10 × 1 = 682; 1024 hex = 4096 + 0 + 32 + 4 = 4132; 1500 = 5 × 256 + 13 × 16 + 12 = 5DC.
//  [WP] Wikipedia Two's complement https://en.wikipedia.org/wiki/Two%27s_complement : -x = invert and add 1; N-bit range.
//  [PY] python3 int(x, 16), hex(), format(), command in each comment.
import assert from 'node:assert/strict';
import { calculate } from '../engines/hex-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;
const run = (a, op, b = '', bits = '16') => calculate({ a, op, b, bits });

t('CN 8AB + B78 = 1423', () => assert.equal(run('8AB', 'add', 'B78').headline.display.text, '1423'));
t('CN 5DC - 3AF = 22D', () => assert.equal(run('5DC', 'sub', '3AF').headline.display.text, '22D'));
t('CN FA × C3 = BE6E (lower case accepted)', () => assert.equal(run('fa', 'mul', 'c3').headline.display.text, 'BE6E'));
t('CN FACE ÷ 12 = DEF, remainder 0', () => { const r = run('FACE', 'div', '12'); assert.equal(r.headline.display.text, 'DEF'); assert.equal(txt(r, 'remainder'), '0'); });
t('CN 2AA -> 682 with place values 512, 160, 10; 1024 -> 4132', () => {
  const r = run('2AA', 'to-dec'); assert.equal(r.headline.display.text, '682');
  assert.deepEqual(r.table.rows.map((x) => x[2]), ['2 × 256 = 512', '10 × 16 = 160', '10 × 1 = 10', '682']);
  assert.equal(run('1024', 'to-dec').headline.display.text, '4,132');
});
t('CN decimal 1500 -> 5DC, remainders 12 (C), 13 (D), 5', () => {
  const r = run('1500', 'from-dec'); assert.equal(r.headline.display.text, '5DC'); assert.deepEqual(r.table.rows.slice(0, 3).map((x) => x[2]), ['12 (C)', '13 (D)', '5']);
});
t("PY two's complement: 1 - 2 = -1 -> FFFF (16-bit); -256 in 32 bits = FFFFFF00", () => {
  // python3 -c "print(format((1<<16)-1,'04X'), format((1<<32)-256,'08X'))"
  assert.equal(txt(run('1', 'sub', '2', '16'), 'twos'), 'FFFF (binary 1111 1111 1111 1111)');
  assert.ok(txt(run('-100', 'to-dec', '', '32'), 'twos').startsWith('FFFFFF00'));
});
t('PY DEADBEEF ÷ FF = DF8D4C R 3B (python3 -c "print(hex(0xDEADBEEF//0xFF), hex(0xDEADBEEF%0xFF))")', () => {
  assert.equal(run('0xDEADBEEF', 'div', 'FF').headline.display.text, 'DF8D4C R 3B');
});
t('PY very large: 500 F digits + 1 = 1 followed by 500 zeros (python3 -c "print(hex(int(\'F\'*500,16)+1)[:6])")', () => {
  const s = run('F'.repeat(500), 'add', '1').headline.display.text; assert.equal(s.length, 501); assert.equal(s, '1' + '0'.repeat(500));
});
t('PY decimal 123456789012345678901234567890 -> 18EE90FF6C373E0EE4E3F0AD2 (python3 hex())', () => {
  assert.equal(run('123456789012345678901234567890', 'from-dec').headline.display.text, '18EE90FF6C373E0EE4E3F0AD2');
});
t('Bad input gives a message, never throws', () => {
  assert.equal(run('XYZ', 'add', '1').headline.display.text, '–'); assert.equal(run('', 'to-dec').headline.display.text, '–');
  assert.equal(run('A', 'div', '0').headline.display.text, '–'); assert.equal(run('A', 'mul', '').headline.display.text, '–');
});

console.log(`${pass} passed`);
