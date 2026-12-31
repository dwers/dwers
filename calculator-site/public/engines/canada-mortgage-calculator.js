// Canada mortgage calculator: payment by frequency (monthly, semi-monthly, bi-weekly, accelerated bi-weekly, weekly,
// accelerated weekly) with semi-annual compounding for fixed rates, the federal minimum down payment and the
// CMHC mortgage loan insurance premium added to the loan, plus a yearly schedule.

const cad = (x, d = 0) => new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x, def = 0) => { const n = Number(x); return Number.isFinite(n) ? n : def; };
const payment = (P, r, n) => (!(n > 0) || !(P > 0)) ? 0 : r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));

// CMHC homeowner premiums on the total loan amount (owner-occupied 1-4 units), by loan-to-value.
export const CMHC_TIERS = [[0.65, 0.006], [0.75, 0.017], [0.80, 0.024], [0.85, 0.028], [0.90, 0.031], [0.95, 0.040]];
export const CMHC_NON_TRADITIONAL_95 = 0.045;
export const SURCHARGE_30Y = 0.002; // 20 basis points for amortizations over 25 years (30-year option)
export const INSURED_PRICE_CAP = 1500000; // insured mortgages: purchase price below $1.5 million (from 15 Dec 2024)

/** Federal minimum down payment for a purchase. */
export function minimumDown(price) {
  if (price >= INSURED_PRICE_CAP) return price * 0.20;
  if (price <= 500000) return price * 0.05;
  return 25000 + (price - 500000) * 0.10;
}
/** CMHC premium rate for a loan-to-value ratio (0-1), or null above 95%. */
export function premiumRate(ltv, { years = 25, nonTraditional = false } = {}) {
  if (ltv > 0.95 + 1e-12) return null;
  let rate = CMHC_TIERS.find(([max]) => ltv <= max + 1e-12)[1];
  if (nonTraditional && ltv > 0.90 + 1e-12) rate = CMHC_NON_TRADITIONAL_95;
  return rate + (years > 25 ? SURCHARGE_30Y : 0);
}

const FREQ = {
  monthly: { k: 12, label: 'Monthly payment' },
  semimonthly: { k: 24, label: 'Semi-monthly payment' },
  biweekly: { k: 26, label: 'Bi-weekly payment' },
  accbiweekly: { k: 26, label: 'Accelerated bi-weekly payment', acc: 2 },
  weekly: { k: 52, label: 'Weekly payment' },
  accweekly: { k: 52, label: 'Accelerated weekly payment', acc: 4 },
};

