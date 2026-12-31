// US FHA loan calculator: minimum down payment by credit score, upfront MIP (1.75%, financed or paid in cash), annual MIP
// by term, base loan amount and LTV (HUD Handbook 4000.1 Appendix 1.0 / Mortgagee Letter 2023-05), the monthly MIP worked
// out with HUD's standard average-balance method, and the full PITI payment. Pure ES module, no imports.

const usd = (x, d = 2) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const r2 = (x) => Math.round((x + Number.EPSILON) * 100) / 100;

export const UFMIP_RATE = 0.0175;          // 175 bps of the base loan amount, all forward mortgages
export const MIP_LOAN_THRESHOLD = 726200;  // base loan amount break in the annual MIP table
export const LIMIT_FLOOR_2027 = 556010;    // one-unit FHA limit, low-cost areas, case numbers from 1 Jan 2027
export const LIMIT_CEILING_2027 = 1283100; // one-unit FHA limit, high-cost areas

/** Annual MIP rate (decimal) and duration in years (null = whole term) from the 03/20/2023 table. */
export function annualMip(termYears, baseLoan, ltvIn) {
  const ltv = ltvIn - 1e-12; // treat 90.00% and 95.00% exactly as 'at or below'
  const big = baseLoan > MIP_LOAN_THRESHOLD;
  if (termYears > 15) {
    const bps = ltv > 0.95 ? (big ? 75 : 55) : (big ? 70 : 50);
    return { rate: bps / 10000, years: ltv <= 0.90 ? 11 : null };
  }
  if (!big) return ltv <= 0.90 ? { rate: 0.0015, years: 11 } : { rate: 0.0040, years: null };
  if (ltv <= 0.78) return { rate: 0.0015, years: 11 };
  if (ltv <= 0.90) return { rate: 0.0040, years: 11 };
  return { rate: 0.0065, years: null };
}

/** HUD standard periodic MIP: for each amortization year, average the 12 start-of-month scheduled balances (rounded to
 * cents), x annual MIP rate (rounded), / (1 + UFMIP factor) when the UFMIP is financed (rounded), / 12 (rounded). */
export function hudMonthlyMip(loan, ratePct, pi, mipRate, ufFactor, years) {
  const out = []; let b = loan;
  for (let y = 0; y < years && b > 0; y++) {
    let s = 0;
    for (let m = 0; m < 12; m++) { s += Math.max(0, b); b = r2(b * ratePct / 1200 + b - pi); }
    const annual = r2(r2(s / 12 * mipRate) / (1 + ufFactor));
    out.push(r2(annual / 12));
  }
  return out;
}

