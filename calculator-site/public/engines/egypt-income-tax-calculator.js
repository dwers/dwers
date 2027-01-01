// Egypt salary income tax calculator for 2027. Income Tax Law 91 of 2005, Article 8 brackets as amended by Law 7 of 2024
// (personal exemption EGP 20,000; 0% up to 40,000; top rate 27.5%; lower brackets fall away above EGP 600,000).
// Employee social insurance under Law 148 of 2019: 11.5% from 1 January 2027 (old-age, disability and death share up from
// 9% to 9.5%), on a monthly insurable wage between EGP 3,200 and EGP 19,300 (NOSI, 22 Dec 2026).
// Martyrs' Fund: 0.05% of gross pay (Law 16 of 2018). Pure ES module, no imports.

export const EG_2027 = {
  personalExemption: 20000,
  // Standard brackets on yearly net taxable income: [upper limit, rate]
  brackets: [[40000, 0], [55000, 0.10], [70000, 0.15], [200000, 0.20], [400000, 0.225], [1200000, 0.25], [Infinity, 0.275]],
  si: { employee: 0.115, employer: 0.1925, minMonth: 3200, maxMonth: 19300 },
  martyrs: 0.0005,
  premiumCap: { share: 0.15, max: 10000 },
};

// Article 8 as amended by Law 7 of 2024: above EGP 600,000 the lowest brackets are no longer available.
export function salaryTax(income) {
  const x = Math.max(0, income);
  const B = EG_2027.brackets;
  // Index of the first bracket that applies from the first pound, by income band.
  let startIdx = 0;
  if (x > 1200000) startIdx = 5; else if (x > 900000) startIdx = 4; else if (x > 800000) startIdx = 3; else if (x > 700000) startIdx = 2; else if (x > 600000) startIdx = 1;
  let tax = 0, lower = 0, rate = 0;
  const parts = [];
  for (let i = startIdx; i < B.length; i++) {
    const [upper, r] = B[i];
    const top = Math.min(x, upper);
    if (top > lower) { tax += (top - lower) * r; parts.push({ from: lower, to: top, rate: r, tax: (top - lower) * r }); rate = r; }
    lower = upper;
    if (x <= upper) break;
  }
  return { tax, rate, parts, startIdx };
}

