// UK student loan repayment calculator, 2026/27 thresholds.
import { UK_2026, gbp } from './uk-take-home-pay-calculator.js';

const SL = UK_2026.studentLoan;
const pos = (x) => (x > 0 ? x : 0);

// Interest rates and write-off terms read from GOV.UK on 2026-12-31 (see META.sources).
export const SL_TERMS = {
  plan1: { interest: 0.041, writeOffYears: 25, label: 'Plan 1' },
  plan2: { interest: null, writeOffYears: 30, label: 'Plan 2' }, // income-linked, see plan2Interest()
  plan4: { interest: 0.041, writeOffYears: 30, label: 'Plan 4' },
  plan5: { interest: 0.041, writeOffYears: 40, label: 'Plan 5' },
  postgrad: { interest: 0.06, writeOffYears: 30, label: 'Postgraduate Loan' },
  plan2Lower: 29385, plan2Upper: 52885, plan2Base: 0.041, plan2Max: 0.06,
};

/** Plan 2 interest after leaving study: 4.1% up to £29,385, rising to 6% at £52,885 (GOV.UK, 2026/27). */
export function plan2Interest(income) {
  const t = SL_TERMS;
  if (income <= t.plan2Lower) return t.plan2Base;
  if (income >= t.plan2Upper) return t.plan2Max;
  return t.plan2Base + (t.plan2Max - t.plan2Base) * (income - t.plan2Lower) / (t.plan2Upper - t.plan2Lower);
}

/** Annual repayments. With Plan 1 and Plan 2 you repay 9% above the Plan 1 threshold; the slice between the
 * two thresholds goes to Plan 1 and the rest to Plan 2 (GOV.UK worked example). */
export function annualRepayments(income, plan, postgrad) {
  const out = { plan1: 0, plan2: 0, plan4: 0, plan5: 0, postgrad: 0 };
  if (plan === 'plan1_2') {
    out.plan1 = 0.09 * pos(Math.min(income, SL.plan2.threshold) - SL.plan1.threshold);
    out.plan2 = 0.09 * pos(income - SL.plan2.threshold);
  } else if (SL[plan] && plan !== 'postgrad') {
    out[plan] = SL[plan].rate * pos(income - SL[plan].threshold);
  }
  if (postgrad) out.postgrad = SL.postgrad.rate * pos(income - SL.postgrad.threshold);
  return out;
}

/** Month-by-month projection from April 2026 with income, thresholds and interest held flat.
 * Returns { months, repaid, interest, cleared, remaining }. */
export function project(balance, annualRepayment, rate, maxMonths) {
  let b = pos(balance);
  let repaid = 0;
  let interest = 0;
  let m = 0;
  const pay = annualRepayment / 12;
  while (b > 0.005 && m < maxMonths) {
    const i = b * rate / 12;
    interest += i;
    b += i;
    const p = Math.min(pay, b);
    b -= p;
    repaid += p;
    m += 1;
  }
  return { months: m, repaid, interest, cleared: b <= 0.005, remaining: b };
}

