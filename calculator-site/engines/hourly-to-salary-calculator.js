// Hourly wage <-> annual salary converter. Pure ES module (browser + Node).
const CUR = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' },
  { value: 'CAD', label: 'Canadian dollar (C$)' }, { value: 'AUD', label: 'Australian dollar (A$)' },
  { value: 'EUR', label: 'Euro (€)' },
];

export const META = {
  id: 'hourly-to-salary-calculator',
  title: 'Hourly to Salary Calculator',
  short: 'Hourly to salary',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  category: 'pay-and-salary',
  periods: ['year', 'month', 'biweekly', 'week', 'day', 'hour'],
  description: 'Convert an hourly wage to a yearly, monthly, weekly and daily salary, or a salary back to an hourly rate, with your own hours and unpaid time off.',
  checked: '2026-12-31',
  sources: [
    { label: 'US Office of Personnel Management: computing hourly rates of pay (2,080 and 2,087 hour divisors)', url: 'https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/' },
  ],
  assumptions: [
    'Pay is the same every hour you work; overtime and shift premiums are not included.',
    'Paid holidays and paid leave count as paid weeks, so they stay inside the weeks you are paid for.',
    'Figures are before tax.',
  ],
  method: [
    'Paid hours a year = hours per week x (weeks per year - unpaid weeks off).',
    'Annual pay = hourly rate x paid hours a year.',
    'Monthly pay = annual pay / 12, biweekly pay = annual pay / 26, weekly pay = annual pay / paid weeks.',
    'Daily pay = annual pay / paid working days, where paid days = days per week x paid weeks.',
    'To go from a salary to an hourly rate, the same steps run in reverse: hourly rate = annual pay / paid hours a year.',
  ],
  faq: [
    { q: 'How much is $20 an hour per year?', a: 'At 40 hours a week for 52 paid weeks, $20 an hour is $41,600 a year before tax (20 x 40 x 52).' },
    { q: 'Do paid holidays change the yearly figure?', a: 'No. If your holidays are paid, you are still paid for all 52 weeks, so leave unpaid weeks off at 0. Only unpaid time off lowers the yearly total.' },
    { q: 'Why does the monthly figure not equal four weeks of pay?', a: 'A year has 52 weeks, which is about 4.33 weeks a month, so monthly pay is annual pay divided by 12, not weekly pay times 4.' },
    { q: 'Is this before or after tax?', a: 'Before tax. Use the take-home pay calculator for your country to see what you keep after tax.' },
  ],
  guide: 'Hourly and salaried jobs are easier to compare once both are turned into the same unit. The usual full-time year is 2,080 hours: 40 hours a week for 52 weeks. Multiply your hourly rate by your paid hours to get a yearly figure, or divide a salary by those hours to get its hourly value.\n\nThe number of paid weeks matters more than people expect. Paid holidays and paid leave do not reduce your pay, because you are still paid for those weeks. Unpaid time off does, so enter it as unpaid weeks off and the calculator takes it out of the year.\n\nPart-time work follows the same steps with fewer hours. Someone on 25 hours a week at 18 an hour earns 18 x 25 x 52 = 23,400 a year, or 1,950 a month.\n\nAll results here are before tax. To see what lands in your bank account, open the take-home pay calculator for your country with the yearly figure from this page.',
};

export const INPUTS = [
  { id: 'mode', label: 'I want to convert', type: 'select', default: 'hourly', options: [
    { value: 'hourly', label: 'Hourly wage to salary' }, { value: 'salary', label: 'Salary to hourly wage' }] },
  { id: 'amount', label: 'Hourly wage or yearly salary', type: 'money', default: 25, min: 0, step: 0.5, main: true, help: 'Your hourly rate, or your yearly salary if you chose salary to hourly.' },
  { id: 'hours', label: 'Hours per week', type: 'number', default: 40, min: 1, max: 168, step: 0.5 },
  { id: 'days', label: 'Days per week', type: 'number', default: 5, min: 1, max: 7, step: 0.5, advanced: true },
  { id: 'weeks', label: 'Weeks in the year', type: 'number', default: 52, min: 1, max: 53, step: 0.001, advanced: true, help: '52 is standard. US federal pay uses 2,087 hours, which is 52.175 weeks of 40 hours.' },
  { id: 'unpaid', label: 'Unpaid weeks off', type: 'number', default: 0, min: 0, max: 52, step: 0.5, advanced: true, help: 'Paid holidays do not count here.' },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CUR, advanced: true },
];

const num = (x, d = 0) => (Number.isFinite(+x) ? +x : d);

export function calculate(v) {
  const mode = v.mode === 'salary' ? 'salary' : 'hourly';
  const amount = Math.max(0, num(v.amount));
  const hours = Math.max(0, num(v.hours, 40));
  const days = Math.max(0, num(v.days, 5));
  const weeks = Math.max(0, num(v.weeks, 52));
  const unpaid = Math.min(weeks, Math.max(0, num(v.unpaid)));
  const currency = CUR.some(c => c.value === v.currency) ? v.currency : 'USD';
  const paidWeeks = weeks - unpaid;
  const paidHours = hours * paidWeeks;
  const paidDays = days * paidWeeks;
  const annual = mode === 'hourly' ? amount * paidHours : amount;
  const hourly = mode === 'hourly' ? amount : (paidHours > 0 ? amount / paidHours : 0);
  const fmt = n => new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: n < 100 ? 2 : 0 }).format(n);
  const daily = paidDays > 0 ? annual / paidDays : 0;
  const weekly = paidWeeks > 0 ? annual / paidWeeks : 0;
  return {
    headline: { label: 'Pay before tax', amount: annual },
    currency,
    defaultPeriod: mode === 'salary' ? 'hour' : 'year',
    divisors: { hour: paidHours || 1, day: paidDays || 1, week: paidWeeks || 1 },
    gross: null,
    lines: [
      { id: 'hourly', label: 'Hourly rate', amount: hourly, kind: 'info', fixed: true },
      { id: 'daily', label: 'Daily pay', amount: daily, kind: 'info', fixed: true },
      { id: 'weekly', label: 'Weekly pay', amount: weekly, kind: 'info', fixed: true },
      { id: 'monthly', label: 'Monthly pay', amount: annual / 12, kind: 'info', fixed: true },
      { id: 'annual', label: 'Yearly pay', amount: annual, kind: 'info', fixed: true },
      { id: 'paid_hours', label: 'Paid hours a year', amount: paidHours, kind: 'info', fixed: true, unit: 'hours' },
    ],
    summary: mode === 'hourly'
      ? `${fmt(hourly)} an hour for ${hours} hours a week over ${paidWeeks} paid weeks is ${fmt(annual)} a year, or ${fmt(annual / 12)} a month, before tax.`
      : `A ${fmt(annual)} salary over ${paidHours.toLocaleString('en')} paid hours works out to ${fmt(hourly)} an hour before tax.`,
    notes: unpaid > 0 ? [`${unpaid} unpaid week${unpaid === 1 ? '' : 's'} off lower the yearly total.`] : [],
  };
}
