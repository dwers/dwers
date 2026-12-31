// Savings goal calculator: how much to save each month to reach a goal, or how long a monthly saving takes.
// Pure ES module. Monthly deposits; interest compounds at the chosen frequency and each deposit earns the
// equivalent compound rate (general annuity convention, the same as financial calculators).
const LOCALE = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'EUR', label: 'Euro (€)' },
  { value: 'CAD', label: 'Canadian dollar (C$)' }, { value: 'AUD', label: 'Australian dollar (A$)' },
];
const COMPOUND = { annually: 1, quarterly: 4, monthly: 12, daily: 365 };
const num = (x, d = 0) => { const n = Number(x); return Number.isFinite(n) ? n : d; };
const money = (x, cur) => new Intl.NumberFormat(LOCALE[cur] || 'en-US', { style: 'currency', currency: cur, minimumFractionDigits: Math.abs(x) >= 1000 ? 0 : 2, maximumFractionDigits: Math.abs(x) >= 1000 ? 0 : 2 }).format(x);
const money2 = (x, cur) => new Intl.NumberFormat(LOCALE[cur] || 'en-US', { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);

/** Balance after n months (n may be fractional) with monthly deposit d. */
export function balance({ current = 0, deposit = 0, rate = 0, compounding = 'monthly', timing = 'end', months = 0 }) {
  const r = rate / 100; const m = COMPOUND[compounding] || 12;
  const i = Math.pow(1 + r / m, m / 12) - 1;
  const g = Math.pow(1 + i, months);
  const ann = Math.abs(i) < 1e-12 ? months : ((g - 1) / i) * (timing === 'start' ? 1 + i : 1);
  return current * g + deposit * ann;
}

const ymTxt = (n) => { const y = Math.floor(n / 12); const mo = n % 12; return [y ? `${y} year${y === 1 ? '' : 's'}` : '', mo ? `${mo} month${mo === 1 ? '' : 's'}` : ''].filter(Boolean).join(' and ') || '0 months'; };

export const META = {
  id: 'savings-calculator',
  category: 'savings-and-investing',
  title: 'Savings Goal Calculator: Monthly Saving or Time Needed',
  short: 'Savings goal',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find how much to save each month to reach a savings goal by a date, or how long it takes to reach it with a set monthly amount and interest.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net investment calculator (independent check, results in page text)', url: 'https://www.calculator.net/investment-calculator.html' },
    { label: 'Calculator.net interest calculator (independent check, results in page text)', url: 'https://www.calculator.net/interest-calculator.html' },
  ],
  assumptions: [
    'You save the same amount every month, at the end of the month unless you choose the start.',
    'The interest rate stays the same and interest is left in the account; tax on interest and inflation are not included.',
    'When interest compounds yearly, quarterly or daily, each monthly deposit earns the equivalent compound rate for the time it is in the account.',
    'The time to reach the goal is rounded up to whole months.',
  ],
  method: [
    'Monthly saving needed = (goal - current savings x (1 + i)^n) x i / ((1 + i)^n - 1), where i is the monthly interest rate and n the number of months; with deposits at the start of the month it is divided by (1 + i) as well.',
    'The monthly rate is (1 + r/m)^(m/12) - 1 for a yearly rate r compounded m times a year, so 4% compounded monthly is 0.3333% a month.',
    'For the time needed, the number of months is found where the balance first reaches the goal, then rounded up to a whole month.',
  ],
  faq: [
    { q: 'How much should I save each month for a $10,000 goal in 2 years?', a: 'With nothing saved yet and no interest, $416.67 a month. At 4% compounded monthly, about $400.92, because interest covers part of the goal.' },
    { q: 'What rate should I use?', a: 'Use the rate your savings account pays now. Easy-access rates change, so recheck the plan when your rate moves.' },
    { q: 'Should I save for a goal or pay off debt first?', a: 'Debt that charges more interest than your savings earn usually costs you more, but most people keep an emergency fund of a few months of spending before paying extra on debt.' },
  ],
  guide: 'A savings goal becomes easier to reach once it is broken into a monthly amount. Enter the goal, what you already have and the interest rate, then either the number of years you want to take or the amount you can put away each month.\n\nInterest helps most over longer periods. Over a year or two the monthly amount is close to the goal divided by the number of months, but over ten years interest can cover a large share of the goal. Check how your account pays interest: many quote an annual rate that already includes compounding (APY in the US, AER in the UK), in which case choose yearly compounding here.\n\nThe result assumes a steady rate and regular deposits. Real rates change, and interest on savings can be taxable. Setting up an automatic transfer on payday is one of the simplest ways to make sure the monthly amount actually gets saved.',
};

