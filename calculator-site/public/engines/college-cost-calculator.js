// College cost calculator: grows today's yearly cost by a cost-inflation rate to each school year, adds the years up,
// and finds the monthly saving needed to have that amount (or enough to pay as you go) when college starts.
// Pure ES module, no imports. Monthly deposits at the end of each month, interest compounded monthly at rate / 12.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur, d = 0) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(n) ? n : 0);
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s%]/g, '');
  return s ? Number(s) : NaN;
};
const pos = (x) => { const n = readNum(x); return Number.isFinite(n) && n > 0 ? n : 0; };
const pc = (x) => `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(x)}%`;
const dash = (label, msg, cur) => ({ headline: { label, amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'college-cost-calculator',
  category: 'everyday',
  title: 'College Cost Calculator: Future Cost and Monthly Saving',
  short: 'College cost',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Estimate what college will cost when it starts, from today\'s yearly cost and cost inflation, and the monthly saving needed to pay for it.',
  checked: '2026-12-31',
  sources: [
    { label: 'College Board: Trends in College Pricing highlights (2026-27 published prices and yearly increases)', url: 'https://research.collegeboard.org/trends/college-pricing/highlights' },
    { label: 'LibreTexts (University of St. Thomas, Finite Mathematics): Future value of annuities and sinking funds', url: 'https://math.libretexts.org/Courses/University_of_St._Thomas/Math_101%3A_Finite_Mathematics/05%3A_Mathematics_of_Finance/5.02%3A_Future_Value_of_Annuities_and_Sinking_Funds' },
    { label: 'Investor.gov (SEC): Savings goal calculator', url: 'https://www.investor.gov/financial-tools-calculators/calculators/savings-goal-calculator' },
    { label: 'Vertex42: College savings worked example (independent check of the cost growth)', url: 'https://www.vertex42.com/blog/money/saving/college-savings.html' },
  ],
  assumptions: [
    'The yearly cost grows by the same cost-inflation rate every year, both before and during college.',
    'Each school year is paid at its start, so year 1 costs today\'s cost grown for the years until college starts.',
    'Savings are deposited at the end of each month and earn the yearly return divided by 12, compounded monthly; the return is the same every year and is before any tax or fees.',
    'Saving stops when college starts. With "pay as you go", money not yet spent keeps earning the same return during college.',
    'The cost is the full sticker price you enter; grants, scholarships and loans are not taken off unless you lower the share paid from savings.',
  ],
  method: [
    'Cost of school year k (k = 1, 2, ...) = today\'s yearly cost x (1 + cost inflation)^(years until start + k − 1).',
    'Amount to have at the start = share from savings x the sum of those yearly costs, or, for "pay as you go", each year\'s cost discounted back to the start at the return rate.',
    'Your current savings grow to savings x (1 + return ÷ 12)^(months until start).',
    'Monthly saving = gap x (return ÷ 12) ÷ ((1 + return ÷ 12)^months − 1), the standard sinking-fund formula; with a 0% return it is gap ÷ months.',
  ],
  faq: [
    { q: 'How much do college costs rise each year?', a: 'The College Board reports that average published tuition and fees for 2026-27 rose 2.4% at public two-year colleges, 2.9% at public four-year colleges for in-state students, 3.5% for out-of-state students and 3.7% at private nonprofit four-year colleges, before inflation. Many planners use 3% to 5% a year to be cautious.' },
    { q: 'What should I put in as today\'s yearly cost?', a: 'Use the full cost of a year at the kind of college you have in mind: tuition and fees plus housing, food, books and travel. A college\'s own cost of attendance page gives these figures.' },
    { q: 'What does "pay as you go" change?', a: 'You only pay for year 1 when college starts, so the money for later years can stay invested. That means you need a little less on day one than the full total, but it assumes the investments keep earning during college.' },
    { q: 'What if I expect grants or scholarships?', a: 'Lower the share paid from savings. For example, if you expect aid and earnings to cover a quarter of the cost, enter 75%.' },
  ],
  guide: 'College prices rise over time, so the cost on the day your child starts is usually well above today\'s price. This calculator takes today\'s yearly cost, grows it at a cost-inflation rate to each school year, and adds the years together. A $30,000 year growing at 3% becomes about $40,300 in ten years, and four years from that point cost about $168,700.\n\nFor guidance on the rate, the College Board\'s Trends in College Pricing reports that average published tuition and fees for 2026-27 are $4,210 at public two-year colleges, $12,290 at public four-year colleges for in-state students, $32,730 for out-of-state students and $46,350 at private nonprofit four-year colleges, up between 2.4% and 3.7% on the year before. Housing, food and books come on top.\n\nThe second half works out the monthly saving that fills the gap by the time college starts, after your current savings have grown at the return you expect. It uses the standard sinking-fund formula with monthly deposits and monthly compounding. Choose "All of it" to have the full amount ready at the start, or "Pay as you go" if the money for later years will stay invested.\n\nThe return is not guaranteed. A cautious return gives a higher monthly figure, which is safer than a hopeful one. Lower the share paid from savings if you expect grants, scholarships, work or loans to cover part of the cost.',
};

export const INPUTS = [
  { id: 'cost', label: 'Today\'s cost for one year', type: 'money', default: 30000, min: 0, step: 500, main: true, help: 'Tuition, fees, housing, food and books for one school year at today\'s prices.' },
  { id: 'yearsUntil', label: 'Years until college starts', type: 'number', default: 10, min: 0, max: 50, step: 1 },
  { id: 'yearsStudy', label: 'Years of study', type: 'number', default: 4, min: 1, max: 10, step: 1 },
  { id: 'inflation', label: 'College cost inflation (per year)', type: 'percent', default: 3, min: 0, max: 20, step: 0.1 },
  { id: 'returnRate', label: 'Expected return on savings (per year)', type: 'percent', default: 5, min: 0, max: 20, step: 0.1 },
  { id: 'saved', label: 'Saved so far', type: 'money', default: 5000, min: 0, step: 100 },
  { id: 'share', label: 'Share of the cost paid from savings', type: 'percent', default: 100, min: 0, max: 100, step: 5, advanced: true },
  { id: 'target', label: 'How much to have at the start', type: 'select', default: 'all', advanced: true, options: [{ value: 'all', label: 'All of it (most cautious)' }, { value: 'payg', label: 'Pay as you go (rest stays invested)' }] },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const C = pos(v.cost);
  if (!(C > 0)) return dash('Monthly saving needed', 'Enter today\'s cost for one year of college.', cur);
  const notes = [];
  let Y = pos(v.yearsUntil);
  if (Y > 50) { Y = 50; notes.push('Years until college starts capped at 50.'); }
  let N = Math.round(pos(v.yearsStudy));
  if (N < 1) { N = 4; notes.push('Years of study was blank, so 4 years was used.'); }
  if (N > 10) { N = 10; notes.push('Years of study capped at 10.'); }
  let g = pos(v.inflation);
  if (g > 50) { g = 50; notes.push('Cost inflation capped at 50% a year.'); }
  let r = pos(v.returnRate);
  if (r > 50) { r = 50; notes.push('Return capped at 50% a year.'); }
  const shareIn = readNum(v.share);
  let share = Number.isFinite(shareIn) && shareIn >= 0 ? shareIn : 100;
  if (share > 100) { share = 100; notes.push('Share from savings capped at 100%.'); }
  const saved = pos(v.saved);
  const payg = v.target === 'payg';
  const gi = g / 100, i = r / 100 / 12;

  const costs = [];
  for (let k = 0; k < N; k++) costs.push(C * Math.pow(1 + gi, Y + k));
  const total = costs.reduce((a, b) => a + b, 0);
  const pvAtStart = costs.reduce((a, c, k) => a + c / Math.pow(1 + i, 12 * k), 0);
  const need = (share / 100) * (payg ? pvAtStart : total);
  const months = Math.round(Y * 12);
  const grown = saved * Math.pow(1 + i, months);
  const gap = Math.max(0, need - grown);
  let monthly = 0;
  if (months > 0 && gap > 0) monthly = i === 0 ? gap / months : gap * i / (Math.pow(1 + i, months) - 1);
  const deposits = monthly * months;
  const endBal = grown + (months > 0 ? gap : 0);
  const growth = endBal - saved - deposits;

  if (months === 0 && gap > 0) notes.push('College starts now, so there is no time left to save: the gap has to come from other money, aid or loans.');
  if (gap === 0 && need > 0) notes.push('Your current savings are on track to cover the amount you need with growth alone, so no monthly saving is needed.');
  if (share === 0) notes.push('With 0% paid from savings, nothing needs to be saved.');
  if (payg) notes.push('Pay as you go assumes the money for later years keeps earning the same return during college.');

  const lines = [
    { id: 'todayTotal', label: `Cost of ${N} ${N === 1 ? 'year' : 'years'} at today's prices`, amount: C * N, kind: 'info' },
    { id: 'firstYear', label: 'Cost of the first year when it starts', amount: costs[0], kind: 'info' },
    { id: 'total', label: 'Total future cost', amount: total, kind: 'other' },
    { id: 'need', label: payg ? 'Needed at the start (pay as you go)' : 'Needed at the start', amount: need, kind: 'info' },
    { id: 'savedGrown', label: 'Your savings by then', amount: grown, kind: 'info' },
    { id: 'gap', label: 'Gap to save', amount: gap, kind: 'info' },
    { id: 'monthly', label: 'Monthly saving needed', amount: monthly, kind: 'info' },
    { id: 'deposits', label: 'Total you pay in', amount: deposits, kind: 'info' },
    { id: 'growth', label: 'Investment growth (savings + deposits)', amount: growth, kind: 'info' },
  ];
  const rows = costs.map((c, k) => [String(k + 1), `in ${+(Y + k).toFixed(2)} ${Y + k === 1 ? 'year' : 'years'}`, fmt(c, cur), fmt(costs.slice(0, k + 1).reduce((a, b) => a + b, 0), cur)]);
  const yTxt = `${+Y.toFixed(2)} ${Y === 1 ? 'year' : 'years'}`;
  let summary;
  if (months === 0) summary = `${N} ${N === 1 ? 'year' : 'years'} of college starting now cost ${fmt(total, cur)}${gap > 0 ? `, leaving a gap of ${fmt(gap, cur)} after your savings` : ', which your savings cover'}.`;
  else if (gap === 0) summary = `College in ${yTxt} is estimated to cost ${fmt(total, cur)} in total; your current savings should cover the ${fmt(need, cur)} you need.`;
  else summary = `College in ${yTxt} is estimated to cost ${fmt(total, cur)} in total. To have ${fmt(need, cur)} ready, save ${fmt(monthly, cur, 2)} a month at a ${pc(r)} return.`;
  return {
    headline: months === 0 && gap > 0 ? { label: 'Gap to cover', amount: gap } : { label: 'Monthly saving needed', amount: monthly },
    currency: cur,
    gross: null,
    lines,
    summary,
    notes,
    table: { title: 'Estimated cost by school year', columns: ['School year', 'Starts', 'Cost that year', 'Cost so far'], rows },
  };
}
