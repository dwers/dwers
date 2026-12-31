// Tests for engines/uk-stamp-duty-calculator.js. Run: node tests/uk-stamp-duty-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [GOV]   GOV.UK SDLT residential rates, worked examples: £295,000 standard -> £4,750; first-time buyer £500,000 -> £10,000
//          https://www.gov.uk/stamp-duty-land-tax/residential-property-rates
//  [GOVH]  GOV.UK higher rates: additional property £300,000 -> £20,000 https://www.gov.uk/guidance/stamp-duty-land-tax-buying-an-additional-residential-property
//  [SDLTM] HMRC SDLTM09870 non-resident examples (Gia: first-time buyer £200,000 + 2% surcharge -> £4,000)
//          https://gov.uk/hmrc-internal-manuals/stamp-duty-land-tax-manual/sdltm09870
//  [RS]    Revenue Scotland LBTT4010 worked examples: £1,200,000 main home -> £102,350; additional £197,000 -> LBTT £1,040 + ADS £15,760 = £16,800;
//          £315,000 per dwelling -> LBTT £5,350 + ADS £25,200 https://www.revenue.scot/node/1148/revisions/4531/view
//  [RSF]   Revenue Scotland first-time buyer relief worked examples (bands below £250,000 unchanged since): £175,000 -> £0, £150,000 -> £0, £250,000 -> £1,500
//          https://revenue.scot/node/947/revisions/3940/view
//  [WRA]   gov.wales LTT rates and bands worked examples: £280,000 main -> £3,300; £260,000 second home -> £15,950
//          https://www.gov.wales/land-transaction-tax-rates-and-bands
//  [RM]    Rightmove (independent) examples: £295,000 -> £4,750; FTB £350,000 -> £2,500; £126,000 -> £20; £124,000 -> £0  https://www.rightmove.co.uk/guides/?p=6882
//  [MSM]   MoneySuperMarket (independent) examples: FTB £280,000 £0; FTB £325,000 £1,250; FTB £550,000 £17,500; mover £200,000 £1,500;
//          mover £500,000 £15,000; FTB £499,000 £9,950; FTB £501,000 £15,050  https://www.moneysupermarket.com/mortgages/stamp-duty/
//  [WHICH] Which? (independent) England mover £350,000 -> £7,500; FTB £400,000 -> £5,000; Scotland ADS combined-band table (8%/10%/13%/18%/20%)
//          https://www.which.co.uk/money/mortgages-and-property/home-movers/stamp-duty/lbtt-stamp-duty-in-scotland-a03c59y60hgs
//  [RED]   Redrow (independent) Wales main-rate examples: £300,000 -> £4,500; £500,000 -> £18,000
//          https://www.redrow.co.uk/help-and-support/guides-and-faqs/buying/guide-to-land-transaction-tax-wales/
// Tolerance: exact (whole-pound band arithmetic; compared within £0.005).
import assert from 'node:assert/strict';
import { calculate } from '../engines/uk-stamp-duty-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const tax = (price, region, buyer, nonResident = false) => calculate({ price, region, buyer, nonResident }).headline.amount;
const check = (cases, src) => cases.forEach(([price, region, buyer, expected, nr]) => near(tax(price, region, buyer, !!nr), expected, 0.005, `${src} ${region} ${buyer} £${price}`));

