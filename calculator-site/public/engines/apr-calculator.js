// APR calculator: the true annual percentage rate of a loan with fees, worked out with the actuarial method of
// US Regulation Z, Appendix J (12 CFR 1026), solved by iteration. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const payment = (P, i, n) => (n <= 0 ? 0 : i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n)));

/**
 * Appendix J general equation (b)(8): present value of advances = present value of payments, each cash flow discounted by
 * (1 + f*i) * (1 + i)^t, where t is the whole number of unit-periods and f the fraction of a unit-period from the zero point.
 * flows: [{ amount, time }] with time in unit-periods (advances positive amount, payments negative). Returns i per unit-period.
 */
export function solveUnitRate(flows) {
  const pv = (i) => flows.reduce((s, c) => { const t = Math.floor(c.time + 1e-12); const f = c.time - t; return s + c.amount / ((1 + f * i) * Math.pow(1 + i, t)); }, 0);
  // pv is (advances - payments) discounted. Scan upward from i = 0 for the first sign change, then bisect.
  const f0 = pv(0);
  if (f0 === 0) return 0;
  let lo = 0, flo = f0, hi = NaN;
  for (let x = 1e-4; x <= 50; x *= 1.25) { const fx = pv(x); if (fx * f0 <= 0) { hi = x; break; } lo = x; flo = fx; }
  if (!Number.isFinite(hi)) return NaN;
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2; const fm = pv(mid);
    if (fm === 0 || (hi - lo) < 1e-16) return mid;
    if (fm * flo > 0) { lo = mid; flo = fm; } else { hi = mid; }
  }
  return (lo + hi) / 2;
}
/** APR (as a fraction) for a regular loan: amount financed af, n payments of pmt, first payment one unit-period after the advance. */
export function regularApr(af, pmt, n, w = 12, firstTime = 1) {
  if (!(af > 0) || !(n > 0) || !(pmt > 0)) return NaN;
  const flows = [{ amount: af, time: 0 }];
  for (let k = 0; k < n; k++) flows.push({ amount: -pmt, time: firstTime + k });
  return solveUnitRate(flows) * w;
}

export const META = {
  id: 'apr-calculator',
  category: 'mortgages-and-loans',
  title: 'APR Calculator: True Cost of a Loan with Fees',
  short: 'APR calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find the real APR of a loan once fees are included, using the US Regulation Z actuarial method, whether the fees are paid upfront or added to the loan.',
  checked: '2026-12-31',
  sources: [
    { label: 'CFPB: Regulation Z, Appendix J, Annual percentage rate computations for closed-end credit (actuarial method)', url: 'https://www.consumerfinance.gov/rules-policy/regulations/1026/2026-04-08/j/' },
    { label: 'Cornell LII: 12 CFR Appendix J to Part 1026 (text of the examples)', url: 'https://www.law.cornell.edu/cfr/text/12/appendix-J_to_part_1026' },
    { label: 'Calculator.net: APR Calculator (independent check)', url: 'https://www.calculator.net/apr-calculator.html' },
  ],
  assumptions: [
    'Payments are monthly and equal, with the first payment one month after the loan starts.',
    'Fees paid upfront (for example an origination fee or points) are prepaid finance charges: they reduce the amount financed but you still repay the full loan.',
    'Fees added to the loan are borrowed too: the payment is worked out on the loan amount plus those fees, and interest is charged on them.',
    'Only fees that are finance charges should be entered; costs you would pay in a cash deal, such as some title or appraisal fees on a mortgage, are left out of the APR under Regulation Z.',
  ],
  method: [
    'The monthly payment is worked out on the amount you repay (loan amount plus any fees added to the loan) at the stated interest rate.',
    'The amount financed is the loan amount minus fees paid upfront.',
    'Following Regulation Z Appendix J, the APR is the rate at which the payments, discounted month by month, add up exactly to the amount financed; it is found by repeated trial (iteration) to well under 0.001%.',
    'The APR is the monthly rate found that way multiplied by 12, and the finance charge is all payments minus the amount financed.',
  ],
  faq: [
    { q: 'What is the difference between the interest rate and the APR?', a: 'The interest rate is what the lender charges on the balance. The APR also spreads fees such as origination fees or points over the life of the loan, so it shows the yearly cost of the credit in one number. With no fees the two are the same.' },
    { q: 'Why does a short loan with fees have such a high APR?', a: 'Fees are spread over the time you borrow. A $300 fee on a 30-year mortgage barely moves the APR, but the same fee on a one-year loan raises it a lot, because you pay it for only 12 months of borrowing.' },
    { q: 'Is it better to pay fees upfront or roll them into the loan?', a: 'Rolling fees in means you pay interest on them, so the total cost is higher, but the APR is about the same either way because it measures cost per dollar actually received. Compare total cost as well as APR.' },
    { q: 'How accurate must a lender APR be?', a: 'Under Regulation Z a disclosed APR on a regular loan is treated as accurate if it is within one eighth of a percentage point of the true figure. This calculator solves to well under that.' },
  ],
  guide: 'The annual percentage rate (APR) is the yearly cost of a loan including fees, expressed as a single rate. In the United States, the Truth in Lending Act and Regulation Z require lenders to disclose it, worked out with the actuarial method set out in Appendix J of the regulation. Other countries have similar measures, such as the representative APR in the UK and the comparison rate in Australia, so the idea carries over.\n\nThe calculation asks one question: given the amount you actually receive and the payments you must make, what interest rate links the two? If a lender charges a $2,500 fee on a $100,000 loan, you effectively get $97,500 but repay as if you borrowed $100,000, so the APR is higher than the 6% note rate. There is no simple formula for this rate, so it is found by trial, narrowing in until the discounted payments equal the amount financed.\n\nEnter fees paid at the start separately from fees added to the loan. Fees you pay upfront reduce the amount financed. Fees added to the loan raise the payment, because you borrow them and pay interest on them. Either way, the APR rises above the note rate, most of all on short loans.\n\nUse the APR to compare offers for the same amount and term. Check the total cost too: a lower APR on a longer loan can still mean paying more in total.',
};

