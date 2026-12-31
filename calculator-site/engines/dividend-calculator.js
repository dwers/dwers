// Dividend calculator: dividend yield and yearly income, and growth over N years with dividends reinvested versus paid
// out as cash, with share-price growth, yearly additions and an optional tax on dividends. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur, d = 2) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const pos = (x) => Math.max(0, num(x));
const MAX_YEARS = 60;
const FREQ = { 1: 'Yearly', 2: 'Twice a year', 4: 'Quarterly', 12: 'Monthly' };

export const META = {
  id: 'dividend-calculator',
  category: 'savings-and-investing',
  title: 'Dividend Calculator: Yield, Income and Reinvestment Growth',
  short: 'Dividends',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Dividend yield and yearly income, and how an investment grows over the years with dividends reinvested versus taken as cash.',
  checked: '2026-12-31',
  sources: [
    { label: 'Fidelity Learning Center: Dividend yield (formula and examples)', url: 'https://www.fidelity.com/learning-center/trading-investing/dividend-yield' },
  ],
  assumptions: [
    'The dividend yield stays the same share of the current price, so the dividend per share grows with the share price.',
    'Dividends are paid at the end of each period (yearly, twice a year, quarterly or monthly) on the value at that time; reinvested dividends buy more shares at once, with no fees.',
    'Yearly additions are invested at the end of each year. In the cash option, dividends are kept as cash and earn nothing.',
    'Tax, if entered, is taken from each dividend before it is reinvested or paid out. Tax on selling is not included.',
    'Past yields and price growth do not guarantee future results; companies can cut dividends.',
  ],
  method: [
    'Dividend yield = annual dividends per share / share price.',
    'Yearly income now = amount invested x dividend yield.',
    'Each period: value grows by the share-price growth for that period, then a dividend of value x yield / payments per year is paid (less any tax).',
    'Reinvested: the dividend is added to the investment. Paid out: it is added to a cash total instead.',
    'Yearly additions are added to the investment at the end of each year in both cases.',
  ],
  faq: [
    { q: 'How is dividend yield worked out?', a: 'Divide the yearly dividends per share by the share price. A stock paying $1 a year at a price of $25 yields 4%. If it pays quarterly, add the last four payments, or multiply the latest one by four for a forward yield.' },
    { q: 'How much does reinvesting dividends add?', a: 'Reinvested dividends buy more shares, which pay dividends of their own, so growth compounds. Over 20 or 30 years the gap between reinvesting and taking cash can be large, as the table shows.' },
    { q: 'Is a high dividend yield always good?', a: 'Not necessarily. A yield can be high because the share price has fallen on bad news, and the dividend may then be cut. Look at how well the dividend is covered by earnings and its history.' },
  ],
  guide: "A dividend is a share of profits paid to shareholders, usually in cash. The dividend yield compares the yearly dividend with the share price: a stock at $25 that pays $1 a year yields 4%. Enter the amount you are investing and the yield, or enter the share price and the yearly dividend per share and the calculator works out the yield for you.\n\nThe first result is the yearly income your investment would pay at today's yield. The projection then follows the investment over the years you choose in two ways. With dividends reinvested, each payment buys more shares, and those shares pay dividends too, so the growth compounds. With dividends paid out, the shares grow only with the share price and the dividends build up as cash. Many brokers and companies offer dividend reinvestment plans (DRIPs) that do the reinvesting automatically.\n\nYou can add a yearly amount to invest, choose how often dividends are paid, set a share-price growth rate and take tax off each dividend. The table shows, year by year, the dividends received and the value under both choices.\n\nThe projection keeps the yield and growth rates constant, which real markets do not. Dividends can be cut or raised, and prices can fall. Treat the result as an illustration, not a forecast.",
};

