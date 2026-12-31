// Tests for engines/us-paycheck-calculator.js. Run: node tests/us-paycheck-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [P15T27] IRS Pub 15-T (2027) https://www.irs.gov/pub/irs-prior/p15t--2027.pdf  - Wage Bracket Method tables (Forms W-4 2020+), section 2
//  [P15T26] IRS Pub 15-T (2026) https://www.irs.gov/pub/irs-prior/p15t--2026.pdf  - Wage Bracket Method tables, section 2
//  [TFC]    Tax Form Calculator (independent), 2027 single salary examples https://taxformcalculator.com/tax/<salary>.html
//  [SSA]    https://www.ssa.gov/OACT/COLA/cbb.html (2027 wage base $192,300); [P15] https://www.irs.gov/publications/p15 (6.2% / 1.45% rates)
// Tolerances: wage-bracket tables are figured on the middle of each wage row and rounded to whole dollars (daily table: to 10 cents),
// so per-period withholding is compared within $0.50 ($0.05 daily) at the row midpoint. Annual amounts from [TFC] within $0.05 (their rounding).
import assert from 'node:assert/strict';
import { calculate } from '../engines/us-paycheck-calculator.js';
import { withholdingPerPeriod } from '../engines/us-federal.js';

let pass = 0;
const near = (a, b, tol, msg) => { assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`); };
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const pc = (o) => calculate({ frequency: 'biweekly', filing: 'single', state: 'TX', year: '2027', k401: 0, health: 0, step3: 0, step4b: 0, step4c: 0, step2: false, ...o });

// ---- Official: Pub 15-T 2027 wage bracket rows. Columns: MFJ std, MFJ Step2, HoH std, HoH Step2, Single std, Single Step2 ----
const rows2027 = [
  ['biweekly', 26, 2300, 2320, [104, 191, 148, 262, 191, 333]],   // [P15T27] biweekly
  ['biweekly', 26, 3620, 3650, [263, 449, 307, 574, 449, 649]],   // [P15T27] biweekly
  ['biweekly', 26, 1005, 1020, [0, 37, 5, 57, 37, 78]],           // [P15T27] biweekly
  ['monthly', 12, 5005, 5045, [228, 416, 323, 572, 416, 726]],    // [P15T27] monthly
  ['weekly', 52, 1200, 1210, [58, 101, 80, 142, 101, 177]],       // [P15T27] weekly
];
const cols = [['married', false], ['married', true], ['hoh', false], ['hoh', true], ['single', false], ['single', true]];
for (const [freq, n, lo, hi, vals] of rows2027) {
  t(`2027 ${freq} $${lo}-$${hi} all 6 Pub 15-T columns (calculate)`, () => {
    cols.forEach(([filing, step2], i) => {
      const r = pc({ salary: ((lo + hi) / 2) * n, frequency: freq, filing, step2, year: '2027' });
      near(r.perPeriodWithholding, vals[i], 0.5, `${filing}${step2 ? ' step2' : ''}`);
    });
  });
}
t('2027 daily $350-$355 row, all 6 columns (tables to 10 cents) [P15T27 p.27]', () => {
  const vals = [25.00, 42.50, 29.40, 54.80, 42.50, 62.20];
  cols.forEach(([filing, step2], i) => near(withholdingPerPeriod({ periodWages: 352.5, periods: 260, filing, year: 2027, step2 }), vals[i], 0.05, `${filing} ${step2}`));
});

// ---- Official: Pub 15-T 2026 rows ----
const rows2026 = [
  ['biweekly', 26, 2285, 2305, [108, 192, 150, 266, 192, 335]],   // [P15T26] biweekly
  ['weekly', 52, 1205, 1215, [61, 103, 83, 147, 103, 182]],       // [P15T26] weekly
  ['monthly', 12, 4985, 5025, [237, 419, 330, 584, 419, 733]],    // [P15T26] monthly
];
for (const [freq, n, lo, hi, vals] of rows2026) {
  t(`2026 ${freq} $${lo}-$${hi} all 6 Pub 15-T columns`, () => {
    cols.forEach(([filing, step2], i) => {
      const r = pc({ salary: ((lo + hi) / 2) * n, frequency: freq, filing, step2, year: '2026' });
      near(r.perPeriodWithholding, vals[i], 0.5, `${filing}${step2 ? ' step2' : ''}`);
    });
  });
}

// ---- Independent: Tax Form Calculator 2027 single, federal tax and Medicare (TX, no state tax) ----
// For a single filer with no W-4 adjustments the Pub 15-T annual withholding equals tax on (salary - $16,600), which is what [TFC] shows.
const tfc = [
  [25000, 840.00, 1550.00, 362.50, 0],         // https://taxformcalculator.com/tax/25000.html
  [60000, 4952.00, 3720.00, 870.00, 0],        // https://taxformcalculator.com/tax/60000.html
  [125000, 18389.50, 7750.00, 1812.50, 0],     // https://taxformcalculator.com/tax/125000.html
  [250000, 50380.99, null, 3625.00, 450.00],   // https://taxformcalculator.com/tax/250000.html (their SS uses the 2026 base; see verify note)
  [700000, 207386.98, null, 10150.00, 4500.00],// https://taxformcalculator.com/tax/700000.html
];
for (const [salary, fed, ss, med, addl] of tfc) {
  t(`2027 single $${salary} vs Tax Form Calculator`, () => {
    for (const freq of ['weekly', 'biweekly', 'semimonthly', 'monthly']) {
      const r = pc({ salary, frequency: freq });
      near(line(r, 'federal_withholding'), fed, 0.05, `fed ${freq}`);
      near(line(r, 'medicare'), med, 0.005, 'medicare');
      near(line(r, 'additional_medicare'), addl, 0.005, 'addl medicare');
      near(line(r, 'social_security'), ss ?? 192300 * 0.062, 0.005, 'social security'); // [SSA]+[P15]: 6.2% x $192,300 = $11,922.60
      near(r.headline.amount, salary - fed - (ss ?? 11922.6) - med - addl, 0.06, 'take-home');
    }
  });
}

// ---- W-4 options, hand-checked against Pub 15-T 2027 Worksheet 1A lines 1-4 ----
t('2027 MFJ biweekly $90,000, 401(k) 6%, health $2,400, Step 3 $4,400, Step 4c $20 (Worksheet 1A by hand)', () => {
  // taxable/period = (90000 - 5400 - 2400)/26 = 3161.538; annual 82,200; - 12,900 = 69,300; MFJ table: 2,560 + 12% x (69,300 - 45,900) = 5,368
  // per period 5,368/26 = 206.462; - 4,400/26 = 169.231 -> 37.231; + 20 = 57.231 per period; x 26 = 1,488.00 a year
  const r = pc({ salary: 90000, filing: 'married', k401: 6, health: 2400, step3: 4400, step4c: 20 });
  near(r.perPeriodWithholding, 57.2308, 0.001, 'per period');
  near(line(r, 'social_security'), (90000 - 2400) * 0.062, 0.005, 'SS excludes Section 125 but not 401(k)');
  near(line(r, 'medicare'), (90000 - 2400) * 0.0145, 0.005, 'medicare');
});
t('Florida and Texas: no state income tax line', () => {
  for (const state of ['TX', 'FL']) assert.equal(line(pc({ salary: 80000, state }), 'state_income_tax'), 0);
});

console.log(`${pass} passed`);
