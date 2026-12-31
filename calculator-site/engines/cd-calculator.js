// CD (certificate of deposit) calculator: ending balance and interest for a deposit held to maturity.
// Pure ES module. Accepts an APY, or an APR (nominal rate) with its compounding frequency.
const COMPOUND = { daily: 365, monthly: 12, quarterly: 4, semiannually: 2, annually: 1 };
const num = (x, d = 0) => { const n = Number(x); return Number.isFinite(n) ? n : d; };
const usd = (x) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);

export function cdResult({ deposit = 0, rate = 0, rateType = 'apr', compounding = 'monthly', months = 12, taxRate = 0 }) {
  const r = rate / 100; const m = COMPOUND[compounding] || 12;
  const apy = rateType === 'apy' ? r : Math.pow(1 + r / m, m) - 1;
  const factor = (t) => (rateType === 'apy' ? Math.pow(1 + apy, t) : Math.pow(1 + r / m, m * t));
  const end = deposit * factor(months / 12);
  const interest = end - deposit;
  const tax = interest * Math.max(0, Math.min(100, taxRate)) / 100;
  return { apy, end, interest, tax, afterTax: end - tax, factor };
}

export const META = {
  id: 'cd-calculator',
  category: 'savings-and-investing',
  title: 'CD Calculator: Certificate of Deposit Interest and Maturity Value',
  short: 'CD calculator',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out what a certificate of deposit is worth at maturity from the deposit, the APY or the rate and compounding, and the term in months.',
  checked: '2026-12-31',
  sources: [
    { label: 'CFPB: Regulation DD (Truth in Savings), Appendix A to Part 1030, Annual Percentage Yield Calculation', url: 'https://www.consumerfinance.gov/rules-policy/regulations/1030/a/' },
    { label: 'Calculator.net CD calculator (independent check, results in page text)', url: 'https://www.calculator.net/cd-calculator.html' },
  ],
  assumptions: [
    'You keep the whole deposit and the interest in the CD until it matures; early-withdrawal penalties are not modelled.',
    'The rate is fixed for the term, as with most CDs.',
    'Daily compounding uses 365 days a year and the term is measured in whole months as fractions of a year; a bank counting actual days may differ by a few cents.',
    'Tax on interest, if you enter a rate, is a simple share of the interest; CD interest is taxed as ordinary income in the year it is credited, even before maturity.',
  ],
  method: [
    'If you enter an APY, the balance at maturity is deposit x (1 + APY)^(months / 12).',
    'If you enter a rate (APR) with a compounding frequency, the balance is deposit x (1 + rate / m)^(m x months / 12), where m is 365, 12, 4, 2 or 1.',
    'The APY for a rate compounded m times a year is (1 + rate / m)^m - 1, the definition used in Regulation DD.',
    'Interest is the balance at maturity minus the deposit.',
  ],
  faq: [
    { q: 'What is the difference between APY and the interest rate on a CD?', a: 'The interest rate (APR) does not include compounding; the APY does. A 4.25% rate compounded monthly is a 4.334% APY. US banks must show the APY, so if you have it, choose APY here.' },
    { q: 'What happens if I withdraw early?', a: 'Most CDs charge a penalty, often a set number of months of interest, and it can eat into your deposit. This calculator assumes you hold the CD to maturity.' },
    { q: 'Is CD interest taxable?', a: 'Yes, in a regular account CD interest is taxed as ordinary income in the year it is credited to you, and your bank reports it on Form 1099-INT. CDs held in an IRA are taxed under the IRA rules instead.' },
    { q: 'Are CDs insured?', a: 'CDs at FDIC-insured banks are covered up to $250,000 per depositor, per bank, for each account ownership category; credit union CDs have similar NCUA coverage.' },
  ],
  guide: 'A certificate of deposit pays a fixed rate in return for leaving your money untouched for a set term, from a few months to five years or more. To compare CDs, look at the annual percentage yield (APY). Under the Truth in Savings rules (Regulation DD), US banks must quote it, and it already includes the effect of compounding, so two CDs with the same APY pay the same over a year whatever their compounding.\n\nEnter the deposit, the APY (or the rate and how often it compounds) and the term in months. The calculator shows the balance at maturity, the interest earned and, if you enter a tax rate, roughly what you keep after tax.\n\nThe figures assume you hold the CD to maturity. Breaking a CD early usually costs a penalty of several months\' interest, which this calculator does not model. Interest is taxable each year as it is credited, and when the CD matures many banks roll it into a new CD at the current rate unless you tell them otherwise during the grace period.',
};

export const INPUTS = [
  { id: 'deposit', label: 'Deposit', type: 'money', default: 10000, min: 0, step: 500, main: true },
  { id: 'rate', label: 'Rate', type: 'percent', default: 4, min: 0, max: 20, step: 0.01 },
  { id: 'rateType', label: 'The rate is', type: 'select', default: 'apy', options: [{ value: 'apy', label: 'APY (already includes compounding)' }, { value: 'apr', label: 'Interest rate (APR), compounded as below' }] },
  { id: 'compounding', label: 'Compounding (for an APR)', type: 'select', default: 'daily', options: [
    { value: 'daily', label: 'Daily' }, { value: 'monthly', label: 'Monthly' }, { value: 'quarterly', label: 'Quarterly' },
    { value: 'semiannually', label: 'Semi-annually' }, { value: 'annually', label: 'Annually' }] },
  { id: 'months', label: 'Term (months)', type: 'number', default: 12, min: 1, max: 120, step: 1 },
  { id: 'taxRate', label: 'Tax rate on interest', type: 'percent', default: 0, min: 0, max: 60, step: 1, advanced: true, help: 'Your federal plus state marginal rate, if you want an after-tax figure.' },
];

export function calculate(v) {
  const deposit = Math.max(0, num(v.deposit));
  const months = Math.max(1, Math.min(120, Math.round(num(v.months, 12))));
  const rateType = v.rateType === 'apr' ? 'apr' : 'apy';
  const res = cdResult({ deposit, rate: Math.max(0, num(v.rate)), rateType, compounding: COMPOUND[v.compounding] ? v.compounding : 'daily', months, taxRate: num(v.taxRate) });
  const lines = [
    { id: 'deposit', label: 'Deposit', amount: deposit, kind: 'info' },
    { id: 'interest', label: 'Interest earned', amount: res.interest, kind: 'info' },
    { id: 'apy', label: 'APY', amount: +(res.apy * 100).toFixed(3), unit: '%', kind: 'info' },
  ];
  if (res.tax > 0) lines.push({ id: 'tax', label: 'Estimated tax on interest', amount: res.tax, kind: 'tax' }, { id: 'after_tax', label: 'Balance after tax', amount: res.afterTax, kind: 'info' });
  const rows = []; let prev = deposit;
  for (let y = 1; y <= Math.ceil(months / 12); y++) {
    const mo = Math.min(12 * y, months); const b = deposit * res.factor(mo / 12);
    rows.push([mo === 12 * y ? String(y) : `${mo} months`, usd(b - prev), usd(b)]); prev = b;
  }
  return {
    headline: { label: 'Balance at maturity', amount: res.end },
    currency: 'USD', gross: null, lines,
    summary: `${usd(deposit)} in a ${months}-month CD at ${+(res.apy * 100).toFixed(3)}% APY grows to ${usd(res.end)}, earning ${usd(res.interest)} in interest.`,
    notes: ['Early-withdrawal penalties are not included; taking money out before maturity usually costs several months of interest.'],
    table: { title: 'Balance by year', columns: ['Year', 'Interest', 'Balance'], rows },
  };
}
