// Retirement calculator: projected savings at retirement, whether they last to your life expectancy, the shortfall and
// the extra yearly saving needed. Pure ES module. Yearly steps, all assumptions listed in META.assumptions.
const LOCALE = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'EUR', label: 'Euro (€)' },
  { value: 'CAD', label: 'Canadian dollar (C$)' }, { value: 'AUD', label: 'Australian dollar (A$)' },
];
const num = (x, d = 0) => { const n = Number(x); return Number.isFinite(n) ? n : d; };
const fmt = (x, cur) => new Intl.NumberFormat(LOCALE[cur] || 'en-US', { style: 'currency', currency: cur, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(x);

export function plan(v) {
  const age = Math.round(num(v.currentAge, 35));
  const retire = Math.max(age, Math.round(num(v.retireAge, 67)));
  const life = Math.max(retire + 1, Math.round(num(v.lifeExpectancy, 90)));
  const N = retire - age; const M = life - retire;
  const rb = num(v.returnBefore, 6) / 100; const ra = num(v.returnAfter, 4) / 100;
  const inf = num(v.inflation, 2.5) / 100; const g = num(v.contributionGrowth, 0) / 100;
  const C = Math.max(0, num(v.contribution)); const S0 = Math.max(0, num(v.savings));
  const gap = Math.max(0, num(v.income) - Math.max(0, num(v.otherIncome))); // yearly amount savings must provide, today's money
  const rows = [];
  // accumulation: contributions at the end of each year, growing by g a year
  let B = S0; let paid = 0;
  for (let k = 0; k < N; k++) { const c = C * Math.pow(1 + g, k); B = B * (1 + rb) + c; paid += c; rows.push({ age: age + k + 1, flow: c, bal: B }); }
  const S = B;
  // retirement: withdrawals at the start of each year, rising with inflation
  const need0 = gap * Math.pow(1 + inf, N);
  const factor = (() => { let f = 0; for (let j = 0; j < M; j++) f += Math.pow((1 + inf) / (1 + ra), j); return f; })();
  const required = need0 * factor;
  let runOutAge = null; let bal = S;
  for (let j = 0; j < M; j++) {
    const w = need0 * Math.pow(1 + inf, j);
    if (runOutAge == null && w > bal + 1e-6) runOutAge = retire + j; // this year's withdrawal can't be paid in full
    const take = Math.min(w, Math.max(0, bal));
    bal = (Math.max(0, bal) - take) * (1 + ra);
    rows.push({ age: retire + j + 1, flow: -take, bal });
  }
  const shortfall = Math.max(0, required - S);
  const extra = shortfall <= 0 ? 0 : N === 0 ? shortfall : Math.abs(rb) < 1e-12 ? shortfall / N : shortfall * rb / (Math.pow(1 + rb, N) - 1);
  const deflN = Math.pow(1 + inf, N);
  const sustainable = factor > 0 ? S / factor / deflN : 0; // level real income the savings can pay, today's money
  return { age, retire, life, N, M, S, S0, paid, required, shortfall, surplus: Math.max(0, S - required), extra, runOutAge, endBalance: bal,
    need0, gap, sustainable, otherIncome: Math.max(0, num(v.otherIncome)), realS: S / deflN, realRequired: required / deflN, rows };
}

export const META = {
  id: 'retirement-calculator',
  category: 'savings-and-investing',
  title: 'Retirement Calculator: Will Your Savings Last?',
  short: 'Retirement',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Project your retirement savings, see whether they last to your life expectancy, and find any shortfall and the extra yearly saving needed.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net investment calculator (independent check of the saving phase)', url: 'https://www.calculator.net/investment-calculator.html' },
    { label: 'Calculator.net present value calculator (independent check of the annuity formula)', url: 'https://www.calculator.net/present-value-calculator.html' },
    { label: 'Calculator.net retirement calculator (compared; results need JavaScript)', url: 'https://www.calculator.net/retirement-calculator.html' },
  ],
  assumptions: [
    'Everything moves in yearly steps. You save at the end of each year until your retirement age, and your yearly saving grows by the rate you enter.',
    'From your retirement age you take money out at the start of each year until your life expectancy. The amount is the income you want minus your other income (such as Social Security, a State Pension or a workplace pension), both in today\'s money, raised by inflation every year from today.',
    'Returns are steady: one rate before retirement and another after. Real returns go up and down, and a bad run early in retirement can make money run out sooner.',
    'Taxes and fees are not included. If your savings are in a pre-tax account, part of each withdrawal will go in tax, so enter the income you want before tax.',
    'Other income is assumed to rise with inflation too, as US Social Security and the UK State Pension broadly do.',
  ],
  method: [
    'Savings at retirement = current savings x (1 + r)^n plus each year\'s saving grown to your retirement age at the pre-retirement return r.',
    'The first year\'s withdrawal = (income wanted - other income) x (1 + inflation)^n, where n is the number of years until you retire.',
    'The savings needed at retirement = the present value, at the after-retirement return, of all withdrawals from retirement to life expectancy, each one rising with inflation and taken at the start of the year.',
    'Shortfall = savings needed - projected savings. Extra yearly saving = shortfall x r / ((1 + r)^n - 1), a level amount saved at the end of each year from now until you retire.',
    'The income your savings can support is the level income, in today\'s money and rising with inflation, that uses up the projected savings exactly at your life expectancy.',
  ],
  faq: [
    { q: 'How much do I need to retire?', a: 'Enough to cover the gap between the income you want and your pensions for as long as you live. At a 4% return after retirement and 2.5% inflation, every $10,000 of yearly income for 25 years needs about $211,000 at the start of retirement in today\'s money.' },
    { q: 'What is the 4% rule?', a: 'A rule of thumb from US research: taking 4% of your savings in the first year and raising that amount with inflation has historically lasted about 30 years for a mixed stock and bond portfolio. It is a guide, not a guarantee.' },
    { q: 'What return should I assume?', a: 'Many planners use something like 5% to 7% a year before inflation while working and a lower figure, such as 3% to 5%, in retirement when portfolios usually hold more bonds and cash. Try a cautious figure as well.' },
    { q: 'Why is the result in future money?', a: 'Savings and prices both rise over time. The projected savings are shown as a future amount, with today\'s-money figures alongside so you can judge what they would buy now.' },
  ],
  guide: 'This calculator answers three questions: how much you are likely to have when you retire, whether it will last as long as you do, and if not, how much more to save each year. It works in yearly steps and keeps every assumption visible, so you can see why the answer comes out as it does.\n\nStart with the income you would like in retirement in today\'s money, and the income you expect from pensions such as US Social Security, the UK State Pension, CPP and OAS in Canada or the Age Pension in Australia. Your savings only need to cover the gap. Then enter your current savings, what you add each year and the returns you expect before and after you retire.\n\nThe result compares the savings you are projected to have with the amount needed to pay the gap, rising with inflation, until your life expectancy. If there is a shortfall, it shows the extra amount to save each year from now. If there is a surplus, it shows how much income your savings could support instead.\n\nThe projection is only as good as its inputs. Life expectancy is an average, and many people live longer, so planning to 90 or 95 is common. Returns vary from year to year, taxes reduce what you can spend, and costs often change through retirement. Treat the answer as a starting point and review it every year or two.',
};

export const INPUTS = [
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES },
  { id: 'income', label: 'Yearly income you want in retirement (today\'s money)', type: 'money', default: 60000, min: 0, step: 1000, main: true },
  { id: 'otherIncome', label: 'Pensions and Social Security per year (today\'s money)', type: 'money', default: 20000, min: 0, step: 500, help: 'Social Security, State Pension, workplace pensions or annuities you expect.' },
  { id: 'savings', label: 'Retirement savings now', type: 'money', default: 50000, min: 0, step: 1000 },
  { id: 'contribution', label: 'Amount you save each year', type: 'money', default: 10000, min: 0, step: 500, help: 'Include any employer contributions.' },
  { id: 'currentAge', label: 'Current age', type: 'number', default: 35, min: 16, max: 90, step: 1 },
  { id: 'retireAge', label: 'Retirement age', type: 'number', default: 67, min: 30, max: 90, step: 1 },
  { id: 'lifeExpectancy', label: 'Plan until age', type: 'number', default: 90, min: 50, max: 110, step: 1 },
  { id: 'returnBefore', label: 'Return before retirement', type: 'percent', default: 6, min: -5, max: 15, step: 0.25 },
  { id: 'returnAfter', label: 'Return after retirement', type: 'percent', default: 4, min: -5, max: 15, step: 0.25 },
  { id: 'inflation', label: 'Inflation', type: 'percent', default: 2.5, min: 0, max: 10, step: 0.1 },
  { id: 'contributionGrowth', label: 'Yearly increase in your saving', type: 'percent', default: 2, min: 0, max: 10, step: 0.25, advanced: true },
];

