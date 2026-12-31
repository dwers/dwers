// US overtime pay calculator: gross pay with overtime, the overtime premium, and the estimated value of the
// federal qualified overtime compensation deduction (tax years 2025-2028) for 2026 or 2027.
import { FEDERAL_SOURCES as S, FEDERAL_CHECKED, FILING_OPTIONS, yearData, scheduleTax, standardDeduction, overtimeDeduction, RATES, usd } from './us-federal.js';

export const META = {
  id: 'us-overtime-pay-calculator',
  title: 'Overtime Pay Calculator 2027 (with No Tax on Overtime Deduction)',
  short: 'Overtime pay',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out overtime pay at time-and-a-half or double time, the overtime premium, and what the new federal overtime deduction could save you in 2026 or 2027.',
  checked: FEDERAL_CHECKED,
  sources: [S.otFaq, S.obbba, S.sch1a, S.rp2027, S.rp2026],
  assumptions: [
    'Overtime hours are hours over 40 in a workweek that the federal Fair Labor Standards Act (FLSA) requires to be paid at 1.5 times your regular rate, and you are a non-exempt employee.',
    'Only the half-time premium that the FLSA requires counts as qualified overtime compensation; with double time, the extra beyond time-and-a-half does not qualify.',
    'The tax saving estimate assumes the standard deduction and no other deductions or credits, with income equal to this pay plus any other income you enter.',
    'Overtime paid only because of state law or a union contract (for example daily overtime) does not qualify for the federal deduction.',
    'Social Security and Medicare still apply to all overtime pay; the deduction only lowers federal income tax.',
  ],
  method: [
    'Regular pay is your hourly rate times regular hours; overtime pay is your rate times the multiplier times overtime hours, for each pay period, times the number of pay periods.',
    'The overtime premium is the part above your regular rate: (multiplier - 1) times your rate times overtime hours.',
    'Qualified overtime for the federal deduction is half your regular rate times overtime hours (the FLSA half-time premium).',
    'The deduction is capped at $12,500 ($25,000 on a joint return) and cut by $100 for each full $1,000 of income above $150,000 ($300,000 joint).',
    'The tax saving is your federal income tax without the deduction minus your tax with it, using that year\'s brackets and standard deduction.',
  ],
  faq: [
    { q: 'Is overtime taxed at a higher rate?', a: 'No. Overtime is ordinary wages. It can look highly taxed on one paycheck because withholding treats the bigger check as if you earned that much all year, but your tax return sorts it out.' },
    { q: 'How much of my overtime is tax-free?', a: 'For 2025 to 2028 you can deduct the FLSA-required half-time premium, up to $12,500 a year ($25,000 joint). With $30 an hour and 10 overtime hours a week, that is $15 times 10 hours times 52 weeks, or $7,800 a year.' },
    { q: 'Does double time get a bigger deduction?', a: 'No. IRS guidance says only the half-time portion needed to meet the FLSA rule is qualified overtime, even if your employer pays double time.' },
    { q: 'Do I get the deduction in my paycheck?', a: 'Only if you claim it on Form W-4 Step 4(b). Otherwise it comes back as a lower tax bill or larger refund when you file Schedule 1-A with your return.' },
  ],
  guide: 'Under the federal Fair Labor Standards Act, non-exempt employees must be paid at least one and a half times their regular rate for every hour over 40 in a workweek. That extra half is the overtime premium. Some employers pay double time for holidays or long shifts, and some states require daily overtime, but the federal minimum is time-and-a-half after 40 weekly hours.\n\nThe One, Big, Beautiful Bill Act added a deduction for qualified overtime compensation for tax years 2025 through 2028. It covers only the premium that the FLSA requires, not your whole overtime pay. If you earn $30 an hour and work 10 overtime hours at time-and-a-half, you are paid $450 for those hours, but only the $150 premium is qualified overtime. The yearly deduction is capped at $12,500, or $25,000 for a married couple filing jointly, and it shrinks by $100 for each $1,000 of modified adjusted gross income above $150,000 ($300,000 joint). Married people must file jointly to claim it.\n\nThe deduction lowers federal income tax only. Social Security and Medicare are still taken from all overtime pay, and state income tax usually still applies. Its value to you equals the deduction times your tax bracket, so a worker in the 12% bracket saves about 12 cents per dollar of qualified overtime and a worker in the 22% bracket about 22 cents.',
};