export const META = {
  id: 'fha-loan-calculator',
  category: 'mortgages-and-loans',
  title: 'FHA Loan Calculator 2027: Upfront and Annual MIP, PITI',
  short: 'FHA loan',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'FHA mortgage payment with 1.75% upfront MIP, annual MIP by term and LTV from HUD\'s current table, minimum down payment by credit score, tax and insurance.',
  checked: '2026-12-31',
  sources: [
    { label: 'HUD Mortgagee Letter 2023-05: Reduction of FHA Annual MIP Rates (UFMIP 1.75%, annual MIP tables)', url: 'https://archives.hud.gov/news/2024/2023-05hsgml.pdf' },
    { label: 'HUD Single Family Housing Policy Handbook 4000.1, Update 18 (Appendix 1.0 Mortgage Insurance Premiums dated 03/20/2023)', url: 'https://www.hud.gov/sites/default/files/Housing/documents/40001-hsgh-Update-18.pdf' },
    { label: 'HUD: Monthly (Periodic) Mortgage Insurance Premium Calculation (average-balance method and worked example)', url: 'https://www.hud.gov/hud-partners/housing-premium-calculation?oc=317242' },
    { label: 'HUD Mortgagee Letter 2026-11: Minimum Decision Credit Score (580+ maximum financing, 500-579 max 90% LTV, under 500 not eligible)', url: 'https://www.hud.gov/sites/default/files/hudclips/documents/2026-11hsgml.pdf' },
    { label: 'HUD Mortgagee Letter 2010-29: Minimum Credit Scores and Loan-to-Value Ratios', url: 'https://www.hud.gov/sites/documents/10-29ml.pdf' },
    { label: 'HUD: Let FHA Loans Help You (down payment as low as 3.5%)', url: 'https://www.hud.gov/helping-americans/loans?newTab=1' },
    { label: 'HUD No. 26-103: FHA 2027 loan limits ($556,010 floor, $1,283,100 ceiling)', url: 'https://hud.gov/news/hud-no-26-103' },
    { label: 'HUD No. 26-092: FY2026 MMI Fund report (no premium change since 2023)', url: 'https://www.hud.gov/news/hud-no-26-092' },
  ],
  assumptions: [
    'Annual MIP rates are those in Handbook 4000.1 Appendix 1.0 (effective for case numbers endorsed on or after 20 March 2023), still current in Update 18 of August 2026.',
    'LTV for the MIP table is the base loan amount divided by the price; if the appraisal is lower than the price, the lender uses the lower figure.',
    'The monthly MIP follows HUD\'s standard calculation: the average scheduled balance for each loan year, divided by 1.0175 when the upfront MIP is financed, so it falls a little each year.',
    'Minimum down payment is 3.5% with a credit score of 580 or more and 10% with 500 to 579; scores under 500 are not eligible.',
    'Property tax and insurance stay the same each year. Closing costs are not included.',
    'Loans for streamline refinances, HECMs and some special programs have different premiums and are not covered.',
  ],
  method: [
    'Down payment = the larger of what you enter and the minimum for your credit score (3.5% or 10% of the price).',
    'Base loan = price - down payment; upfront MIP = 1.75% x base loan, added to the loan unless you pay it in cash.',
    'Annual MIP rate: over 15 years 0.50% (LTV up to 95%) or 0.55% (over 95%), or 0.70% / 0.75% when the base loan is over $726,200; 15 years or less 0.15% (LTV up to 90%) or 0.40%, with 0.15% / 0.40% / 0.65% bands for base loans over $726,200.',
    'MIP lasts 11 years when LTV is 90% or less, otherwise for the whole term.',
    'Principal and interest = loan x r / (1 - (1 + r) to the power -n), r = yearly rate / 12.',
    'Monthly MIP for each year = average of the 12 scheduled balances x annual rate / 1.0175 (if financed) / 12, each step rounded to the cent as HUD does.',
    'Monthly payment = principal and interest + MIP + property tax / 12 + home insurance / 12 + HOA.',
  ],
  faq: [
    { q: 'How much is FHA mortgage insurance in 2027?', a: 'The upfront premium is 1.75% of the base loan. The annual premium for most 30-year loans with 3.5% down is 0.55% a year, paid monthly. These rates have been in place since March 2023.' },
    { q: 'Can I get rid of FHA mortgage insurance?', a: 'If you put down 10% or more, annual MIP stops after 11 years. With less than 10% down it lasts for the life of the loan, so many borrowers later refinance into a conventional loan to drop it.' },
    { q: 'What credit score do I need?', a: 'A score of 580 or higher qualifies for the 3.5% minimum down payment. With a score from 500 to 579 you need at least 10% down. Below 500 the loan is not eligible for FHA insurance. Lenders can set higher minimums.' },
    { q: 'How much can I borrow with FHA in 2027?', a: 'For a one-unit home the limit is $556,010 in most counties and up to $1,283,100 in high-cost areas, for case numbers assigned from 1 January 2027. Check your county limit before you shop.' },
  ],
  guide: 'An FHA loan is a mortgage insured by the Federal Housing Administration, part of HUD. Because the government insures the lender against loss, you can buy with as little as 3.5% down if your credit score is 580 or higher, or 10% down with a score from 500 to 579. In return you pay mortgage insurance premiums, or MIP, in two parts.\n\nThe upfront MIP is 1.75% of the base loan amount. Most borrowers add it to the loan, so a $289,500 base loan becomes $294,566.25. The annual MIP is a yearly percentage paid monthly with your mortgage. For loans longer than 15 years it is 0.55% when you put down less than 5% and 0.50% otherwise, rising to 0.75% and 0.70% for base loans above $726,200. Loans of 15 years or less pay less, from 0.15% to 0.65%. With 10% or more down, annual MIP ends after 11 years; with less, it lasts for the whole loan.\n\nHUD works out the monthly MIP from the average balance you are scheduled to owe over each loan year, and takes the financed upfront premium back out of that balance. So the MIP is set slightly below the annual rate times your starting loan, and it drops a little every year as you pay the loan down. This calculator follows that method and shows the MIP for each year in the schedule.\n\nYour full monthly payment also includes property tax, homeowners insurance and any HOA fee. FHA loan limits for 2027 run from $556,010 in most counties to $1,283,100 in high-cost areas for a one-unit home; check your county limit and compare the total cost with a conventional loan, which may let you cancel mortgage insurance sooner.',
};

