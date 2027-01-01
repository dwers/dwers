// South Africa income tax (PAYE) and take-home pay calculator for the SARS 2027 tax year (1 March 2026 – 28 February 2027).
// Tax table, rebates by age, medical scheme fees tax credits, retirement fund deduction limit and UIF from SARS pages
// opened 2026-12-31 / 2027-01-01 (see META.sources). Pure ES module, no imports.

// [lower bound, base tax, rate] – tax = base + rate x (taxable income - lower bound)
export const ZA_2027 = {
  brackets: [
    [0, 0, 0.18], [245100, 44118, 0.26], [383100, 79998, 0.31], [530200, 125599, 0.36],
    [695800, 185215, 0.39], [887000, 259783, 0.41], [1878600, 666339, 0.45],
  ],
  rebates: { primary: 17820, secondary: 9765, tertiary: 3249 },
  thresholds: { under65: 99000, '65to74': 153250, '75plus': 171300 },
  medical: { firstTwo: 376, additional: 254 },         // per person per month
  retirement: { share: 0.275, cap: 430000 },
  uif: { rate: 0.01, ceilingMonthly: 17712 },
};

export function zaTableTax(ti) {
  const b = ZA_2027.brackets;
  let i = b.length - 1;
  while (i > 0 && ti <= b[i][0]) i--;
  const [lo, base, rate] = b[i];
  return { tax: Math.max(0, base + rate * (ti - lo)), rate };
}

export function zaRebate(age) {
  const r = ZA_2027.rebates;
  return r.primary + (age === '65to74' || age === '75plus' ? r.secondary : 0) + (age === '75plus' ? r.tertiary : 0);
}

export function zaMedicalCredit(people) {
  const p = Math.max(0, Math.floor(Number(people) || 0));
  const m = ZA_2027.medical;
  return 12 * (Math.min(p, 2) * m.firstTwo + Math.max(0, p - 2) * m.additional);
}

const fmt = (n) => new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? 0 : Number(x));