export const INPUTS = [
  { id: 'rate', label: 'Hourly rate', type: 'money', default: 25, min: 0, step: 0.5, main: true, help: 'Your regular rate per hour (not annual).' },
  { id: 'regularHours', label: 'Regular hours per pay period', type: 'number', default: 40, min: 0, step: 1 },
  { id: 'overtimeHours', label: 'Overtime hours per pay period', type: 'number', default: 5, min: 0, step: 0.5 },
  { id: 'multiplier', label: 'Overtime rate', type: 'select', default: '1.5', options: [{ value: '1.5', label: 'Time and a half (1.5x)' }, { value: '2', label: 'Double time (2x)' }] },
  { id: 'periods', label: 'Pay periods per year', type: 'number', default: 52, min: 1, max: 365, step: 1, help: '52 if the hours above are per week.' },
  { id: 'year', label: 'Tax year', type: 'select', default: '2027', options: [{ value: '2027', label: '2027' }, { value: '2026', label: '2026' }] },
  { id: 'filing', label: 'Filing status', type: 'select', default: 'single', options: FILING_OPTIONS, advanced: true },
  { id: 'otherIncome', label: 'Other income for the year', type: 'money', default: 0, min: 0, step: 1000, advanced: true, help: 'For example a spouse\'s wages on a joint return.' },
];

export function calculate(v) {
  const year = yearData(v.year).year;
  const filing = v.filing || 'single';
  const rate = Math.max(0, Number(v.rate) || 0);
  const reg = Math.max(0, Number(v.regularHours) || 0);
  const ot = Math.max(0, Number(v.overtimeHours) || 0);
  const mult = Number(v.multiplier) === 2 ? 2 : 1.5;
  const periods = Math.max(1, Math.round(Number(v.periods) || 52));
  const other = Math.max(0, Number(v.otherIncome) || 0);

  const regularPay = rate * reg * periods;
  const overtimePay = rate * mult * ot * periods;
  const gross = regularPay + overtimePay;
  const premium = rate * (mult - 1) * ot * periods;
  const qualified = rate * 0.5 * ot * periods;
  const agi = gross + other;
  const deduction = filing === 'married' || filing === 'single' || filing === 'hoh' ? overtimeDeduction(qualified, agi, filing) : 0;
  const std = standardDeduction(year, filing, 0);
  const taxWithout = scheduleTax(Math.max(0, agi - std), year, filing);
  const taxWith = scheduleTax(Math.max(0, agi - std - deduction), year, filing);
  const saving = taxWithout - taxWith;
  const perPeriod = gross / periods;

  const lines = [
    { id: 'regular_pay', label: 'Regular pay for the year', amount: regularPay, kind: 'info' },
    { id: 'overtime_pay', label: 'Overtime pay for the year', amount: overtimePay, kind: 'info' },
    { id: 'overtime_premium', label: 'Overtime premium (above your regular rate)', amount: premium, kind: 'info' },
    { id: 'qualified_overtime', label: 'Qualified overtime (FLSA half-time premium)', amount: qualified, kind: 'info' },
    { id: 'overtime_deduction', label: `Federal overtime deduction for ${year}`, amount: deduction, kind: 'info' },
    { id: 'tax_saving', label: 'Estimated federal income tax saving', amount: saving, kind: 'info' },
  ];
  const notes = [];
  const cap = filing === 'married' ? RATES.overtimeCap.married : RATES.overtimeCap.other;
  if (qualified > cap) notes.push(`Your qualified overtime is above the ${usd(cap)} yearly cap, so only ${usd(cap)} can be deducted before any phase-out.`);
  if (deduction < Math.min(qualified, cap)) notes.push('Your income is above the phase-out start, so the deduction is reduced.');
  if (mult === 2) notes.push('With double time, only the half-time premium the FLSA requires qualifies; the other half of the premium is taxed normally.');
  notes.push('The deduction applies to tax years 2025 through 2028 and is claimed on Schedule 1-A of Form 1040.');

  return {
    headline: { label: 'Gross pay for the year', amount: gross },
    gross,
    lines,
    summary: `You earn ${usd(perPeriod, 2)} per pay period (${usd(gross)} a year), including ${usd(overtimePay)} of overtime; the federal overtime deduction of ${usd(deduction)} could cut your ${year} income tax by about ${usd(saving)}.`,
    notes,
  };
}
