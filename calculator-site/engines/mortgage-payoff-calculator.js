// Mortgage payoff calculator: time and interest saved by extra monthly, yearly or one-time payments on a fixed-rate
// mortgage, or the extra monthly payment needed to finish by a target year. Monthly interest at the yearly rate / 12,
// standard amortization. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const isBlank = (x) => x === '' || x === null || x === undefined || (typeof x === 'string' && x.trim() === '');
const val = (x) => (isBlank(x) ? null : Number.isFinite(Number(x)) ? Number(x) : NaN);
const pos = (x) => { const n = val(x); return n === null || Number.isNaN(n) || n < 0 ? 0 : n; };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MAX_YEARS = 50;

/** Level monthly payment for balance B, monthly rate i, n payments (MathWorld: B x i x (1+i)^n / ((1+i)^n - 1)). */
export function payment(B, i, n) {
  if (!(n > 0) || !(B > 0)) return 0;
  return i === 0 ? B / n : B * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
}

/** Month-by-month run. extra(k) = extra paid with payment k (1-based). Returns months, interest, yearly rows. */
export function run(B, i, P, extra, maxMonths) {
  let bal = B, interest = 0, k = 0;
  const eps = 1e-9 + B * 1e-10; // treat float residue below this as paid off
  const years = [];
  let yi = 0, yp = 0;
  while (bal > eps && k < maxMonths) {
    k++;
    const int = bal * i;
    const due = P + extra(k);
    const paid = Math.min(due, bal + int);
    interest += int; yi += int; yp += paid;
    bal = bal + int - paid;
    if (bal <= eps) bal = 0;
    if (k % 12 === 0 || bal === 0) { years.push({ interest: yi, paid: yp, balance: bal }); yi = 0; yp = 0; }
  }
  return { months: k, interest, years, left: bal };
}

const dur = (m) => {
  const y = Math.floor(m / 12), mo = m % 12;
  const parts = [];
  if (y) parts.push(`${y} ${y === 1 ? 'year' : 'years'}`);
  if (mo || !y) parts.push(`${mo} ${mo === 1 ? 'month' : 'months'}`);
  return parts.join(' ');
};
const parseDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s ?? '')); return m ? { y: +m[1], m: +m[2] } : null; };
const monthName = (d, k) => { if (!d) return ''; const t = d.y * 12 + (d.m - 1) + (k - 1); return `${MONTHS[t % 12]} ${Math.floor(t / 12)}`; };

export const META = {
  id: 'mortgage-payoff-calculator',
  category: 'mortgages-and-loans',
  title: 'Mortgage Payoff Calculator: Extra Payments and Early Payoff',
  short: 'Mortgage payoff',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'See how much time and interest extra monthly, yearly or one-time mortgage payments save, or the extra you need to be mortgage-free by a target year.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Mortgage (monthly payment formula)', url: 'https://mathworld.wolfram.com/Mortgage.html' },
    { label: 'Calculator.net: Mortgage Payoff Calculator (independent check: $372,217.43 at 6%, 25 years left, $500 extra; and $1,000 one-time on $200,000 at 5%)', url: 'https://www.calculator.net/mortgage-payoff-calculator' },
    { label: 'CFPB: What is a prepayment penalty?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-prepayment-penalty-en-1957' },
  ],
  assumptions: [
    'Fixed-rate loan; interest is charged monthly at one twelfth of the yearly rate, and payments are made monthly.',
    'Your regular payment is worked out from the balance, rate and time left, and covers principal and interest only (no tax, insurance or PMI).',
    'Every extra payment goes straight to principal. The extra monthly amount starts with your next payment, a yearly extra is paid with every 12th payment (the first one a year from now), and a one-time extra is paid with the payment number you choose.',
    'No prepayment penalty. Check your loan papers: the CFPB says penalties usually apply only when you pay off the whole loan or a large part at once.',
    'The time left on the loan is limited to 50 years.',
  ],
  method: [
    'Regular monthly payment = B x i x (1 + i)^n / ((1 + i)^n - 1), where B is the balance, i the yearly rate / 12 and n the months left.',
    'Each month, interest = balance x i; the payment plus any extra first pays that interest and the rest reduces the balance, until the balance reaches zero.',
    'Time saved = months left on the original schedule minus months with extra payments; interest saved = interest on the original schedule minus interest with extra payments.',
    'Target mode: the extra monthly amount E that clears the loan by the target month is E = (balance left after T months with no monthly extra) / (((1 + i)^T - 1) / i), where T is the number of payments up to December of the target year.',
  ],
  faq: [
    { q: 'How much does $100 extra a month save?', a: 'On a $250,000 balance at 6% with 30 years left, $100 extra each month pays the loan off 4 years 6 months sooner and saves about $51,600 of interest. The earlier you start, the more it saves.' },
    { q: 'Is one extra payment a year worth it?', a: 'Yes. Adding one extra payment\'s worth each year (roughly what paying half the payment every two weeks does) takes about 3 years 5 months off a 30-year loan at 3%, 5 years 3 months at 6% and 6 years 11 months at 8%.' },
    { q: 'Should I pay off my mortgage early or invest?', a: 'Paying extra earns a sure return equal to your mortgage rate. If your rate is low and you have no emergency fund or higher-rate debts, those usually come first. If your rate is high, extra payments are a safe, strong choice.' },
    { q: 'Will my lender charge a penalty?', a: 'Many loans have none. Where a prepayment penalty exists it usually applies only to paying off the whole loan or a large lump sum in the first few years, not to small extra payments, but check your loan documents.' },
  ],
  guide: 'Every extra payment on a mortgage goes straight to the balance, so you pay interest on a smaller amount from then on. That is why even small extras add up: the interest saved keeps compounding in your favour for the rest of the loan.\n\nEnter what you still owe, your interest rate and how long is left on the loan. The calculator works out your regular monthly payment for principal and interest, then runs the loan month by month with your extra payments. You can add an extra amount every month, a larger amount once a year, a single lump sum in a month you choose, or any mix of the three. For example, $500 extra a month on $372,217 at 6% with 25 years left clears the loan in 17 years 3 months and saves about $122,000 of interest.\n\nIf you have a goal instead, such as being mortgage-free before you retire, switch to the target mode and enter the year you want to finish. The calculator finds the extra monthly amount needed to make the last payment by December of that year, counting from the date of your next payment and including any yearly or one-time extras you also enter.\n\nBefore you pay extra, check that your lender applies it to principal and whether your loan has a prepayment penalty. Keep an emergency fund, and pay off higher-rate debts such as credit cards first, since they cost more than the mortgage.',
};

