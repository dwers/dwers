// Investment calculator: solve for the end balance, the regular contribution, the return rate or the time needed.
// Pure ES module. Uses the standard time-value-of-money formulas; when contributions and compounding happen at
// different frequencies, the rate per contribution period is the equivalent compound rate (general annuity).
const LOCALE = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'EUR', label: 'Euro (€)' },
  { value: 'CAD', label: 'Canadian dollar (C$)' }, { value: 'AUD', label: 'Australian dollar (A$)' },
];
const COMPOUND = { annually: 1, semiannually: 2, quarterly: 4, monthly: 12, daily: 365, continuously: Infinity };
const FREQ = { monthly: 12, annually: 1 };
const num = (x, d = 0) => { const n = Number(x); return Number.isFinite(n) ? n : d; };
const money = (x, cur) => new Intl.NumberFormat(LOCALE[cur] || 'en-US', { style: 'currency', currency: cur, minimumFractionDigits: Math.abs(x) >= 1000 ? 0 : 2, maximumFractionDigits: Math.abs(x) >= 1000 ? 0 : 2 }).format(x);
const money2 = (x, cur) => new Intl.NumberFormat(LOCALE[cur] || 'en-US', { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);

const growth = (r, m, t) => (m === Infinity ? Math.exp(r * t) : Math.pow(1 + r / m, m * t));

/** End balance after T years (T may be fractional; contributions are then counted pro rata, as financial calculators do). */
export function futureValue({ start = 0, contribution = 0, rate = 0, years = 0, compounding = 'annually', frequency = 'monthly', timing = 'end' }) {
  const r = rate / 100; const m = COMPOUND[compounding] ?? 1; const p = FREQ[frequency] ?? 12;
  const N = years * p;
  const i = growth(r, m, 1 / p) - 1;
  const ann = Math.abs(i) < 1e-12 ? N : ((Math.pow(1 + i, N) - 1) / i) * (timing === 'start' ? 1 + i : 1);
  return start * growth(r, m, years) + contribution * ann;
}
const annuityFactor = (o) => futureValue({ ...o, start: 0, contribution: 1 });

function bisect(f, lo, hi, iters = 200) {
  let flo = f(lo);
  for (let k = 0; k < iters; k++) {
    const mid = (lo + hi) / 2; const fm = f(mid);
    if ((fm < 0) === (flo < 0)) { lo = mid; flo = fm; } else hi = mid;
  }
  return (lo + hi) / 2;
}

export const META = {
  id: 'investment-calculator',
  category: 'savings-and-investing',
  title: 'Investment Calculator: End Balance, Contribution, Return or Time Needed',
  short: 'Investment',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out what an investment grows to, or the monthly contribution, return rate or number of years you need to reach a target amount.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net investment calculator (independent check, results in page text)', url: 'https://www.calculator.net/investment-calculator.html' },
    { label: 'U.S. SEC Investor.gov: Compound interest calculator', url: 'https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator' },
  ],
  assumptions: [
    'The return is the same every year and is reinvested; no tax, fees or inflation are taken off.',
    'Contributions are the same amount each month or year, paid at the start or end of each period as you choose.',
    'When contributions and compounding happen at different frequencies, each contribution earns the equivalent compound rate for the time it is invested.',
    'When solving for time, a part-year is counted pro rata, including a part of a contribution, as financial calculators do.',
  ],
  method: [
    'End balance = starting amount x (1 + r/m)^(m x years) + contribution x ((1 + i)^n - 1) / i, where i is the rate per contribution period and n the number of contributions; with contributions at the start of each period the second part is multiplied by (1 + i).',
    'The contribution needed is the target minus the grown starting amount, divided by the annuity factor ((1 + i)^n - 1) / i.',
    'The return rate and the time needed have no simple formula, so they are found by narrowing down the value until the end balance equals the target to within a fraction of a cent.',
  ],
  faq: [
    { q: 'What return should I assume?', a: 'Nobody knows future returns. Many planners test a range, for example 4% to 7% a year for a mixed stock and bond portfolio before inflation, and look at what happens in the lower case.' },
    { q: 'Should I include inflation?', a: 'If you want the answer in today\'s money, enter a real return: roughly your expected return minus expected inflation.' },
    { q: 'Why does contributing at the start of the month give more?', a: 'Each contribution is invested one period longer, so it earns one more period of growth.' },
  ],
  guide: 'This calculator answers four common questions about a long-term investment. Choose what you want to find: the end balance, the regular contribution needed to hit a target, the yearly return needed, or how many years it will take.\n\nThe numbers that matter most are the return and the time. A difference of one percentage point a year adds up to a large gap over 20 or 30 years, so it is worth trying a cautious return as well as a hopeful one. Contributions often matter more than the starting amount, especially for younger savers.\n\nThe result is a projection, not a promise. Real returns go up and down from year to year, fees and taxes reduce growth, and inflation reduces what the end balance will buy. To see the answer in today\'s money, use a return after inflation. Tax-advantaged accounts such as a 401(k), IRA, ISA, RRSP, TFSA or superannuation can make a large difference to what you keep.',
};