export const INPUTS = [
  { id: 'investment', label: 'Amount invested', type: 'money', default: 10000, min: 0, step: 100, main: true },
  { id: 'yield', label: 'Dividend yield', type: 'percent', default: 4, min: 0, max: 100, step: 0.05 },
  { id: 'price', label: 'Share price (optional)', type: 'money', default: 25, min: 0, step: 0.01, advanced: true, help: 'With the dividend per share, works out the yield instead of the box above.' },
  { id: 'dps', label: 'Yearly dividend per share (optional)', type: 'money', default: 1, min: 0, step: 0.01, advanced: true },
  { id: 'years', label: 'Years', type: 'number', default: 20, min: 1, max: MAX_YEARS, step: 1 },
  { id: 'growth', label: 'Share price growth per year', type: 'percent', default: 3, min: -50, max: 50, step: 0.5 },
  { id: 'contribution', label: 'Added each year', type: 'money', default: 0, min: 0, step: 100 },
  { id: 'frequency', label: 'Dividends paid', type: 'select', default: '4', options: Object.entries(FREQ).map(([value, label]) => ({ value, label })) },
  { id: 'tax', label: 'Tax on dividends', type: 'percent', default: 0, min: 0, max: 100, step: 1, advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function project({ investment, yieldRate, years, growth, contribution, f, tax }) {
  const pg = Math.pow(1 + growth, 1 / f);
  let re = investment, out = investment, cash = 0, totRe = 0, totOut = 0;
  const yearsOut = [];
  for (let y = 1; y <= years; y++) {
    let dRe = 0, dOut = 0;
    for (let k = 0; k < f; k++) {
      re *= pg; out *= pg;
      const a = re * yieldRate / f * (1 - tax);
      const b = out * yieldRate / f * (1 - tax);
      re += a; cash += b; dRe += a; dOut += b;
    }
    re += contribution; out += contribution;
    totRe += dRe; totOut += dOut;
    yearsOut.push({ y, dRe, re, dOut, out, cash });
  }
  return { years: yearsOut, re, out, cash, totRe, totOut };
}

export function calculate(v) {
  const cur = curOf(v.currency);
  const investment = num(v.investment);
  const blank = (summary) => ({ headline: { label: 'Yearly dividend income', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });
  if (!(investment > 0)) return blank('Enter the amount invested.');
  const notes = [];
  const price = pos(v.price), dps = pos(v.dps);
  let yieldRate = pos(v.yield) / 100;
  const fromShares = price > 0 && dps > 0;
  if (fromShares) { yieldRate = dps / price; notes.push(`Yield worked out from ${fmt(dps, cur)} a year on a ${fmt(price, cur)} share price.`); }
  const yearsIn = num(v.years);
  if (!(yearsIn > 0)) return blank('Enter the number of years.');
  const years = Math.min(MAX_YEARS, Math.max(1, Math.round(yearsIn)));
  if (years !== yearsIn) notes.push(yearsIn > MAX_YEARS ? `Years capped at ${MAX_YEARS}.` : `Years rounded to ${years}.`);
  const growth = Math.max(-0.99, num(v.growth) / 100);
  const contribution = pos(v.contribution);
  const f = FREQ[String(v.frequency)] ? Number(v.frequency) : 4;
  const tax = Math.min(1, pos(v.tax) / 100);

  const income = investment * yieldRate;
  const p = project({ investment, yieldRate, years, growth, contribution, f, tax });
  const invested = investment + contribution * years;
  const rows = p.years.map((r) => [String(r.y), fmt(r.dRe, cur), fmt(r.re, cur), fmt(r.dOut, cur), fmt(r.out, cur), fmt(r.cash, cur), fmt(r.out + r.cash, cur)]);
  const gap = p.re - (p.out + p.cash);
  if (yieldRate === 0) notes.push('With a 0% yield there are no dividends, so both columns grow only with the share price.');
  if (fromShares && investment > 0) notes.push(`That is about ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(investment / price)} shares.`);

  const lines = [
    { id: 'yield', label: 'Dividend yield', amount: yieldRate * 100, kind: 'info', unit: '%' },
    { id: 'income', label: 'Yearly dividend income now', amount: income, kind: 'info' },
    { id: 'perPayment', label: `Each ${FREQ[f].toLowerCase()} payment now`, amount: income / f, kind: 'info' },
    { id: 'monthly', label: 'Average per month now', amount: income / 12, kind: 'info' },
    { id: 'valueRe', label: `Value after ${years} years, reinvested`, amount: p.re, kind: 'info' },
    { id: 'divRe', label: 'Dividends received, reinvested', amount: p.totRe, kind: 'info' },
    { id: 'valueOut', label: `Shares after ${years} years, paid out`, amount: p.out, kind: 'info' },
    { id: 'cash', label: 'Dividends taken as cash', amount: p.cash, kind: 'info' },
    { id: 'totalOut', label: 'Shares + cash, paid out', amount: p.out + p.cash, kind: 'info' },
    { id: 'invested', label: 'Total you put in', amount: invested, kind: 'info' },
    { id: 'lastIncome', label: `Dividend income in year ${years}, reinvested`, amount: p.years[years - 1].dRe, kind: 'info' },
  ];
  if (f === 1) lines.splice(2, 1);
  if (tax > 0) notes.push(`Dividends shown are after ${+(tax * 100).toFixed(2)}% tax.`);

  return {
    headline: { label: 'Yearly dividend income', amount: income },
    currency: cur,
    gross: null,
    lines,
    summary: `${fmt(investment, cur)} at a ${+(yieldRate * 100).toFixed(4)}% yield pays ${fmt(income, cur)} a year now. After ${years} years, reinvesting gives ${fmt(p.re, cur, 0)}, against ${fmt(p.out + p.cash, cur, 0)} in shares and cash if dividends are paid out${gap > 0 ? ` (${fmt(gap, cur, 0)} more)` : ''}.`,
    notes,
    table: { title: 'Year by year: reinvested vs paid out', columns: ['Year', 'Dividends (reinvested)', 'Value (reinvested)', 'Dividends (paid out)', 'Shares (paid out)', 'Cash so far', 'Shares + cash'], rows },
  };
}
