// US student loan calculator: monthly payment, total interest and payoff date under the federal Standard (10-year) plan,
// the Tiered Standard plan for loans made on or after July 1, 2026, or a custom term, with optional extra payments.
// Income-driven plans (RAP, IBR and others) are not modelled. Pure ES module, no imports.

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ym = (m) => { const y = Math.floor(m / 12), r = m % 12; return [y ? `${y} year${y === 1 ? '' : 's'}` : '', r ? `${r} month${r === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ') || '0 months'; };
const payment = (P, i, n) => (n <= 0 ? 0 : i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n)));
const MIN_PAYMENT = 50; // 34 CFR 685.208(b)(1) and (c)(1): at least $50 a month

/** Tiered Standard plan term in years by total Direct Loan balance entering repayment (34 CFR 685.208(c)). */
export function tieredYears(balance) {
  if (balance < 25000) return 10;
  if (balance < 50000) return 15;
  if (balance < 100000) return 20;
  return 25;
}
function run(P, i, pay, extra) {
  let b = P, k = 0, int = 0; const years = []; let yi = 0, yp = 0;
  while (b > 0.005 && k < 1200) {
    const it = b * i; const due = b + it; const p = Math.min(due, pay + extra);
    b = due - p; int += it; k++; yi += it; yp += p - it;
    if (k % 12 === 0 || b <= 0.005) { years.push([Math.ceil(k / 12), yi, yp, Math.max(0, b)]); yi = 0; yp = 0; }
  }
  return { months: k, interest: int, years };
}

export const META = {
  id: 'student-loan-calculator',
  category: 'mortgages-and-loans',
  title: 'Student Loan Calculator (US): Payment and Payoff Date',
  short: 'Student loan',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Federal or private student loan payment, total interest and payoff date on the Standard 10-year plan, the new Tiered Standard plan or any term, with extra payments.',
  checked: '2026-12-31',
  sources: [
    { label: '34 CFR 685.208: Repayment plans (Standard and Tiered Standard plans, $50 minimum)', url: 'https://www.law.cornell.edu/cfr/text/34/685.208' },
    { label: 'U.S. Department of Education: RISE final rule fact sheet (Tiered Standard plan for loans made on or after July 1, 2026)', url: 'https://www.ed.gov/media/document/rise-final-rule-fact-sheet-113947.pdf' },
    { label: 'MOHELA (Federal Student Aid servicer): Repayment options', url: 'https://mohela.studentaid.gov/DL/ResourceCenter/RepaymentPlans.aspx' },
    { label: 'MIT Student Financial Services: Sample repayments under a standard 10-year plan (independent check)', url: 'https://sfs.mit.edu/how-to-pay/loan-repayment/sample-repayments' },
    { label: 'Bradley University: Sample loan repayment schedule from the Federal Student Aid Loan Simulator (independent check)', url: 'https://www.bradley.edu/wp-content/uploads/Sample-Loan-Repayment-Schedule-11-25.pdf' },
  ],
  assumptions: [
    'The interest rate is fixed (all federal Direct Loans made since 2006 have fixed rates); for several loans enter the total balance and the weighted average rate.',
    'Interest is charged monthly at the yearly rate divided by 12 and nothing is added to the balance after repayment starts.',
    'Federal fixed plans require at least $50 a month, so the payment is never less than $50.',
    'Income-driven plans such as the Repayment Assistance Plan (RAP) and IBR, forgiveness, deferment and forbearance are not modelled.',
  ],
  method: [
    'Standard plan: the balance is repaid in 120 equal monthly payments (10 years).',
    'Tiered Standard plan (loans made on or after July 1, 2026): 10 years under $25,000, 15 years from $25,000, 20 years from $50,000 and 25 years from $100,000 of total balance.',
    'Monthly payment = balance x r / (1 - (1 + r) to the power of minus the number of months), with r = yearly rate / 12, and at least $50.',
    'Extra payments go to the balance each month, which shortens the loan; interest saved and months saved compare with no extra payments.',
  ],
  faq: [
    { q: 'Which standard plan applies to me?', a: 'If you have any federal Direct Loan made on or after July 1, 2026, the fixed-payment option is the Tiered Standard plan, with a term of 10 to 25 years depending on your total balance. If all your loans were made before then, the Standard plan repays them over 10 years.' },
    { q: 'Does this work for private student loans?', a: 'Yes. Choose a custom term and enter your rate. Private loans with variable rates will change over time, so treat the result as a snapshot at today\'s rate.' },
    { q: 'Why are income-driven plans not included?', a: 'Payments under income-driven plans depend on your income, family size and the plan rules each year, not just the loan. Use the Loan Simulator on studentaid.gov for those plans.' },
    { q: 'Is it worth paying extra?', a: 'Extra payments cut the balance that interest is charged on, so they shorten the loan and save interest. Ask your servicer to apply the extra to principal and not to advance your due date.' },
  ],
  guide: 'Most federal student loans enter repayment six months after you leave school. On a fixed plan you pay the same amount every month until the loan is gone, and this calculator shows that payment, the total interest, and the month you will make your last payment.\n\nThe rules changed in 2026. For borrowers who receive a Direct Loan on or after July 1, 2026, the only fixed-payment option is the Tiered Standard plan, whose term depends on how much you owe: 10 years for balances under $25,000, 15 years from $25,000, 20 years from $50,000 and 25 years from $100,000. Older loans can still use the 10-year Standard plan. Both require at least $50 a month. Longer terms lower the payment but add a lot of interest.\n\nYou can also enter a custom term, which suits private student loans and refinanced loans. Add an extra monthly amount to see how much sooner you would finish and how much interest you would save.\n\nIncome-driven plans, such as the new Repayment Assistance Plan, set your payment from your income instead of your balance, and can forgive what is left after many years. They are not modelled here; the official Loan Simulator on studentaid.gov covers them. Results here are estimates: your servicer may round payments and some loans add unpaid interest when repayment begins.',
};

export const INPUTS = [
  { id: 'balance', label: 'Loan balance', type: 'money', default: 30000, min: 0, step: 500, main: true },
  { id: 'rate', label: 'Interest rate', type: 'percent', default: 6.5, min: 0, max: 20, step: 0.01, help: 'For several loans, use the weighted average rate.' },
  { id: 'plan', label: 'Repayment plan', type: 'select', default: 'standard', options: [
    { value: 'standard', label: 'Standard plan: 10 years (loans before July 1, 2026)' },
    { value: 'tiered', label: 'Tiered Standard plan: 10 to 25 years by balance (loans from July 1, 2026)' },
    { value: 'custom', label: 'Custom term (private or refinanced loans)' }] },
  { id: 'termYears', label: 'Custom term (years)', type: 'number', default: 10, min: 1, max: 30, step: 1, help: 'Used only with the custom term plan.' },
  { id: 'extra', label: 'Extra payment each month', type: 'money', default: 0, min: 0, step: 25 },
  { id: 'startMonth', label: 'First payment month', type: 'select', default: '1', options: MONTHS.map((m, k) => ({ value: String(k + 1), label: m })), advanced: true },
  { id: 'startYear', label: 'First payment year', type: 'number', default: 2027, min: 2000, max: 2100, step: 1, advanced: true },
];

export function calculate(v) {
  const P = Math.max(0, num(v.balance));
  const r = Math.max(0, num(v.rate)) / 100;
  const i = r / 12;
  const plan = ['standard', 'tiered', 'custom'].includes(v.plan) ? v.plan : 'standard';
  const years = plan === 'standard' ? 10 : plan === 'tiered' ? tieredYears(P) : Math.min(30, Math.max(1, Math.round(num(v.termYears) || 10)));
  const n = years * 12;
  const formula = payment(P, i, n);
  const pay = P > 0 ? Math.min(Math.max(formula, MIN_PAYMENT), P * (1 + i)) : 0;
  const extra = Math.max(0, num(v.extra));
  const base = run(P, i, pay, 0);
  const plan2 = extra > 0 ? run(P, i, pay, extra) : base;
  const sm = Math.min(12, Math.max(1, Math.round(num(v.startMonth)) || 1));
  const sy = Math.round(num(v.startYear)) || 2027;
  const dateOf = (k) => { const t = sy * 12 + (sm - 1) + (k - 1); return `${MONTHS[t % 12]} ${Math.floor(t / 12)}`; };
  const notes = [];
  if (P > 0 && formula < MIN_PAYMENT) notes.push(`The formula gives ${fmt(formula)} a month, but federal fixed plans require at least $50, so the loan is paid off in ${ym(base.months)} instead of ${years} years.`);
  if (plan === 'tiered') notes.push(`With a total balance of ${fmt(P)}, the Tiered Standard plan term is ${years} years.`);
  if (plan !== 'custom') notes.push('Income-driven plans (such as RAP or IBR) and forgiveness are not included; see the Loan Simulator on studentaid.gov for those.');
  if (extra > 0) notes.push(`Without the extra ${fmt(extra)} a month you would finish in ${dateOf(base.months)}.`);
  const lines = [
    { id: 'payment', label: 'Monthly payment', amount: pay, kind: 'info' },
    { id: 'term', label: 'Repayment term', amount: years, kind: 'info', unit: 'years' },
    { id: 'principal', label: 'Balance repaid', amount: P, kind: 'other' },
    { id: 'interest', label: extra > 0 ? 'Total interest (with extra payments)' : 'Total interest', amount: plan2.interest, kind: 'loan' },
    { id: 'total', label: 'Total paid', amount: P + plan2.interest, kind: 'info' },
    { id: 'months', label: 'Number of payments', amount: plan2.months, kind: 'info', unit: 'payments' },
  ];
  if (extra > 0) {
    lines.push({ id: 'interest_saved', label: 'Interest saved by paying extra', amount: base.interest - plan2.interest, kind: 'info' });
    lines.push({ id: 'months_saved', label: 'Paid off sooner by', amount: base.months - plan2.months, kind: 'info', unit: 'months' });
  }
  const rows = plan2.years.map(([y, it, pr, b]) => [String(y), fmt(it), fmt(pr), fmt(b)]);
  return {
    headline: { label: `Monthly payment · paid off ${P > 0 ? dateOf(plan2.months) : ''}`.trim(), amount: pay },
    currency: 'USD',
    gross: P > 0 ? P + plan2.interest : null,
    lines,
    summary: P > 0
      ? `You pay ${fmt(pay)}${extra > 0 ? ` plus ${fmt(extra)} extra` : ''} a month and make your last payment in ${dateOf(plan2.months)}, after ${ym(plan2.months)}, paying ${fmt(plan2.interest)} in interest.`
      : 'Enter your loan balance to see your payment.',
    notes,
    table: rows.length && rows.length <= 60 ? { title: 'Repayment by year', columns: ['Loan year', 'Interest', 'Principal', 'Balance left'], rows } : undefined,
    payoffMonths: plan2.months,
  };
}
