// ROI calculator: return on investment and annualized ROI (compound annual growth rate). Pure ES module.
const LOCALE = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'EUR', label: 'Euro (€)' },
  { value: 'CAD', label: 'Canadian dollar (C$)' }, { value: 'AUD', label: 'Australian dollar (A$)' },
];
const num = (x, d = 0) => { const n = Number(x); return Number.isFinite(n) ? n : d; };
const money = (x, cur) => new Intl.NumberFormat(LOCALE[cur] || 'en-US', { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);
const p2 = (x) => `${(x * 100).toFixed(2)}%`;

export function roi({ invested = 0, returned = 0, years = 0 }) {
  const gain = returned - invested;
  const r = invested > 0 ? gain / invested : 0;
  let annual = null;
  if (invested > 0 && years > 0) annual = returned <= 0 ? -1 : Math.pow(returned / invested, 1 / years) - 1;
  return { gain, roi: r, annual };
}

export const META = {
  id: 'roi-calculator',
  category: 'savings-and-investing',
  title: 'ROI Calculator: Return on Investment and Annualized ROI',
  short: 'ROI',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out the return on investment (ROI) and the annualized ROI from what you put in, what you got back and how long you held it.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net ROI calculator (independent check, results in page text)', url: 'https://www.calculator.net/roi-calculator.html' },
    { label: 'Calculator.net investment calculator (rate solving, independent check)', url: 'https://www.calculator.net/investment-calculator.html' },
  ],
  assumptions: [
    'The amount returned is everything you got back, including any income such as dividends or rent, minus selling costs.',
    'All the money was invested at the start and returned at the end; for money added or taken out along the way, ROI is only a rough guide.',
    'A holding period entered in days is converted to years by dividing by 365, as many ROI calculators do.',
  ],
  method: [
    'Investment gain = amount returned - amount invested.',
    'ROI = gain / amount invested.',
    'Annualized ROI = (amount returned / amount invested)^(1 / years) - 1, the constant yearly growth rate that turns the investment into the amount returned (also called CAGR).',
    'Years held = years + months / 12 + days / 365.',
  ],
  faq: [
    { q: 'What is a good ROI?', a: 'It depends on the risk and the time. A 50% ROI over 10 years is only about 4.1% a year, while 50% in one year is excellent. Compare annualized figures, and compare with what a low-risk option would have paid.' },
    { q: 'What is the difference between ROI and annualized ROI?', a: 'ROI is the total gain over the whole time you held the investment. Annualized ROI spreads it into an equal yearly rate with compounding, so investments held for different lengths of time can be compared.' },
    { q: 'Can ROI be negative?', a: 'Yes. If you get back less than you put in, the ROI is negative; losing everything is an ROI of -100%.' },
  ],
  guide: 'Return on investment (ROI) answers a simple question: how much did you make compared with what you put in? Enter the amount invested and the amount you got back, including any income it paid along the way and after any costs of buying and selling.\n\nA total ROI on its own can mislead, because it ignores time. Doubling your money is a 100% ROI whether it takes two years or twenty, but that is about 41% a year in the first case and only 3.5% a year in the second. That is why this calculator also shows the annualized ROI, which converts the result into a steady yearly rate with compounding.\n\nFor investments where you paid in or took out money at different times, such as a pension with monthly contributions, a simple ROI is only approximate; a money-weighted return (internal rate of return) gives a fairer picture. Tax and inflation also reduce the real return you keep.',
};

export const INPUTS = [
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES },
  { id: 'invested', label: 'Amount invested', type: 'money', default: 10000, min: 0, step: 100, main: true },
  { id: 'returned', label: 'Amount returned', type: 'money', default: 15000, min: 0, step: 100, help: 'What you got back in total, including income received and after costs.' },
  { id: 'years', label: 'Years held', type: 'number', default: 3, min: 0, max: 100, step: 0.25 },
  { id: 'months', label: 'Plus months', type: 'number', default: 0, min: 0, max: 11, step: 1, advanced: true },
  { id: 'days', label: 'Plus days', type: 'number', default: 0, min: 0, max: 3650, step: 1, advanced: true, help: 'You can also leave years empty and enter the whole holding period in days.' },
];

export function calculate(v) {
  const cur = LOCALE[v.currency] ? v.currency : 'USD';
  const invested = Math.max(0, num(v.invested)); const returned = Math.max(0, num(v.returned));
  const years = Math.max(0, num(v.years)) + Math.max(0, num(v.months)) / 12 + Math.max(0, num(v.days)) / 365;
  const res = roi({ invested, returned, years });
  const lines = [
    { id: 'roi', label: 'ROI', amount: +(res.roi * 100).toFixed(4), unit: '%', kind: 'info' },
  ];
  if (res.annual != null) lines.push({ id: 'annualized', label: 'Annualized ROI', amount: +(res.annual * 100).toFixed(4), unit: '% a year', kind: 'info' });
  lines.push(
    { id: 'invested', label: 'Amount invested', amount: invested, kind: 'info' },
    { id: 'returned', label: 'Amount returned', amount: returned, kind: 'info' },
    { id: 'years_held', label: 'Time held', amount: +years.toFixed(3), unit: 'years', kind: 'info' },
  );
  const notes = [];
  if (res.annual == null) notes.push('Enter how long you held the investment to see the annualized ROI.');
  if (years > 0 && years < 1) notes.push('For less than a year, the annualized ROI assumes the same return could be repeated over a full year, so it can look very large or very small.');
  const summary = `${res.gain >= 0 ? 'You gained' : 'You lost'} ${money(Math.abs(res.gain), cur)}, an ROI of ${p2(res.roi)}${res.annual != null ? `, or ${p2(res.annual)} a year over ${+years.toFixed(3)} years` : ''}.`;
  return { headline: { label: 'Return on investment (ROI)', amount: res.gain, display: { amount: res.roi * 100, unit: '%', digits: 2 } }, currency: cur, gross: null, lines, summary, notes };
}
