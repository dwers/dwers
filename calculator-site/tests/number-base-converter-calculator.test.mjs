// Tests for engines/number-base-converter-calculator.js. Run: node tests/number-base-converter-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CH1] Chortle (CCSU) https://chortle.ccsu.edu/AssemblyTutorial/Chapter-29/ass29_13.html :
//        0.625 × 2 = 1.25 (1), 0.25 × 2 = 0.5 (0), 0.5 × 2 = 1.0 (1) -> 0.101.
//  [CH2] Chortle (CCSU) https://chortle.ccsu.edu/AssemblyTutorial/Chapter-29/ass29_15.html : 0.1 = 0.00011001100... (0011 repeats).
//  [WP]  Wikipedia Base36 https://en.wikipedia.org/wiki/Base36 : 2147483647 = ZIK0ZJ; 9223372036854775807 = 1Y2P0IJ32E8E7.
//  [PY]  python3 int(s, base), oct(), hex() and fractions.Fraction digit-by-digit conversion:
//        python3 -c "from fractions import Fraction as F
//        def conv(fr,b,n):
//          D='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'; i=int(fr); f=fr-i; s=''; x=i
//          while x: s=D[x%b]+s; x//=b
//          s=s or '0'; ds=''
//          for _ in range(n): f*=b; d=int(f); ds+=D[d]; f-=d
//          return s+'.'+ds
//        print(conv(F(1,10),2,20))"
import assert from 'node:assert/strict';
import { calculate } from '../engines/number-base-converter-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;
const run = (n, from, to, places = 20) => calculate({ n, from, to, places });

t('CH1 0.625 -> 0.101 in binary with the doubling steps', () => {
  const r = run('0.625', 10, 2);
  assert.equal(r.headline.display.text, '0.101');
  assert.deepEqual(r.table.rows.filter((x) => x[1].includes('×')).map((x) => [x[1], x[2], x[3]]), [['0.625 × 2', '1.25', '1'], ['0.25 × 2', '0.5', '0'], ['0.5 × 2', '1', '1']]);
});
t('CH2 0.1 -> 0.0(0011); PY 20 digits cut off = 0.00011001100110011001', () => {
  const r = run('0.1', 10, 2, 20);
  assert.equal(txt(r, 'exact'), '0.0(0011)'); assert.equal(txt(r, 'truncated'), '0.00011001100110011001');
  assert.equal(txt(r, 'result'), '0.00011001100110011010'); // rounded: python3 -c "print(bin(round(0.1*2**20)))" -> 0b11001100110011010
});
t('WP base 36: 2147483647 = ZIK0ZJ and back; 9223372036854775807 = 1Y2P0IJ32E8E7', () => {
  assert.equal(run('2147483647', 10, 36).headline.display.text, 'ZIK0ZJ');
  assert.equal(run('zik0zj', 36, 10).headline.display.text, '2147483647'); // python3 -c "print(int('ZIK0ZJ',36))"
  assert.equal(run('9223372036854775807', 10, 36).headline.display.text, '1Y2P0IJ32E8E7');
});
t('PY 255.625 -> 11111111.101; FF.8 hex -> 377.4 octal = 255.5 decimal', () => {
  assert.equal(run('255.625', 10, 2).headline.display.text, '11111111.101');
  const r = run('FF.8', 16, 8); assert.equal(r.headline.display.text, '377.4'); assert.equal(txt(r, 'decimal'), '255.5');
});
t('PY base 3 and 7: 0.1 (decimal) -> 0.(0022) in base 3; 0.1 in base 7 (= 1/7) -> 0.(142857) in decimal', () => {
  assert.equal(txt(run('0.1', 10, 3, 8), 'exact'), '0.(0022)'); assert.equal(txt(run('0.1', 10, 3, 8), 'truncated'), '0.00220022');
  assert.equal(txt(run('0.1', 7, 10, 10), 'exact'), '0.(142857)'); // 1/7 in base 10; python3 -c "print(1/7)"
});
t('PY pi to 13 hex digits: 3.141592653589793 -> 3.243F6A8885A2F (cut off)', () => {
  assert.equal(txt(run('3.141592653589793', 10, 16, 13), 'truncated'), '3.243F6A8885A2F');
});
t('PY negative binary -101.11 -> -5.75', () => assert.equal(run('-101.11', 2, 10).headline.display.text, '-5.75'));
t('PY very large: 300 sevens in octal -> 225 hex digits, all F (python3 -c "x=int(\'7\'*300,8);print(len(hex(x))-2)")', () => {
  const s = run('7'.repeat(300), 8, 16).headline.display.text; assert.equal(s.length, 225); assert.equal(s, 'F'.repeat(225));
});
t('Rounding carries into the whole part: 0.9999 to 3 binary places -> 1.000', () => {
  // python3 -c "print(round(0.9999*8)/8)" -> 1.0
  const r = run('0.9999', 10, 2, 3); assert.equal(txt(r, 'result'), '1.000'); assert.equal(txt(r, 'truncated'), '0.111');
});
t('Zero, same base and 0 places', () => {
  assert.equal(run('0', 10, 2).headline.display.text, '0'); assert.equal(run('42', 10, 10).headline.display.text, '42');
  assert.equal(txt(run('0.1', 10, 2, 0), 'result'), '0');
});
t('Bad input gives a message, never throws', () => {
  for (const [n, f, to] of [['', 10, 2], ['19', 9, 2], ['1/2', 10, 2], ['1.2.3', 10, 2], ['12', 1, 2], ['12', 10, 37], ['12', '', ''], ['0,5', 10, 2]]) assert.equal(run(n, f, to).headline.display.text, '–', `${n} ${f} ${to}`);
});

console.log(`${pass} passed`);
