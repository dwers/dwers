// APY calculator: annual percentage yield from an interest rate (APR) and how often interest compounds, or the rate
// needed for a given APY, following the US Regulation DD (Truth in Savings) Appendix A formula on a 365-day year.
// Optional deposit shows a year's interest. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const pct = (x, dg = 2) => new Intl.NumberFormat('en-US', { minimumFractionDigits: dg, maximumFractionDigits: dg }).format(Math.abs(x) < 0.5 * Math.pow(10, -dg) ? 0 : x) + '%';
const isBlank = (x) => x === '' || x === null || x === undefined || (typeof x === 'string' && x.trim() === '');
const val = (x) => (isBlank(x) ? null : Number.isFinite(Number(x)) ? Number(x) : NaN);

const FREQ = { daily: 365, monthly: 12, quarterly: 4, semiannual: 2, annual: 1, continuous: Infinity };
const FREQ_TXT = { daily: 'daily', monthly: 'monthly', quarterly: 'quarterly', semiannual: 'twice a year', annual: 'once a year', continuous: 'continuously' };

export const META = {
  id: 'apy-calculator',
  category: 'savings-and-investing',
  title: 'APY Calculator: APR to APY and APY to APR',
  short: 'APY',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Turn an interest rate and compounding (daily, monthly, quarterly, twice a year, yearly or continuous) into an APY, or an APY back into the rate.',
  checked: '2026-12-31',
  sources: [
    { label: 'eCFR: 12 CFR Part 1030 (Regulation DD) Appendix A, Annual Percentage Yield Calculation (formula and worked examples)', url: 'https://www.ecfr.gov/current/title-12/chapter-X/part-1030/appendix-Appendix%20A%20to%20Part%201030' },
    { label: 'eCFR: 12 CFR Part 1030 (Regulation DD), § 1030.3(f) rounding to 0.01% and § 1030.7(a) daily rate of at least 1/365', url: 'https://www.ecfr.gov/current/title-12/chapter-X/part-1030' },
    { label: 'MathWorks: effrr (effective rate; 9% compounded monthly is 9.38%; continuous compounding gives e^rate - 1)', url: 'https://au.mathworks.com/help/finance/effrr.html' },
  ],
  assumptions: [
    'APY is worked out for one 365-day year with the whole deposit and all interest left in the account, as Regulation DD Appendix A requires.',
    'Daily compounding uses a daily rate of 1/365 of the interest rate (Regulation DD § 1030.7 allows 1/366 in a leap year; that is not used here).',
    'Continuous compounding is not covered by Regulation DD; it uses the standard formula e^rate - 1.',
    'The headline is rounded to two decimal places, as Regulation DD § 1030.3(f) requires for disclosures; the unrounded figure is shown below it.',
  ],
  method: [
    'Regulation DD general formula: APY = 100 x [(1 + interest / principal) ^ (365 / days in term) - 1]; for a 365-day year this is interest / principal.',
    'With n compounding periods a year, interest / principal over a year = (1 + rate / n) ^ n - 1 (n = 365, 12, 4, 2 or 1).',
    'Continuous compounding: APY = e ^ rate - 1.',
    'Rate from an APY: rate = n x [(1 + APY) ^ (1 / n) - 1], or ln(1 + APY) for continuous compounding.',
  ],
  faq: [
    { q: 'What is the difference between APR and APY?', a: 'The interest rate (often called APR or nominal rate) does not count interest earned on interest. The APY does: it is the percentage your money actually grows in a year with compounding. The more often interest compounds, the bigger the gap. 5% compounded daily is an APY of 5.13%.' },
    { q: 'Why do US banks quote APY?', a: 'The Truth in Savings Act and its Regulation DD require banks to show the APY on deposit accounts, worked out with one formula and rounded to two decimal places, so you can compare accounts that compound differently.' },
    { q: 'Does daily compounding make a big difference?', a: 'Not much compared with monthly. At 5%, monthly compounding gives an APY of 5.12% and daily 5.13%. Continuous compounding, the theoretical limit, gives 5.13% too.' },
  ],
  guide: 'The annual percentage yield, or APY, is the amount of interest a deposit earns in one year as a percentage of the deposit, counting interest earned on interest. The stated interest rate on an account, sometimes called the APR or nominal rate, ignores that compounding, so the APY is always equal to or higher than the rate.\n\nIn the United States, Regulation DD (Truth in Savings) sets out exactly how banks must work it out. Appendix A gives the formula APY = 100 x [(1 + interest / principal) ^ (365 / days in term) - 1], assuming the deposit and its interest stay in the account for the whole year. For a 365-day year this is simply the interest earned divided by the deposit. The regulation\'s first example is an account paying $61.68 a year on $1,000, which is an APY of 6.17%; that matches a 6% rate compounded monthly.\n\nFor a rate compounded n times a year, the interest on 1 for a year is (1 + rate / n) ^ n - 1. Daily compounding uses 365 periods, since banks must use a daily rate of at least 1/365 of the rate. Continuous compounding is the limit as the periods get ever shorter, e ^ rate - 1.\n\nSwitch the mode to go the other way and find the rate that gives a stated APY with the compounding you choose. Add a deposit amount to see the interest it would earn in a year. The headline is rounded to two decimal places, as banks must disclose it.',
};

