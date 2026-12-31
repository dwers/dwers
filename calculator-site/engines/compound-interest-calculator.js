// Compound interest calculator: lump sum plus regular contributions, any compounding frequency (including continuous).
// Pure ES module. Contributions made at a different frequency from compounding grow at the equivalent rate for the
// fraction of a year they are invested (the standard "general annuity" convention used by financial calculators).
const LOCALE = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'EUR', label: 'Euro (€)' },
  { value: 'CAD', label: 'Canadian dollar (C$)' }, { value: 'AUD', label: 'Australian dollar (A$)' },
];
const COMPOUND = { annually: 1, semiannually: 2, quarterly: 4, monthly: 12, daily: 365, continuously: Infinity };
const FREQ = { weekly: 52, biweekly: 26, monthly: 12, quarterly: 4, semiannually: 2, annually: 1 };
const FREQ_WORD = { weekly: 'week', biweekly: 'two weeks', monthly: 'month', quarterly: 'quarter', semiannually: 'half-year', annually: 'year' };

const num = (x, d = 0) => { const n = Number(x); return Number.isFinite(n) ? n : d; };
const money = (x, cur) => new Intl.NumberFormat(LOCALE[cur] || 'en-US', { style: 'currency', currency: cur, minimumFractionDigits: Math.abs(x) >= 1000 ? 0 : 2, maximumFractionDigits: Math.abs(x) >= 1000 ? 0 : 2 }).format(x);
const money2 = (x, cur) => new Intl.NumberFormat(LOCALE[cur] || 'en-US', { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);
const pctTxt = (x) => `${+(x * 100).toFixed(3)}%`;

/** Growth factor over t years at nominal annual rate r compounded m times a year (m = Infinity for continuous). */
export function growth(r, m, t) {
  if (t <= 0) return 1;
  if (m === Infinity) return Math.exp(r * t);
  return Math.pow(1 + r / m, m * t);
}

/** Core projection. Returns final balance and yearly rows. */
export function project({ principal = 0, rate = 0, years = 0, months = 0, compounding = 'annually', contribution = 0, frequency = 'monthly', timing = 'end' }) {
  const r = rate / 100;
  const m = COMPOUND[compounding] ?? 1;
  const p = FREQ[frequency] ?? 12;
  const T = Math.max(0, years + months / 12);
  // contribution times (in years)
  const times = [];
  if (contribution !== 0) {
    if (timing === 'start') { for (let k = 0; k / p < T - 1e-9; k++) times.push(k / p); }
    else { for (let k = 1; k / p <= T + 1e-9; k++) times.push(k / p); }
  }
  const balanceAt = (t) => {
    let b = principal * growth(r, m, t); let dep = 0;
    for (const tk of times) {
      const inc = timing === 'start' ? tk < t - 1e-9 : tk <= t + 1e-9;
      if (!inc) break;
      b += contribution * growth(r, m, t - tk); dep += contribution;
    }
    return { b, dep };
  };
  const rows = [];
  const nYears = Math.ceil(T - 1e-9);
  let prev = { b: principal, dep: 0 };
  for (let y = 1; y <= nYears; y++) {
    const t = Math.min(y, T);
    const cur = balanceAt(t);
    rows.push({ year: y, t, deposits: cur.dep - prev.dep, interest: cur.b - prev.b - (cur.dep - prev.dep), balance: cur.b });
    prev = cur;
  }
  const end = balanceAt(T);
  return { balance: end.b, contributions: end.dep, interest: end.b - principal - end.dep, rows, T, apy: growth(r, m, 1) - 1 };
}

export const META = {
  id: 'compound-interest-calculator',
  category: 'savings-and-investing',
  title: 'Compound Interest Calculator (with Regular Contributions)',
  short: 'Compound interest',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'See how savings grow with compound interest: starting amount, rate, yearly to daily or continuous compounding, and regular deposits at the start or end.',
  checked: '2026-12-31',
  sources: [
    { label: 'U.S. SEC Investor.gov: Compound interest calculator', url: 'https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator' },
    { label: 'Calculator.net interest calculator (independent check, results in page text)', url: 'https://www.calculator.net/interest-calculator.html' },
    { label: 'Calculator.net investment calculator (independent check, results in page text)', url: 'https://www.calculator.net/investment-calculator.html' },
  ],
  assumptions: [
    'The interest rate stays the same for the whole period and no tax or fees are taken from the interest.',
    'Interest is added at the compounding frequency you choose; daily compounding uses 365 days a year.',
    'When deposits and compounding happen at different frequencies, each deposit earns the equivalent compound rate for the time it is invested, the convention used by financial calculators.',
    'Deposits are the same amount every time; "start" means at the beginning of each deposit period and "end" means at the end.',
  ],
  method: [
    'A lump sum grows to P x (1 + r/m)^(m x t), where r is the yearly rate, m the number of compounding periods a year and t the number of years; continuous compounding uses P x e^(r x t).',
    'Each regular deposit grows the same way for the time between the day it is paid in and the end of the term, and all of them are added up.',
    'Interest earned is the final balance minus the starting amount and all deposits.',
    'The effective annual rate (APY) is (1 + r/m)^m - 1, or e^r - 1 for continuous compounding.',
  ],
  faq: [
    { q: 'What is the difference between compound and simple interest?', a: 'Simple interest is paid only on the money you put in. Compound interest is also paid on interest you have already earned, so the balance grows faster each year.' },
    { q: 'How much difference does daily compounding make?', a: 'Less than people expect. At 5% a year, annual compounding gives an effective 5.000%, monthly 5.116%, daily 5.127% and continuous 5.127%.' },
    { q: 'Does it matter if I pay in at the start or end of the month?', a: 'Yes, a little. Paying in at the start gives each deposit one extra period of interest, so the final balance is higher.' },
    { q: 'What is the rule of 72?', a: 'Divide 72 by the yearly interest rate to estimate how many years it takes money to double. At 6% that is about 12 years; the exact answer with annual compounding is 11.9 years.' },
  ],
  guide: 'Compound interest means you earn interest on your interest. Each time interest is added, the next calculation starts from a bigger balance, so growth speeds up over time. The three things that matter most are the rate, how long the money stays invested and how much you keep adding.\n\nThe compounding frequency says how often interest is added. Banks in the United States usually quote an APY (annual percentage yield), which already includes compounding, while many savings accounts in the UK quote an AER, which means the same thing. If you only know the nominal rate and how often it compounds, enter both here and the calculator shows the effective annual rate.\n\nRegular deposits often add more than the starting amount. Choose how often you pay in and whether payments go in at the start or end of each period. Deposits at the start earn one extra period of interest.\n\nThe results ignore tax and inflation. Interest on ordinary savings may be taxable where you live, and rising prices reduce what the final balance will buy; use the inflation field under More options to see the balance in today\'s money.',
};

export const INPUTS = [
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES },
  { id: 'principal', label: 'Starting amount', type: 'money', default: 10000, min: 0, step: 100, main: true },
  { id: 'rate', label: 'Interest rate (per year)', type: 'percent', default: 5, min: 0, max: 50, step: 0.05 },
  { id: 'years', label: 'Years', type: 'number', default: 10, min: 0, max: 100, step: 1 },
  { id: 'compounding', label: 'Compounding', type: 'select', default: 'monthly', options: [
    { value: 'annually', label: 'Annually' }, { value: 'semiannually', label: 'Semi-annually' }, { value: 'quarterly', label: 'Quarterly' },
    { value: 'monthly', label: 'Monthly' }, { value: 'daily', label: 'Daily (365)' }, { value: 'continuously', label: 'Continuously' }] },
  { id: 'contribution', label: 'Regular deposit', type: 'money', default: 100, min: 0, step: 10, help: 'Amount you add each period. Leave empty for none.' },
  { id: 'frequency', label: 'Deposit frequency', type: 'select', default: 'monthly', options: [
    { value: 'weekly', label: 'Weekly' }, { value: 'biweekly', label: 'Every two weeks' }, { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' }, { value: 'semiannually', label: 'Every six months' }, { value: 'annually', label: 'Yearly' }] },
  { id: 'timing', label: 'Deposits made at', type: 'select', default: 'end', options: [{ value: 'end', label: 'End of each period' }, { value: 'start', label: 'Start of each period' }] },
  { id: 'months', label: 'Extra months', type: 'number', default: 0, min: 0, max: 11, step: 1, advanced: true },
  { id: 'inflation', label: 'Inflation rate (to show today\'s money)', type: 'percent', default: 0, min: 0, max: 30, step: 0.1, advanced: true },
];

export function calculate(v) {
  const cur = LOCALE[v.currency] ? v.currency : 'USD';
  const principal = Math.max(0, num(v.principal));
  const contribution = Math.max(0, num(v.contribution));
  const years = Math.max(0, Math.min(100, num(v.years)));
  const months = Math.max(0, Math.min(11, Math.round(num(v.months))));
  const res = project({ principal, rate: Math.max(0, num(v.rate)), years, months, compounding: v.compounding, contribution,
    frequency: v.frequency, timing: v.timing === 'start' ? 'start' : 'end' });
  const infl = Math.max(0, num(v.inflation)) / 100;
  const real = infl > 0 ? res.balance / Math.pow(1 + infl, res.T) : null;
  const lines = [
    { id: 'principal', label: 'Starting amount', amount: principal, kind: 'info' },
    { id: 'contributions', label: 'Total deposits', amount: res.contributions, kind: 'info' },
    { id: 'interest', label: 'Interest earned', amount: res.interest, kind: 'info' },
    { id: 'apy', label: 'Effective annual rate (APY)', amount: +(res.apy * 100).toFixed(4), unit: '%', kind: 'info' },
  ];
  if (real != null) lines.push({ id: 'real', label: 'Final balance in today\'s money', amount: real, kind: 'info' });
  // yearly table (max 60 rows)
  const step = Math.max(1, Math.ceil(res.rows.length / 60));
  const rows = []; let dAcc = 0; let iAcc = 0;
  res.rows.forEach((r, i) => {
    dAcc += r.deposits; iAcc += r.interest;
    if ((i + 1) % step === 0 || i === res.rows.length - 1) {
      rows.push([String(r.t === r.year ? r.year : +r.t.toFixed(2)), money2(dAcc, cur), money2(iAcc, cur), money2(r.balance, cur)]);
      dAcc = 0; iAcc = 0;
    }
  });
  const span = months ? `${years} years and ${months} months` : `${years} years`;
  const notes = [];
  if (step > 1) notes.push(`The table shows every ${step}${step === 2 ? 'nd' : step === 3 ? 'rd' : 'th'} year; deposits and interest in each row cover the years since the previous row.`);
  return {
    headline: { label: 'Final balance', amount: res.balance },
    currency: cur,
    gross: null,
    lines,
    summary: `After ${span}, ${money(principal, cur)}${contribution ? ` plus ${money(contribution, cur)} each ${FREQ_WORD[v.frequency] || 'month'}` : ''} grows to ${money(res.balance, cur)}, of which ${money(res.interest, cur)} is interest (effective rate ${pctTxt(res.apy)} a year).`,
    notes,
    table: rows.length ? { title: 'Growth by year', columns: step > 1 ? ['Year', 'Deposits since last row', 'Interest since last row', 'Balance'] : ['Year', 'Deposits', 'Interest', 'Balance'], rows } : undefined,
  };
}
