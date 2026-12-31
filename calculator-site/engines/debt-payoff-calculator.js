// Debt payoff calculator: up to 5 debts, an extra monthly amount, and the debt avalanche (highest rate first) versus debt
// snowball (smallest balance first) methods, with payoff time and interest for each. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const ym = (m) => { const y = Math.floor(m / 12), r = m % 12; return [y ? `${y} year${y === 1 ? '' : 's'}` : '', r ? `${r} month${r === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ') || '0 months'; };
const MAX = 600;
const DEFAULTS = [[5000, 22, 150], [2500, 27, 75], [10000, 8, 200], [0, 0, 0], [0, 0, 0]];

/**
 * Simulate paying off debts. Each month: interest (balance x APR/12) is added to every debt, every debt gets its minimum
 * (or what is left of it), and the rest of the fixed monthly budget (sum of minimums + extra) goes to the first unpaid debt in
 * the chosen order. Money freed by a paid-off debt stays in the budget ("rolls over").
 * method: 'avalanche' | 'snowball' | 'minimum' (minimums only, no extra and no roll-over).
 */
export function simulate(debts, extra, method) {
  const ds = debts.map((d, idx) => ({ ...d, idx, bal: d.balance, interest: 0, month: 0 })).filter((d) => d.balance > 0);
  if (!ds.length) return { months: 0, interest: 0, paid: 0, debts: [], done: true };
  const order = [...ds].sort(method === 'snowball'
    ? (a, b) => a.balance - b.balance || b.apr - a.apr || a.idx - b.idx
    : (a, b) => b.apr - a.apr || a.balance - b.balance || a.idx - b.idx);
  const budget = method === 'minimum' ? 0 : ds.reduce((s, d) => s + d.min, 0) + Math.max(0, extra);
  let k = 0, paid = 0;
  while (ds.some((d) => d.bal > 0.005) && k < MAX) {
    k++;
    for (const d of ds) if (d.bal > 0.005) { const it = d.bal * d.apr / 12; d.bal += it; d.interest += it; }
    let left = budget;
    for (const d of ds) if (d.bal > 0.005) {
      const p = Math.min(d.min, d.bal);
      d.bal -= p; paid += p; left -= p;
      if (d.bal <= 0.005 && !d.month) { d.bal = 0; d.month = k; }
    }
    if (method !== 'minimum') for (const d of order) {
      if (left <= 1e-9) break;
      if (d.bal <= 0.005) continue;
      const p = Math.min(left, d.bal);
      d.bal -= p; paid += p; left -= p;
      if (d.bal <= 0.005 && !d.month) { d.bal = 0; d.month = k; }
    }
  }
  const done = !ds.some((d) => d.bal > 0.005);
  return { months: done ? k : Infinity, interest: ds.reduce((s, d) => s + d.interest, 0), paid, debts: ds, order: order.map((d) => d.idx), done };
}