export const META = {
  id: 'south-africa-income-tax-calculator',
  category: 'pay-and-salary',
  title: 'South Africa Income Tax Calculator 2027 (2026/27 SARS Tax Year)',
  short: 'South African income tax',
  country: 'ZA',
  lang: 'en',
  currency: 'ZAR',
  year: '2027',
  periods: ['year', 'month', 'week'],
  description: 'Work out South African PAYE and take-home pay for the 2027 tax year (March 2026 to February 2027): SARS tax tables, age rebates, medical credits and UIF.',
  checked: '2026-12-31',
  sources: [
    { label: 'SARS: Rates of tax for individuals (2027 tax year table, rebates, thresholds)', url: 'https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/' },
    { label: 'SARS: Medical tax credit rates (R376 / R376 / R254 a month for 2027)', url: 'https://www.sars.gov.za/tax-rates/medical-tax-credit-rates/' },
    { label: 'SARS: Budget 2026 tax guide (retirement deduction 27.5%, cap R430 000)', url: 'https://www.sars.gov.za/wp-content/uploads/Docs/Budget/Budget2026/Budget-tax-guide-2026-web-version.pdf' },
    { label: 'SARS: Guide for Employers in respect of Employees\' Tax (2027)', url: 'https://www.sars.gov.za/wp-content/uploads/Ops/Guides/PAYE-GEN-01-G21-Guide-for-Employers-iro-Employees-Tax-for-2027-External-Guide.pdf' },
    { label: 'SARS: Monthly tax deduction tables 2027', url: 'https://www.sars.gov.za/wp-content/uploads/Docs/PAYE/Tables/tables2026/PAYE-GEN-01-G01-A03-Monthly-Tax-Deduction-Tables-2027-External-Annexure.pdf' },
    { label: 'SARS: Unemployment Insurance Fund (1% each, ceiling R17 712 a month)', url: 'https://www.sars.gov.za/types-of-tax/unemployment-insurance-fund/' },
    { label: 'SARS: UIF ceiling on earnings (maximum R177.12 a month)', url: 'https://www.sars.gov.za/latest-news/unemployment-insurance-fund-ceiling-earnings/' },
  ],
  assumptions: [
    'Figures are for the SARS 2027 tax year, 1 March 2026 to 28 February 2027, which is the year in force on 1 January 2027.',
    'The salary is your only income, it is paid evenly over a full tax year, and it is all remuneration for PAYE.',
    'Your age is your age on the last day of the tax year (28 February 2027), as SARS uses for rebates.',
    'Medical scheme fees tax credits are R376 a month for each of the first two people covered and R254 for each extra dependant. They can reduce tax to nil but do not create a refund. The additional medical expenses tax credit (extra credit for people 65 and over, or for disability) is not included.',
    'Retirement fund contributions (pension, provident and retirement annuity, including any employer contributions you enter) are deductible up to 27.5% of your salary and R430 000 a year.',
    'UIF is 1% of pay up to R17 712 a month (R177.12 a month at most). Untick it if you work under 24 hours a month or in national or provincial government.',
  ],
  method: [
    'Taxable income = salary minus deductible retirement contributions (the lesser of what you pay, 27.5% of salary and R430 000).',
    'Tax from the SARS 2027 table: 18% up to R245 100, then 26%, 31%, 36%, 39%, 41% and 45% above R1 878 600, with the listed base amounts.',
    'Less rebates: primary R17 820, plus secondary R9 765 from age 65 and tertiary R3 249 from age 75. This gives tax-free thresholds of R99 000, R153 250 and R171 300.',
    'Less medical scheme fees tax credits: 12 x (R376 each for the first two people + R254 for each extra dependant), but not below nil.',
    'UIF = 1% of monthly pay, up to R17 712 a month; the employer pays the same 1%.',
    'Take-home pay = salary minus income tax, UIF and your retirement contributions.',
  ],
  faq: [
    { q: 'How much can I earn before paying tax in South Africa?', a: 'For the 2027 tax year the tax threshold is R99 000 under 65, R153 250 from 65 and R171 300 from 75. Below that, the rebates cancel the tax.' },
    { q: 'When does the 2027 tax year run?', a: 'From 1 March 2026 to 28 February 2027. SARS names tax years after the year they end in.' },
    { q: 'How do medical aid tax credits work?', a: 'If you pay medical scheme fees, you get R376 a month for yourself, R376 for your first dependant and R254 for each further dependant, taken off your tax. They cannot make tax negative.' },
    { q: 'How much of my retirement contributions is tax-deductible?', a: 'Up to 27.5% of the greater of your remuneration or taxable income, capped at R430 000 a year. Any excess carries forward to later years.' },
    { q: 'What is the most UIF I pay?', a: 'R177.12 a month (1% of the R17 712 ceiling), or R2 125.44 a year. Your employer pays a matching 1%.' },
  ],
  guide: 'South Africa taxes employment income on a sliding scale. SARS names its tax years after the February they end in, so the 2027 tax year runs from 1 March 2026 to 28 February 2027 and is the one in force now. For that year the table starts at 18% on the first R245 100 of taxable income and rises through 26%, 31%, 36%, 39% and 41% to 45% on income above R1 878 600. The brackets and rebates were raised for inflation in Budget 2026.\n\nEveryone gets the primary rebate of R17 820, which means no tax on income up to R99 000. From age 65 a secondary rebate of R9 765 is added, and from age 75 a tertiary rebate of R3 249, lifting the thresholds to R153 250 and R171 300.\n\nTwo common items lower the tax. Medical scheme fees tax credits are fixed amounts: R376 a month for you, R376 for your first dependant and R254 for each other dependant. Contributions to pension, provident and retirement annuity funds are deducted from income, up to 27.5% of your remuneration and no more than R430 000 a year.\n\nYour employer also deducts UIF, 1% of your pay up to a ceiling of R17 712 a month, so never more than R177.12 a month, and pays a matching 1%. Take-home pay is what is left after income tax, UIF and your own retirement contributions. Enter your age, medical aid members and retirement contributions under the options to match your payslip.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 420000, min: 0, step: 1000, main: true },
  { id: 'age', label: 'Age on 28 February 2027', type: 'select', default: 'under65', options: [{ value: 'under65', label: 'Under 65' }, { value: '65to74', label: '65 to 74' }, { value: '75plus', label: '75 or over' }] },
  { id: 'medPeople', label: 'People on your medical aid (incl. you)', type: 'number', default: 0, min: 0, max: 20, step: 1, help: 'Enter 0 if you do not pay medical scheme fees.' },
  { id: 'retirement', label: 'Retirement contributions per year', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'Pension, provident or retirement annuity contributions.' },
  { id: 'uif', label: 'Pay UIF', type: 'checkbox', default: true, advanced: true },
];