export const INPUTS = [
  { id: 'balance', label: 'Mortgage balance now', type: 'money', default: 250000, min: 0, step: 1000, main: true },
  { id: 'rate', label: 'Interest rate (yearly)', type: 'percent', default: 6, min: 0, max: 30, step: 0.01 },
  { id: 'years', label: 'Years left on the loan', type: 'number', default: 25, min: 0, max: 50, step: 1 },
  { id: 'months', label: 'Plus months', type: 'number', default: 0, min: 0, max: 11, step: 1 },
  { id: 'mode', label: 'Work out', type: 'select', default: 'extra', options: [{ value: 'extra', label: 'Time and interest saved by extra payments' }, { value: 'target', label: 'Extra needed to finish by a target year' }] },
  { id: 'extraMonthly', label: 'Extra every month', type: 'money', default: 200, min: 0, step: 10 },
  { id: 'extraYearly', label: 'Extra once a year', type: 'money', default: 2000, min: 0, step: 100, help: 'Paid with every 12th payment.' },
  { id: 'oneTime', label: 'One-time extra payment', type: 'money', default: 10000, min: 0, step: 500 },
  { id: 'oneTimeMonth', label: 'One-time payment made with payment number', type: 'number', default: 1, min: 1, max: 600, step: 1, advanced: true },
  { id: 'targetYear', label: 'Target year to be paid off (target mode)', type: 'number', default: 2040, min: 1900, max: 2200, step: 1 },
  { id: 'startDate', label: 'Date of your next payment', type: 'date', default: '', today: true, help: 'Used for payoff dates and the target year.' },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (label, cur, msg, notes = []) => ({ headline: { label, amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes });

export function calculate(v) {
  const cur = curOf(v.currency);
  const target = v.mode === 'target';
  const hLabel = target ? 'Extra needed each month' : 'Interest saved';
  const B = val(v.balance);
  if (B === null || Number.isNaN(B) || B <= 0) return empty(hLabel, cur, 'Enter what you still owe on the mortgage.');
  const rateIn = val(v.rate);
  if (rateIn === null || Number.isNaN(rateIn) || rateIn < 0) return empty(hLabel, cur, 'Enter the interest rate.');
  const notes = [];
  const r = Math.min(rateIn, 100) / 100;
  if (rateIn > 100) notes.push('The rate was capped at 100%.');
  const i = r / 12;
  let n = Math.round(pos(v.years) * 12 + Math.min(11, pos(v.months)));
  if (n <= 0) return empty(hLabel, cur, 'Enter how many years (and months) are left on the loan.');
  if (n > MAX_YEARS * 12) { n = MAX_YEARS * 12; notes.push('Time left was capped at 50 years.'); }
  const P = payment(B, i, n);
  const em = pos(v.extraMonthly), ey = pos(v.extraYearly), ot = pos(v.oneTime);
  let otm = Math.round(pos(v.oneTimeMonth)); if (otm < 1) otm = 1;
  const d = parseDate(v.startDate);
  const base = run(B, i, P, () => 0, n);
  const baseInt = base.interest;

  const sched = (plan) => {
    const rows = [];
    for (let y = 0; y < Math.ceil(n / 12) && y < 60; y++) {
      const a = base.years[y], b = plan.years[y];
      rows.push([String(y + 1), fmt(a ? a.balance : 0, cur), fmt(b ? b.balance : 0, cur), fmt(b ? b.interest : 0, cur)]);
    }
    return { title: 'Balance at the end of each year', columns: ['Year', 'Original plan', 'With extra payments', 'Interest that year (with extras)'], rows };
  };

  if (target) {
    const ty = val(v.targetYear);
    if (!d) return empty(hLabel, cur, 'Enter the date of your next payment so the target year can be counted.');
    if (ty === null || Number.isNaN(ty)) return empty(hLabel, cur, 'Enter the year you want the mortgage paid off.');
    const T = (Math.round(ty) - d.y) * 12 + (12 - d.m) + 1; // payments from the next one to December of the target year
    if (T <= 0) return empty(hLabel, cur, `The target year must be ${d.y} or later.`);
    const others = (k) => (k % 12 === 0 ? ey : 0) + (k === otm ? ot : 0);
    if (T >= n) {
      return {
        headline: { label: hLabel, amount: 0 }, currency: cur, gross: null,
        lines: [{ id: 'payment', label: 'Regular monthly payment', amount: P, kind: 'info' }, { id: 'extraNeeded', label: 'Extra needed each month', amount: 0, kind: 'info' }],
        summary: `Your loan already ends in ${monthName(d, n)}, by the end of ${Math.round(ty)}, so no extra payment is needed.`, notes,
      };
    }
    // balance after T payments with the other extras and no monthly extra, allowed to go below zero (linear in E)
    let bal = B;
    for (let k = 1; k <= T; k++) bal = bal * (1 + i) - P - others(k);
    const s = i === 0 ? T : (Math.pow(1 + i, T) - 1) / i;
    const E = Math.max(0, bal / s);
    const plan = run(B, i, P, (k) => E + others(k), n);
    const saved = baseInt - plan.interest;
    if (E === 0) notes.push('Your yearly and one-time extras already clear the loan by the target year.');
    if (ey > 0 || ot > 0) notes.push('The extra shown is on top of the yearly and one-time extras you entered.');
    return {
      headline: { label: hLabel, amount: E },
      currency: cur, gross: null,
      lines: [
        { id: 'payment', label: 'Regular monthly payment', amount: P, kind: 'info' },
        { id: 'extraNeeded', label: 'Extra needed each month', amount: E, kind: 'info' },
        { id: 'newPayment', label: 'New monthly payment', amount: P + E, kind: 'info' },
        { id: 'monthsPlan', label: 'Payments to the target', amount: plan.months, kind: 'info', unit: 'months' },
        { id: 'interestBase', label: 'Interest on the original plan', amount: baseInt, kind: 'info' },
        { id: 'interestPlan', label: 'Interest with the extra', amount: plan.interest, kind: 'loan' },
        { id: 'saved', label: 'Interest saved', amount: saved, kind: 'info' },
        { id: 'payoffDate', label: 'Last payment', amount: 0, kind: 'info', text: monthName(d, plan.months) },
      ],
      summary: `To be mortgage-free by ${monthName(d, T)}, pay ${fmt(E, cur)} extra a month (${fmt(P + E, cur)} in all), ${dur(n - plan.months)} sooner than planned, saving ${fmt(saved, cur)} of interest.`,
      notes,
      table: sched(plan),
    };
  }

  if (otm > n && ot > 0) notes.push(`Payment number ${otm} is after the loan ends, so the one-time extra is not used.`);
  const plan = run(B, i, P, (k) => em + (k % 12 === 0 ? ey : 0) + (k === otm ? ot : 0), n);
  const saved = baseInt - plan.interest;
  const mSaved = n - plan.months;
  if (em + ey + ot === 0) notes.push('Enter an extra monthly, yearly or one-time payment to see what it saves.');
  const lines = [
    { id: 'payment', label: 'Regular monthly payment', amount: P, kind: 'info' },
    { id: 'monthsBase', label: 'Payments left on the original plan', amount: n, kind: 'info', unit: 'months' },
    { id: 'monthsPlan', label: 'Payments left with extras', amount: plan.months, kind: 'info', unit: 'months' },
    { id: 'timeSaved', label: 'Time saved', amount: 0, kind: 'info', text: dur(mSaved) },
    { id: 'interestBase', label: 'Interest on the original plan', amount: baseInt, kind: 'info' },
    { id: 'interestPlan', label: 'Interest with extras', amount: plan.interest, kind: 'loan' },
    { id: 'saved', label: 'Interest saved', amount: saved, kind: 'info' },
  ];
  if (d) {
    lines.push({ id: 'payoffBase', label: 'Paid off on the original plan', amount: 0, kind: 'info', text: monthName(d, n) });
    lines.push({ id: 'payoffDate', label: 'Paid off with extras', amount: 0, kind: 'info', text: monthName(d, plan.months) });
  }
  return {
    headline: { label: hLabel, amount: saved },
    currency: cur, gross: null, lines,
    summary: `With your extra payments the loan is paid off in ${dur(plan.months)}${d ? ` (${monthName(d, plan.months)})` : ''} instead of ${dur(n)}, ${dur(mSaved)} sooner, and you save ${fmt(saved, cur)} of interest.`,
    notes,
    table: sched(plan),
  };
}
