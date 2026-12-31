// Budget calculator: splits monthly take-home pay by the 50/30/20 rule (needs, wants, savings and extra debt payments),
// compares that with spending entered in 12 categories, and shows what is left over. Pure ES module, no imports.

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
const pc = (x) => `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(x)}%`;
const dash = (label, msg, cur) => ({ headline: { label, amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes: [] });

const GROUPS = [
  { id: 'needs', label: 'Needs', share: 0.5 },
  { id: 'wants', label: 'Wants', share: 0.3 },
  { id: 'savings', label: 'Savings and extra debt payments', share: 0.2 },
];
const CATS = [
  { id: 'housing', label: 'Rent or mortgage', group: 'needs', def: 1400 },
  { id: 'utilities', label: 'Utilities, phone and internet', group: 'needs', def: 250 },
  { id: 'groceries', label: 'Groceries', group: 'needs', def: 450 },
  { id: 'transport', label: 'Transport (car, fuel, transit)', group: 'needs', def: 350 },
  { id: 'insurance', label: 'Insurance and health costs', group: 'needs', def: 200 },
  { id: 'childcare', label: 'Childcare and education', group: 'needs', def: 0 },
  { id: 'minDebt', label: 'Minimum debt payments', group: 'needs', def: 150 },
  { id: 'eatingOut', label: 'Eating out and takeaways', group: 'wants', def: 200 },
  { id: 'fun', label: 'Entertainment and subscriptions', group: 'wants', def: 100 },
  { id: 'shopping', label: 'Shopping and personal care', group: 'wants', def: 150 },
  { id: 'otherWants', label: 'Travel, gifts and other wants', group: 'wants', def: 100 },
  { id: 'saving', label: 'Saving, investing and extra debt payments', group: 'savings', def: 400 },
];

export const META = {
  id: 'budget-calculator',
  category: 'everyday',
  title: 'Budget Calculator: 50/30/20 Rule vs Your Spending',
  short: 'Monthly budget',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Split your monthly take-home pay by the 50/30/20 rule, compare it with what you spend in 12 categories, and see what is left over.',
  checked: '2026-12-31',
  sources: [
    { label: 'U.S. Bank: What is the 50/30/20 rule? (after-tax income; minimum debt payments as needs, extra payments as savings)', url: 'https://www.usbank.com/financial-education/save/50-30-20-rule.html' },
    { label: 'NDSU Extension: budgeting with the 50/30/20 rule (needs and wants examples)', url: 'https://ndsu.edu/agriculture/sites/default/files/2024-08/fe222h.pdf' },
    { label: 'CFPB: Budgeting: How to create a budget and stick with it', url: 'https://www.consumerfinance.gov/about-us/blog/budgeting-how-to-create-a-budget-and-stick-with-it' },
    { label: 'CFPB: Spending tracker (12 spending categories)', url: 'https://files.consumerfinance.gov/f/documents/cfpb_spending-tracker_tool_2021-08.pdf' },
  ],
  assumptions: [
    'All amounts are per month. Take-home pay is what reaches your account after tax and other payroll deductions.',
    'The 50/30/20 rule is a guideline, not a law: 50% of take-home pay for needs, 30% for wants and 20% for savings and paying down debt.',
    'Minimum debt payments count as needs; anything you pay above the minimum counts with savings, as the U.S. Bank guide describes.',
    'Each category is placed in the group shown in its label; if you see a cost differently, enter it under a category in the group you prefer.',
  ],
  method: [
    'Targets: needs = 50%, wants = 30% and savings = 20% of monthly take-home pay.',
    'Your needs, wants and savings are the sums of the categories in each group.',
    'Difference = target − what you spend in each group; a negative difference means you are over the guideline.',
    'Left over = take-home pay − all spending and saving entered. Money left over can be moved to savings.',
  ],
  faq: [
    { q: 'What is the 50/30/20 rule?', a: 'A simple way to split take-home pay: about half for things you must pay, such as housing, food, utilities, insurance and minimum debt payments; 30% for things you choose, such as eating out and entertainment; and 20% for savings and paying off debt faster.' },
    { q: 'Should I use my salary or my take-home pay?', a: 'Take-home pay: the amount that lands in your account after tax and other deductions. If money for a pension or retirement plan is already taken from your pay, you may count it as part of your 20%.' },
    { q: 'What if my needs are more than 50%?', a: 'That is common where housing is expensive. Look first at the largest needs, then trim wants to keep some saving going. Many people treat the rule as a starting point and adjust the shares to fit.' },
    { q: 'Is a debt payment a need or savings?', a: 'The minimum payment is a need, because you have to pay it. Anything above the minimum is like saving, because it lowers what you owe, so it counts in the 20%.' },
  ],
  guide: 'The 50/30/20 rule is a quick way to see whether a budget is balanced. Start with your monthly take-home pay, the amount that actually reaches your account after tax. Aim to spend about half of it on needs, about 30% on wants, and put the last 20% toward savings and paying down debt faster. On $4,000 a month that is $2,000 for needs, $1,200 for wants and $800 for savings.\n\nNeeds are the bills you would still have to pay if money were tight: rent or mortgage, utilities, groceries, transport to work, insurance, childcare and the minimum payment on each debt. Wants are the things you choose, such as eating out, entertainment, subscriptions, shopping and travel. Savings include an emergency fund, retirement and investment accounts, and any payment above the minimum on a loan or card.\n\nEnter what you spend in each of the 12 categories. The calculator adds them into the three groups, compares each group with its 50/30/20 target and shows what is left over. A positive left-over amount is money you have not given a job yet; moving it to savings is the usual advice. A negative amount means you are spending more than you earn.\n\nThe Consumer Financial Protection Bureau suggests tracking an average month of spending, from receipts or your bank statement, before setting a budget, so the numbers you enter are real rather than guesses. Treat the percentages as a guide and adjust them to your situation.',
};

export const INPUTS = [
  { id: 'income', label: 'Monthly take-home pay', type: 'money', default: 4000, min: 0, step: 50, main: true, help: 'Pay after tax and deductions, plus any other regular income, per month.' },
  ...CATS.map((c) => ({ id: c.id, label: `${c.label} (${c.group === 'needs' ? 'need' : c.group === 'wants' ? 'want' : 'saving'})`, type: 'money', default: c.def, min: 0, step: 10 })),
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const income = pos(v.income);
  if (!(income > 0)) return dash('Left over each month', 'Enter your monthly take-home pay.', cur);
  const notes = [];
  const amt = Object.fromEntries(CATS.map((c) => [c.id, pos(v[c.id])]));
  const groupSum = Object.fromEntries(GROUPS.map((g) => [g.id, CATS.filter((c) => c.group === g.id).reduce((a, c) => a + amt[c.id], 0)]));
  const spent = groupSum.needs + groupSum.wants + groupSum.savings;
  const left = income - spent;
  const lines = [];
  const rows = [];
  for (const g of GROUPS) {
    const target = income * g.share;
    const actual = groupSum[g.id];
    lines.push({ id: g.id, label: `${g.label} (target ${fmt(target, cur)})`, amount: actual, kind: g.id === 'savings' ? 'pension' : 'other' });
    lines.push({ id: g.id + 'Target', label: `${g.label} target (${g.share * 100}%)`, amount: target, kind: 'info' });
    rows.push([`${g.label} (${g.share * 100}%)`, fmt(target, cur), fmt(actual, cur), fmt(target - actual, cur), pc(actual / income * 100)]);
    for (const c of CATS.filter((c) => c.group === g.id)) if (amt[c.id] > 0) rows.push([`  ${c.label}`, '', fmt(amt[c.id], cur), '', pc(amt[c.id] / income * 100)]);
  }
  rows.push(['Total', fmt(income, cur), fmt(spent, cur), fmt(left, cur), pc(spent / income * 100)]);
  lines.push({ id: 'spent', label: 'Total spending and saving', amount: spent, kind: 'info' });
  lines.push({ id: 'left', label: left >= 0 ? 'Left over' : 'Overspent', amount: Math.abs(left), kind: 'info' });

  let summary;
  if (spent === 0) {
    summary = `By the 50/30/20 rule, ${fmt(income, cur)} a month splits into ${fmt(income * 0.5, cur)} for needs, ${fmt(income * 0.3, cur)} for wants and ${fmt(income * 0.2, cur)} for savings. Enter your spending to compare.`;
  } else {
    const shares = GROUPS.map((g) => pc(groupSum[g.id] / income * 100)).join(' / ');
    summary = left >= 0
      ? `You spend ${fmt(spent, cur)} of your ${fmt(income, cur)} take-home pay (${shares} on needs / wants / savings), leaving ${fmt(left, cur)} a month.`
      : `You spend ${fmt(spent, cur)} a month, ${fmt(-left, cur)} more than your ${fmt(income, cur)} take-home pay (${shares} on needs / wants / savings).`;
    if (groupSum.needs > income * 0.5) notes.push(`Needs take ${pc(groupSum.needs / income * 100)} of your pay, above the 50% guideline by ${fmt(groupSum.needs - income * 0.5, cur)}.`);
    if (groupSum.wants > income * 0.3) notes.push(`Wants take ${pc(groupSum.wants / income * 100)}, above the 30% guideline by ${fmt(groupSum.wants - income * 0.3, cur)}.`);
    if (groupSum.savings < income * 0.2) notes.push(`Savings are ${fmt(income * 0.2 - groupSum.savings, cur)} short of the 20% guideline${left > 0 ? `; moving the ${fmt(left, cur)} left over to savings would ${left >= income * 0.2 - groupSum.savings ? 'close the gap' : 'narrow the gap'}` : ''}.`);
    if (left < 0) notes.push('You are spending more than you take home: the difference has to come from savings or borrowing.');
  }
  return {
    headline: { label: left >= 0 ? 'Left over each month' : 'Overspent each month', amount: Math.abs(left) },
    currency: cur,
    gross: income,
    lines,
    summary,
    notes,
    table: { title: '50/30/20 targets vs your monthly spending', columns: ['Group', 'Target', 'You spend', 'Target − spend', 'Share of pay'], rows },
  };
}
