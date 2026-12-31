// Tests for engines/emergency-fund-calculator.js. Run: node tests/emergency-fund-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [STL]  St. Louis Fed Page One Economics (Sep 2025) https://www.stlouisfed.org/publications/page-one-economics/2025/sep/when-unexpected-happens-be-ready-with-emergency-fund :
//         essentials $2,400 a month x 3 = $7,200; saving $300 a month for 24 months reaches $7,200.
//  [CFPB] CFPB emergency fund fact sheet https://extension.purdue.edu/county/whitley/_docs/emergency-funds.pdf :
//         save $1,000 within six months by setting aside $170 a month.
//  [LT]   LibreTexts sinking funds Example 4 https://math.libretexts.org/Courses/University_of_St._Thomas/Math_101%3A_Finite_Mathematics/05%3A_Mathematics_of_Finance/5.02%3A_Future_Value_of_Annuities_and_Sinking_Funds :
//         $500 a month at 6.25% compounded monthly reaches $1,000,000 after 468.75 months (about 39 years) -> 469 whole months.
//  [PY]   python3, written separately: T=E*months; gap=max(0,T-saved); i=r/1200;
//         n=ceil(gap/m) if i==0 else ceil(log((T*i+m)/(saved*i+m))/log(1+i)); balances saved*(1+i)**n + m*((1+i)**n-1)/i
// Tolerance: exact (0.005) for money, whole months exact.
import assert from 'node:assert/strict';
import { calculate } from '../engines/emergency-fund-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { essentials: 2400, months: '6', customMonths: 8, saved: 0, monthly: 300, rate: 0, currency: 'USD' };
const calc = (o) => calculate({ ...base, ...o });

t('STL $2,400 x 3 months = $7,200; $300 a month -> 24 months', () => {
  const r = calc({ months: '3' }); near(r.headline.amount, 7200, 0.005, 'target'); assert.equal(line(r, 'monthsToGoal'), 24);
  assert.match(r.summary, /2 years/);
});
t('CFPB $1,000 goal at $170 a month -> 6 months', () => {
  const r = calc({ essentials: 1000 / 6, months: '6', monthly: 170 }); near(r.headline.amount, 1000, 0.005, 'target'); assert.equal(line(r, 'monthsToGoal'), 6);
});
t('LT $500 a month at 6.25% to $1,000,000 -> 469 whole months', () => {
  const r = calc({ essentials: 1e6 / 12, months: '12', monthly: 500, rate: 6.25 }); near(r.headline.amount, 1e6, 0.005, 'target');
  assert.equal(line(r, 'monthsToGoal'), 469);
});
t('PY 6 months of $2,400 with $1,000 saved and $300 a month -> $14,400 target, $13,400 gap, 45 months', () => {
  const r = calc({ saved: 1000 }); near(r.headline.amount, 14400, 0.005, 'target'); near(line(r, 'gap'), 13400, 0.005, 'gap');
  assert.equal(line(r, 'monthsToGoal'), 45); near(line(r, 'three'), 7200, 0.005, '3 months'); near(line(r, 'six'), 14400, 0.005, '6 months');
});
t('PY with 4.5% interest: $3,500 x 6, $5,000 saved, $400 a month -> 36 months, interest $1,707.67', () => {
  const r = calc({ essentials: 3500, saved: 5000, monthly: 400, rate: 4.5 }); near(r.headline.amount, 21000, 0.005, 'target');
  assert.equal(line(r, 'monthsToGoal'), 36); near(line(r, 'interest'), 1707.6746, 0.005, 'interest');
});
t('PY custom 8 months of $2,500, $500 saved, $250 a month -> $20,000, 78 months', () => {
  const r = calc({ essentials: 2500, months: 'custom', customMonths: 8, saved: 500, monthly: 250 });
  near(r.headline.amount, 20000, 0.005, 'target'); assert.equal(line(r, 'monthsToGoal'), 78);
});
t('PY already full: $4,000 x 6 = $24,000 with $30,000 saved -> gap 0, 7.5 months covered', () => {
  const r = calc({ essentials: 4000, saved: 30000, monthly: 500 }); near(line(r, 'gap'), 0, 0, 'gap');
  near(line(r, 'cover'), 7.5, 1e-9, 'cover'); assert.match(r.summary, /full/);
});
t('PY very large PKR Rs2,000,000 x 12 with Rs1,000,000 saved, Rs50,000 a month -> Rs24,000,000, 460 months', () => {
  const r = calc({ essentials: 2e6, months: '12', saved: 1e6, monthly: 50000, currency: 'PKR' });
  near(r.headline.amount, 2.4e7, 0.005, 'target'); assert.equal(line(r, 'monthsToGoal'), 460); assert.ok(r.summary.includes('Rs'), r.summary);
  assert.equal(r.table.rows.length, 39);
});
t('No monthly saving -> no time shown, friendly prompt; tiny saving capped at 100 years with a note', () => {
  const r = calc({ essentials: 3000, saved: 2000, monthly: 0 }); assert.equal(r.lines.find((l) => l.id === 'monthsToGoal'), undefined); assert.match(r.summary, /enter a monthly saving/);
  const r2 = calc({ essentials: 1, monthly: 0.0001 }); assert.ok(r2.notes.some((n) => /100 years/.test(n)));
});
t('Blank essentials -> friendly message; blank custom months falls back to 6', () => {
  for (const e of ['', 0, undefined]) { const r = calc({ essentials: e }); assert.equal(r.headline.display.text, '–'); }
  const r = calc({ months: 'custom', customMonths: '' }); near(r.headline.amount, 14400, 0.005, 'target');
  assert.doesNotThrow(() => calculate({}));
});

console.log(`${pass} passed`);