export const INPUTS = [
  { id: 'solve', label: 'Find', type: 'select', default: 'end', options: [
    { value: 'end', label: 'End balance' }, { value: 'contribution', label: 'Contribution needed' },
    { value: 'rate', label: 'Return rate needed' }, { value: 'years', label: 'Years needed' }] },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES },
  { id: 'start', label: 'Starting amount', type: 'money', default: 20000, min: 0, step: 500, main: true },
  { id: 'target', label: 'Target amount (not used for end balance)', type: 'money', default: 500000, min: 0, step: 1000 },
  { id: 'contribution', label: 'Contribution (not used when finding it)', type: 'money', default: 500, min: 0, step: 50 },
  { id: 'frequency', label: 'Contribution frequency', type: 'select', default: 'monthly', options: [{ value: 'monthly', label: 'Monthly' }, { value: 'annually', label: 'Yearly' }] },
  { id: 'timing', label: 'Contribute at', type: 'select', default: 'end', options: [{ value: 'end', label: 'End of each period' }, { value: 'start', label: 'Start of each period' }] },
  { id: 'rate', label: 'Return rate per year (not used when finding it)', type: 'percent', default: 6, min: -50, max: 50, step: 0.1 },
  { id: 'years', label: 'Years (not used when finding them)', type: 'number', default: 20, min: 1, max: 100, step: 1 },
  { id: 'compounding', label: 'Compounding', type: 'select', default: 'annually', advanced: true, options: [
    { value: 'annually', label: 'Annually' }, { value: 'semiannually', label: 'Semi-annually' }, { value: 'quarterly', label: 'Quarterly' },
    { value: 'monthly', label: 'Monthly' }, { value: 'daily', label: 'Daily (365)' }, { value: 'continuously', label: 'Continuously' }] },
];

export function solve(v) {
  const base = { start: Math.max(0, num(v.start)), contribution: Math.max(0, num(v.contribution)), rate: num(v.rate),
    years: Math.max(0, Math.min(100, num(v.years))), compounding: COMPOUND[v.compounding] !== undefined ? v.compounding : 'annually',
    frequency: FREQ[v.frequency] ? v.frequency : 'monthly', timing: v.timing === 'start' ? 'start' : 'end' };
  const target = Math.max(0, num(v.target));
  const mode = ['end', 'contribution', 'rate', 'years'].includes(v.solve) ? v.solve : 'end';
  const notes = [];
  let p = { ...base };
  if (mode === 'contribution') {
    const grown = futureValue({ ...base, contribution: 0 });
    const af = annuityFactor(base);
    let c = af > 0 ? (target - grown) / af : 0;
    if (c <= 0) { c = 0; notes.push('Your starting amount alone reaches the target at this return, so no contributions are needed.'); }
    p.contribution = c;
  } else if (mode === 'rate') {
    const paid = base.start + base.contribution * base.years * FREQ[base.frequency];
    if (paid <= 0 || target <= 0) { p.rate = 0; notes.push('Enter a starting amount or contribution and a target to find the return needed.'); }
    else {
      const f = (r) => futureValue({ ...base, rate: r }) - target;
      if (f(-99) > 0) { p.rate = -99; notes.push('The target is below what you would have left even after a near-total loss.'); }
      else if (f(1000) < 0) { p.rate = 1000; notes.push('The target cannot be reached with a return below 1,000% a year.'); }
      else p.rate = bisect(f, -99, 1000);
      if (p.rate < 0 && p.rate > -99) notes.push('The target is less than the money you put in, so even a negative return reaches it.');
    }
  } else if (mode === 'years') {
    const f = (T) => futureValue({ ...base, years: T }) - target;
    if (f(0) >= 0) { p.years = 0; notes.push('You already have the target amount.'); }
    else if (f(100) < 0) { p.years = 100; notes.push('The target is not reached within 100 years with these figures.'); }
    else p.years = bisect(f, 0, 100);
  }
  const end = futureValue(p);
  const contributions = p.contribution * p.years * FREQ[p.frequency];
  return { mode, p, end, contributions, growthAmt: end - p.start - contributions, notes, target };
}

