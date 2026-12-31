// Tests for engines/ratio-calculator.js. Run: node tests/ratio-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NCL] Newcastle University maths support, Ratios https://www.mas.ncl.ac.uk/ask/numeracy-maths-statistics/numeracy/ratios.html :
//        16:4 -> 4:1; 75:45:30:60 -> 5:3:2:4; 9:14 = 1 : 14/9; £64 shared 5:3 -> £40 and £24; 12 m³ in 3:2:1 -> gravel 6 m³.
//  [CN]  Calculator.net Ratio Calculator https://calculator.net/ratio-calculator.html : cake ratio 1:2:3 enlarged 5 times -> 5:10:15.
//  [PY]  python3 math.gcd / fractions, command in each comment.
// Exact string comparison.
import assert from 'node:assert/strict';
import { calculate } from '../engines/ratio-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const run = (o) => calculate({ mode: 'simplify', ratio: '', c: '', factor: '', total: '', ...o });
const L = (r, id) => r.lines.find((l) => l.id === id).text;
const c = (name, o, head) => t(name, () => assert.equal(run(o).headline.display.text, head));

c('NCL 16:4 -> 4:1', { ratio: '16:4' }, '4:1');
c('NCL 75:45:30:60 -> 5:3:2:4', { ratio: '75:45:30:60' }, '5:3:2:4');
t('NCL 9:14 in the form 1 : 14/9', () => assert.equal(L(run({ ratio: '9:14' }), 'unit'), '1 : 14/9'));
// python3 -c "from fractions import Fraction as F; print(F('1.5')/F('2.5'))" -> 3/5
c('PY decimals 1.5:2.5 -> 3:5', { ratio: '1.5:2.5' }, '3:5');
// python3 -c "from fractions import Fraction as F; print(F(1,2)/F(1,3))" -> 3/2
c('PY fractions 1/2:1/3 -> 3:2', { ratio: '1/2:1/3' }, '3:2');
// python3 -c "import math; a,b=123456789000,987654321000; g=math.gcd(a,b); print(a//g,b//g)" -> 13717421 109739369
c('PY very large 123456789000:987654321000', { ratio: '123456789000:987654321000' }, '13717421:109739369');
c('Zero term: 0:5 -> 0:1', { ratio: '0:5' }, '0:1');
// python3 -c "from fractions import Fraction as F; print(F(4*6,3))" -> 8
c('PY solve 3:4 = 6:? -> 8', { mode: 'solve', ratio: '3:4', c: '6' }, '8');
// python3 -c "from fractions import Fraction as F; print(F(7*5,3))" -> 35/3 = 11.666...
c('PY solve 3:7 = 5:? -> 35/3 (11.(6))', { mode: 'solve', ratio: '3:7', c: '5' }, '35/3 (11.(6))');
c('CN scale 1:2:3 by 5 -> 5 : 10 : 15', { mode: 'scale', ratio: '1:2:3', factor: '5' }, '5 : 10 : 15');
// python3 -c "from fractions import Fraction as F; print(F(2,3)*F('0.6'))" -> 2/5 (2 x 0.6 = 1.2, 3 x 0.6 = 1.8)
c('PY scale 2:3 by 0.6 -> 1.2 : 1.8', { mode: 'scale', ratio: '2:3', factor: '0.6' }, '1.2 : 1.8');
t('NCL share £64 in 5:3 -> 40 and 24, one part 8', () => { const r = run({ mode: 'share', ratio: '5:3', total: '64' }); assert.equal(r.headline.display.text, '40 : 24'); assert.equal(L(r, 'part'), '8'); });
t('NCL 12 m³ in 3:2:1 -> gravel (first share) 6', () => assert.equal(L(run({ mode: 'share', ratio: '3:2:1', total: '12' }), 'share1'), '6'));
// python3 -c "from fractions import Fraction as F; print(F(100,3), F(200,3))" -> 100/3 200/3
t('PY share 100 in 1:2 -> 100/3 and 200/3', () => { const r = run({ mode: 'share', ratio: '1:2', total: '100' }); assert.equal(L(r, 'share1'), '100/3 (33.(3))'); assert.equal(L(r, 'share2'), '200/3 (66.(6))'); });
t('Messages: blank, one term, all zero, A = 0 in solve, missing C', () => {
  assert.equal(run({ ratio: '' }).headline.display.text, '–');
  assert.match(run({ ratio: '12' }).summary, /at least two terms/);
  assert.match(run({ ratio: '0:0' }).summary, /non-zero/);
  assert.match(run({ mode: 'solve', ratio: '0:4', c: '6' }).summary, /A cannot be 0/);
  assert.match(run({ mode: 'solve', ratio: '3:4' }).summary, /Enter C/);
});

console.log(`${pass} passed`);
