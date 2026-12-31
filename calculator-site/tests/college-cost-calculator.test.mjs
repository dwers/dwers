// Tests for engines/college-cost-calculator.js. Run: node tests/college-cost-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [V42]  Vertex42 college savings example https://www.vertex42.com/blog/money/saving/college-savings.html :
//         $7,020 today, 6% a year, college in 10 years -> $12,572, $13,326, $14,126, $14,974; total $54,998 for 4 years
//         (the page rounds each year to the dollar before growing it, so tolerance $2 on the total, $1 on a year).
//  [LT]   LibreTexts Finite Mathematics, sinking fund Example 3 https://math.libretexts.org/Courses/University_of_St._Thomas/Math_101%3A_Finite_Mathematics/05%3A_Mathematics_of_Finance/5.02%3A_Future_Value_of_Annuities_and_Sinking_Funds :
//         $5,000 in 3 years at 8% compounded monthly -> $123.35 a month.
//  [PY]   python3 with the same formulas written independently:
//         costs=[C*(1+g/100)**(Y+k) for k in range(N)]; i=r/1200; n=round(Y*12); need=share/100*sum(costs)
//         (payg: sum(c/(1+i)**(12*k))); grown=saved*(1+i)**n; gap=max(0,need-grown); m=gap*i/((1+i)**n-1) (i=0: gap/n)
// Tolerance: $0.01 unless stated (no rounding steps in the formula).
import assert from 'node:assert/strict';
import { calculate } from '../engines/college-cost-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { cost: 30000, yearsUntil: 10, yearsStudy: 4, inflation: 3, returnRate: 5, saved: 5000, share: 100, target: 'all', currency: 'USD' };
const calc = (o) => calculate({ ...base, ...o });

t('V42 $7,020, 6%, 10 years, 4 years of study -> years $12,572..$14,974, total $54,998', () => {
  const r = calc({ cost: 7020, inflation: 6, returnRate: 0, saved: 0 });
  near(line(r, 'firstYear'), 12572, 1, 'first year');
  near(line(r, 'total'), 54998, 2, 'total');
  const cells = r.table.rows.map((row) => Number(row[2].replace(/[$,]/g, '')));
  [12572, 13326, 14126, 14974].forEach((x, k) => near(cells[k], x, 1, 'year ' + (k + 1)));
});
t('LT $5,000 needed in 3 years at 8% monthly -> $123.35 a month', () => {
  const r = calc({ cost: 1250, yearsUntil: 3, yearsStudy: 4, inflation: 0, returnRate: 8, saved: 0 });
  near(line(r, 'total'), 5000, 0.01, 'total'); near(r.headline.amount, 123.35, 0.005, 'monthly');
});
t('PY default $30,000, 10y, 4y, 3%, 5%, saved $5,000 -> total $168,673.35, monthly $1,033.20', () => {
  const r = calc({});
  near(line(r, 'total'), 168673.3455, 0.01, 'total'); near(line(r, 'savedGrown'), 8235.0475, 0.01, 'grown');
  near(line(r, 'gap'), 160438.298, 0.01, 'gap'); near(r.headline.amount, 1033.2042, 0.01, 'monthly');
});
t('PY pay as you go -> need $156,464.99, monthly $954.58', () => {
  const r = calc({ target: 'payg' });
  near(line(r, 'need'), 156464.9894, 0.01, 'need'); near(r.headline.amount, 954.5838, 0.01, 'monthly');
});
t('PY 0% return: $20,000, 5y, 2y, 4% -> total $49,639.44, monthly $827.32', () => {
  const r = calc({ cost: 20000, yearsUntil: 5, yearsStudy: 2, inflation: 4, returnRate: 0, saved: 0 });
  near(line(r, 'total'), 49639.4384, 0.01, 'total'); near(r.headline.amount, 827.324, 0.01, 'monthly');
});
t('PY 50% from savings: $45,000, 15y, 5%, 6%, saved $10,000 -> need $201,609.91, monthly $608.86', () => {
  const r = calc({ cost: 45000, yearsUntil: 15, inflation: 5, returnRate: 6, saved: 10000, share: 50 });
  near(line(r, 'need'), 201609.9072, 0.01, 'need'); near(r.headline.amount, 608.8637, 0.01, 'monthly');
});
t('PY zero years until start: $25,000, 3% -> total $104,590.68, gap $84,590.68 in headline', () => {
  const r = calc({ cost: 25000, yearsUntil: 0, saved: 20000 });
  near(line(r, 'total'), 104590.675, 0.01, 'total'); assert.equal(r.headline.label, 'Gap to cover');
  near(r.headline.amount, 84590.675, 0.01, 'gap'); near(line(r, 'monthly'), 0, 0, 'monthly');
});
t('PY savings already enough: saved $200,000 grows to $329,401.90 -> monthly $0', () => {
  const r = calc({ cost: 10000, saved: 200000 });
  near(line(r, 'savedGrown'), 329401.8995, 0.01, 'grown'); near(r.headline.amount, 0, 0, 'monthly'); assert.ok(r.notes.length > 0);
});
t('PY very large: $1,000,000, 40y, 6y, 5%, 7% -> total $47,885,389.42, monthly $18,243.35', () => {
  const r = calc({ cost: 1e6, yearsUntil: 40, yearsStudy: 6, inflation: 5, returnRate: 7, saved: 0 });
  near(line(r, 'total'), 47885389.4209, 0.05, 'total'); near(r.headline.amount, 18243.35, 0.01, 'monthly');
});
t('PY currency switch INR: ₹800,000, 12y, 8%, 9%, saved ₹100,000 -> monthly ₹34,086.33, ₹ in summary', () => {
  const r = calc({ cost: 800000, yearsUntil: 12, inflation: 8, returnRate: 9, saved: 100000, currency: 'INR' });
  near(r.headline.amount, 34086.3299, 0.01, 'monthly'); assert.ok(r.summary.includes('₹'), r.summary);
});
t('Blank cost gives a friendly message, blank years of study falls back to 4', () => {
  const r = calc({ cost: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/);
  const r2 = calc({ yearsStudy: '' }); near(line(r2, 'total'), 168673.3455, 0.01, 'total with 4 years');
  assert.doesNotThrow(() => calculate({}));
});

console.log(`${pass} passed`);