const fmt = (n) => new Intl.NumberFormat('en-EG', { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const pct = (x) => `${(x * 100).toFixed(1).replace(/\.0$/, '')}%`;
const num = (x, d = 0) => (x === '' || x == null || !Number.isFinite(Number(x)) ? d : Number(x));

function compute(salary, o) {
  const monthWage = o.insurableMonth > 0 ? o.insurableMonth : salary / 12;
  const insurable = o.insured && monthWage > 0 ? Math.min(Math.max(monthWage, EG_2027.si.minMonth), EG_2027.si.maxMonth) : 0;
  const si = insurable * EG_2027.si.employee * 12;
  const net = Math.max(0, salary - si);
  const premiums = Math.min(o.premiums, net * EG_2027.premiumCap.share, EG_2027.premiumCap.max);
  const exemption = EG_2027.personalExemption * (o.disabled ? 1.5 : 1);
  const taxable = Math.max(0, net - premiums - exemption);
  const t = salaryTax(taxable);
  const martyrs = salary * EG_2027.martyrs;
  return { insurable, si, premiums, exemption, taxable, t, martyrs, employerSi: insurable * EG_2027.si.employer * 12, takeHome: salary - si - t.tax - martyrs };
}

export const META = {
  id: 'egypt-income-tax-calculator',
  category: 'pay-and-salary',
  title: 'Egypt Salary Tax Calculator 2027 (Income Tax and Social Insurance)',
  short: 'Egypt salary tax',
  country: 'EG',
  lang: 'en',
  currency: 'EGP',
  year: '2027',
  periods: ['year', 'month'],
  description: 'Work out Egypt salary tax for 2027 with the Law 7 of 2024 brackets, 11.5% social insurance on the 2027 wage limits and the Martyrs\' Fund, plus net pay.',
  checked: '2026-12-31',
  sources: [
    { label: 'Deloitte Middle East: Law No. 7 of 2024, amended tax brackets and EGP 20,000 personal exemption (full table incl. incomes above EGP 600,000)', url: 'https://www.deloitte.com/middle-east/en/services/tax/perspectives/amendment-to-tax-brackets-and-annual-personal-exemption.html' },
    { label: 'PwC Tax Summaries: Egypt, taxes on personal income (brackets, EGP 20,000 exemption; reviewed 17 Aug 2026)', url: 'https://taxsummaries.pwc.com/egypt/individual/taxes-on-personal-income' },
    { label: 'PwC Tax Summaries: Egypt, other taxes (11% employee social insurance in 2026, 2026 and 2027 wage limits, Martyrs\' Fund 0.05%)', url: 'https://taxsummaries.pwc.com/Egypt/Individual/Other-taxes' },
    { label: 'NOSI (22 Dec 2026): insurable wage EGP 3,200 to 19,300 from 1 January 2027; old-age, disability and death rate 22% (employee 9.5%)', url: 'https://www.nosi.gov.eg/ar/News/Pages/2026-12-22.aspx' },
    { label: 'Egyptian Tax Authority: payroll system FAQs v4 (May 2026): employee social insurance deductible, insurance premiums capped at 15% or EGP 10,000, Martyrs\' Fund EGP 5 per 10,000', url: 'https://www.eta.gov.eg/sites/default/files/2026-05/faqs-payroll-system-v4.pdf' },
    { label: 'Almaal: Egypt social insurance rates 2027 (employee share 11.5% by branch)', url: 'https://almaal.org/egypt-social-insurance-rates-2027' },
    { label: 'PwC Middle East: Egypt second tax facilitation package, Laws 148-155 of 2026 (no change to salary brackets)', url: 'https://www.pwc.com/m1/en/services/tax/middle-east-tax-news-alerts/2026/egypt-second-tax-facilitation-package.html' },
  ],
  assumptions: [
    'Tax brackets are those of Article 8 of Income Tax Law 91 of 2005 as amended by Law 7 of 2024, in force for salaries since March 2024; the 2026 tax laws did not change them.',
    'Employee social insurance is 11.5% of the monthly insurable wage from January 2027 (9.5% old-age, disability and death, 1% end-of-service reward, 1% sickness), up from 11% in 2026.',
    'The insurable wage is your monthly pay (or the amount you enter), kept between EGP 3,200 and EGP 19,300 a month for 2027.',
    'Employee social insurance and life, health or pension premiums (up to 15% of net income or EGP 10,000 a year) are taken off before tax, then the EGP 20,000 personal exemption (50% more for qualifying disabled employees).',
    'The Martyrs\' Fund contribution is 0.05% of gross pay and is not deducted before tax.',
    'Tax is worked out on the yearly figures and spread evenly over 12 months; tax-exempt allowances and benefits are not modelled, so enter taxable pay.',
  ],
  method: [
    'Insurable wage = monthly pay, at least EGP 3,200 and at most EGP 19,300; employee social insurance = 11.5% of it.',
    'Net taxable income = yearly pay minus social insurance, allowed insurance premiums and the EGP 20,000 personal exemption.',
    'Tax up to EGP 600,000: 0% to 40,000, 10% to 55,000, 15% to 70,000, 20% to 200,000, 22.5% to 400,000, 25% above.',
    'Above EGP 600,000 the lower brackets fall away: from 600,000 to 700,000 tax starts at 10%; to 800,000 at 15%; to 900,000 at 20%; to 1.2 million at 22.5%; above 1.2 million 25% up to 1.2 million and 27.5% above.',
    'Martyrs\' Fund = 0.05% of gross pay. Net pay = pay minus social insurance, tax and the Martyrs\' Fund.',
  ],
  faq: [
    { q: 'How much salary is tax-free in Egypt?', a: 'After social insurance, the first EGP 60,000 a year is tax-free: the EGP 20,000 personal exemption plus the EGP 40,000 zero-rate bracket. That is about EGP 5,000 a month of net pay.' },
    { q: 'Why do high earners lose the lower brackets?', a: 'Since Law 7 of 2024, once net taxable income passes EGP 600,000 the 0% bracket no longer applies, and each further step (700,000, 800,000, 900,000 and 1.2 million) removes the next lowest bracket. Above EGP 1.2 million all income up to 1.2 million is taxed at 25% and the rest at 27.5%.' },
    { q: 'What changed in social insurance in January 2027?', a: 'NOSI raised the insurable wage limits to EGP 3,200 and EGP 19,300 a month and raised the old-age, disability and death contribution by one point, so employees now pay 11.5% of their insurable wage instead of 11%.' },
    { q: 'What is the Martyrs\' Fund deduction?', a: 'Employers deduct EGP 5 for every EGP 10,000 of pay (0.05%) for the fund that supports families of martyrs and injured people, under Law 16 of 2018.' },
  ],
  guide: 'Egyptian employers withhold salary tax every month and pay it to the Egyptian Tax Authority. The tax follows the calendar year and is worked out on yearly net income, then spread over the months. The brackets come from Article 8 of Income Tax Law 91 of 2005, last changed by Law 7 of 2024, which raised the personal exemption to EGP 20,000 and the 0% bracket to EGP 40,000.\n\nFirst, social insurance comes off your pay. Under Social Insurance Law 148 of 2019, employees pay 11.5% of their insurable wage from January 2027, after a one-point rise in the pension share. The insurable wage is kept between EGP 3,200 and EGP 19,300 a month for 2027, so the most an employee pays is EGP 2,219.50 a month. Life and health insurance or private pension premiums can also be deducted, up to 15% of net income or EGP 10,000 a year.\n\nAfter the EGP 20,000 personal exemption, income is taxed at 0% up to EGP 40,000, then 10%, 15%, 20%, 22.5% and 25% in steps up to EGP 1.2 million, and 27.5% above that. Higher earners lose the benefit of the low brackets: above EGP 600,000 the 0% slice disappears, and further steps at 700,000, 800,000, 900,000 and 1.2 million remove the 10%, 15%, 20% and 22.5% slices in turn.\n\nFinally, employers deduct 0.05% of pay for the Martyrs\' Fund. The result shows each deduction, your net pay per year and per month, and your employer\'s social insurance on top. Payslips can differ slightly where allowances are exempt or the employer rounds monthly amounts.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 240000, min: 0, step: 5000, main: true, help: 'Total taxable pay for the year in Egyptian pounds (monthly pay x 12, plus bonuses).' },
  { id: 'insured', label: 'Social insurance', type: 'select', default: 'yes', options: [{ value: 'yes', label: 'Insured employee (11.5%)' }, { value: 'no', label: 'Not insured' }] },
  { id: 'insurableMonth', label: 'Monthly insurable wage (if not your monthly pay)', type: 'money', default: 0, min: 0, step: 100, advanced: true, help: 'Leave empty to use one twelfth of your yearly salary. Kept between EGP 3,200 and 19,300.' },
  { id: 'premiums', label: 'Yearly life, health or private pension premiums', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'Deductible up to 15% of net income or EGP 10,000.' },
  { id: 'disabled', label: 'Qualifying disabled employee (exemption +50%)', type: 'checkbox', default: false, advanced: true },
];

export function calculate(v) {
  const raw = Number(v.salary);
  if (v.salary === '' || v.salary == null || !Number.isFinite(raw) || raw < 0) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in Egyptian pounds to see your tax and net pay.', notes: [] };
  }
  const salary = raw;
  const o = {
    insured: v.insured !== 'no',
    insurableMonth: Math.max(0, num(v.insurableMonth)),
    premiums: Math.max(0, num(v.premiums)),
    disabled: v.disabled === true || v.disabled === 'true',
  };
  const r = compute(salary, o);
  const effectiveRate = salary > 0 ? (r.t.tax + r.si + r.martyrs) / salary : 0;
  const r2 = compute(salary + 12, o);
  const marginalRate = Math.max(0, ((salary + 12 - r2.takeHome) - (salary - r.takeHome)) / 12);

  const lines = [{ id: 'income_tax', label: 'Salary income tax', amount: r.t.tax, kind: 'tax' }];
  if (r.si > 0) lines.push({ id: 'social_insurance', label: 'Social insurance (11.5%)', amount: r.si, kind: 'social' });
  if (r.martyrs > 0) lines.push({ id: 'martyrs_fund', label: 'Martyrs\' Fund (0.05%)', amount: r.martyrs, kind: 'other' });
  if (r.insurable > 0) lines.push({ id: 'insurable_wage', label: 'Monthly insurable wage used', amount: r.insurable, kind: 'info' });
  lines.push({ id: 'personal_exemption', label: 'Personal exemption', amount: r.exemption, kind: 'info' });
  if (r.premiums > 0) lines.push({ id: 'premiums', label: 'Insurance premiums deducted', amount: r.premiums, kind: 'info' });
  lines.push({ id: 'taxable_income', label: 'Net taxable income', amount: r.taxable, kind: 'info' });
  lines.push({ id: 'monthly_tax', label: 'Tax per month', amount: r.t.tax / 12, kind: 'info' });
  lines.push({ id: 'monthly_take_home', label: 'Net pay per month', amount: r.takeHome / 12, kind: 'info' });
  if (r.employerSi > 0) lines.push({ id: 'employer_cost', label: 'Cost to employer (salary + 19.25% social insurance)', amount: salary + r.employerSi, kind: 'info' });

  const notes = ['2027 figures: Law 7 of 2024 tax brackets and NOSI insurable wage limits and rates from 1 January 2027.'];
  if (r.t.startIdx > 0) notes.push('Your net taxable income is above EGP 600,000, so some of the lower brackets no longer apply.');
  if (o.insured && r.insurable === EG_2027.si.maxMonth) notes.push('Your pay is above the EGP 19,300 monthly ceiling, so social insurance is capped at EGP 2,219.50 a month.');
  if (o.insured && salary > 0 && r.insurable === EG_2027.si.minMonth && (o.insurableMonth || salary / 12) < EG_2027.si.minMonth) notes.push('Social insurance is charged on at least the EGP 3,200 monthly minimum wage for contributions.');
  if (o.premiums > r.premiums) notes.push('Only part of your premiums is deductible (15% of net income or EGP 10,000 a year).');
  notes.push('Employer social insurance is shown at 19.25%; it is 19.75% in higher-risk work.');

  const table = r.taxable > 0 ? { title: 'Tax by bracket', columns: ['Bracket', 'Rate', 'Tax'], rows: r.t.parts.map((p) => [`${fmt(p.from)} to ${fmt(p.to)}`, pct(p.rate), fmt(p.tax)]) } : undefined;

  const summary = salary === 0
    ? 'With no salary there is no tax to pay.'
    : `On ${fmt(salary)} a year you pay ${fmt(r.t.tax)} tax, ${fmt(r.si)} social insurance and ${fmt(r.martyrs)} to the Martyrs' Fund, taking home ${fmt(r.takeHome)} (${fmt(r.takeHome / 12)} a month); that is ${pct(effectiveRate)} of your pay in deductions.`;

  return { headline: { label: 'Take-home pay', amount: r.takeHome }, gross: salary, lines, marginalRate, effectiveRate, summary, notes, table };
}
