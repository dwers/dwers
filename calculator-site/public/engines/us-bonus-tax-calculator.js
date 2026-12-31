// US bonus tax calculator: federal withholding on a bonus (supplemental wages) by the flat-rate method
// (22%, 37% above $1 million) or the aggregate method, plus Social Security, Medicare and a state estimate.
import * as US_STATES from './us-states.js';
import { FEDERAL_SOURCES as S, FEDERAL_CHECKED, FILING_OPTIONS, yearData, withholdingPerPeriod, ficaEmployee, RATES, usd, pct } from './us-federal.js';

const { STATES, stateTax } = US_STATES;
const FREQ = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };
const AGG_SOURCE = { label: 'OPM: Withholding on supplemental wages under the aggregate (regular) method, citing IRS rules', url: 'https://www.opm.gov/frequently-asked-questions/pay-and-leave-faq/student-loan-repayment/how-does-an-agency-calculate-the-amount-of-employment-tax-withholding-due-on-supplemental-wages-such-as-the-loan-repayment-under-the-regular-method/' };

export const META = {
  id: 'us-bonus-tax-calculator',
  title: 'Bonus Tax Calculator 2027 (Flat 22% vs Aggregate)',
  short: 'Bonus tax',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'See how much of a bonus you keep after federal withholding (flat 22% or aggregate method), Social Security, Medicare and state tax, for 2027 or 2026.',
  checked: FEDERAL_CHECKED,
  sources: [S.p15, S.p15t2027, S.p15t2026, S.ssa, S.addlMedicare, AGG_SOURCE],
  assumptions: [
    'Federal withholding on a bonus is an advance payment, not your final tax; your return decides the real tax on it.',
    'Flat method: 22% of the bonus, and a mandatory 37% on supplemental wages above $1 million in the calendar year.',
    'Aggregate method: the bonus is added to one regular paycheck and withholding is worked out with the IRS Pub 15-T percentage method on the total, minus the withholding on the regular paycheck alone; the W-4 is assumed to have no Step 2, 3 or 4 entries.',
    'Your regular salary for the year is counted first toward the Social Security wage base and the $200,000 Additional Medicare withholding threshold.',
    'The state figure is the extra state income tax on a full year with the bonus compared with a year without it. Many states withhold bonuses at their own flat supplemental rate, so the amount taken from the check can differ.',
  ],
  method: [
    'Flat method: federal withholding = 22% of the bonus (37% of any part that takes your supplemental wages for the year above $1,000,000).',
    'Aggregate method: per-period pay = salary / pay periods; withholding = Pub 15-T withholding on (per-period pay + bonus) - withholding on per-period pay.',
    'Social Security = 6.2% of the part of the bonus that falls under the wage base left after your salary ($192,300 in 2027, $184,500 in 2026).',
    'Medicare = 1.45% of the bonus, plus 0.9% on the part of your yearly wages above $200,000 that comes from the bonus.',
    'Take-home bonus = bonus - federal withholding - Social Security - Medicare - state estimate.',
  ],
  faq: [
    { q: 'Why is my bonus taxed at 22%?', a: 'Most employers withhold a flat 22% federal rate on bonuses paid separately from regular pay. That is a withholding rate, not a special tax; at filing the bonus is taxed like any other wages.' },
    { q: 'Is the flat or the aggregate method better?', a: 'Neither changes your final tax. The aggregate method often withholds more on a large bonus because it treats the combined paycheck as if you earned that much every period.' },
    { q: 'What if my bonuses are over $1 million?', a: 'Supplemental wages above $1 million in a calendar year must have federal tax withheld at 37%, whatever method the employer otherwise uses.' },
    { q: 'Do Social Security and Medicare apply to bonuses?', a: 'Yes. A bonus is wages, so 6.2% Social Security (until the yearly wage base) and 1.45% Medicare are withheld as usual.' },
  ],
  guide: 'The IRS calls bonuses, commissions and similar one-off payments supplemental wages, and Publication 15 gives employers two ways to withhold federal income tax on them. If the bonus is paid separately and the employer has withheld income tax from your regular pay, it can simply withhold a flat 22%. Once supplemental wages for the year pass $1 million, 37% is mandatory on the excess. Otherwise the employer uses the aggregate method: it adds the bonus to a regular paycheck, works out withholding on the total as if it were normal pay, and subtracts what it would have withheld on the regular paycheck alone.\n\nThe aggregate method usually withholds more on a big bonus, because the payroll tables assume that one large paycheck is what you earn every pay period, pushing part of it into higher brackets. None of this changes your actual tax. At filing, the bonus is simply added to your wages, so if too much was withheld you get it back as a refund, and if your true bracket is above 22% you may owe more.\n\nSocial Security and Medicare are withheld from bonuses too. Social Security stops once your total wages for the year reach the wage base ($192,300 for 2027), so a bonus paid late in the year to a high earner may have none. State treatment varies widely: some states have no income tax, and many others use their own flat rate for bonuses.',
};

