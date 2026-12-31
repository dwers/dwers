// US paycheck (take-home pay) calculator: federal withholding per IRS Pub 15-T percentage method (Form W-4 2020 or later),
// Social Security and Medicare per Pub 15, state lines from ./us-states.js.
import { STATES, stateTax } from './us-states.js';
import { FEDERAL_SOURCES as S, FEDERAL_CHECKED, FILING_OPTIONS, yearData, withholdingPerPeriod, ficaEmployee, usd, pct } from './us-federal.js';

const FREQ = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };

export const META = {
  id: 'us-paycheck-calculator',
  title: 'US Paycheck Calculator 2027 (Take-Home Pay)',
  short: 'US paycheck',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: ['year', 'month', 'biweekly', 'week'],
  description: 'Work out take-home pay after federal withholding, Social Security, Medicare and state tax, using the IRS 2027 and 2026 Pub 15-T withholding tables.',
  checked: FEDERAL_CHECKED,
  sources: [S.p15t2027, S.p15t2026, S.p15, S.ssa, S.addlMedicare, S.rp2027],
  assumptions: [
    'Federal income tax is the amount your employer withholds, worked out with the IRS Pub 15-T percentage method for a 2020-or-later Form W-4; your final tax bill on your return can be higher or lower.',
    'Pay is the same every pay period and you work for this employer all year.',
    'Pre-tax 401(k) contributions lower federal income tax withholding but not Social Security or Medicare.',
    'Health insurance and HSA amounts are treated as Section 125 (cafeteria plan) deductions, which lower income tax and Social Security and Medicare.',
    'Additional Medicare Tax is withheld at 0.9% on wages above $200,000 in the year, whatever your filing status, as the IRS requires of employers.',
    'Local income taxes (such as city or county taxes) are not included unless the state section says so.',
  ],
  method: [
    'Your taxable pay each period is your salary divided by the number of pay periods, less your pre-tax 401(k), health and HSA deductions.',
    'Following Pub 15-T Worksheet 1A, that pay is annualized, any W-4 Step 4(b) deductions are subtracted, and $12,900 (married filing jointly) or $8,600 (other statuses) is subtracted unless the Step 2 box is checked.',
    'The result is run through the IRS annual percentage method table for your filing status, divided by the number of pay periods, reduced by your Step 3 credits per period and increased by any Step 4(c) extra withholding.',
    'Social Security is 6.2% of wages up to the yearly wage base ($192,300 in 2027, $184,500 in 2026) and Medicare is 1.45% of all wages, plus 0.9% above $200,000.',
    'State income tax and any state payroll items (such as disability or family leave insurance) come from the state module for the state you pick.',
  ],
  faq: [
    { q: 'Why is my federal withholding lower than my tax bracket?', a: 'Withholding only applies your bracket rate to the top slice of your pay. The first part of your income is covered by the standard deduction built into the IRS tables, and lower slices are taxed at 10% and 12%.' },
    { q: 'Does the new overtime or tips deduction change my paycheck?', a: 'Only if you tell your employer. You can estimate the deductions on the 2026 or 2027 Form W-4 (Step 4(b)), and your employer then withholds less. Enter that amount in the Step 4(b) field here to see the effect.' },
    { q: 'When do I stop paying Social Security tax?', a: 'Once your wages for the year pass the wage base, $192,300 for 2027 and $184,500 for 2026, no more Social Security tax is withheld for the rest of that year. Medicare has no cap.' },
    { q: 'What does checking Step 2 on Form W-4 do?', a: 'It tells your employer you have more than one job or a working spouse. The IRS then uses tables with brackets half as wide and no built-in deduction, so more tax is withheld from each paycheck.' },
  ],
  guide: 'Your paycheck is your gross pay minus three groups of deductions: money you choose to set aside before tax (such as a 401(k), health insurance or an HSA), payroll taxes for Social Security and Medicare, and income tax withheld for the federal government and, in most states, your state.\n\nFederal income tax withholding is not a flat percentage. Employers follow IRS Publication 15-T, which turns your pay into an annual figure, takes off an amount that stands in for the standard deduction, applies the 10% to 37% brackets and divides the result back down to one pay period. What you put on Form W-4 changes this: dependents in Step 3 reduce withholding dollar for dollar over the year, Step 4(b) lets you account for deductions such as the new deductions for qualified overtime and tips, and Step 4(c) adds extra tax to each check.\n\nSocial Security and Medicare (together called FICA) work differently. Social Security takes 6.2% of wages until you reach the yearly wage base, $192,300 in 2027. Medicare takes 1.45% of every dollar, and employers add 0.9% once your wages for the year pass $200,000. A traditional 401(k) contribution lowers income tax but not FICA, which is why it saves less than you might expect.\n\nThe result is what your employer will most likely pay you, not your final tax. When you file your return, credits and deductions that withholding does not see, such as the senior deduction or itemized deductions, settle the difference as a refund or a balance due.',
};

