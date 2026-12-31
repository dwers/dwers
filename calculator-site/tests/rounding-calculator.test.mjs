// Tests for engines/rounding-calculator.js. Run: node tests/rounding-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net Rounding Calculator https://calculator.net/rounding-calculator.html method examples:
//        half up (toward +inf): -5.50 -> -5, -5.51 -> -6, -5.49 -> -5; half down: -5.50 -> -6; ceiling -5.01 -> -5, 5.01 -> 6;
//        floor -5.01 -> -6, 5.99 -> 5; half to even 5.5 -> 6, 6.5 -> 6, -7.5 -> -8; half away from zero -5.5 -> -6;
//        half toward zero 5.5 -> 5, -5.5 -> -5; nearest 1/8: 15.65 -> 15.625, 15.70 -> 15.75, 15.80 -> 15.75.
//  [PY]  python3 decimal module (ROUND_HALF_UP = away from zero, ROUND_HALF_DOWN = toward zero, ROUND_HALF_EVEN, ROUND_CEILING,
//        ROUND_FLOOR, ROUND_DOWN = truncate); command in each comment.
// Exact string comparison.
import assert from 'node:assert/strict';
import { calculate } from '../engines/rounding-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const R = (o) => calculate({ to: 'dp', n: 2, custom: '', method: 'half-away', ...o });
const c = (name, o, want) => t(name, () => assert.equal(R(o).headline.display.text, want));
const W = (x, method) => R({ x, to: '1', method }).headline.display.text;