export const INPUTS = [
  { id: 'bonus', label: 'Bonus amount', type: 'money', default: 5000, min: 0, step: 500, main: true },
  { id: 'method', label: 'Withholding method', type: 'select', default: 'flat', options: [{ value: 'flat', label: 'Flat 22% (paid separately)' }, { value: 'aggregate', label: 'Aggregate (added to a paycheck)' }] },
  { id: 'salary', label: 'Regular annual salary', type: 'money', default: 70000, min: 0, step: 1000 },
  { id: 'frequency', label: 'Pay frequency', type: 'select', default: 'biweekly', options: [
    { value: 'weekly', label: 'Weekly' }, { value: 'biweekly', label: 'Every two weeks' }, { value: 'semimonthly', label: 'Twice a month' }, { value: 'monthly', label: 'Monthly' }] },
  { id: 'filing', label: 'Filing status (W-4)', type: 'select', default: 'single', options: FILING_OPTIONS },
  { id: 'state', label: 'State', type: 'select', default: 'TX', options: STATES.map((s) => ({ value: s.code, label: s.name })) },
  { id: 'year', label: 'Tax year', type: 'select', default: '2027', options: [{ value: '2027', label: '2027' }, { value: '2026', label: '2026' }] },
  { id: 'priorSupplemental', label: 'Other bonuses already paid this year', type: 'money', default: 0, min: 0, step: 1000, advanced: true, help: 'Counts toward the $1 million mandatory 37% threshold.' },
];

export function calculate(v) {
  const year = yearData(v.year).year;
  const filing = v.filing || 'single';
  const bonus = Math.max(0, Number(v.bonus) || 0);
  const salary = Math.max(0, Number(v.salary) || 0);
  const periods = FREQ[v.frequency] || 26;
  const prior = Math.max(0, Number(v.priorSupplemental) || 0);
  const underMillion = Math.min(bonus, Math.max(0, RATES.supplementalMillion - prior));
  const overMillion = bonus - underMillion;

  let fed;
  if (v.method === 'aggregate') {
    const reg = salary / periods;
    fed = withholdingPerPeriod({ periodWages: reg + underMillion, periods, filing, year }) - withholdingPerPeriod({ periodWages: reg, periods, filing, year });
  } else {
    fed = underMillion * RATES.supplementalFlat;
  }
  fed += overMillion * RATES.supplementalOver1M;

  const fica = ficaEmployee(bonus, year, { priorWages: salary + prior });
  let stateAmt = 0, stateNote = null, stateNotes = [];
  const code = v.state || 'TX';
  const supp = typeof US_STATES.supplementalRate === 'function' ? US_STATES.supplementalRate({ state: code, year }) : null;
  const without = stateTax({ state: code, year, filing, wages: salary + prior, pretax: 0 }) || { incomeTax: 0, lines: [] };
  const withB = stateTax({ state: code, year, filing, wages: salary + prior + bonus, pretax: 0 }) || { incomeTax: 0, lines: [] };
  const extraLines = (withB.lines || []).reduce((a, l) => a + (l.kind !== 'info' ? l.amount : 0), 0) - (without.lines || []).reduce((a, l) => a + (l.kind !== 'info' ? l.amount : 0), 0);
  if (typeof supp === 'number' && supp >= 0) {
    stateAmt = bonus * supp;
    stateNote = `State withholding uses the state's flat supplemental rate of ${pct(supp, 2)}.`;
  } else {
    stateAmt = Math.max(0, (withB.incomeTax || 0) - (without.incomeTax || 0));
    if (stateAmt > 0) stateNote = 'The state figure is the extra state income tax for the year; your employer may withhold at the state\'s flat bonus rate instead.';
  }
  stateNotes = withB.notes || [];
  const stateOther = Math.max(0, extraLines);

  const lines = [
    { id: 'federal_withholding', label: v.method === 'aggregate' ? 'Federal withholding (aggregate method)' : 'Federal withholding (flat 22%)', amount: fed, kind: 'tax' },
    { id: 'social_security', label: 'Social Security (6.2%)', amount: fica.ss, kind: 'social' },
    { id: 'medicare', label: 'Medicare (1.45%)', amount: fica.medicare, kind: 'social' },
  ];
  if (fica.addlMedicare > 0) lines.push({ id: 'additional_medicare', label: 'Additional Medicare (0.9%)', amount: fica.addlMedicare, kind: 'social' });
  if (stateAmt > 0) lines.push({ id: 'state_tax', label: 'State income tax (estimate)', amount: stateAmt, kind: 'tax' });
  if (stateOther > 0) lines.push({ id: 'state_payroll', label: 'State payroll items (disability, family leave)', amount: stateOther, kind: 'social' });

  const total = fed + fica.ss + fica.medicare + fica.addlMedicare + stateAmt + stateOther;
  const keep = bonus - total;
  const notes = [];
  if (overMillion > 0) notes.push(`${usd(overMillion)} of this bonus is above $1 million of supplemental wages for the year and is withheld at the mandatory 37%.`);
  if (stateNote) notes.push(stateNote);
  notes.push(...stateNotes);
  notes.push('Withholding is not your final tax: at filing the bonus is taxed with your other wages, so you may get some back or owe more.');

  return {
    headline: { label: 'Bonus after tax', amount: keep },
    gross: bonus,
    lines,
    effectiveRate: bonus > 0 ? total / bonus : 0,
    summary: `You keep about ${usd(keep)} of a ${usd(bonus)} bonus; ${pct(bonus > 0 ? total / bonus : 0)} is withheld for federal, state and payroll taxes.`,
    notes,
  };
}