export const INPUTS = [
  { id: 'mode', label: 'Find', type: 'select', default: 'monthly', options: [{ value: 'monthly', label: 'Monthly saving needed' }, { value: 'time', label: 'Time to reach the goal' }] },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES },
  { id: 'goal', label: 'Savings goal', type: 'money', default: 10000, min: 0, step: 100, main: true },
  { id: 'current', label: 'Already saved', type: 'money', default: 0, min: 0, step: 100 },
  { id: 'rate', label: 'Interest rate (per year)', type: 'percent', default: 4, min: 0, max: 30, step: 0.05 },
  { id: 'years', label: 'Years to reach the goal (for monthly saving)', type: 'number', default: 2, min: 0, max: 60, step: 0.5 },
  { id: 'deposit', label: 'Monthly saving (for time to goal)', type: 'money', default: 300, min: 0, step: 10 },
  { id: 'compounding', label: 'Interest compounds', type: 'select', default: 'monthly', advanced: true, options: [
    { value: 'monthly', label: 'Monthly' }, { value: 'daily', label: 'Daily' }, { value: 'quarterly', label: 'Quarterly' }, { value: 'annually', label: 'Yearly (rate is APY/AER)' }] },
  { id: 'timing', label: 'Deposits made at', type: 'select', default: 'end', advanced: true, options: [{ value: 'end', label: 'End of each month' }, { value: 'start', label: 'Start of each month' }] },
];

export function calculate(v) {
  const cur = LOCALE[v.currency] ? v.currency : 'USD';
  const goal = Math.max(0, num(v.goal)); const current = Math.max(0, num(v.current));
  const base = { current, rate: Math.max(0, num(v.rate)), compounding: COMPOUND[v.compounding] ? v.compounding : 'monthly', timing: v.timing === 'start' ? 'start' : 'end' };
  const notes = [];
  let months; let deposit; let reached = true;
  if (v.mode === 'time') {
    deposit = Math.max(0, num(v.deposit));
    if (current >= goal) months = 0;
    else if (balance({ ...base, deposit, months: 1200 }) < goal) { reached = false; months = 1200; }
    else {
      let lo = 0; let hi = 1200;
      for (let k = 0; k < 200; k++) { const mid = (lo + hi) / 2; if (balance({ ...base, deposit, months: mid }) < goal) lo = mid; else hi = mid; }
      months = Math.ceil(hi - 1e-9);
      while (months > 0 && balance({ ...base, deposit, months: months - 1 }) >= goal - 1e-9) months--; // whole months only
    }
  } else {
    months = Math.round(Math.max(0, Math.min(60, num(v.years))) * 12);
    const grown = balance({ ...base, months });
    const af = balance({ ...base, current: 0, deposit: 1, months });
    deposit = months > 0 && af > 0 ? Math.max(0, (goal - grown) / af) : Math.max(0, goal - current);
    if (months === 0) notes.push('With no time left, the whole gap has to be saved now.');
    else if (grown >= goal) notes.push('Your current savings reach the goal with interest alone, so no monthly saving is needed.');
  }
  const end = months > 0 ? balance({ ...base, deposit, months }) : current;
  const deposits = deposit * months;
  const interest = end - current - deposits;
  const lines = [];
  if (v.mode === 'time') lines.push({ id: 'months', label: 'Time to reach the goal', amount: reached ? months : 0, unit: reached ? `months (${ymTxt(months)})` : 'months (not reached in 100 years)', kind: 'info' });
  else lines.push({ id: 'deposit', label: 'Monthly saving needed', amount: deposit, kind: 'info' });
  lines.push(
    { id: 'end', label: v.mode === 'time' ? 'Balance at that point' : 'Balance at the goal date', amount: end, kind: 'info' },
    { id: 'current', label: 'Already saved', amount: current, kind: 'info' },
    { id: 'deposits', label: 'Total you save', amount: deposits, kind: 'info' },
    { id: 'interest', label: 'Interest earned', amount: interest, kind: 'info' },
  );
  if (!reached) notes.push('At this monthly amount and rate the goal is not reached within 100 years; try a larger monthly saving.');
  const rows = []; const nY = Math.ceil(months / 12 - 1e-9); const step = Math.max(1, Math.ceil(nY / 60));
  let pb = current; let pd = 0;
  for (let y = 1; y <= nY; y++) {
    if (y % step !== 0 && y !== nY) continue;
    const mo = Math.min(y * 12, months); const b = balance({ ...base, deposit, months: mo }); const d = deposit * mo;
    rows.push([mo === y * 12 ? String(y) : `${y - 1} y ${mo - (y - 1) * 12} m`, money2(d - pd, cur), money2(b - pb - (d - pd), cur), money2(b, cur)]);
    pb = b; pd = d;
  }
  const summary = v.mode === 'time'
    ? (reached ? `Saving ${money(deposit, cur)} a month, you reach ${money(goal, cur)} in ${ymTxt(months)}, with ${money(interest, cur)} of interest along the way.` : `Saving ${money(deposit, cur)} a month does not reach ${money(goal, cur)} within 100 years at this rate.`)
    : `Save ${money(deposit, cur)} a month for ${ymTxt(months)} to reach ${money(goal, cur)}; interest adds ${money(Math.max(0, interest), cur)}.`;
  return {
    headline: v.mode === 'time' ? { label: 'Balance when you reach the goal', amount: end } : { label: 'Monthly saving needed', amount: deposit },
    currency: cur, gross: null, lines, summary, notes,
    table: rows.length ? { title: 'Savings by year', columns: ['Year', 'Saved', 'Interest', 'Balance'], rows } : undefined,
  };
}