t('GOV.UK official SDLT examples [GOV][GOVH]', () => check([[295000, 'england', 'mover', 4750], [500000, 'england', 'ftb', 10000], [300000, 'england', 'additional', 20000]], 'GOV'));
t('HMRC non-resident example: first-time buyer £200,000 -> £4,000 (2% surcharge on the 0% FTB band) [SDLTM]', () => check([[200000, 'england', 'ftb', 4000, true]], 'SDLTM'));
t('Non-resident on standard and higher rates: £700,000 mover -> £25,000 + £14,000; £300,000 additional -> £20,000 + £6,000 [GOV][GOVH][SDLTM rule]', () => {
  // standard £700,000: 0 + 2,500 + 5% x 450,000 (22,500) = 25,000; plus 2% x 700,000 = 14,000 -> 39,000
  check([[700000, 'england', 'mover', 25000 + 14000, true], [300000, 'england', 'additional', 20000 + 6000, true]], 'non-res');
});
t('Rightmove examples [RM]', () => check([[295000, 'england', 'mover', 4750], [350000, 'england', 'ftb', 2500], [126000, 'england', 'mover', 20], [124000, 'england', 'mover', 0]], 'RM'));
t('MoneySuperMarket examples incl. the £500,000 first-time buyer cliff [MSM]', () => check([[280000, 'england', 'ftb', 0], [325000, 'england', 'ftb', 1250], [550000, 'england', 'ftb', 17500],
  [200000, 'england', 'mover', 1500], [500000, 'england', 'mover', 15000], [499000, 'england', 'ftb', 9950], [501000, 'england', 'ftb', 15050]], 'MSM'));
t('Which? examples: mover £350,000 -> £7,500; FTB £400,000 -> £5,000; FTB £300,000 -> £0 [WHICH]', () => check([[350000, 'england', 'mover', 7500], [400000, 'england', 'ftb', 5000], [300000, 'england', 'ftb', 0]], 'WHICH'));
t('High-value England: £2,000,000 mover = 0 + 2,500 + 33,750 + 57,500 + 60,000 = £153,750; additional + £100,000 [GOV bands by hand]', () => {
  check([[2000000, 'england', 'mover', 153750], [2000000, 'england', 'additional', 253750]], 'hand');
});
t('Revenue Scotland official LBTT/ADS examples [RS]', () => {
  check([[1200000, 'scotland', 'mover', 102350], [197000, 'scotland', 'additional', 16800], [315000, 'scotland', 'additional', 5350 + 25200], [315000, 'scotland', 'mover', 5350]], 'RS');
  const r = calculate({ price: 197000, region: 'scotland', buyer: 'additional' });
  near(r.lines.find((l) => l.id === 'ads').amount, 15760, 1e-9, 'ADS £15,760');
});
t('Revenue Scotland first-time buyer relief examples (max relief £600) [RSF]', () => check([[175000, 'scotland', 'ftb', 0], [150000, 'scotland', 'ftb', 0], [250000, 'scotland', 'ftb', 1500], [250000, 'scotland', 'mover', 2100]], 'RSF'));
t('Which? Scotland ADS combined-band table: 8% to £145k, 10% to £250k, 13% to £325k, 18% to £750k, 20% above [WHICH]', () => {
  // £900,000 additional: 145,000x8% + 105,000x10% + 75,000x13% + 425,000x18% + 150,000x20% = 11,600 + 10,500 + 9,750 + 76,500 + 30,000 = 138,350
  check([[900000, 'scotland', 'additional', 138350]], 'WHICH-ADS');
});
t('WRA official LTT examples [WRA]', () => check([[280000, 'wales', 'mover', 3300], [260000, 'wales', 'additional', 15950]], 'WRA'));
t('Redrow Wales examples [RED]; first-time buyers pay main rates in Wales', () => check([[300000, 'wales', 'mover', 4500], [500000, 'wales', 'mover', 18000], [300000, 'wales', 'ftb', 4500]], 'RED'));
t('Wales higher rates at £2,000,000: 9,000 + 5,950 + 15,000 + 43,750 + 112,500 + 85,000 = £271,200 [WRA bands by hand]', () => check([[2000000, 'wales', 'additional', 271200]], 'hand'));
t('Under £40,000 no higher rates / ADS; non-resident ignored outside England and NI [GOVH][WRA higher-rates overview]', () => {
  check([[35000, 'england', 'additional', 0], [35000, 'scotland', 'additional', 0], [35000, 'wales', 'additional', 0], [300000, 'scotland', 'mover', 4600, true]], 'edge');
  // Scotland £300,000 mover: 0 + 105,000 x 2% + 50,000 x 5% = 2,100 + 2,500 = 4,600
});

console.log(`\n${pass} cases passed`);