export const INPUTS = [
  { id: 'mode', label: 'Work out', type: 'select', default: 'apy', options: [{ value: 'apy', label: 'APY from the interest rate' }, { value: 'apr', label: 'Interest rate from the APY' }] },
  { id: 'rate', label: 'Interest rate (or APY when working back)', type: 'percent', default: 5, min: 0, max: 1000, step: 0.01, main: true, allowZero: true },
  { id: 'freq', label: 'Compounding', type: 'select', default: 'daily', options: [{ value: 'daily', label: 'Daily (365 a year)' }, { value: 'monthly', label: 'Monthly' }, { value: 'quarterly', label: 'Quarterly' }, { value: 'semiannual', label: 'Twice a year' }, { value: 'annual', label: 'Once a year' }, { value: 'continuous', label: 'Continuous' }] },
  { id: 'deposit', label: 'Deposit (optional)', type: 'money', default: 10000, min: 0, step: 100 },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (label, summary, cur) => ({ headline: { label, amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const mode = v.mode === 'apr' ? 'apr' : 'apy';
  const freq = FREQ[v.freq] ? v.freq : 'daily';
  const n = FREQ[freq];
  const label = mode === 'apy' ? 'APY' : 'Interest rate';
  const x = val(v.rate);
  if (x === null) return empty(label, mode === 'apy' ? 'Enter the interest rate to work out the APY.' : 'Enter the APY to work out the interest rate.', cur);
  if (Number.isNaN(x) || x < 0) return empty(label, 'The rate must be zero or a positive percentage.', cur);
  if (x > 1000) return empty(label, 'Keep the rate at 1,000% or less.', cur);
  const notes = [];
  let rate; let apy;
  if (mode === 'apy') {
    rate = x / 100;
    apy = n === Infinity ? Math.expm1(rate) : Math.expm1(n * Math.log1p(rate / n));
  } else {
    apy = x / 100;
    rate = n === Infinity ? Math.log1p(apy) : n * Math.expm1(Math.log1p(apy) / n);
  }
  let dep = val(v.deposit);
  if (dep === null || Number.isNaN(dep) || dep < 0) dep = 0;
  if (dep > 1e15) { notes.push('The deposit was too large to use.'); dep = 0; }
  const lines = [
    { id: 'apy', label: mode === 'apy' ? 'APY (unrounded)' : 'APY', amount: apy * 100, kind: 'info', unit: '%' },
    { id: 'rate', label: mode === 'apr' ? 'Interest rate (unrounded)' : 'Interest rate', amount: rate * 100, kind: 'info', unit: '%' },
    { id: 'gap', label: 'Extra from compounding', amount: (apy - rate) * 100, kind: 'info', unit: 'points' },
  ];
  if (n !== Infinity) lines.push({ id: 'periodic', label: `Rate per ${freq === 'daily' ? 'day' : freq === 'monthly' ? 'month' : freq === 'quarterly' ? 'quarter' : freq === 'semiannual' ? 'half year' : 'year'}`, amount: rate / n * 100, kind: 'info', unit: '%' });
  if (dep > 0) lines.push({ id: 'interest', label: 'Interest in one year', amount: dep * apy, kind: 'info' }, { id: 'balance', label: 'Balance after one year', amount: dep * (1 + apy), kind: 'info' });
  // the other compounding choices for comparison (same rate in APY mode, same APY in rate mode)
  const rows = Object.keys(FREQ).map((k) => {
    const m = FREQ[k];
    const a = mode === 'apy' ? (m === Infinity ? Math.expm1(rate) : Math.expm1(m * Math.log1p(rate / m))) : apy;
    const r = mode === 'apy' ? rate : (m === Infinity ? Math.log1p(apy) : m * Math.expm1(Math.log1p(apy) / m));
    return [FREQ_TXT[k].replace(/^./, (c) => c.toUpperCase()), pct(r * 100, 4), pct(a * 100, 4)];
  });
  const headVal = mode === 'apy' ? apy * 100 : rate * 100;
  const rounded = Math.round(headVal * 100 + 1e-9) / 100;
  const depTxt = dep > 0 ? ` A deposit of ${fmt(dep, cur)} earns ${fmt(dep * apy, cur)} in a year.` : '';
  return {
    headline: { label, amount: rounded, display: { amount: rounded, unit: '%', digits: 2 } },
    currency: cur,
    gross: null,
    lines,
    summary: mode === 'apy'
      ? `An interest rate of ${pct(rate * 100, 4).replace(/0+%$/, '%').replace(/\.%$/, '%')} compounded ${FREQ_TXT[freq]} gives an APY of ${pct(apy * 100)}.${depTxt}`
      : `An APY of ${pct(apy * 100, 4).replace(/0+%$/, '%').replace(/\.%$/, '%')} needs an interest rate of ${pct(rate * 100)} compounded ${FREQ_TXT[freq]}.${depTxt}`,
    notes,
    table: { title: mode === 'apy' ? 'The same rate with other compounding' : 'The rate needed for the same APY', columns: ['Compounding', 'Interest rate', 'APY'], rows },
  };
}