export function calculate(v) {
  const cur = LOCALE[v.currency] ? v.currency : 'USD';
  const p = plan(v);
  const lasts = p.runOutAge == null;
  const lines = [
    { id: 'projected', label: `Projected savings at ${p.retire}`, amount: p.S, kind: 'info' },
    { id: 'required', label: `Savings needed at ${p.retire}`, amount: p.required, kind: 'info' },
    p.shortfall > 0 ? { id: 'shortfall', label: 'Shortfall', amount: p.shortfall, kind: 'other' } : { id: 'surplus', label: 'Surplus', amount: p.surplus, kind: 'info' },
    { id: 'extra', label: 'Extra saving needed each year from now', amount: p.extra, kind: 'info' },
    { id: 'lasts', label: lasts ? `Savings last beyond age ${p.life}` : 'Savings run out at age', amount: lasts ? p.life : p.runOutAge, unit: lasts ? 'or later' : 'years old', kind: 'info' },
    { id: 'sustainable', label: 'Total yearly income you could have (today\'s money)', amount: p.sustainable + p.otherIncome, kind: 'info' },
    { id: 'real_projected', label: 'Projected savings in today\'s money', amount: p.realS, kind: 'info' },
    { id: 'first_withdrawal', label: `Withdrawal in your first retirement year`, amount: p.need0, kind: 'info' },
  ];
  const notes = [];
  if (p.gap === 0) notes.push('Your other income covers the income you want, so your savings are not needed for it.');
  if (p.N === 0) notes.push('You are at or past your retirement age, so the extra saving shown is a lump sum needed now.');
  if (!lasts) notes.push(`At age ${p.runOutAge} your savings can no longer pay the full withdrawal; after that you would rely on your other income alone.`);
  const step = Math.max(1, Math.ceil(p.rows.length / 60));
  const rows = []; let acc = 0;
  p.rows.forEach((r, i) => {
    acc += r.flow;
    if ((i + 1) % step === 0 || i === p.rows.length - 1) { rows.push([String(r.age), acc >= 0 ? `+${fmt(acc, cur)}` : `-${fmt(-acc, cur)}`, fmt(r.bal, cur)]); acc = 0; }
  });
  if (step > 1) notes.push(`The table shows every ${step} years; the middle column adds up the money saved (+) or taken out (-) since the previous row.`);
  const summary = p.shortfall > 0
    ? `You are on track for ${fmt(p.S, cur)} at ${p.retire} but need about ${fmt(p.required, cur)}; ${lasts ? '' : `at this rate the money runs out at ${p.runOutAge}. `}Saving an extra ${fmt(p.extra, cur)} a year closes the gap.`
    : `You are on track for ${fmt(p.S, cur)} at ${p.retire}, more than the ${fmt(p.required, cur)} needed to pay your income to age ${p.life}, a surplus of ${fmt(p.surplus, cur)}.`;
  return {
    headline: { label: `Projected savings at ${p.retire}`, amount: p.S },
    currency: cur, gross: null, lines, summary, notes,
    table: rows.length ? { title: 'Savings by age (end of year)', columns: ['Age', 'Saved (+) or taken out (-)', 'Balance'], rows } : undefined,
  };
}
