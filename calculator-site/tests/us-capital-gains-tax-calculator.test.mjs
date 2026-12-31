// Tests for engines/us-capital-gains-tax-calculator.js. Run: node tests/us-capital-gains-tax-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [PWC]  PwC Worldwide Tax Summaries (independent), US sample calculation 2026: MFJ wages 150,000 + interest 18,500 + LTCG 3,000,
//         standard deduction 32,200, tax 19,410 + 450 = 19,860 https://taxsummaries.pwc.com/United-States/Individual/Sample-personal-income-tax-calculation
//  [AAII] AAII Journal (independent), "Managing the Tax Impact of Capital Gains Stacking", 2026 MFJ examples
//         https://www.aaii.com/journal/article/455296-managing-the-tax-impact-of-capital-gains-stacking
//  [RP2026] Rev. Proc. 2025-32 s.4.03 (0% max 49,450 / 98,900 / 66,200; 15% max 545,500 / 613,700 / 579,600) https://www.irs.gov/pub/irs-drop/rp-25-32.pdf
//  [RP2027] Rev. Proc. 2026-35 s.3.03 (51,050 / 102,100 / 68,350; 563,200 / 633,600 / 598,400) https://www.irs.gov/pub/irs-drop/rp-26-35.pdf
//  [QDCG] Form 1040 instructions, Qualified Dividends and Capital Gain Tax Worksheet lines 1-25; [NIIT] https://www.irs.gov/taxtopics/tc559
//  [P1040] 2026 Tax Table method (midpoint of $50 row, whole dollars) https://www.irs.gov/pub/irs-pdf/p1040.pdf
// Tolerance $0.01 except where the Tax Table rounds to whole dollars.
import assert from 'node:assert/strict';
import { calculate } from '../engines/us-capital-gains-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const cg = (o) => calculate({ shortTerm: 0, longTerm: 0, otherIncome: 0, filing: 'single', year: '2026', qualifiedDividends: 0, otherInvestment: 0, itemized: 0, ...o });

t('PwC 2026 MFJ: other income 168,500 + LTCG 3,000 -> total tax 19,860, gain tax 450 [PWC]', () => {
  const r = cg({ filing: 'married', otherIncome: 168500, longTerm: 3000 });
  near(line(r, 'total_federal'), 19860, 0.01, 'total'); near(r.headline.amount, 450, 0.01, 'gain tax');
  near(line(r, 'taxable_income'), 139300, 0.01, 'taxable');
});
t('AAII 2026 MFJ: ordinary taxable 96,000 + LTCG 3,800 -> 2,900 at 0%, 900 at 15% = $135 [AAII]', () => {
  const r = cg({ filing: 'married', otherIncome: 96000 + 32200, longTerm: 3800 });
  near(line(r, 'at_0'), 2900, 0.01, 'at0'); near(line(r, 'at_15'), 900, 0.01, 'at15'); near(r.headline.amount, 135, 0.01, 'tax');
});
t('AAII 2026 MFJ: ordinary taxable 80,000 + qualified income 18,900 fills the 0% band exactly -> $0 [AAII]', () => {
  const r = cg({ filing: 'married', otherIncome: 80000 + 32200, qualifiedDividends: 18900 });
  near(r.headline.amount, 0, 0.01, 'tax');
  near(cg({ filing: 'married', otherIncome: 80000 + 32200, qualifiedDividends: 18901 }).headline.amount, 0.15, 0.001, '+$1 at 15%');
});
t('2026 single: other 60,000 + LTCG 20,000 -> 5,550 at 0%, 14,450 at 15% = 2,167.50 [RP2026, QDCG]', () => {
  const r = cg({ otherIncome: 60000, longTerm: 20000 });
  near(line(r, 'at_0'), 5550, 0.01, 'at0'); near(r.headline.amount, 2167.5, 0.01, 'tax');
  near(line(r, 'total_federal'), 5023 + 2167.5, 0.01, 'total (ordinary 43,900 by Tax Table: midpoint 43,925 -> 1,240 + 12% x 31,525 = 5,023)');
});
t('2027 single: other 600,000 + LTCG 400,000 -> all at 20% = 80,000 + NIIT 3.8% x 400,000 = 15,200 [RP2027, NIIT]', () => {
  const r = cg({ year: '2027', otherIncome: 600000, longTerm: 400000 });
  near(line(r, 'at_20'), 400000, 0.01, 'at20'); near(line(r, 'niit'), 15200, 0.01, 'niit'); near(r.headline.amount, 95200, 0.01, 'tax');
});
t('2027 HoH: other 100,000 + LTCG 600,000: 15% up to 598,400 then 20% [RP2027 s.3.03, QDCG]', () => {
  // taxable 675,075; ordinary 75,075 (uses up the 68,350 0% band); 15% on 598,400 - 75,075 = 523,325; 20% on 76,675
  // NIIT: min(600,000, 700,000 - 200,000) = 500,000 x 3.8% = 19,000
  const r = cg({ year: '2027', filing: 'hoh', otherIncome: 100000, longTerm: 600000 });
  near(line(r, 'at_15'), 523325, 0.01, 'at15'); near(line(r, 'at_20'), 76675, 0.01, 'at20');
  near(r.headline.amount, 523325 * 0.15 + 76675 * 0.2 + 19000, 0.01, 'tax');
});
t('Short-term gain taxed at ordinary rates: 2026 single other 120,000 + STCG 10,000 -> 1,800 x 22% + 8,200 x 24% = 2,364', () => {
  // taxable 103,900 -> 113,900 crosses 105,700: 1,800 x 22% + 8,200 x 24% = 2,364
  near(cg({ otherIncome: 120000, shortTerm: 10000 }).headline.amount, 1800 * 0.22 + 8200 * 0.24, 0.01, 'tax');
});
t('Net loss limited to $3,000: single other 80,000, STCG -10,000 -> tax falls from 8,776 to 8,116 (Tax Table) [P1040]', () => {
  // taxable 63,900 -> midpoint 63,925: 5,800 + 22% x 13,525 = 8,775.50 -> 8,776; taxable 60,900 -> 60,925: 8,115.50 -> 8,116
  near(cg({ otherIncome: 80000, shortTerm: -10000 }).headline.amount, -660, 0.01, 'change');
});
t('Short-term loss nets against long-term gain first: LT 20,000, ST -5,000 -> 15,000 preferential [QDCG line 4]', () => {
  const r = cg({ otherIncome: 60000, longTerm: 20000, shortTerm: -5000 });
  near(line(r, 'at_0') + line(r, 'at_15') + line(r, 'at_20'), 15000, 0.01, 'pref');
});
console.log(`${pass} passed`);