export const META = {
  id: 'canada-mortgage-calculator',
  category: 'mortgages-and-loans',
  title: 'Canada Mortgage Calculator with CMHC Insurance',
  short: 'Canada mortgage',
  country: 'CA',
  lang: 'en',
  currency: 'CAD',
  year: '2027',
  periods: [],
  description: 'Mortgage payments for Canada with semi-annual compounding, CMHC insurance, the minimum down payment and monthly, bi-weekly, accelerated or weekly options.',
  checked: '2026-12-31',
  sources: [
    { label: 'CMHC: Premium information for homeowner and small rental loans', url: 'https://www.cmhc-schl.gc.ca/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/mortgage-loan-insurance-homeownership-programs/premium-information-for-homeowner-and-small-rental-loans' },
    { label: 'CMHC: Mortgage loan insurance cost (consumers)', url: 'https://cmhc-schl.gc.ca/en/consumers/home-buying/mortgage-loan-insurance-for-consumers/cmhc-mortgage-loan-insurance-cost' },
    { label: 'CMHC: Premium surcharge of 20 basis points for 30-year amortizations', url: 'https://www.cmhc-schl.gc.ca/media-newsroom/notices/2024/cmhc-revises-homeowner-mortgage-loan-insurance-premiums' },
    { label: 'Department of Finance Canada: Mortgage reforms in force 15 December 2024 ($1.5 million cap, 30-year amortizations)', url: 'https://www.canada.ca/en/department-finance/news/2024/12/boldest-mortgage-reforms-in-decades-come-into-force-today.html' },
    { label: 'Financial Consumer Agency of Canada: How much you need for a down payment', url: 'https://www.canada.ca/en/financial-consumer-agency/services/mortgages/down-payment.html' },
  ],
  assumptions: [
    'Fixed-rate mortgages are compounded semi-annually, not in advance, as Canadian lenders quote them; variable rates are treated as compounded monthly (check your lender\'s terms).',
    'The rate stays the same for the whole amortization, although Canadian terms are usually 1 to 5 years and you renew at the rate on offer then.',
    'The CMHC premium is added to the mortgage. Provincial sales tax on the premium (CMHC names Ontario, Quebec and Saskatchewan) cannot be added to the loan and is not included.',
    'Sagen and Canada Guaranty also insure mortgages and set their own premiums, so check the exact figure with your lender.',
  ],
  method: [
    'The minimum down payment is 5% of the first $500,000 and 10% of the part from $500,000 up to $1.5 million; at $1.5 million or more you need 20% and insurance is not available.',
    'With less than 20% down, the CMHC premium is a share of the loan set by the loan-to-value ratio: 2.80% up to 85%, 3.10% up to 90% and 4.00% up to 95% (4.50% with a non-traditional down payment), plus 0.20% for a 30-year amortization.',
    'For a fixed rate R the rate per payment is (1 + R/2)^(2/k) - 1, where k is the number of payments a year (12, 24, 26 or 52).',
    'The regular payment is L x i / (1 - (1 + i)^-n) with n = amortization years x k. Accelerated bi-weekly pays half the monthly payment every two weeks, and accelerated weekly a quarter of it every week, which pays the loan off sooner.',
  ],
  faq: [
    { q: 'Why do Canadian mortgages compound semi-annually?', a: 'Canadian fixed mortgage rates are quoted as compounded half-yearly, not in advance. That makes the effective rate slightly lower than the same rate compounded monthly: 4.5% compounded semi-annually works out to about 4.46% compounded monthly.' },
    { q: 'Who can get a 30-year insured mortgage?', a: 'Since 15 December 2024, first-time home buyers and anyone buying a newly built home can choose a 30-year amortization on an insured mortgage. CMHC adds 0.20% to the premium for it. Others with less than 20% down are limited to 25 years.' },
    { q: 'Is accelerated bi-weekly worth it?', a: 'It adds the equivalent of one extra monthly payment a year (26 half-payments instead of 24), which goes straight to principal. On a typical 25-year mortgage that cuts about three years and a large amount of interest.' },
    { q: 'How much is CMHC insurance on 10% down?', a: 'With 10% down the loan-to-value is 90%, so the premium is 3.10% of the loan. On a $500,000 home that is 3.10% of $450,000, or $13,950, added to the mortgage (3.30% or $14,850 with a 30-year amortization).' },
  ],
  guide: 'Canadian mortgages work differently from those in the United States. Fixed rates are compounded twice a year, so a 4.5% rate costs a little less than 4.5% compounded monthly. Payments can be monthly, semi-monthly, bi-weekly or weekly. Regular bi-weekly payments simply spread the monthly amount over 26 payments, while accelerated bi-weekly and weekly payments are based on the monthly payment and add the equivalent of one extra monthly payment a year.\n\nIf your down payment is under 20%, your mortgage must be insured against default. The premium depends on the loan-to-value ratio and is normally added to the loan, so you pay interest on it. The minimum down payment is 5% on the first $500,000 of the price and 10% on the rest up to $1.5 million; homes at $1.5 million or more need 20% down and cannot be insured. Since 15 December 2024, first-time buyers and buyers of new builds can stretch an insured mortgage to 30 years, with a 0.20% premium surcharge.\n\nMost Canadian mortgages have a term of one to five years inside a 25- or 30-year amortization. At each renewal your rate changes to whatever is on offer, so treat the totals here as an estimate at today\'s rate, and run the numbers again at renewal.',
};

export const INPUTS = [
  { id: 'price', label: 'Home price', type: 'money', default: 600000, min: 0, step: 5000, main: true },
  { id: 'downPct', label: 'Down payment (% of price)', type: 'percent', default: 10, min: 0, max: 100, step: 0.5 },
  { id: 'downAmt', label: 'Down payment in dollars (optional)', type: 'money', default: 0, min: 0, step: 1000, help: 'If you enter an amount, it is used instead of the percentage.' },
  { id: 'rate', label: 'Interest rate (yearly)', type: 'percent', default: 4.29, min: 0, max: 20, step: 0.01 },
  { id: 'amort', label: 'Amortization', type: 'select', default: '25', options: [{ value: '25', label: '25 years' }, { value: '30', label: '30 years' }, { value: '20', label: '20 years' }, { value: '15', label: '15 years' }] },
  { id: 'frequency', label: 'Payment frequency', type: 'select', default: 'monthly', options: [
    { value: 'monthly', label: 'Monthly (12 a year)' }, { value: 'semimonthly', label: 'Semi-monthly (24 a year)' },
    { value: 'biweekly', label: 'Bi-weekly (26 a year)' }, { value: 'accbiweekly', label: 'Accelerated bi-weekly' },
    { value: 'weekly', label: 'Weekly (52 a year)' }, { value: 'accweekly', label: 'Accelerated weekly' }] },
  { id: 'rateType', label: 'Rate type', type: 'select', default: 'fixed', advanced: true, options: [{ value: 'fixed', label: 'Fixed (compounded semi-annually)' }, { value: 'variable', label: 'Variable (compounded monthly)' }] },
  { id: 'firstTime', label: 'First-time buyer or new build (allows a 30-year insured mortgage)', type: 'checkbox', default: true, advanced: true },
  { id: 'nonTraditional', label: 'Down payment from a non-traditional source (e.g. borrowed)', type: 'checkbox', default: false, advanced: true },
];

