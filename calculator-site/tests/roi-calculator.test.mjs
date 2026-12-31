// Tests for engines/roi-calculator.js. Run: node tests/roi-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CNROI] Calculator.net ROI Calculator (independent; results in page text) https://www.calculator.net/roi-calculator.html
//          Its two sample results: "Use length" 4.000 years -> ROI 100.00%, annualized 18.92%, gain $1,000.00;
//          "Use dates" 4.003 years (a 4-year span with a leap day = 1,461 days / 365) -> annualized 18.91%.
//  [CNV]   Calculator.net Investment Calculator "Return Rate" tab (independent): start $10,000, no contributions, target $15,000,
//          3 years, annual compounding -> "annual return rate of 14.471%" (that is the annualized ROI / CAGR).
//  [HAND]  Worked by hand (verify/roi-calculator.md).
// Tolerance: percentages to the 2 decimals the page prints (0.005 points).
import assert from 'node:assert/strict';
import { calculate } from '../engines/roi-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const c = (o) => calculate({ currency: 'USD', invested: 0, returned: 0, years: 0, months: 0, days: 0, ...o });
const line = (r, id) => (r.lines.find((l) => l.id === id) || {}).amount;

t('[CNROI length sample] $1,000 -> $2,000 in 4 years: gain $1,000, ROI 100.00%, annualized 18.92%', () => {
  const r = c({ invested: 1000, returned: 2000, years: 4 });
  near(r.headline.amount, 1000, 1e-9, 'gain'); near(line(r, 'roi'), 100, 1e-9, 'roi'); near(line(r, 'annualized'), 18.92, 0.005, 'annual');
});
t('[CNROI dates sample] $1,000 -> $2,000 over 1,461 days (4.003 years at 365 days): annualized 18.91%', () => {
  const r = c({ invested: 1000, returned: 2000, days: 1461 });
  near(line(r, 'years_held'), 4.003, 0.0005, 'years'); near(line(r, 'annualized'), 18.91, 0.005, 'annual');
});
t('[CNV + HAND] $10,000 -> $15,000 in 3 years: ROI 50%, annualized 1.5^(1/3) - 1 = 14.471%', () => {
  const r = c({ invested: 10000, returned: 15000, years: 3 });
  near(line(r, 'roi'), 50, 1e-9, 'roi'); near(line(r, 'annualized'), 14.471, 0.0005, 'annual');
});
t('[HAND] loss: $10,000 -> $8,000 in 2 years: ROI -20%, annualized 0.8^0.5 - 1 = -10.56%', () => {
  const r = c({ invested: 10000, returned: 8000, years: 2 });
  near(r.headline.amount, -2000, 1e-9, 'gain'); near(line(r, 'roi'), -20, 1e-9, 'roi'); near(line(r, 'annualized'), -10.56, 0.005, 'annual');
});
t('[HAND] half a year: $1,000 -> $1,100 in 6 months: ROI 10%, annualized 1.1^2 - 1 = 21.00%', () => {
  const r = c({ invested: 1000, returned: 1100, months: 6 });
  near(line(r, 'annualized'), 21, 1e-9, 'annual'); assert.ok(r.notes.length);
});
t('[HAND] days: $1,000 -> $1,050 in 200 days: annualized 1.05^(365/200) - 1 = 9.31%', () => {
  near(line(c({ invested: 1000, returned: 1050, days: 200 }), 'annualized'), 9.31, 0.005, 'annual');
});
t('[HAND] doubling: 2 years = 41.42% a year, 20 years = 3.53% a year (guide text)', () => {
  near(line(c({ invested: 1, returned: 2, years: 2 }), 'annualized'), 41.42, 0.005, '2y');
  near(line(c({ invested: 1, returned: 2, years: 20 }), 'annualized'), 3.53, 0.005, '20y');
});
t('[HAND] 50% over 10 years = 4.14% a year (FAQ text)', () => {
  near(line(c({ invested: 100, returned: 150, years: 10 }), 'annualized'), 4.14, 0.005, '10y');
});
t('[HAND] total loss: returned 0 -> ROI -100%, annualized -100%', () => {
  const r = c({ invested: 5000, returned: 0, years: 3 });
  near(line(r, 'roi'), -100, 1e-9, 'roi'); near(line(r, 'annualized'), -100, 1e-9, 'annual');
});
t('no time entered: annualized line omitted, note shown, no NaN', () => {
  const r = c({ invested: 5000, returned: 6000 });
  assert.equal(line(r, 'annualized'), undefined); assert.ok(r.notes.length && !/NaN|Infinity|undefined/.test(JSON.stringify(r)));
});
console.log(`${pass} tests passed`);
