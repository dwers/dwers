// Tests for engines/ira-calculator.js. Run: node tests/ira-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [IRS] IR-2026-136 https://irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500 : 2027 IRA limit
//        $7,500, catch-up $1,100; deduction phase-outs single covered $83,000-$93,000, MFJ covered $133,000-$153,000, spouse
//        covered $250,000-$260,000, MFS $0-$10,000.
//  [CN]  Calculator.net IRA calculator default https://www.calculator.net/ira-calculator.html : $30,000 balance, $7,500/yr, 6%,
//        age 30 to 65, 25% tax now, 15% in retirement -> traditional IRA $1,066,343, after tax $906,392, taxable savings $563,434.
//  [PY]  python3 closed-form future-value formulas (commands in comments). Tolerance $1 for CN (page shows whole dollars), else $0.01.
import assert from 'node:assert/strict';
import { calculate } from '../engines/ira-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ contribution: 7500, balance: 30000, age: 30, retireAge: 65, rate: 6, taxNow: 25, taxRetire: 15, cap: true, filing: 'single', covered: 'none', magi: 80000, ...o });

t('CN default: IRA $1,066,343, after tax $906,392, taxable $563,434', () => {
  const r = calc({}); near(r.headline.amount, 1066343, 0.5, 'ira'); near(line(r, 'iraAfterTax'), 906392, 0.5, 'after tax'); near(line(r, 'taxable'), 563434, 0.5, 'taxable');
  assert.equal(r.table.rows.length, 35);
});
// IRS cap: $7,500 for ages 45-49 then $8,600 for 50-64. python3 -c "print(7500*((1.07**5-1)/.07)*1.07**15 + 8600*((1.07**15-1)/.07))"
t('IRS+PY $10,000 wanted, age 45 to 65, 7%: capped $7,500 then $8,600 -> $335,108.12', () => {
  const r = calc({ contribution: 10000, balance: 0, age: 45, rate: 7, taxNow: 22, taxRetire: 22 });
  near(r.headline.amount, 335108.1166204749, 0.01, 'ira'); near(line(r, 'contributions'), 5 * 7500 + 15 * 8600, 1e-6, 'paid'); assert.ok(r.notes.some((n) => /cut to the 2027 limit/.test(n)));
});
t('IRS limit line: $7,500 under 50, $8,600 at 50', () => { assert.equal(line(calc({}), 'limit'), 7500); assert.equal(line(calc({ age: 50 }), 'limit'), 8600); });
// zero return: 5000 + 10 x 7500 = 80,000; after 12% = 70,400; taxable 0.76 x 80,000 = 60,800
t('PY zero return: $80,000, after tax $70,400, taxable $60,800', () => {
  const r = calc({ balance: 5000, age: 40, retireAge: 50, rate: 0, taxNow: 24, taxRetire: 12 });
  near(r.headline.amount, 80000, 1e-6, 'ira'); near(line(r, 'iraAfterTax'), 70400, 1e-6, 'at'); near(line(r, 'taxable'), 60800, 1e-6, 'tx');
});
// cap off: python3 -c "print(20000*((1.05**30-1)/.05), 14000*((1.035**30-1)/.035))"
t('PY cap off: $20,000/yr 30 years 5%, 30%/20% -> IRA $1,328,776.95, taxable $722,717.48 + over-limit note', () => {
  const r = calc({ contribution: 20000, balance: 0, rate: 5, taxNow: 30, taxRetire: 20, retireAge: 60, cap: false });
  near(r.headline.amount, 1328776.950060267, 0.01, 'ira'); near(line(r, 'taxable'), 722717.4818810509, 0.01, 'tx'); assert.ok(r.notes.some((n) => /over the 2027 IRA limit/.test(n)));
});
// python3 -c "print(5e6*1.08**30, 5e6*0.63*1.0504**30)"
t('PY very large balance $5m, no contributions, 30 years 8%, 37% -> $50,313,284.45; taxable $13,770,570.92', () => {
  const r = calc({ contribution: 0, balance: 5e6, age: 40, retireAge: 70, rate: 8, taxNow: 37, taxRetire: 37 });
  near(r.headline.amount, 50313284.44536724, 0.01, 'ira'); near(line(r, 'taxable'), 13770570.920034802, 0.01, 'tx');
});
t('IRS deduction check: single covered at $90,000 partial; $95,000 none; $80,000 full', () => {
  assert.match(calc({ covered: 'self', magi: 90000 }).notes.join(' '), /partly allowed \(phase-out \$83,000 to \$93,000\)/);
  assert.match(calc({ covered: 'self', magi: 95000 }).notes.join(' '), /cannot deduct/);
  assert.match(calc({ covered: 'self', magi: 80000 }).notes.join(' '), /fully deductible/);
});
t('IRS deduction check: MFJ covered $140,000 partial ($133,000-$153,000); spouse covered $255,000 partial ($250,000-$260,000); MFS $12,000 none', () => {
  assert.match(calc({ filing: 'mfj', covered: 'self', magi: 140000 }).notes.join(' '), /\$133,000 to \$153,000/);
  assert.match(calc({ filing: 'mfj', covered: 'spouse', magi: 255000 }).notes.join(' '), /\$250,000 to \$260,000/);
  assert.match(calc({ filing: 'mfs', covered: 'self', magi: 12000 }).notes.join(' '), /cannot deduct/);
});
t('Blank and invalid inputs: friendly messages, no throw', () => {
  const r = calculate({ contribution: '', balance: '', age: '', retireAge: '', rate: '', taxNow: '', taxRetire: '', cap: true, filing: 'single', covered: 'none', magi: '' });
  assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /contribution or a current balance/);
  assert.match(calc({ age: 70, retireAge: 65 }).summary, /retirement age above/);
});

console.log(`${pass} passed`);