export function calculate(v) {
  const gross = Math.max(0, num(v.salary));
  if (!(gross > 0)) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in rand to see your tax and take-home pay.', notes: [] };
  }
  const age = ['under65', '65to74', '75plus'].includes(v.age) ? v.age : 'under65';
  const notes = [];
  const contrib = Math.max(0, num(v.retirement));
  const limit = Math.min(ZA_2027.retirement.share * gross, ZA_2027.retirement.cap);
  const deduct = Math.min(contrib, limit);
  if (contrib > limit) notes.push(`Only ${fmt(deduct)} of your retirement contributions is deductible this year (27.5% of salary, at most R430 000); the rest carries forward.`);
  const ti = gross - deduct;
  const { tax: tableTax, rate } = zaTableTax(ti);
  const rebate = Math.min(tableTax, zaRebate(age));
  const afterRebate = tableTax - rebate;
  const mtcFull = zaMedicalCredit(v.medPeople);
  const mtc = Math.min(afterRebate, mtcFull);
  if (mtcFull > mtc) notes.push('Your medical scheme fees tax credit is more than your tax, so part of it is unused (it does not create a refund).');
  const tax = afterRebate - mtc;
  const uifOn = v.uif !== false && v.uif !== 'false';
  const uifBase = Math.min(gross / 12, ZA_2027.uif.ceilingMonthly) * 12;
  const uif = uifOn ? uifBase * ZA_2027.uif.rate : 0;
  const net = gross - tax - uif - contrib;
  const lines = [
    { id: 'income_tax', label: 'Income tax (PAYE)', amount: tax, kind: 'tax' },
    { id: 'uif', label: 'UIF (1%)', amount: uif, kind: 'social' },
  ];
  if (contrib > 0) lines.push({ id: 'retirement', label: 'Retirement fund contributions', amount: contrib, kind: 'pension' });
  lines.push({ id: 'taxable', label: 'Taxable income', amount: ti, kind: 'info' });
  lines.push({ id: 'tax_before_rebates', label: 'Tax before rebates and credits', amount: tableTax, kind: 'info' });
  lines.push({ id: 'rebates', label: 'Age rebates used', amount: rebate, kind: 'info' });
  if (mtcFull > 0) lines.push({ id: 'medical_credit', label: 'Medical scheme fees tax credit used', amount: mtc, kind: 'info' });
  lines.push({ id: 'employer_cost', label: 'Employer cost (salary + employer UIF)', amount: gross + uif, kind: 'info' });
  const marginal = (tax > 0 ? rate : 0) + (uifOn && gross / 12 < ZA_2027.uif.ceilingMonthly ? ZA_2027.uif.rate : 0);
  if (tax === 0) notes.push(`You pay no income tax: your taxable income is below the threshold of ${fmt(ZA_2027.thresholds[age])}, or credits cover the tax.`);
  const eff = (tax + uif) / gross;
  return {
    headline: { label: 'Take-home pay', amount: net },
    gross,
    lines,
    marginalRate: marginal,
    effectiveRate: eff,
    summary: `You keep ${fmt(net)} a year (${fmt(net / 12)} a month); ${(eff * 100).toFixed(1)}% of your salary goes to income tax and UIF in the 2027 tax year.`,
    notes,
  };
}
