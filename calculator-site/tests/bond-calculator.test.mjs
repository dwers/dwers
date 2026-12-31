// Tests for engines/bond-calculator.js. Run: node tests/bond-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]     Calculator.net Bond Calculator https://www.calculator.net/bond-calculator.html : $1,000 face, 5% coupon semiannual,
//           10 years, 6% yield -> price $925.61.
//  [FINRA]  https://www.finra.org/investors/insights/bond-yields-and-returns : $45 a year on a bond trading at $1,030 -> current yield 4.37%.
//  [MS-DUR] https://support.microsoft.com/en-us/office/duration-function-b254ea57-eadc-4602-a86a-c8e369334038 : 8% coupon, 9% yield,
//           semiannual, 1 Jul 2018 to 1 Jan 2048 (29.5 years, settlement on a coupon date) -> Macaulay 10.9191453.
//  [MS-MD]  https://support.microsoft.com/en-us/Excel/functions/mduration-function : 8%, 9%, semiannual, 1 Jan 2008 to 1 Jan 2016 -> 5.736.
//  [GIDDY]  https://pages.stern.nyu.edu/~igiddy/duration.htm : par bond, 7.5% YTM, semiannual (5 years), Macaulay 4.26, modified 4.106;
//           actual prices 110.94 at 5% and 90.35 at 10%.
//  [PY]     Separate python3 script /tmp/scratch/bond.py (sum of C/(1+r)**t + F/(1+r)**N; YTM by 300-step bisection), e.g.
//           python3 -c "print(1000/1.05**10)" -> 613.9132535
// Tolerance: half a unit of the source's last printed digit; 1e-6 for python values.
import assert from 'node:assert/strict';
import { calculate } from '../engines/bond-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ mode: 'price', face: 1000, coupon: 5, ytm: 6, price: '', years: 10, freq: '2', currency: 'USD', ...o });

t('CN $1,000 5% semiannual 10 years at 6% -> $925.61', () => near(calc({}).headline.amount, 925.61, 0.005, 'price'));
t('PY YTM from $925.61 -> 6.0000370%', () => near(calc({ mode: 'ytm', price: 925.61 }).headline.amount, 6.000037008, 1e-6, 'ytm'));
t('FINRA current yield $45 / $1,030 -> 4.37%; PY YTM 10 years semiannual -> 4.1307408%', () => {
  const r = calc({ mode: 'ytm', coupon: 4.5, price: 1030 });
  near(line(r, 'current'), 4.37, 0.005, 'current yield'); near(r.headline.amount, 4.130740805, 1e-6, 'ytm');
});
t('MS-DUR 8%, 9%, 29.5 years semiannual -> Macaulay 10.9191453', () => near(line(calc({ coupon: 8, ytm: 9, years: 29.5 }), 'macaulay'), 10.9191453, 5e-8, 'mac'));
t('MS-MD 8%, 9%, 8 years semiannual -> modified 5.736', () => near(line(calc({ coupon: 8, ytm: 9, years: 8 }), 'modified'), 5.736, 0.0005, 'mod'));
t('GIDDY par bond 7.5%, 5 years: price 100, Macaulay 4.26, modified 4.106', () => {
  const r = calc({ face: 100, coupon: 7.5, ytm: 7.5, years: 5 });
  near(r.headline.amount, 100, 1e-9, 'price'); near(line(r, 'macaulay'), 4.26, 0.005, 'mac'); near(line(r, 'modified'), 4.106, 0.0005, 'mod');
  assert.ok(r.summary.includes('at par'));
});
t('GIDDY same bond at 5% -> 110.94 and at 10% -> 90.35', () => {
  near(calc({ face: 100, coupon: 7.5, ytm: 5, years: 5 }).headline.amount, 110.94, 0.005, 'price 5%');
  near(calc({ face: 100, coupon: 7.5, ytm: 10, years: 5 }).headline.amount, 90.35, 0.005, 'price 10%');
});
t('PY zero coupon $1,000, 5%, 10 years yearly -> $613.9132535, Macaulay 10 years', () => {
  const r = calc({ coupon: 0, ytm: 5, freq: '1' }); near(r.headline.amount, 613.9132535, 1e-6, 'price'); near(line(r, 'macaulay'), 10, 1e-9, 'mac'); near(line(r, 'current'), 0, 0, 'cy');
});
t('PY zero coupon YTM: $500 for $1,000 in 10 years -> 7.1773463% (= 2^(1/10) - 1)', () => near(calc({ mode: 'ytm', coupon: 0, price: 500, freq: '1' }).headline.amount, 7.177346254, 1e-6, 'ytm'));
t('PY very large: $1bn 4.25% quarterly 30 years at 4.75% -> $920,266,938.9956; Macaulay 16.5205947; modified 16.3267149', () => {
  const r = calc({ face: 1e9, coupon: 4.25, ytm: 4.75, years: 30, freq: '4' });
  near(r.headline.amount, 920266938.9956, 0.001, 'price'); near(line(r, 'macaulay'), 16.520594688, 1e-6, 'mac'); near(line(r, 'modified'), 16.326714948, 1e-6, 'mod');
});
t('PY monthly 6% at 6% for 30 years -> par $1,000, Macaulay 13.9687977', () => {
  const r = calc({ coupon: 6, years: 30, freq: '12' }); near(r.headline.amount, 1000, 1e-6, 'price'); near(line(r, 'macaulay'), 13.968797705, 1e-6, 'mac');
});
t('PY negative yield -0.5%, 1% yearly, 10 years -> $1,154.2088596', () => near(calc({ coupon: 1, ytm: -0.5, freq: '1' }).headline.amount, 1154.2088596, 1e-6, 'price'));
t('PY 10.3 years semiannual is rounded to 21 payments -> $922.9248793 with a note', () => {
  const r = calc({ years: 10.3 }); near(r.headline.amount, 922.9248793, 1e-6, 'price'); assert.ok(r.notes[0].includes('21 payments'));
});
t('Blank and bad inputs give messages, never throw', () => {
  assert.equal(calc({ face: '' }).headline.display.text, '–');
  assert.ok(calc({ face: 0 }).summary.includes('more than zero'));
  assert.ok(calc({ years: '' }).summary.includes('years to maturity'));
  assert.ok(calc({ ytm: '' }).summary.includes('yield to maturity'));
  assert.ok(calc({ mode: 'ytm' }).summary.includes('Enter the price'));
  assert.ok(calc({ mode: 'ytm', price: 1e12 }).summary.includes('too high'));
  assert.ok(calc({ coupon: -1 }).summary.includes('negative'));
  assert.ok(calc({ years: 500 }).summary.includes('100 or less'));
});

console.log(`${pass} passed`);