export const INPUTS = [
  { id: 'salary', label: 'Annual salary', type: 'money', default: 65000, min: 0, step: 1000, main: true },
  { id: 'frequency', label: 'Pay frequency', type: 'select', default: 'biweekly', options: [
    { value: 'weekly', label: 'Weekly (52 a year)' }, { value: 'biweekly', label: 'Every two weeks (26 a year)' },
    { value: 'semimonthly', label: 'Twice a month (24 a year)' }, { value: 'monthly', label: 'Monthly (12 a year)' }] },
  { id: 'filing', label: 'Filing status (W-4 Step 1c)', type: 'select', default: 'single', options: FILING_OPTIONS },
  { id: 'state', label: 'State you work in', type: 'select', default: 'TX', options: STATES.map((s) => ({ value: s.code, label: s.name })) },
  { id: 'year', label: 'Tax year', type: 'select', default: '2027', options: [{ value: '2027', label: '2027' }, { value: '2026', label: '2026' }] },
  { id: 'k401', label: 'Pre-tax 401(k)', type: 'percent', default: 0, min: 0, max: 100, step: 1, help: 'Share of salary put into a traditional 401(k) or 403(b).' },
  { id: 'health', label: 'Pre-tax health insurance and HSA (per year)', type: 'money', default: 0, min: 0, step: 100, advanced: true },
  { id: 'step3', label: 'W-4 Step 3 dependents credit (per year)', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'For example $2,200 for each child under 17 for 2026.' },
  { id: 'step4b', label: 'W-4 Step 4(b) deductions (per year)', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'Includes estimated overtime, tips and senior deductions from the W-4 worksheet.' },
  { id: 'step4c', label: 'W-4 Step 4(c) extra withholding (per paycheck)', type: 'money', default: 0, min: 0, step: 10, advanced: true },
  { id: 'step2', label: 'W-4 Step 2 box checked (two jobs)', type: 'checkbox', default: false, advanced: true },
];

export function calculate(v) {
  const year = yearData(v.year).year;
  const filing = v.filing || 'single';
  const periods = FREQ[v.frequency] || 26;
  const salary = Math.max(0, Number(v.salary) || 0);
  const k401 = salary * Math.min(100, Math.max(0, Number(v.k401) || 0)) / 100;
  const health = Math.min(Math.max(0, Number(v.health) || 0), salary - k401);
  const taxablePerPeriod = Math.max(0, (salary - k401 - health) / periods);

  const perPeriod = withholdingPerPeriod({ periodWages: taxablePerPeriod, periods, filing, year, step2: !!v.step2,
    step3: Number(v.step3) || 0, step4b: Number(v.step4b) || 0, step4c: Number(v.step4c) || 0 });
  const fedWh = Math.min(perPeriod * periods, Math.max(0, salary - k401 - health));
  const fica = ficaEmployee(salary - health, year);
  const st = stateTax({ state: v.state || 'TX', year, filing, wages: salary, pretax: k401 + health }) || { incomeTax: 0, lines: [], notes: [] };
  const stateLines = (st.lines || []).filter((l) => l && l.amount > 0);
  const stateExtra = stateLines.filter((l) => l.kind !== 'info').reduce((a, l) => a + l.amount, 0);

  const lines = [
    { id: 'federal_withholding', label: 'Federal income tax withheld', amount: fedWh, kind: 'tax' },
    { id: 'social_security', label: 'Social Security (6.2%)', amount: fica.ss, kind: 'social' },
    { id: 'medicare', label: 'Medicare (1.45%)', amount: fica.medicare, kind: 'social' },
  ];
  if (fica.addlMedicare > 0) lines.push({ id: 'additional_medicare', label: 'Additional Medicare (0.9% over $200,000)', amount: fica.addlMedicare, kind: 'social' });
  if (st.incomeTax > 0) lines.push({ id: 'state_income_tax', label: 'State income tax', amount: st.incomeTax, kind: 'tax' });
  for (const l of stateLines) lines.push({ ...l, id: `state_${l.id}` });
  if (k401 > 0) lines.push({ id: 'k401', label: 'Pre-tax 401(k)', amount: k401, kind: 'pension' });
  if (health > 0) lines.push({ id: 'health', label: 'Pre-tax health insurance / HSA', amount: health, kind: 'other' });

  const taxes = fedWh + fica.ss + fica.medicare + fica.addlMedicare + st.incomeTax + stateExtra;
  const takeHome = salary - k401 - health - taxes;
  const perCheck = takeHome / periods;
  const notes = [...(st.notes || [])];
  if (fica.ss > 0 && salary - health > yearData(year).ssBase) notes.push(`Social Security stops once your wages for ${year} pass ${usd(yearData(year).ssBase)}, so later paychecks in the year will be larger.`);
  notes.push('This is what is withheld from your pay. Your tax return may give a refund or a balance due, for example if you qualify for the overtime, tips or senior deductions and did not put them on your W-4.');

  return {
    headline: { label: 'Take-home pay', amount: takeHome },
    gross: salary,
    lines,
    effectiveRate: salary > 0 ? taxes / salary : 0,
    summary: `You take home about ${usd(perCheck)} per paycheck (${usd(takeHome)} a year); ${pct(salary > 0 ? taxes / salary : 0)} of your salary goes to federal, state and payroll taxes.`,
    notes,
    perPeriodWithholding: perPeriod,
  };
}