export const INPUTS = [
  { id: 'price', label: 'Home price', type: 'money', default: 300000, min: 0, step: 5000, main: true },
  { id: 'downPct', label: 'Down payment (% of price)', type: 'percent', default: 3.5, min: 0, max: 100, step: 0.5 },
  { id: 'downAmt', label: 'Down payment in dollars (optional)', type: 'money', default: 0, min: 0, step: 1000, help: 'If you enter an amount, it is used instead of the percentage.' },
  { id: 'credit', label: 'Credit score', type: 'select', default: '580', options: [
    { value: '580', label: '580 or higher' }, { value: '500', label: '500 to 579' }, { value: 'below', label: 'Below 500' }] },
  { id: 'rate', label: 'Interest rate (yearly)', type: 'percent', default: 6.25, min: 0, max: 20, step: 0.125 },
  { id: 'term', label: 'Loan term', type: 'select', default: '30', options: [
    { value: '30', label: '30 years' }, { value: '25', label: '25 years' }, { value: '20', label: '20 years' }, { value: '15', label: '15 years' }, { value: '10', label: '10 years' }] },
  { id: 'financeUfmip', label: 'Add the upfront MIP to the loan', type: 'checkbox', default: true },
  { id: 'taxPct', label: 'Property tax (% of price per year)', type: 'percent', default: 1.1, min: 0, max: 10, step: 0.05 },
  { id: 'insurance', label: 'Home insurance (per year)', type: 'money', default: 1500, min: 0, step: 100 },
  { id: 'hoa', label: 'HOA fee (per month)', type: 'money', default: 0, min: 0, step: 10, advanced: true },
];

const blank = (summary, lines = []) => ({ headline: { label: 'Monthly payment', amount: 0, display: { text: '–' } }, currency: 'USD', gross: null, lines, summary, notes: [] });