export function calculate(v) {
  const price = Math.max(0, num(v.price));
  const years = Number(v.amort) || 25;
  const f = FREQ[v.frequency] || FREQ.monthly;
  const R = Math.max(0, num(v.rate, 4.29)) / 100;
  const variable = v.rateType === 'variable';
  const per = (k) => variable ? Math.pow(1 + R / 12, 12 / k) - 1 : Math.pow(1 + R / 2, 2 / k) - 1;

  const downAmt = Math.max(0, num(v.downAmt));
  let down = Math.min(price, downAmt > 0 ? downAmt : price * Math.min(100, Math.max(0, num(v.downPct, 10))) / 100);
  const minDown = minimumDown(price);
  const notes = [];
  if (down + 1e-6 < minDown) {
    notes.push(`The minimum down payment on a ${cad(price)} home is ${cad(minDown)}${price >= INSURED_PRICE_CAP ? ' (20%, because insurance is not available at $1.5 million or more)' : ''}, so we used that amount.`);
    down = minDown;
  }
  const base = price - down;
  const ltv = price > 0 ? base / price : 0;
  const insured = price > 0 && ltv > 0.80 + 1e-12 && price < INSURED_PRICE_CAP;
  const pRate = insured ? premiumRate(ltv, { years, nonTraditional: !!v.nonTraditional }) : 0;
  const premium = base * (pRate || 0);
  const loan = base + premium;

  const i = per(f.k);
  const n = years * f.k;
  const pay = f.acc ? payment(loan, per(12), years * 12) / f.acc : payment(loan, i, n);

  let bal = loan, totalInterest = 0, count = 0, yi = 0, yp = 0;
  const rows = [];
  while (bal > 1e-7 && count < n + f.k) {
    const interest = bal * i;
    const principal = Math.min(bal, pay - interest);
    bal -= principal; totalInterest += interest; yi += interest; yp += principal; count++;
    if (count % f.k === 0 || bal <= 1e-7) { rows.push([String(rows.length + 1), cad(yi), cad(yp), cad(Math.max(0, bal))]); yi = 0; yp = 0; }
  }
  const payoffYears = count / f.k;

  const lines = [
    { id: 'payment', label: f.label, amount: pay, kind: 'loan' },
    { id: 'down_payment', label: 'Down payment', amount: down, kind: 'info' },
    { id: 'mortgage_before_insurance', label: 'Mortgage before insurance', amount: base, kind: 'info' },
  ];
  if (insured) lines.push({ id: 'cmhc_premium', label: `CMHC insurance premium (${+(pRate * 100).toFixed(2)}%)`, amount: premium, kind: 'info' });
  lines.push(
    { id: 'total_mortgage', label: 'Total mortgage', amount: loan, kind: 'info' },
    { id: 'total_interest', label: 'Total interest', amount: totalInterest, kind: 'info' },
    { id: 'total_paid', label: `Total of ${count} payments`, amount: loan + totalInterest, kind: 'info' },
    { id: 'payoff_years', label: 'Paid off in', amount: Math.round(payoffYears * 10) / 10, unit: 'years', kind: 'info' },
  );
  if (insured) notes.push(`With less than 20% down your mortgage must be insured. The premium of ${cad(premium)} is added to the loan; in Ontario, Quebec and Saskatchewan provincial sales tax on it is paid in cash at closing.`);
  if (insured && years > 25 && !v.firstTime) notes.push('Insured mortgages over 25 years are only available to first-time buyers and buyers of newly built homes. Choose 25 years if neither applies to you.');
  if (f.acc) notes.push(`Accelerated payments clear the mortgage in about ${payoffYears.toFixed(1)} years instead of ${years}, saving ${cad(payment(loan, per(12), years * 12) * years * 12 - loan - totalInterest)} in interest compared with monthly payments.`);

  return {
    headline: { label: f.label, amount: pay },
    gross: null,
    lines,
    summary: `Your ${f.label.toLowerCase()} is about ${cad(pay, 2)} on a ${cad(loan)} mortgage${insured ? ' including CMHC insurance' : ''}, with ${cad(totalInterest)} of interest over ${payoffYears.toFixed(1).replace(/\.0$/, '')} years.`,
    notes,
    table: { title: 'Amortization schedule by year', columns: ['Year', 'Interest', 'Principal', 'Balance'], rows },
  };
}