export const META = {
  id: 'uk-student-loan-repayment-calculator',
  title: 'UK Student Loan Repayment Calculator 2026/27',
  short: 'Student loan repayments',
  country: 'UK',
  lang: 'en',
  currency: 'GBP',
  year: '2026/27',
  periods: ['year', 'month', 'week'],
  description: 'Work out 2026/27 student loan repayments for Plan 1, 2, 4, 5 and Postgraduate Loans, and estimate when your loan is repaid or written off.',
  checked: '2026-12-31',
  sources: [
    { label: 'GOV.UK: Rates and thresholds for employers 2026 to 2027', url: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027' },
    { label: 'GOV.UK: Repaying your student loan – what you pay', url: 'https://www.gov.uk/repaying-your-student-loan/what-you-pay' },
    { label: 'GOV.UK: When your student loan gets written off or cancelled', url: 'https://www.gov.uk/repaying-your-student-loan/when-your-student-loan-gets-written-off-or-cancelled' },
    { label: 'GOV.UK: Interest rate cap introduced to protect Plan 2 borrowers', url: 'https://www.gov.uk/government/news/interest-rate-cap-introduced-to-protect-plan-2-borrowers' },
  ],
  assumptions: [
    'Repayments are worked out on annual pay before tax (after any salary sacrifice) from one job; payroll works each pay period and rounds deductions down to whole pounds.',
    'The payoff estimate starts in April 2026 and keeps your income, the repayment thresholds and the interest rate the same every year, so it is a rough guide, not a forecast.',
    'Interest is added monthly at one twelfth of the yearly rate; the real loan adds it daily.',
    'Default interest rates are those GOV.UK shows for 2026/27: 4.1% for Plans 1, 4 and 5, 6% for Postgraduate Loans and, for Plan 2, 4.1% rising to 6% between £29,385 and £52,885 of income.',
    'The same first repayment year is used for an undergraduate and a Postgraduate Loan; change it to check each loan separately if they differ.',
    'Plan 1 loans first paid before 1 September 2006 and older Plan 4 loans are written off at age 65 instead; this is not modelled.',
  ],
  method: [
    'Plans 1, 2, 4 and 5 take 9% of income above £26,900, £29,385, £33,795 and £25,000 a year respectively.',
    'A Postgraduate Loan takes 6% of income above £21,000, on top of any undergraduate plan.',
    'With Plan 1 and Plan 2 together you repay 9% above the Plan 1 threshold, split between the two plans.',
    'For the payoff estimate, interest is added to the balance each month and the monthly repayment is taken off until the balance is cleared or the write-off date is reached.',
    'Write-off is 25 years after the April you were first due to repay for Plan 1, 30 years for Plans 2 and 4 and Postgraduate Loans, and 40 years for Plan 5.',
  ],
  faq: [
    { q: 'How much is my student loan repayment on £35,000?', a: 'On Plan 2 it is 9% of £5,615 (the amount over £29,385), about £505 a year or £42 a month. On Plan 1 it is £729 a year.' },
    { q: 'What are the 2026/27 repayment thresholds?', a: 'Plan 1 £26,900, Plan 2 £29,385, Plan 4 £33,795, Plan 5 £25,000 and Postgraduate Loan £21,000 a year.' },
    { q: 'Will my student loan be written off?', a: 'Yes, if not repaid first: after 25 years for Plan 1 (post-2006 loans), 30 years for Plan 2, Plan 4 and Postgraduate Loans, and 40 years for Plan 5, counted from the April you first had to repay.' },
    { q: 'What is the Plan 2 interest rate?', a: 'GOV.UK shows 4.1% if you earn £29,385 or less, rising on a sliding scale to 6% at £52,885 or more. A 6% cap applies from 1 September 2026.' },
  ],
  guide:
    'Student loan repayments in the UK depend on your income, not on how much you borrowed. Your employer takes them through payroll once you earn above your plan threshold. For 2026/27 the yearly thresholds are £26,900 for Plan 1, £29,385 for Plan 2, £33,795 for Plan 4 (Scottish loans) and £25,000 for Plan 5. You repay 9% of everything above the threshold. A Postgraduate Loan takes another 6% of income above £21,000, so someone with both pays 15% on income above the higher threshold.\n\n' +
    'If you earn below the threshold, nothing is taken, but interest still builds up. Interest is set each academic year. For 2026/27 GOV.UK shows 4.1% for Plans 1, 4 and 5 and 6% for Postgraduate Loans, while Plan 2 interest depends on income, from 4.1% up to a 6% cap. Any balance left is written off after a set time, so many Plan 2 and Plan 5 borrowers will never repay in full, and paying extra early only makes sense if you expect to clear the loan.\n\n' +
    'Enter your balance and the year you were first due to repay to see a rough payoff or write-off estimate. It keeps your income and the rules unchanged, so treat it as a guide. Your official balance and the date you started repaying are in your Student Loans Company online account.',
};

export const INPUTS = [
  { id: 'income', label: 'Annual income before tax', type: 'money', default: 35000, min: 0, step: 500, main: true },
  { id: 'plan', label: 'Repayment plan', type: 'select', default: 'plan2', options: [
    { value: 'none', label: 'No undergraduate loan' },
    { value: 'plan1', label: 'Plan 1' },
    { value: 'plan2', label: 'Plan 2' },
    { value: 'plan4', label: 'Plan 4 (Scotland)' },
    { value: 'plan5', label: 'Plan 5' },
    { value: 'plan1_2', label: 'Plan 1 and Plan 2' },
  ] },
  { id: 'postgrad', label: 'Postgraduate Loan', type: 'checkbox', default: false },
  { id: 'balance', label: 'Undergraduate loan balance (optional)', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'For the payoff estimate. Not used for Plan 1 and Plan 2 together.' },
  { id: 'pgBalance', label: 'Postgraduate Loan balance (optional)', type: 'money', default: 0, min: 0, step: 500, advanced: true },
  { id: 'interest', label: 'Interest rate (0 = GOV.UK rate for your plan)', type: 'percent', default: 0, min: 0, max: 20, step: 0.1, advanced: true },
  { id: 'firstYear', label: 'Year you were first due to repay (April)', type: 'number', default: 2022, min: 1990, max: 2035, step: 1, advanced: true },
];

export function calculate(v) {
  const income = pos(Number(v.income) || 0);
  const plan = v.plan || 'none';
  const rep = annualRepayments(income, plan, !!v.postgrad);
  const lines = [];
  const labels = { plan1: 'Plan 1 repayment', plan2: 'Plan 2 repayment', plan4: 'Plan 4 repayment', plan5: 'Plan 5 repayment', postgrad: 'Postgraduate Loan repayment' };
  for (const k of ['plan1', 'plan2', 'plan4', 'plan5', 'postgrad']) {
    if ((k === plan) || (plan === 'plan1_2' && (k === 'plan1' || k === 'plan2')) || (k === 'postgrad' && v.postgrad)) {
      lines.push({ id: k, label: labels[k], amount: rep[k], kind: 'loan' });
    }
  }
  const total = rep.plan1 + rep.plan2 + rep.plan4 + rep.plan5 + rep.postgrad;
  const notes = [];
  const firstYear = Math.round(Number(v.firstYear) || 2022);
  const startYear = 2026; // projection starts April 2026
  const userRate = pos(Number(v.interest) || 0) / 100;

  const doProjection = (balance, key, annual, label) => {
    if (!(balance > 0)) return;
    const terms = SL_TERMS[key];
    const rate = userRate > 0 ? userRate : key === 'plan2' ? plan2Interest(income) : terms.interest;
    const writeOffYear = firstYear + terms.writeOffYears;
    const monthsLeft = Math.max(0, (writeOffYear - startYear) * 12);
    const p = project(balance, annual, rate, monthsLeft);
    notes.push(`${label}: interest rate used ${(rate * 100).toFixed(2).replace(/\.?0+$/, '')}% a year.`);
    if (p.cleared) {
      const years = p.months / 12;
      lines.push({ id: `${key}_total`, label: `${label}: total you would repay`, amount: p.repaid, kind: 'info' });
      notes.push(`${label}: at this income you would clear ${gbp(balance)} in about ${years.toFixed(1)} years (around ${startYear + Math.ceil(years)}), repaying ${gbp(p.repaid)} including ${gbp(p.interest)} interest.`);
    } else {
      lines.push({ id: `${key}_total`, label: `${label}: total repaid before write-off`, amount: p.repaid, kind: 'info' });
      lines.push({ id: `${key}_written_off`, label: `${label}: balance written off`, amount: p.remaining, kind: 'info' });
      notes.push(monthsLeft === 0
        ? `${label}: with a first repayment year of ${firstYear}, the write-off date (April ${writeOffYear}) has already passed.`
        : `${label}: at this income the loan would not be repaid; about ${gbp(p.remaining)} would be written off in April ${writeOffYear}, after you repay ${gbp(p.repaid)}.`);
    }
  };
  if (plan !== 'plan1_2' && plan !== 'none') doProjection(Number(v.balance), plan, rep[plan], SL_TERMS[plan].label);
  if (plan === 'plan1_2' && Number(v.balance) > 0) notes.push('The payoff estimate is not available for Plan 1 and Plan 2 together.');
  if (v.postgrad) doProjection(Number(v.pgBalance), 'postgrad', rep.postgrad, 'Postgraduate Loan');

  if (total === 0 && (plan !== 'none' || v.postgrad)) notes.push('Your income is below the repayment threshold, so nothing is taken, but interest is still added.');
  notes.push('Payroll works out repayments for each pay period and rounds them down to whole pounds, so payslips can be slightly lower.');

  return {
    headline: { label: 'Student loan repayments', amount: total },
    gross: income,
    lines,
    summary: total > 0
      ? `You repay ${gbp(total)} a year (about ${gbp(total / 12)} a month) towards your student loans in 2026/27.`
      : 'You repay nothing in 2026/27 because your income is below the threshold.',
    notes,
  };
}