// python3 -c "from decimal import Decimal as D, ROUND_HALF_UP as HU; print(D('1.005').quantize(D('0.01'),HU), round(1.005,2))" -> 1.01 1.0
c('PY 1.005 to 2 places half up = 1.01 (float round gives 1.0)', { x: '1.005' }, '1.01');
// python3 -c "from decimal import Decimal as D, ROUND_HALF_EVEN as HE; print(D('2.675').quantize(D('0.01'),HE), D('2.665').quantize(D('0.01'),HE))" -> 2.68 2.66
c('PY 2.675 half even = 2.68', { x: '2.675', method: 'half-even' }, '2.68');
c('PY 2.665 half even = 2.66', { x: '2.665', method: 'half-even' }, '2.66');
t('CN half up toward +inf: -5.50 -> -5, -5.51 -> -6, -5.49 -> -5', () => { assert.equal(W('-5.50', 'half-up'), '-5'); assert.equal(W('-5.51', 'half-up'), '-6'); assert.equal(W('-5.49', 'half-up'), '-5'); });
t('CN half down toward -inf: -5.50 -> -6, -5.51 -> -6, -5.49 -> -5', () => { assert.equal(W('-5.50', 'half-down'), '-6'); assert.equal(W('-5.51', 'half-down'), '-6'); assert.equal(W('-5.49', 'half-down'), '-5'); });
t('CN ceiling -5.01 -> -5, -5.99 -> -5, 5.01 -> 6; floor -5.01 -> -6, 5.99 -> 5', () => {
  assert.equal(W('-5.01', 'ceil'), '-5'); assert.equal(W('-5.99', 'ceil'), '-5'); assert.equal(W('5.01', 'ceil'), '6');
  assert.equal(W('-5.01', 'floor'), '-6'); assert.equal(W('5.99', 'floor'), '5');
});
t('CN half to even 5.5 -> 6, 6.5 -> 6, -7.5 -> -8; away from zero -5.5 -> -6; toward zero 5.5 -> 5, -5.5 -> -5', () => {
  assert.equal(W('5.5', 'half-even'), '6'); assert.equal(W('6.5', 'half-even'), '6'); assert.equal(W('-7.5', 'half-even'), '-8');
  assert.equal(W('-5.5', 'half-away'), '-6'); assert.equal(W('5.5', 'half-zero'), '5'); assert.equal(W('-5.5', 'half-zero'), '-5');
});
// python3 -c "from decimal import Decimal as D, ROUND_DOWN as DN, ROUND_FLOOR as FL, ROUND_CEILING as C; print(D('-2.9').quantize(D(1),DN), D('-2.1').quantize(D(1),FL), D('-2.9').quantize(D(1),C))" -> -2 -3 -2
t('PY truncate -2.9 -> -2, floor -2.1 -> -3, ceiling -2.9 -> -2', () => { assert.equal(W('-2.9', 'trunc'), '-2'); assert.equal(W('-2.1', 'floor'), '-3'); assert.equal(W('-2.9', 'ceil'), '-2'); });
t('CN nearest 1/8: 15.65 -> 15.625, 15.70 -> 15.75, 15.80 -> 15.75', () => {
  for (const [x, w] of [['15.65', '15.625'], ['15.70', '15.75'], ['15.80', '15.75']]) assert.equal(R({ x, to: 'custom', custom: '1/8' }).headline.display.text, w);
});
// python3 -c "from decimal import Context, Decimal as D, ROUND_HALF_UP as HU; print(Context(prec=2,rounding=HU).plus(D('1234')))" -> 1.2E+3
t('PY 1234 to 2 significant figures = 1200 (1.2 × 10³)', () => { const r = R({ x: '1234', to: 'sf', n: 2 }); assert.equal(r.headline.display.text, '1200'); assert.equal(r.lines.find((l) => l.id === 'sci').text, '1.2 × 10³'); });
// python3 -c "from decimal import Context, Decimal as D, ROUND_HALF_UP as HU; print(Context(prec=2,rounding=HU).plus(D('0.004567')))" -> 0.0046
c('PY 0.004567 to 2 sf = 0.0046', { x: '0.004567', to: 'sf', n: 2 }, '0.0046');
// python3 -c "from decimal import Context, Decimal as D, ROUND_HALF_UP as HU; print(Context(prec=3,rounding=HU).plus(D('9.996')))" -> 10.0
c('PY 9.996 to 3 sf = 10.0 (carries into a new digit)', { x: '9.996', to: 'sf', n: 3 }, '10.0');
// python3 -c "from decimal import Decimal as D, ROUND_HALF_UP as HU; print((D('7.3')/D('0.5')).quantize(D('1'),HU)*D('0.5'))" -> 7.5
c('PY 7.3 to the nearest 0.5 = 7.5', { x: '7.3', to: '0.5' }, '7.5');
// python3 -c "from decimal import Decimal as D, ROUND_HALF_UP as HU; print((D('1234.5')/D(100)).quantize(D(1),HU)*100)" -> 1200
c('PY 1234.5 to the nearest 100 = 1200', { x: '1234.5', to: '100' }, '1200');
c('Nearest 0.01 keeps two decimals: 2.396 -> 2.40', { x: '2.396', to: '0.01' }, '2.40');
// python3 -c "from decimal import Decimal as D, ROUND_HALF_EVEN as HE, getcontext; getcontext().prec=60; print(D('123456789012345678901234567890.5').quantize(D(1),HE))"
c('PY very large 123456789012345678901234567890.5 half even -> ...890', { x: '123456789012345678901234567890.5', to: '1', method: 'half-even' }, '123456789012345678901234567890');
// [PYDOC] https://docs.python.org/3/library/decimal.html : Decimal('7.325').quantize(Decimal('.01'), rounding=ROUND_DOWN) -> 7.32
c('PYDOC 7.325 truncated to 2 places = 7.32', { x: '7.325', method: 'trunc' }, '7.32');
c('Zero to 3 sf = 0', { x: '0', to: 'sf', n: 3 }, '0');
// python3 gives -0.00 for D('-0.0001').quantize(D('0.01'), ROUND_HALF_UP); the page shows 0.00 without the sign
c('PY -0.0001 to 2 places = 0.00 (sign of zero dropped)', { x: '-0.0001' }, '0.00');
c('Fraction input 2/3 to 4 places = 0.6667', { x: '2/3', n: 4 }, '0.6667');
t('Bad input, 0 significant figures, blank and bad multiple give messages', () => {
  assert.match(R({ x: 'abc' }).summary, /not a number/);
  assert.match(R({ x: '5', to: 'sf', n: 0 }).summary, /1 or more/);
  assert.equal(R({ x: '' }).headline.display.text, '–');
  assert.match(R({ x: '5', to: 'custom', custom: '0' }).summary, /greater than 0/);
});

console.log(`${pass} passed`);