export const INPUTS = [
  { id: 'amount', label: 'Loan amount', type: 'money', default: 100000, min: 0, step: 1000, main: true },
  { id: 'rate', label: 'Interest rate (note rate)', type: 'percent', default: 6, min: 0, max: 100, step: 0.05 },
  { id: 'termYears', label: 'Loan term (years)', type: 'number', default: 10, min: 0, max: 40, step: 1 },
  { id: 'termMonths', label: 'Plus months', type: 'number', default: 0, min: 0, max: 11, step: 1 },
  { id: 'feesUpfront', label: 'Fees paid upfront', type: 'money', default: 2500, min: 0, step: 50, help: 'Origination fee, points and other finance charges you pay at the start.' },
  { id: 'feesFinanced', label: 'Fees added to the loan', type: 'money', default: 0, min: 0, step: 50, help: 'Finance charges that are borrowed along with the loan.' },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const amount = Math.max(0, num(v.amount));
  const r = Math.max(0, num(v.rate)) / 100;
  const n = Math.round(Math.max(0, num(v.termYears)) * 12 + Math.min(11, Math.max(0, num(v.termMonths))));
  const up = Math.max(0, num(v.feesUpfront));
  const fin = Math.max(0, num(v.feesFinanced));
  const principal = amount + fin;
  const pay = payment(principal, r / 12, n);
  const af = amount - up;
  const total = pay * n;
  const apr = af > 0 && n > 0 && total > af ? regularApr(af, pay, n) : (af > 0 && n > 0 ? 0 : NaN);
  const aprPct = Number.isFinite(apr) ? apr * 100 : 0;
  const financeCharge = total - af;
  const interest = total - principal;
  const notes = [];
  if (!(af > 0)) notes.push('Fees paid upfront are as large as the loan, so there is no amount financed to work out an APR on.');
  if (n === 0) notes.push('Enter a loan term to see the APR.');
  if (Number.isFinite(apr) && aprPct - r * 100 > 0.125) notes.push(`Fees add ${(aprPct - r * 100).toFixed(3)} percentage points to the ${+(r * 100).toFixed(4)}% interest rate.`);
  const aprTxt = `${aprPct.toFixed(3)}%`;
  return {
    headline: { label: 'APR (annual percentage rate)', amount: pay, display: { amount: apr * 100, unit: '%', digits: 3 } },
    currency: cur,
    gross: total + up > 0 ? total + up : null,
    lines: [
      { id: 'apr', label: 'Annual percentage rate (APR)', amount: +aprPct.toFixed(3), kind: 'info', unit: '%' },
      { id: 'payment', label: 'Monthly payment', amount: pay, kind: 'info' },
      { id: 'amount_financed', label: 'Amount financed', amount: Math.max(0, af), kind: 'info' },
      { id: 'principal', label: 'Principal repaid', amount: principal, kind: 'other' },
      { id: 'interest', label: 'Interest', amount: interest, kind: 'loan' },
      { id: 'fees_upfront', label: 'Fees paid upfront', amount: up, kind: 'other' },
      { id: 'finance_charge', label: 'Finance charge (interest + all fees)', amount: financeCharge, kind: 'info' },
      { id: 'total', label: `Total of ${n} payments`, amount: total, kind: 'info' },
    ],
    summary: Number.isFinite(apr) && n > 0
      ? `With fees, the real APR is ${aprTxt} against a ${+(r * 100).toFixed(4)}% interest rate; you pay ${fmt(pay, cur)} a month and ${fmt(financeCharge, cur)} in interest and fees.`
      : 'Enter the loan amount, term and fees to see the APR.',
    notes,
    apr,
  };
}