export const META = {
  id: 'debt-payoff-calculator',
  category: 'mortgages-and-loans',
  title: 'Debt Payoff Calculator: Avalanche vs Snowball',
  short: 'Debt payoff',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Plan paying off up to five debts with an extra monthly amount and compare the avalanche and snowball methods: debt-free date and interest for each.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Debt Payoff Calculator (fixed-total roll-over and avalanche ordering compared)', url: 'https://www.calculator.net/debt-payoff-calculator.html' },
    { label: 'CFPB: What is the minimum payment on a credit card?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-the-minimum-payment-on-a-credit-card-en-36/' },
  ],
  assumptions: [
    'Each debt is charged interest monthly at its APR divided by 12, rates do not change and no new debt is added.',
    'Your total monthly payment stays fixed at the sum of the minimums plus your extra amount; when a debt is paid off, its minimum is added to the payment on the next debt.',
    'Minimum payments are the amounts you enter and stay the same; card minimums that shrink with the balance are not modelled.',
    'Avalanche orders debts by highest APR; snowball orders them by smallest starting balance.',
  ],
  method: [
    'Every month, interest (balance x APR / 12) is added to each debt and each debt gets its minimum payment.',
    'Whatever is left of your monthly budget goes to the target debt: the highest-rate debt for the avalanche method, the smallest balance for the snowball method.',
    'When a debt is cleared, the money that was going to it moves to the next debt in line, so the budget keeps working at full strength.',
    'The minimums-only comparison pays just the minimum on each debt, with no extra and no roll-over.',
  ],
  faq: [
    { q: 'Which is better, avalanche or snowball?', a: 'The avalanche method always costs the same or less interest because it attacks the most expensive debt first. The snowball method clears small debts sooner, which some people find more motivating. The calculator shows the difference in money and time for your debts.' },
    { q: 'What if a minimum payment is less than the interest?', a: 'That debt grows until it becomes the target. If your total budget cannot cover the interest on everything, the debts are never paid off and the calculator warns you.' },
    { q: 'Should I add extra money or keep savings?', a: 'Keep a small emergency fund first so a surprise bill does not go back on a card. After that, extra money on high-rate debt usually beats what savings accounts pay.' },
  ],
  guide: 'Paying off several debts at once works best with a plan: pay the minimum on everything, then send every spare dollar to one debt at a time. When that debt is gone, its payment rolls on to the next one, so your payments build up like a snowball rolling downhill.\n\nThe two popular ways to choose the order are the avalanche and the snowball. The avalanche method targets the debt with the highest interest rate first, which minimises the interest you pay. The snowball method targets the smallest balance first, so you see debts disappear sooner. This calculator runs both on your numbers and shows how many months each takes, how much interest each costs, and the month each debt is cleared.\n\nEnter each debt with its balance, APR and minimum payment, then the extra amount you can add each month. Even a small extra amount can save years, because it is never lost: once a debt is paid off, everything you were paying on it moves to the next.\n\nThe figures assume rates stay the same and you take on no new debt. Card issuers recalculate minimum payments as balances fall, and some loans have fixed schedules, so your real payoff will vary a little. Revisit the plan when a rate or payment changes.',
};