export function calculate(v) {
  const price = Math.max(0, num(v.price));
  if (!(price > 0)) return blank('Enter the home price.');
  if (v.credit === 'below') return blank('A credit score below 500 is not eligible for an FHA-insured mortgage. Improve the score to at least 500 (10% down) or 580 (3.5% down).');
  const minPct = v.credit === '500' ? 0.10 : 0.035;
  const notes = [];
  const wanted = num(v.downAmt) > 0 ? num(v.downAmt) : price * Math.max(0, num(v.downPct)) / 100;
  let down = Math.min(price, wanted);
  if (down < price * minPct - 1e-9) {
    down = price * minPct;
    notes.push(`FHA needs at least ${minPct === 0.10 ? '10%' : '3.5%'} down with your credit score, so the down payment is raised to ${usd(down)}.`);
  }
  const base = price - down;
  if (!(base > 0)) return blank('Your down payment covers the whole price, so there is no loan.');
  const ltv = base / price;
  const years = Number(v.term) || 30;
  const n = years * 12;
  const ratePct = Math.max(0, num(v.rate));
  const i = ratePct / 1200;
  const fin = v.financeUfmip !== false;
  const ufmip = base * UFMIP_RATE;
  const loan = fin ? base + ufmip : base;
  const piExact = i === 0 ? loan / n : loan * i / (1 - Math.pow(1 + i, -n));
  const pi = r2(piExact);
  const mip = annualMip(years, base, ltv);
  const mipYears = mip.years ? Math.min(mip.years, years) : years;
  const mipByYear = hudMonthlyMip(loan, ratePct, pi, mip.rate, fin ? UFMIP_RATE : 0, mipYears);
  const mip1 = mipByYear[0] || 0;
  const tax = price * Math.max(0, num(v.taxPct)) / 100 / 12;
  const ins = Math.max(0, num(v.insurance)) / 12;
  const hoa = Math.max(0, num(v.hoa));
  const total = pi + mip1 + tax + ins + hoa;

  // yearly schedule with the MIP paid that year
  const rows = []; let bal = loan, totInt = 0, totMip = 0;
  for (let y = 1; y <= years; y++) {
    let yi = 0, yp = 0;
    for (let m = 0; m < 12; m++) { const it = bal * i; const pr = Math.min(bal, piExact - it); bal = Math.max(0, bal - pr); yi += it; yp += pr; }
    const ym = (mipByYear[y - 1] || 0) * 12; totInt += yi; totMip += ym;
    rows.push([String(y), usd(yi), usd(yp), usd(ym), usd(y === years ? 0 : bal)]);
  }
  if (base > LIMIT_CEILING_2027) notes.push(`A base loan of ${usd(base, 0)} is above the 2027 FHA ceiling of ${usd(LIMIT_CEILING_2027, 0)} for a one-unit home, so it cannot be FHA-insured.`);
  else if (base > LIMIT_FLOOR_2027) notes.push(`A base loan of ${usd(base, 0)} is above the 2027 FHA limit of ${usd(LIMIT_FLOOR_2027, 0)} that applies in most counties; it only works where your county limit is higher (up to ${usd(LIMIT_CEILING_2027, 0)}).`);
  notes.push(mip.years ? `With ${(100 - ltv * 100).toFixed(1).replace(/\.0$/, '')}% down, annual MIP of ${+(mip.rate * 100).toFixed(2)}% stops after ${mipYears} years.` : `With less than 10% down, annual MIP of ${+(mip.rate * 100).toFixed(2)}% lasts for the whole ${years}-year loan.`);
  notes.push('The monthly MIP is reset each year from the average balance you are scheduled to owe, so it falls slightly over time.');
  if (!fin) notes.push(`You pay the ${usd(ufmip)} upfront MIP at closing instead of adding it to the loan.`);

  return {
    headline: { label: 'Monthly payment', amount: total },
    currency: 'USD',
    gross: null,
    lines: [
      { id: 'principal_interest', label: 'Principal & interest', amount: pi, kind: 'loan' },
      { id: 'mip', label: 'Annual MIP (monthly, year 1)', amount: mip1, kind: 'other' },
      { id: 'property_tax', label: 'Property tax', amount: tax, kind: 'tax' },
      { id: 'home_insurance', label: 'Home insurance', amount: ins, kind: 'other' },
      ...(hoa > 0 ? [{ id: 'hoa', label: 'HOA fee', amount: hoa, kind: 'other' }] : []),
      { id: 'down_payment', label: `Down payment (${(down / price * 100).toFixed(2).replace(/\.?0+$/, '')}%)`, amount: down, kind: 'info' },
      { id: 'base_loan', label: 'Base loan amount', amount: base, kind: 'info' },
      { id: 'ufmip', label: 'Upfront MIP (1.75%)', amount: ufmip, kind: 'info' },
      { id: 'loan', label: fin ? 'Total loan (with upfront MIP)' : 'Loan amount', amount: loan, kind: 'info' },
      { id: 'mip_rate', label: 'Annual MIP rate', amount: mip.rate * 100, kind: 'info', unit: '%' },
      { id: 'ltv', label: 'Loan-to-value', amount: ltv * 100, kind: 'info', unit: '%' },
      { id: 'total_interest', label: 'Total interest', amount: totInt, kind: 'info' },
      { id: 'total_mip', label: `Total annual MIP (${mipYears} years)`, amount: totMip, kind: 'info' },
    ],
    summary: `Your FHA payment is about ${usd(total, 0)} a month: ${usd(pi)} principal and interest on a ${usd(loan, 0)} loan, ${usd(mip1)} MIP in the first year, plus tax and insurance.`,
    notes,
    table: { title: 'Loan schedule by year (with MIP)', columns: ['Year', 'Interest', 'Principal', 'MIP', 'Balance'], rows },
  };
}
