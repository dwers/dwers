// 401(k) calculator: projected balance at retirement with salary raises, employer match and the IRS limits.
// Pure ES module. Limits from IRS Notice 2026-66 (2027, with 2026 comparison figures) and IRS news releases IR-2025-111 / IR-2026-136.
const usd = (x, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(x);
const num = (x, d = 0) => { const n = Number(x); return Number.isFinite(n) ? n : d; };

// 402(g) elective deferral, 414(v) catch-up (50+), 414(v)(2)(E) catch-up for ages 60-63, 415(c) annual additions, 401(a)(17) pay cap,
// 414(v)(7) prior-year FICA wage threshold above which catch-up must be Roth.
export const LIMITS = {
  2026: { deferral: 24500, catchUp: 8000, catchUp6063: 11250, annualAdditions: 72000, comp: 360000, rothCatchUpWages: 150000 },
  2027: { deferral: 25500, catchUp: 8500, catchUp6063: 11750, annualAdditions: 75000, comp: 375000, rothCatchUpWages: 155000 },
};
const LATEST = 2027;
export const limitsFor = (year) => LIMITS[Math.min(LATEST, Math.max(2026, year))];

/** Employee deferral limit for a year, including any catch-up for the age reached by December 31. */
export function deferralLimit(year, age, catchUp = true) {
  const L = limitsFor(year);
  const cu = !catchUp ? 0 : age >= 60 && age <= 63 ? L.catchUp6063 : age >= 50 ? L.catchUp : 0;
  return { base: L.deferral, catchUp: cu, total: L.deferral + cu };
}

/** One year's contributions. */
export function yearContributions({ year, age, salary, pct, match1 = 0, upTo1 = 0, match2 = 0, upTo2 = 0, catchUp = true }) {
  const L = limitsFor(year);
  const comp = Math.min(salary, L.comp);
  const lim = deferralLimit(year, age, catchUp);
  const wanted = salary * pct / 100;
  const deferral = Math.min(wanted, lim.total, salary);
  const catchUpPart = Math.max(0, deferral - lim.base);
  const t1 = upTo1 / 100 * comp; const t2 = upTo2 / 100 * comp;
  let match = match1 / 100 * Math.min(deferral, t1) + match2 / 100 * Math.min(Math.max(0, deferral - t1), t2);
  const roomFor415 = Math.max(0, Math.min(L.annualAdditions, salary) - (deferral - catchUpPart));
  const matchCapped = match > roomFor415;
  match = Math.min(match, roomFor415);
  return { deferral, wanted, capped: wanted > lim.total + 1e-9, limit: lim, match, matchCapped, catchUpPart };
}

export function project(v) {
  const age0 = Math.round(num(v.age, 35));
  const years = Math.max(0, Math.round(num(v.retireAge, 65)) - age0);
  const year0 = Number(v.startYear) === 2026 ? 2026 : 2027;
  const r = num(v.returnRate, 6) / 100;
  const g = num(v.raise, 0) / 100;
  // contributions paid in 12 equal monthly amounts at month end, growing at the monthly rate equivalent to r
  const im = Math.pow(1 + r, 1 / 12) - 1;
  const fvYear = Math.abs(im) < 1e-12 ? 12 : (Math.pow(1 + im, 12) - 1) / im;
  let bal = Math.max(0, num(v.balance));
  let you = 0; let emp = 0; const rows = []; let first = null;
  for (let k = 0; k < years; k++) {
    const salary = Math.max(0, num(v.salary)) * Math.pow(1 + g, k);
    const c = yearContributions({ year: year0 + k, age: age0 + k, salary, pct: Math.max(0, Math.min(100, num(v.pct))),
      match1: num(v.match1), upTo1: num(v.upTo1), match2: num(v.match2), upTo2: num(v.upTo2), catchUp: v.catchUp !== false });
    if (!first) first = { ...c, salary, year: year0 };
    bal = bal * (1 + r) + (c.deferral + c.match) / 12 * fvYear;
    you += c.deferral; emp += c.match;
    rows.push({ year: year0 + k, age: age0 + k, salary, you: c.deferral, emp: c.match, bal });
  }
  return { bal, you, emp, start: Math.max(0, num(v.balance)), rows, first, years, year0, age0 };
}

export const META = {
  id: '401k-calculator',
  category: 'savings-and-investing',
  title: '401(k) Calculator 2027 with Employer Match and IRS Limits',
  short: '401(k)',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Project your 401(k) with raises, employer match and the 2026 and 2027 IRS limits, including catch-up at 50+ and the higher catch-up at ages 60 to 63.',
  checked: '2026-12-31',
  sources: [
    { label: 'IRS Notice 2026-66: 2027 limitations adjusted for cost-of-living (with 2026 figures)', url: 'https://www.irs.gov/pub/irs-drop/n-26-66.pdf' },
    { label: 'IRS IR-2026-136: 401(k) limit increases to $25,500 for 2027, IRA limit remains $7,500', url: 'https://irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500' },
    { label: 'IRS IR-2025-111: 401(k) limit increases to $24,500 for 2026, IRA limit increases to $7,500', url: 'https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500' },
    { label: 'Calculator.net investment calculator (independent check of the growth maths)', url: 'https://www.calculator.net/investment-calculator.html' },
  ],
  assumptions: [
    'Your contributions and your employer\'s are paid in 12 equal monthly amounts and the return is the same every year, compounded so that the yearly growth equals the rate you enter.',
    'Your contribution is capped at the IRS elective deferral limit: $24,500 for 2026 and $25,500 for 2027, plus catch-up of $8,000 (2026) or $8,500 (2027) if you are 50 or older by December 31, or $11,250 (2026) or $11,750 (2027) instead if you are 60, 61, 62 or 63.',
    'Limits for years after 2027 are kept at the 2027 amounts, because future inflation adjustments are not yet known; real limits will probably be higher.',
    'The employer matches your deferrals over the whole year (including catch-up), on pay up to the compensation limit ($360,000 for 2026, $375,000 for 2027), and the match is cut back if your regular deferrals plus the match would pass the annual additions limit ($72,000 for 2026, $75,000 for 2027). Some plans have no year-end true-up and stop matching once you hit the limit early.',
    'Taxes, fees, vesting schedules, loans and withdrawals are not included; the balance is before income tax for a traditional 401(k).',
    'Age is your age on December 31 of the first year; you contribute every year until the year before your retirement age.',
  ],
  method: [
    'Each year your salary grows by the raise you enter, and your contribution is that salary times your contribution rate, capped at the IRS limit for your age.',
    'The match is worked out tier by tier, for example 50% of what you put in up to 6% of pay, then capped by the annual additions limit.',
    'The balance grows by the yearly return, and the year\'s contributions are added monthly, so they earn part of a year\'s growth.',
    'In today\'s money (if you enter inflation) the final balance is divided by (1 + inflation) to the power of the number of years.',
  ],
  faq: [
    { q: 'What is the 401(k) limit for 2027?', a: '$25,500 of your own contributions, up from $24,500 in 2026. If you are 50 or older you can add $8,500 more (total $34,000), and at ages 60 to 63 the catch-up is $11,750 (total $37,250).' },
    { q: 'Does the employer match count toward the $25,500 limit?', a: 'No. The $25,500 applies to your own deferrals. Employer contributions count toward the separate annual additions limit of $75,000 for 2027, which covers your regular deferrals plus everything your employer puts in (catch-up contributions are on top).' },
    { q: 'Do I have to make catch-up contributions as Roth?', a: 'From 2026, if your Social Security wages from that employer in the previous year were over $150,000 (the figure used for 2027 catch-ups is $155,000), any catch-up contributions must be Roth (after-tax). The amount you can put in does not change.' },
    { q: 'How much should I contribute?', a: 'At least enough to get the full employer match, since that is an instant return on your money. With a 50% match up to 6% of pay, contributing 6% earns the full 3% match.' },
  ],
  guide: 'A 401(k) lets you put part of each paycheck into investments before income tax (or after tax, for a Roth 401(k)), and many employers add a match. Over a career, steady contributions, the match and investment growth can add up to a large sum, which is why the contribution rate and the return you assume make such a big difference here.\n\nThe IRS limits how much you can defer each year. For 2027 the limit is $25,500, or $34,000 if you are 50 or older. SECURE 2.0 created a higher catch-up for people aged 60 to 63, so in those four years the total is $37,250. This calculator applies the right limit for your age each year, and caps the employer match by the annual additions limit of $75,000 for 2027.\n\nEmployer matches come in many forms. A common one is 50% of what you contribute up to 6% of your pay; a common safe harbor match is 100% of the first 3% plus 50% of the next 2%, which you can enter as two tiers under More options. Check your plan documents for vesting rules: if you leave before you are fully vested, you may lose part of the employer money.\n\nThe projection is in future dollars. Enter an inflation rate under More options to see the balance in today\'s money, which is a better guide to what it will buy.',
};

export const INPUTS = [
  { id: 'salary', label: 'Annual salary', type: 'money', default: 60000, min: 0, step: 1000, main: true },
  { id: 'pct', label: 'Your contribution', type: 'percent', default: 10, min: 0, max: 100, step: 1, help: 'Share of your salary you put in each year.' },
  { id: 'match1', label: 'Employer match', type: 'percent', default: 50, min: 0, max: 200, step: 5, help: 'For example 50 for "50% of what you contribute".' },
  { id: 'upTo1', label: 'Match applies up to (share of pay)', type: 'percent', default: 6, min: 0, max: 100, step: 0.5 },
  { id: 'balance', label: 'Current 401(k) balance', type: 'money', default: 10000, min: 0, step: 1000 },
  { id: 'age', label: 'Your age (on December 31 this year)', type: 'number', default: 35, min: 16, max: 80, step: 1 },
  { id: 'retireAge', label: 'Retirement age', type: 'number', default: 65, min: 40, max: 85, step: 1 },
  { id: 'returnRate', label: 'Expected return per year', type: 'percent', default: 6, min: -10, max: 15, step: 0.25 },
  { id: 'raise', label: 'Yearly salary increase', type: 'percent', default: 3, min: 0, max: 15, step: 0.25 },
  { id: 'startYear', label: 'First year', type: 'select', default: '2027', options: [{ value: '2027', label: '2027 (limits $25,500 + catch-up)' }, { value: '2026', label: '2026 (limits $24,500 + catch-up)' }] },
  { id: 'match2', label: 'Second match tier', type: 'percent', default: 0, min: 0, max: 200, step: 5, advanced: true, help: 'For a safe harbor match of 100% of the first 3% and 50% of the next 2%, enter 100 and 3 above, then 50 here.' },
  { id: 'upTo2', label: 'Second tier covers the next (share of pay)', type: 'percent', default: 0, min: 0, max: 100, step: 0.5, advanced: true },
  { id: 'catchUp', label: 'Make catch-up contributions when eligible (50+)', type: 'checkbox', default: true, advanced: true },
  { id: 'inflation', label: 'Inflation (to show today\'s money)', type: 'percent', default: 0, min: 0, max: 10, step: 0.1, advanced: true },
];

export function calculate(v) {
  const p = project(v);
  const growth = p.bal - p.start - p.you - p.emp;
  const infl = Math.max(0, num(v.inflation)) / 100;
  const lines = [
    { id: 'start', label: 'Current balance', amount: p.start, kind: 'info' },
    { id: 'you', label: 'Your contributions', amount: p.you, kind: 'info' },
    { id: 'employer', label: 'Employer contributions', amount: p.emp, kind: 'info' },
    { id: 'growth', label: 'Investment growth', amount: growth, kind: 'info' },
  ];
  if (infl > 0) lines.push({ id: 'real', label: 'Balance in today\'s money', amount: p.bal / Math.pow(1 + infl, p.years), kind: 'info' });
  const notes = [];
  if (p.first) {
    const f = p.first;
    lines.push(
      { id: 'first_you', label: `You put in, ${f.year}`, amount: f.deferral, kind: 'info' },
      { id: 'first_employer', label: `Employer match, ${f.year}`, amount: f.match, kind: 'info' },
      { id: 'first_limit', label: `Your IRS limit, ${f.year}`, amount: f.limit.total, kind: 'info' },
    );
    if (f.capped) notes.push(`${num(v.pct)}% of ${usd(f.salary)} is ${usd(f.wanted)}, more than the ${f.year} limit of ${usd(f.limit.total)}${f.limit.catchUp ? ` (including ${usd(f.limit.catchUp)} catch-up)` : ''}, so your contribution is capped.`);
    if (f.matchCapped) notes.push(`The employer match is cut back so your regular contributions plus the match stay within the ${f.year} annual additions limit of ${usd(limitsFor(f.year).annualAdditions)}.`);
    if (f.limit.catchUp > 0 && f.salary > limitsFor(f.year).rothCatchUpWages) notes.push(`If your Social Security wages last year were over ${usd(limitsFor(f.year).rothCatchUpWages)}, your catch-up contributions must be made as Roth (after-tax) contributions.`);
  }
  if (p.years === 0) notes.push('Your retirement age is not after your current age, so there are no years of contributions to project.');
  if (p.year0 + p.years - 1 > LATEST) notes.push('IRS limits after 2027 are not known yet, so this keeps them at the 2027 amounts.');
  const step = Math.max(1, Math.ceil(p.rows.length / 60));
  const rows = []; let ay = 0; let ae = 0;
  p.rows.forEach((r, i) => { ay += r.you; ae += r.emp; if ((i + 1) % step === 0 || i === p.rows.length - 1) { rows.push([String(r.year), String(r.age), usd(r.salary), usd(ay), usd(ae), usd(r.bal)]); ay = 0; ae = 0; } });
  return {
    headline: { label: `401(k) balance at ${Math.round(num(v.retireAge, 65))}`, amount: p.bal },
    currency: 'USD', gross: null, lines, notes,
    summary: p.years > 0 ? `Contributing ${num(v.pct)}% of pay with your employer's match, your 401(k) could grow to about ${usd(p.bal)} by age ${p.age0 + p.years}: ${usd(p.you)} from you, ${usd(p.emp)} from your employer and ${usd(growth)} of growth.` : `Your 401(k) balance stays at ${usd(p.bal)}.`,
    table: rows.length ? { title: 'Your 401(k) by year', columns: ['Year', 'Age', 'Salary', 'You', 'Employer', 'Balance'], rows } : undefined,
  };
}
