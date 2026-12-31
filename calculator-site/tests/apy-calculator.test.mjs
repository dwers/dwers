// Tests for engines/apy-calculator.js. Run: node tests/apy-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [REGDD] eCFR 12 CFR 1030 Appendix A https://www.ecfr.gov/current/title-12/chapter-X/part-1030/appendix-Appendix%20A%20to%20Part%201030
//          Part I.A Example 1: $61.68 interest on $1,000 in a 365-day year -> APY 6.17% (6% compounded monthly:
//          python3 -c "print(1000*((1+.06/12)**12-1))" -> 61.6778).
//          Part I.A Example 2: six-month CD, $30.37 on $1,000 over 182 days -> 6.18% (6% compounded daily; a full year gives the same 6.18%).
//          Part I.D tier 1: $53.90 on $1,000 -> 5.39% (5.25% compounded daily: python3 -c "print(1000*((1+.0525/365)**365-1))" -> 53.8986).
//  [MW]    MathWorks effrr https://au.mathworks.com/help/finance/effrr.html : 9% compounded monthly -> 0.0938; continuous -> e^rate - 1.
//  [PY]    python3 -c "import math;print(math.exp(.05)-1, 4*((1.05)**(1/4)-1), math.log(1.0513), 365*((1.0513)**(1/365)-1), (1+10/365)**365-1)"
//          -> 0.0512710964 0.0490889377 0.0500274936 0.0500309222 19252.8327076
// Tolerance: headline is rounded to 0.01 as Regulation DD requires; unrounded values to 1e-6 points; money to $0.005.
import assert from 'node:assert/strict';
import { calculate } from '../engines/apy-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ mode: 'apy', rate: 5, freq: 'daily', deposit: '', currency: 'USD', ...o });

t('REGDD Example 1: 6% monthly on $1,000 -> $61.68, APY 6.17%', () => {
  const r = calc({ rate: 6, freq: 'monthly', deposit: 1000 }); assert.equal(r.headline.amount, 6.17); near(line(r, 'interest'), 61.68, 0.005, 'interest');
});
t('REGDD Example 2: 6% daily -> APY 6.18%', () => assert.equal(calc({ rate: 6 }).headline.amount, 6.18));
t('REGDD tier 1: 5.25% daily on $1,000 -> $53.90, APY 5.39%', () => {
  const r = calc({ rate: 5.25, deposit: 1000 }); assert.equal(r.headline.amount, 5.39); near(line(r, 'interest'), 53.90, 0.005, 'interest');
});
t('MW 9% monthly -> 9.38%', () => assert.equal(calc({ rate: 9, freq: 'monthly' }).headline.amount, 9.38));
t('PY continuous 5% -> 5.1271096%', () => near(line(calc({ rate: 5, freq: 'continuous' }), 'apy'), 5.1271096376, 1e-6, 'apy'));
t('Annual compounding: APY equals the rate (5% -> 5.00%)', () => { const r = calc({ freq: 'annual' }); assert.equal(r.headline.amount, 5); near(line(r, 'apy'), 5, 1e-9, 'apy'); });
t('PY rate from APY: 5% APY quarterly -> 4.9088938%', () => near(line(calc({ mode: 'apr', rate: 5, freq: 'quarterly' }), 'rate'), 4.9088937716, 1e-6, 'rate'));
t('PY rate from APY: 5.13% continuous -> 5.0027494%; daily -> 5.0030922% (headline 5.00)', () => {
  near(line(calc({ mode: 'apr', rate: 5.13, freq: 'continuous' }), 'rate'), 5.0027493600, 1e-6, 'cont');
  const r = calc({ mode: 'apr', rate: 5.13 }); near(line(r, 'rate'), 5.0030922181, 1e-6, 'daily'); assert.equal(r.headline.amount, 5);
});
t('Round trip REGDD: 6.17% APY monthly -> about 6.00% rate (PY 6.0021003%)', () => near(line(calc({ mode: 'apr', rate: 6.17, freq: 'monthly' }), 'rate'), 6.0021003418, 1e-6, 'rate'));
t('PY very large: 1,000% daily -> APY 1,925,283.27%', () => near(line(calc({ rate: 1000 }), 'apy'), 1925283.27075858, 1e-3, 'apy'));
t('Zero rate -> 0% APY, no interest', () => { const r = calc({ rate: 0, deposit: 500 }); assert.equal(r.headline.amount, 0); near(line(r, 'interest'), 0, 1e-12, 'interest'); });
t('Blank, negative, too large and bad rate give messages, never throw', () => {
  assert.equal(calc({ rate: '' }).headline.display.text, '–');
  assert.ok(calc({ rate: -1 }).summary.includes('zero or a positive'));
  assert.ok(calc({ rate: 5000 }).summary.includes('1,000%'));
  assert.equal(calc({ rate: 'abc' }).headline.display.text, '–');
});
t('Comparison table has all six compounding choices', () => assert.equal(calc({}).table.rows.length, 6));

console.log(`${pass} passed`);