export function calculate(v) {
  const cur = LOCALE[v.currency] ? v.currency : 'USD';
  const s = solve(v);
  const { p, end, contributions, growthAmt, mode } = s;
  const per = p.frequency === 'annually' ? 'year' : 'month';
  const lines = [];
  if (mode === 'rate') {
    lines.push({ id: 'rate', label: `Return needed per year (compounded ${p.compounding === 'continuously' ? 'continuously' : p.compounding})`, amount: +p.rate.toFixed(3), unit: '%', kind: 'info' });
    if (p.compounding !== 'annually') lines.push({ id: 'rate_effective', label: 'Same return as an effective annual rate', amount: +((growth(p.rate / 100, COMPOUND[p.compounding], 1) - 1) * 100).toFixed(3), unit: '%', kind: 'info' });
  }
  if (mode === 'years') lines.push({ id: 'years', label: 'Years needed', amount: +p.years.toFixed(3), unit: 'years', kind: 'info' });
  if (mode === 'contribution') lines.push({ id: 'contribution', label: `Contribution each ${per}`, amount: p.contribution, kind: 'info' });
  lines.push(
    { id: 'end', label: 'End balance', amount: end, kind: 'info' },
    { id: 'start', label: 'Starting amount', amount: p.start, kind: 'info' },
    { id: 'contributions', label: 'Total contributions', amount: contributions, kind: 'info' },
    { id: 'growth', label: 'Investment growth', amount: growthAmt, kind: 'info' },
  );
  // yearly table
  const rows = []; const T = p.years; const nY = Math.ceil(T - 1e-9);
  const step = Math.max(1, Math.ceil(nY / 60));
  let prevBal = p.start; let prevDep = 0;
  for (let y = 1; y <= nY; y++) {
    const t = Math.min(y, T);
    if (y % step !== 0 && y !== nY) continue;
    const bal = futureValue({ ...p, years: t }); const dep = p.contribution * t * FREQ[p.frequency];
    rows.push([String(t === y ? y : +t.toFixed(2)), money2(dep - prevDep, cur), money2(bal - prevBal - (dep - prevDep), cur), money2(bal, cur)]);
    prevBal = bal; prevDep = dep;
  }
  const headline = mode === 'contribution' ? { label: `Contribution needed each ${per}`, amount: p.contribution }
    : mode === 'end' ? { label: 'End balance', amount: end } : { label: 'Target end balance', amount: end };
  const timingTxt = p.timing === 'start' ? 'start' : 'end';
  const summary = mode === 'end'
    ? `${money(p.start, cur)} plus ${money(p.contribution, cur)} a ${per} at ${+p.rate.toFixed(3)}% a year grows to ${money(end, cur)} in ${+p.years.toFixed(2)} years, including ${money(growthAmt, cur)} of growth.`
    : mode === 'contribution'
      ? `To reach ${money(s.target, cur)} in ${+p.years.toFixed(2)} years at ${+p.rate.toFixed(3)}% a year, contribute ${money(p.contribution, cur)} at the ${timingTxt} of each ${per}.`
      : mode === 'rate'
        ? `You need a return of ${+p.rate.toFixed(3)}% a year for ${money(p.start, cur)} plus ${money(p.contribution, cur)} a ${per} to reach ${money(s.target, cur)} in ${+p.years.toFixed(2)} years.`
        : `It takes ${+p.years.toFixed(2)} years for ${money(p.start, cur)} plus ${money(p.contribution, cur)} a ${per} at ${+p.rate.toFixed(3)}% a year to reach ${money(s.target, cur)}.`;
  const notes = [...s.notes];
  if (step > 1) notes.push(`The table shows every ${step} years; contributions and growth in each row cover the years since the previous row.`);
  return {
    headline, currency: cur, gross: null, lines, summary, notes,
    table: rows.length ? { title: 'Balance by year', columns: ['Year', step > 1 ? 'Contributions since last row' : 'Contributions', step > 1 ? 'Growth since last row' : 'Growth', 'Balance'], rows } : undefined,
  };
}