const debtInputs = [];
for (let k = 1; k <= 5; k++) {
  const [b, r, m] = DEFAULTS[k - 1];
  const adv = k > 3;
  debtInputs.push(
    { id: `b${k}`, label: `Debt ${k}: balance`, type: 'money', default: b, min: 0, step: 100, ...(k === 1 ? { main: true } : {}), ...(adv ? { advanced: true } : {}) },
    { id: `r${k}`, label: `Debt ${k}: APR`, type: 'percent', default: r, min: 0, max: 60, step: 0.1, ...(adv ? { advanced: true } : {}) },
    { id: `m${k}`, label: `Debt ${k}: minimum payment`, type: 'money', default: m, min: 0, step: 5, ...(adv ? { advanced: true } : {}) },
  );
}
export const INPUTS = [
  ...debtInputs.slice(0, 9),
  { id: 'extra', label: 'Extra amount each month', type: 'money', default: 200, min: 0, step: 25 },
  { id: 'method', label: 'Method', type: 'select', default: 'avalanche', options: [
    { value: 'avalanche', label: 'Avalanche: highest rate first' }, { value: 'snowball', label: 'Snowball: smallest balance first' }] },
  ...debtInputs.slice(9),
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const debts = [1, 2, 3, 4, 5].map((k) => ({ balance: Math.max(0, num(v[`b${k}`])), apr: Math.max(0, num(v[`r${k}`])) / 100, min: Math.max(0, num(v[`m${k}`])) }));
  const extra = Math.max(0, num(v.extra));
  const method = v.method === 'snowball' ? 'snowball' : 'avalanche';
  const av = simulate(debts, extra, 'avalanche');
  const sn = simulate(debts, extra, 'snowball');
  const mn = simulate(debts, 0, 'minimum');
  const sel = method === 'avalanche' ? av : sn;
  const other = method === 'avalanche' ? sn : av;
  const total = debts.reduce((s, d) => s + d.balance, 0);
  const budget = debts.filter((d) => d.balance > 0).reduce((s, d) => s + d.min, 0) + extra;
  const notes = [];
  if (budget <= 0) notes.push('Enter the minimum payment for each debt, and any extra you can add each month, to see your payoff plan.');
  else if (!sel.done) notes.push(`Warning: ${fmt(budget, cur)} a month does not pay these debts off within 50 years; the interest is growing faster than you are paying. Increase the payments.`);
  debts.forEach((d, k) => { if (d.balance > 0 && d.min <= d.balance * d.apr / 12) notes.push(`Debt ${k + 1}: the minimum payment of ${fmt(d.min, cur)} does not cover its ${fmt(d.balance * d.apr / 12, cur)} monthly interest, so it grows until it becomes the target.`); });
  if (av.done && sn.done) {
    const diff = sn.interest - av.interest;
    if (diff > 0.005) notes.push(`The avalanche method saves ${fmt(diff, cur)} of interest compared with the snowball method${sn.months > av.months ? ` and finishes ${sn.months - av.months} month${sn.months - av.months === 1 ? '' : 's'} sooner` : ''}.`);
    else notes.push('Both methods cost the same here, because the order of your debts is the same either way.');
  }
  if (mn.done && sel.done) notes.push(`Paying only the minimums would take ${ym(mn.months)} and cost ${fmt(mn.interest, cur)} in interest.`);
  else if (!mn.done && sel.done) notes.push('Paying only the minimums would never clear at least one of these debts.');

  const lines = [
    { id: 'budget', label: 'Total monthly payment', amount: budget, kind: 'info' },
    { id: 'principal', label: 'Total owed now', amount: total, kind: 'other' },
    { id: 'interest', label: `Interest (${method})`, amount: sel.done ? sel.interest : 0, kind: 'loan' },
    { id: 'months', label: `Months to debt-free (${method})`, amount: sel.done ? sel.months : 0, kind: 'info', unit: 'months' },
    { id: `${method === 'avalanche' ? 'snowball' : 'avalanche'}_interest`, label: `Interest (${method === 'avalanche' ? 'snowball' : 'avalanche'})`, amount: other.done ? other.interest : 0, kind: 'info' },
    { id: `${method === 'avalanche' ? 'snowball' : 'avalanche'}_months`, label: `Months to debt-free (${method === 'avalanche' ? 'snowball' : 'avalanche'})`, amount: other.done ? other.months : 0, kind: 'info', unit: 'months' },
  ];
  if (mn.done) lines.push({ id: 'minimum_interest', label: 'Interest paying minimums only', amount: mn.interest, kind: 'info' }, { id: 'minimum_months', label: 'Months paying minimums only', amount: mn.months, kind: 'info', unit: 'months' });
  const monthOf = (sim, idx) => { const d = sim.debts.find((x) => x.idx === idx); return d && d.month ? `Month ${d.month}` : 'Not paid off'; };
  const rows = debts.map((d, idx) => (d.balance > 0 ? [`Debt ${idx + 1} (${+(d.apr * 100).toFixed(2)}%)`, fmt(d.balance, cur), monthOf(av, idx), monthOf(sn, idx)] : null)).filter(Boolean);
  return {
    headline: { label: budget <= 0 ? 'Enter your monthly payments · total owed' : sel.done ? `Debt-free in ${ym(sel.months)} · total interest` : 'Not paid off · interest grows', amount: budget <= 0 ? total : sel.done ? sel.interest : 0 },
    currency: cur,
    gross: sel.done && total > 0 ? total + sel.interest : null,
    lines,
    summary: budget <= 0 ? `You owe ${fmt(total, cur)} in total; add the monthly payments to see when you will be debt-free.` : sel.done
      ? `Paying ${fmt(budget, cur)} a month with the ${method} method clears ${fmt(total, cur)} of debt in ${ym(sel.months)}, with ${fmt(sel.interest, cur)} of interest.`
      : `At ${fmt(budget, cur)} a month these debts are not paid off; raise your payments.`,
    notes,
    table: rows.length ? { title: 'When each debt is paid off', columns: ['Debt', 'Balance', 'Avalanche', 'Snowball'], rows } : undefined,
    avalanche: av, snowball: sn, minimum: mn,
  };
}
