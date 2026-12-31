// Tests for engines/scientific-calculator.js. Run: node tests/scientific-calculator.test.mjs
// Expected values come from Python 3's math module (independent of the engine), each command in the comment,
// and from the sources' worked examples:
//  [MW-P] MathWorld Precedence https://mathworld.wolfram.com/Precedence.html : -4^2 = -(4^2) = -16; (-4)^2 = 16.
//  [MW-T] MathWorld Power Tower https://mathworld.wolfram.com/PowerTower.html : towers group from the right.
//  [MW-F] MathWorld Factorial https://mathworld.wolfram.com/Factorial.html : 0! = 1, 4! = 24, 5! = 120.
//  [DLMF] NIST DLMF Table 4.17.1 https://dlmf.nist.gov/4.17 : sin(pi/6) = 1/2, tan(pi/4) = 1, sin(pi) = 0, cos(pi/2) = 0.
// Tolerance: answers are compared at 1e-9 relative (display is 12 significant digits); display strings compared exactly.
import assert from 'node:assert/strict';
import { calculate, evaluateExpression } from '../engines/scientific-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const ev = (s, angle = 'deg') => { const r = evaluateExpression(s, angle); assert.ok(r.ok, `${s}: ${r.error}`); return r; };
const val = (s, exp, angle) => t(`${s} (${angle || 'deg'}) = ${exp}`, () => near(ev(s, angle).value, exp, s));
const shows = (s, txt, angle) => t(`${s} shows "${txt}"`, () => assert.equal(calculate({ expr: s, angle: angle || 'deg' }).headline.display.text, txt));
const err = (s, re) => t(`${s} gives a friendly error`, () => { const r = calculate({ expr: s, angle: 'deg' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, re); });

// python3 -c "print(2*(3+4)**2)"  -> 98
val('2(3+4)^2', 98);
// python3 -c "print(round(0.1+0.2,12))" -> 0.3 (float noise hidden)
shows('0.1+0.2', '0.3');
// [DLMF] sin(pi) = 0, in both angle modes
shows('sin(180)', '0');
shows('sin(pi)', '0', 'rad');
shows('cos(90)', '0');
// [DLMF] sin(30°) = 1/2 ; python3 -c "import math;print(math.sin(math.radians(30))+math.sqrt(2))" -> 1.9142135623730951
val('sin(30)', 0.5);
val('sin(30) + sqrt(2)', 1.9142135623730951);
// [DLMF] tan(45°) = 1 ; python3 -c "import math;print(math.tan(math.pi/4))"
val('tan(45)', 1);
val('tan(pi/4)', 1, 'rad');
// [MW-P] -4^2 = -16 and (-4)^2 = 16
val('-4^2', -16);
val('(-4)^2', 16);
// [MW-T] python3 -c "print(2**(3**2))" -> 512
val('2^3^2', 512);
// [MW-F] 0! = 1, 4! = 24 ; python3 -c "import math;print(math.factorial(5)/(math.factorial(2)*math.factorial(3)))" -> 10.0
val('0!', 1);
val('4!', 24);
val('5!/(2!3!)', 10);
// python3 -c "import math;print(math.factorial(20))" -> 2432902008176640000
val('20!', 2432902008176640000);
// python3 -c "import math;print(f'{math.factorial(170):.11e}')" -> 7.25741561531e+306 (very large input)
shows('170!', '7.25741561531 × 10^306');
// python3 -c "import math;print(2*math.pi)" -> 6.283185307179586 (implicit multiplication)
val('2pi', 6.283185307179586);
val('2π', 6.283185307179586);
// python3 -c "print(1/2*math.pi)" -> 1.5707963267948966 (implicit × is ordinary ×, left to right)
val('1/2pi', 1.5707963267948966);
// python3 -c "print(3*(4+1))" -> 15
val('3(4+1)', 15);
// python3 -c "print(200*15/100)" -> 30.0 (percent)
val('200 × 15%', 30);
val('50%', 0.5);
// python3 -c "import math;print(math.log10(1000), math.log(math.e**2), math.log2(8))" -> 3.0 2.0 3.0
val('log(1000)', 3);
val('ln(e^2)', 2);
val('log2(8)', 3);
val('log25', Math.log10(25)); // python3 -c "import math;print(math.log10(25))" -> 1.3979400086720377
// python3 -c "import math;print(math.degrees(math.asin(0.5)), math.degrees(math.atan(1)))" -> 30.000000000000004 45.0
val('asin(0.5)', 30);
val('atan(1)', 45);
// python3 -c "import math;print(math.asin(0.5))" -> 0.5235987755982989 (radians mode)
val('asin(0.5)', 0.5235987755982989, 'rad');
// python3 -c "import math;print(math.sinh(1), math.cosh(0), math.tanh(0.5))"
val('sinh(1)', 1.1752011936438014);
val('cosh(0)', 1);
val('tanh(0.5)', 0.46211715726000974);
// python3 -c "import math;print(math.exp(1), math.sqrt(2)/2, math.pi*math.e)"
val('exp(1)', 2.718281828459045);
val('sqrt(2)/2', 0.7071067811865476);
val('pie', 8.539734222673566); // pi × e written together
// python3 -c "print(-27 ** (1/3))" -> cube root of -27 = -3
val('cbrt(-27)', -3);
val('abs(-7.5)', 7.5);
// round halves away from zero; python3 -c "import math;print(math.floor(-2.5), math.ceil(-2.5))" -> -3 -2
val('round(2.5)', 3);
val('round(-2.5)', -3);
val('floor(-2.5)', -3);
val('ceil(-2.5)', -2);
// python3 -c "print(1.5e3*2)" -> 3000.0 (exponent notation)
val('1.5e3*2', 3000);
// zero
val('0', 0);
shows('1-0.9-0.1', '0');
t('expression as read shows the added multiplication signs', () => {
  assert.equal(ev('2pi').read, '2 × π');
  assert.equal(ev('3(4+1)').read, '3 × (4 + 1)');
  assert.equal(ev('-2^2').read, '−(2^2)');
  assert.equal(ev('2^3^2').read, '2^(3^2)');
});
t('worked steps listed in order', () => {
  const r = calculate({ expr: '3(4+1)', angle: 'deg' });
  assert.deepEqual(r.table.rows, [['1', '4 + 1 = 5'], ['2', '3 × 5 = 15']]);
});
t('missing closing bracket is added with a note', () => { const r = calculate({ expr: '2*(3+4', angle: 'deg' }); assert.equal(r.headline.display.text, '14'); assert.match(r.notes.join(' '), /missing closing bracket/); });
err('', /Type an expression/);
err('1/0', /zero/);
err('sqrt(-4)', /negative/);
err('tan(90)', /undefined/);
err('foo(2)', /not a name/);
err('2+', /ends too soon/);
err('3.5!', /whole number/);
err('171!', /too large/);
err('2)', /without a matching/);
err('ln(0)', /above 0/);
err('asin(2)', /−1 to 1/);
err('10^400', /too large/);
err('x'.repeat(501), /longer than 500/);
err('('.repeat(150) + '1', /nested|deep/);
err('alert(1)', /not a name/);
t('blank and odd inputs never throw', () => { for (const x of [undefined, null, 0, '', '   ', '()', '+-', '√', '%']) calculate({ expr: x, angle: 'rad' }); });

console.log(`${pass} passed`);
