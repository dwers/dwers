// Emergency fund calculator: target = monthly essential costs x months of cover (3-6 or chosen), the gap from current
// savings, and how many months a monthly saving takes to close it (optionally with interest). Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s%]/g, '');
  return s ? Number(s) : NaN;
};
const pos = (x) => { const n = readNum(x); return Number.isFinite(n) && n > 0 ? n : 0; };
const MAX_MONTHS = 1200;
const ymTxt = (n) => { const y = Math.floor(n / 12); const m = n % 12; return [y ? `${y} year${y === 1 ? '' : 's'}` : '', m ? `${m} month${m === 1 ? '' : 's'}` : ''].filter(Boolean).join(' and ') || '0 months'; };
const dash = (label, msg, cur) => ({ headline: { label, amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'emergency-fund-calculator',
  category: 'everyday',
  title: 'Emergency Fund Calculator: Target and Time to Save',
  short: 'Emergency fund',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out an emergency fund target from your monthly essential costs and 3 to 6 months of cover, and how long it takes to save at a monthly amount.',
  checked: '2026-12-31',
  sources: [
    { label: 'Federal Reserve Bank of St. Louis, Page One Economics: When the unexpected happens, be ready with an emergency fund (2025)', url: 'https://www.stlouisfed.org/publications/page-one-economics/2025/sep/when-unexpected-happens-be-ready-with-emergency-fund' },
    { label: 'CFPB fact sheet: Preparing for the unexpected with an emergency fund (hosted by Purdue Extension)', url: 'https://extension.purdue.edu/county/whitley/_docs/emergency-funds.pdf' },
    { label: 'LibreTexts (University of St. Thomas, Finite Mathematics): Future value of annuities and time to reach a goal', url: 'https://math.libretexts.org/Courses/University_of_St._Thomas/Math_101%3A_Finite_Mathematics/05%3A_Mathematics_of_Finance/5.02%3A_Future_Value_of_Annuities_and_Sinking_Funds' },
  ],
  assumptions: [
    'Essential costs are what you must pay each month to get by, such as rent, groceries, transport, phone, medicine and insurance, not your full spending or your salary.',
    'The common guideline is 3 to 6 months of essential costs; you can choose another number of months.',
    'The monthly saving is added at the end of each month. Interest, if entered, is the yearly rate divided by 12, compounded monthly.',
    'Your essential costs stay the same while you save.',
  ],
  method: [
    'Target = monthly essential costs x months of cover.',
    'Gap = target − what you have saved for emergencies now.',
    'With no interest, months to reach the target = gap ÷ monthly saving, rounded up to a whole month.',
    'With interest at i = rate ÷ 12, months = ln((target x i + saving) ÷ (saved x i + saving)) ÷ ln(1 + i), rounded up.',
  ],
  faq: [
    { q: 'How big should an emergency fund be?', a: 'A common guideline from the CFPB and the Federal Reserve Bank of St. Louis is 3 to 6 months of essential expenses. Aim higher if your income is irregular, you are the only earner, or your job would be hard to replace.' },
    { q: 'Which costs count as essential?', a: 'The bills you would still have to pay if your income stopped: housing, utilities, groceries, transport, phone, insurance, medicine, childcare and minimum debt payments. Leave out things you could pause, such as eating out and subscriptions.' },
    { q: 'Where should I keep an emergency fund?', a: 'Somewhere safe that you can reach quickly without penalties, such as an insured savings or money market account, kept apart from your everyday spending account.' },
    { q: 'What if the target feels out of reach?', a: 'Start with a smaller goal, such as one month of essentials or a set amount like $1,000, and build from there. Saving a little every payday adds up.' },
  ],
  guide: 'An emergency fund is money set aside for unplanned costs or a drop in income, such as a car repair, a medical bill or losing a job. Having it means you can cover a surprise without high-interest borrowing.\n\nThe usual guideline is 3 to 6 months of essential expenses. The Federal Reserve Bank of St. Louis gives a simple example: with essentials of $2,400 a month, a 3-month fund is $2,400 x 3 = $7,200, and saving $300 a month reaches it in 24 months. The CFPB stresses that this means what it would cost you to get by for that long, not a multiple of your salary.\n\nEnter your monthly essential costs and choose the months of cover. The calculator shows the target, the 3-month and 6-month figures for comparison, and the gap after what you have already saved. Add a monthly saving to see how long it will take, rounded up to a whole month. If your savings earn interest, enter the yearly rate and the calculator allows for monthly compounding, which shortens the time a little.\n\nChoose more months if your income is irregular or depends on one earner, and fewer if you have other safety nets. Once the fund is full, keep it topped up after you use it, and review the target when your costs change.',
};

export const INPUTS = [
  { id: 'essentials', label: 'Monthly essential costs', type: 'money', default: 2400, min: 0, step: 50, main: true, help: 'Housing, utilities, food, transport, insurance, medicine and minimum debt payments.' },
  { id: 'months', label: 'Months of cover', type: 'select', default: '6', options: [
    { value: '3', label: '3 months' }, { value: '4', label: '4 months' }, { value: '5', label: '5 months' }, { value: '6', label: '6 months' },
    { value: '9', label: '9 months' }, { value: '12', label: '12 months' }, { value: 'custom', label: 'Other (enter below)' },
  ] },
  { id: 'customMonths', label: 'Other number of months', type: 'number', default: 8, min: 0, max: 60, step: 1, help: 'Used when months of cover is "Other".' },
  { id: 'saved', label: 'Already saved for emergencies', type: 'money', default: 1000, min: 0, step: 100 },
  { id: 'monthly', label: 'Monthly saving', type: 'money', default: 300, min: 0, step: 10 },
  { id: 'rate', label: 'Interest on savings (per year)', type: 'percent', default: 0, min: 0, max: 20, step: 0.1, advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const E = pos(v.essentials);
  if (!(E > 0)) return dash('Emergency fund target', 'Enter your monthly essential costs.', cur);
  const notes = [];
  let months;
  if (v.months === 'custom') {
    months = pos(v.customMonths);
    if (!(months > 0)) { months = 6; notes.push('No number of months was entered, so 6 months was used.'); }
    if (months > 60) { months = 60; notes.push('Months of cover capped at 60.'); }
  } else {
    months = Number(v.months);
    if (![3, 4, 5, 6, 9, 12].includes(months)) months = 6;
  }
  const saved = pos(v.saved);
  const m = pos(v.monthly);
  let rate = pos(v.rate);
  if (rate > 50) { rate = 50; notes.push('Interest rate capped at 50% a year.'); }
  const i = rate / 1200;
  const target = E * months;
  const gap = Math.max(0, target - saved);
  let n = null; // whole months to reach the target
  if (gap === 0) n = 0;
  else if (i === 0) { if (m > 0) n = Math.ceil(gap / m - 1e-9); }
  else if (m > 0 || saved > 0) n = Math.ceil(Math.log((target * i + m) / (saved * i + m)) / Math.log(1 + i) - 1e-9);
  if (n !== null && n > MAX_MONTHS) { n = null; notes.push('At this saving the target takes more than 100 years; try a larger monthly amount.'); }
  const lines = [
    { id: 'target', label: `Target (${+months.toFixed(2)} months of essentials)`, amount: target, kind: 'info' },
    { id: 'three', label: '3 months of essentials', amount: E * 3, kind: 'info' },
    { id: 'six', label: '6 months of essentials', amount: E * 6, kind: 'info' },
    { id: 'saved', label: 'Already saved', amount: saved, kind: 'info' },
    { id: 'gap', label: 'Still to save', amount: gap, kind: 'info' },
    { id: 'cover', label: 'Months your savings cover now', amount: saved / E, kind: 'info', unit: 'months' },
  ];
  let rows;
  if (n !== null && n > 0) {
    lines.push({ id: 'monthsToGoal', label: 'Months to reach the target', amount: n, kind: 'info', unit: 'months' });
    const g = Math.pow(1 + i, n);
    const end = i === 0 ? saved + m * n : saved * g + m * (g - 1) / i;
    lines.push({ id: 'deposits', label: 'Total you pay in', amount: m * n, kind: 'info' });
    if (i > 0) lines.push({ id: 'interest', label: 'Interest earned', amount: end - saved - m * n, kind: 'info' });
    rows = [];
    const years = Math.ceil(n / 12);
    for (let y = 1; y <= Math.min(years, 60); y++) {
      const k = Math.min(12 * y, n); const gk = Math.pow(1 + i, k);
      const bal = i === 0 ? saved + m * k : saved * gk + m * (gk - 1) / i;
      rows.push([String(y), String(k), fmt(bal, cur), `${(bal / E).toFixed(1)}`]);
    }
  }
  let summary;
  if (gap === 0) summary = `Your target is ${fmt(target, cur)} (${+months.toFixed(2)} months of ${fmt(E, cur)}). You already have ${fmt(saved, cur)}, so the fund is full.`;
  else if (n === null) summary = `Your target is ${fmt(target, cur)} (${+months.toFixed(2)} months of ${fmt(E, cur)}). You need ${fmt(gap, cur)} more; enter a monthly saving to see how long it takes.`;
  else summary = `Your target is ${fmt(target, cur)} (${+months.toFixed(2)} months of ${fmt(E, cur)}). Saving ${fmt(m, cur)} a month closes the ${fmt(gap, cur)} gap in ${ymTxt(n)}.`;
  if (months < 3) notes.push('Fewer than 3 months is below the usual 3 to 6 month guideline.');
  return {
    headline: { label: 'Emergency fund target', amount: target },
    currency: cur,
    gross: null,
    lines,
    summary,
    notes,
    table: rows && rows.length > 1 ? { title: 'Savings by year', columns: ['Year', 'Months saved', 'Balance', 'Months of essentials covered'], rows } : undefined,
  };
}
