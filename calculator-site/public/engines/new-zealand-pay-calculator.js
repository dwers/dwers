// New Zealand pay calculator for the 2026-27 tax year (1 April 2026 to 31 March 2027, IRD "2027 tax year").
// Income tax, ACC earners' levy, KiwiSaver, student loan repayments and the independent earner tax credit (IETC).
// Pure ES module, no imports.

const fmt = (n) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const pct = (x) => `${(x * 100).toFixed(2).replace(/\.?0+$/, '')}%`;

export const NZ_2027 = {
  brackets: [[15600, 0.105], [53500, 0.175], [78100, 0.30], [180000, 0.33], [Infinity, 0.39]],
  acc: { rate: 0.0175, maxEarnings: 156641 },
  studentLoan: { threshold: 24128, rate: 0.12 },
  ietc: { min: 24000, abateFrom: 66000, max: 70000, amount: 520, abateRate: 0.13 },
  kiwiSaver: { rates: [3, 3.5, 4, 6, 8, 10], employer: 0.035, govPerDollar: 0.25, govMax: 260.72, govIncomeCap: 180000 },
  esct: [[18720, 0.105], [64200, 0.175], [93720, 0.30], [216000, 0.33], [Infinity, 0.39]],
};
const R = NZ_2027;

export function incomeTax(income) {
  let t = 0, lo = 0;
  for (const [top, rate] of R.brackets) { if (income > lo) t += (Math.min(income, top) - lo) * rate; lo = top; }
  return t;
}
export function accLevy(earnings) { return R.acc.rate * Math.min(Math.max(0, earnings), R.acc.maxEarnings); }
export function ietc(income) {
  const i = R.ietc;
  if (income < i.min || income >= i.max) return 0;
  return Math.max(0, i.amount - Math.max(0, income - i.abateFrom) * i.abateRate);
}
function esctRate(base) { for (const [top, rate] of R.esct) if (base <= top) return rate; return 0.39; }

export const META = {
  id: 'new-zealand-pay-calculator',
  category: 'pay-and-salary',
  title: 'New Zealand Pay Calculator 2026-27',
  short: 'NZ take-home pay',
  country: 'NZ',
  lang: 'en',
  currency: 'NZD',
  year: '2026-27',
  periods: ['year', 'month', 'fortnight', 'week'],
  description: 'New Zealand take-home pay for 2026-27 after PAYE tax, ACC earners\' levy, KiwiSaver, student loan and the independent earner tax credit.',
  checked: '2026-12-31',
  sources: [
    { label: 'Inland Revenue: Tax rates for individuals', url: 'https://www.ird.govt.nz/income-tax/income-tax-for-individuals/tax-codes-and-tax-rates-for-individuals/tax-rates-for-individuals' },
    { label: 'Inland Revenue: IR335 Employer\'s guide (September 2026) – ACC levy, student loan, KiwiSaver, IETC for 2026-27', url: 'https://www.ird.govt.nz/-/media/project/ir/home/documents/forms-and-guides/ir300---ir399/ir335/ir335.pdf?modified=20260914215411' },
    { label: 'Inland Revenue: IR340 weekly and fortnightly PAYE deduction tables from 1 April 2026', url: 'https://www.ird.govt.nz/-/media/project/ir/home/documents/forms-and-guides/ir300---ir399/ir340/ir340-apr-2026.pdf' },
    { label: 'Inland Revenue: IR341 four-weekly and monthly PAYE deduction tables from 1 April 2026', url: 'https://www.ird.govt.nz/-/media/project/ir/home/documents/forms-and-guides/ir300---ir399/ir341/ir341-apr-2026.pdf' },
    { label: 'Inland Revenue: KiwiSaver changes', url: 'https://www.ird.govt.nz/kiwisaver-changes' },
    { label: 'Inland Revenue: Changing my KiwiSaver contribution rate', url: 'https://www.ird.govt.nz/kiwisaver/kiwisaver-individuals/making-changes-to-my-kiwisaver/changing-my-kiwisaver-contribution-rate' },
    { label: 'Inland Revenue: Changes to the KiwiSaver contribution rate (2026 news)', url: 'https://www.ird.govt.nz/updates/news-folder/2026/changes-to-the-kiwisaver-contribution-rate' },
    { label: 'Inland Revenue: Repaying my student loan when I earn salary or wages', url: 'https://www.ird.govt.nz/student-loans/living-in-new-zealand-with-a-student-loan/repaying-my-student-loan-when-i-earn-salary-or-wages' },
  ],
  assumptions: [
    'Tax year 2026-27, which runs from 1 April 2026 to 31 March 2027 (Inland Revenue calls it the 2027 tax year).',
    'The salary is from one main job (tax code M), paid evenly through the year, and it is your only income; you are a New Zealand tax resident.',
    'PAYE tables round each pay to the cent, so a payslip can differ from these yearly figures by a few cents.',
    'KiwiSaver employee contributions and student loan repayments are worked out on gross salary; KiwiSaver contributions are not tax-deductible.',
    'The independent earner tax credit is only given when you tick it; it is not available if you get NZ Super, a main benefit, Working for Families or certain other payments.',
  ],
  method: [
    'Income tax is 10.5% up to $15,600, 17.5% to $53,500, 30% to $78,100, 33% to $180,000 and 39% above.',
    'ACC earners\' levy is 1.75% of earnings up to $156,641 (at most $2,741.22 a year).',
    'The independent earner tax credit is $520 a year for income from $24,000 to $66,000, reduced by 13 cents for each dollar over $66,000, and nil from $70,000.',
    'KiwiSaver takes your chosen rate (3.5% default; 3% with a temporary rate reduction; or 4%, 6%, 8% or 10%) of gross pay; your employer adds at least 3.5%, less ESCT.',
    'Student loan repayments are 12% of pay over $24,128 a year ($464 a week).',
    'Take-home pay is salary minus income tax (after any IETC), ACC levy, KiwiSaver and student loan repayments.',
  ],
  faq: [
    { q: 'What KiwiSaver rate applies from 1 April 2026?', a: 'The default employee rate and the minimum employer contribution rose from 3% to 3.5% on 1 April 2026. You can choose 4%, 6%, 8% or 10% instead, or apply for a temporary reduction to 3% for 3 to 12 months. The default rises again to 4% on 1 April 2028.' },
    { q: 'How much is the ACC earners\' levy for 2026-27?', a: '1.75% of your earnings (including GST), up from 1 April 2026, on earnings up to $156,641. The most anyone pays is $2,741.22 for the year. It is included in the PAYE your employer deducts.' },
    { q: 'When do I repay my student loan?', a: 'Once your pay is over the repayment threshold of $24,128 a year ($464 a week), your employer deducts 12 cents of every dollar above it. Loans are interest-free while you live in New Zealand.' },
    { q: 'Who gets the independent earner tax credit?', a: 'Tax residents earning $24,000 to $70,000 a year who do not get Working for Families, a main benefit, NZ Super or similar payments. It is worth up to $10 a week, claimed by using the ME tax code or in your end-of-year assessment.' },
  ],
  guide: 'This calculator shows what you keep from a New Zealand salary in the 2026-27 tax year, which runs from 1 April 2026 to 31 March 2027. Your employer deducts PAYE, which is income tax plus the ACC earners\' levy, and then any KiwiSaver contributions and student loan repayments.\n\nIncome tax is charged in steps: 10.5% on the first $15,600, 17.5% up to $53,500, 30% up to $78,100, 33% up to $180,000 and 39% on the rest. These thresholds have applied since 31 July 2024. The ACC earners\' levy, which pays for accident cover outside work, rose to 1.75% on 1 April 2026 and stops at earnings of $156,641. If you earn between $24,000 and $70,000 and do not get Working for Families or a benefit, the independent earner tax credit can reduce your tax by up to $520 a year.\n\nKiwiSaver changed on 1 April 2026: the default employee rate and the employer\'s minimum contribution both went up from 3% to 3.5% of gross pay. You can pick a higher rate, or ask Inland Revenue for a temporary reduction to 3%. Your employer\'s contribution is paid on top of your salary, less employer superannuation contribution tax (ESCT), and the government adds 25 cents per dollar you contribute, up to $260.72 a year, if your income is $180,000 or less.\n\nWith a student loan, 12% of every dollar you earn over $24,128 a year goes to repayments. The amounts here are full-year figures spread evenly over each pay; PAYE tables work each pay separately, so payslips can differ by a few cents.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 70000, min: 0, step: 1000, main: true },
  { id: 'kiwisaver', label: 'KiwiSaver contribution', type: 'select', default: '3.5', options: [
    { value: 'none', label: 'Not in KiwiSaver' },
    { value: '3', label: '3% (temporary rate reduction)' },
    { value: '3.5', label: '3.5% (default from 1 April 2026)' },
    { value: '4', label: '4%' }, { value: '6', label: '6%' }, { value: '8', label: '8%' }, { value: '10', label: '10%' },
  ] },
  { id: 'studentLoan', label: 'I have a student loan', type: 'checkbox', default: false },
  { id: 'ietc', label: 'Claim the independent earner tax credit (IETC)', type: 'checkbox', default: false, help: 'For income of $24,000 to $70,000 with no Working for Families, benefit or NZ Super.' },
];

export function calculate(v) {
  const salary = Math.max(0, num(v.salary));
  if (!(salary > 0)) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary to see your take-home pay.', notes: [] };
  }
  const ksKey = String(v.kiwisaver ?? '3.5');
  const ksRate = ksKey === 'none' ? 0 : (R.kiwiSaver.rates.includes(Number(ksKey)) ? Number(ksKey) / 100 : 0.035);
  const taxGross = incomeTax(salary);
  const credit = v.ietc ? Math.min(taxGross, ietc(salary)) : 0;
  const tax = taxGross - credit;
  const acc = accLevy(salary);
  const ks = ksRate * salary;
  const sl = v.studentLoan ? R.studentLoan.rate * Math.max(0, salary - R.studentLoan.threshold) : 0;
  const takeHome = salary - tax - acc - ks - sl;

  const d = 1;
  const taxD = incomeTax(salary + d) - (v.ietc ? Math.min(incomeTax(salary + d), ietc(salary + d)) : 0);
  const marginalRate = Math.max(0, ((taxD - tax) + (accLevy(salary + d) - acc)) / d);
  const effectiveRate = (tax + acc) / salary;

  const lines = [
    { id: 'income_tax', label: credit > 0 ? 'Income tax (after IETC)' : 'Income tax', amount: tax, kind: 'tax' },
    { id: 'acc', label: "ACC earners' levy (1.75%)", amount: acc, kind: 'social' },
  ];
  if (ks > 0) lines.push({ id: 'kiwisaver', label: `KiwiSaver (${pct(ksRate)})`, amount: ks, kind: 'pension' });
  if (v.studentLoan) lines.push({ id: 'student_loan', label: 'Student loan repayment (12%)', amount: sl, kind: 'loan' });
  lines.push({ id: 'paye', label: 'PAYE (income tax + ACC levy)', amount: tax + acc, kind: 'info' });
  lines.push({ id: 'taxable_income', label: 'Taxable income', amount: salary, kind: 'info' });
  if (credit > 0) lines.push({ id: 'ietc', label: 'Independent earner tax credit (already deducted)', amount: credit, kind: 'info' });
  let employerKs = 0;
  if (ksRate > 0) {
    employerKs = R.kiwiSaver.employer * salary;
    const esct = esctRate(salary + employerKs);
    lines.push({ id: 'employer_kiwisaver', label: 'Employer KiwiSaver (3.5%, before ESCT)', amount: employerKs, kind: 'info' });
    lines.push({ id: 'employer_kiwisaver_net', label: `Employer KiwiSaver after ESCT (${pct(esct)})`, amount: employerKs * (1 - esct), kind: 'info' });
    if (salary <= R.kiwiSaver.govIncomeCap) lines.push({ id: 'gov_contribution', label: 'Government contribution (up to $260.72)', amount: Math.min(R.kiwiSaver.govMax, R.kiwiSaver.govPerDollar * ks), kind: 'info' });
  }
  lines.push({ id: 'employer_cost', label: 'Total cost to employer', amount: salary + employerKs, kind: 'info' });

  const notes = ['Figures are for the 2026-27 tax year (1 April 2026 to 31 March 2027) and are spread evenly over each pay.'];
  if (salary > R.acc.maxEarnings) notes.push(`The ACC earners' levy stops at earnings of ${fmt(R.acc.maxEarnings)}, so you pay the maximum of $2,741.22.`);
  if (v.ietc && credit === 0) notes.push('The independent earner tax credit only applies to income from $24,000 up to $70,000.');
  if (!v.ietc && salary >= R.ietc.min && salary < R.ietc.max) notes.push(`You may be able to claim the independent earner tax credit of up to ${fmt(ietc(salary))} a year if you do not get Working for Families, a benefit or NZ Super.`);
  if (ksKey === '3') notes.push('A temporary rate reduction to 3% lasts 3 to 12 months and needs approval from Inland Revenue; your employer may choose to match it at 3% (this calculator shows the 3.5% employer minimum).');
  if (ksRate > 0 && salary > R.kiwiSaver.govIncomeCap) notes.push('Above $180,000 taxable income you do not get the government KiwiSaver contribution.');
  if (v.studentLoan && sl === 0) notes.push('No student loan repayment: your pay is under the $24,128 threshold.');

  const summary = `You keep ${fmt(takeHome)} a year from ${fmt(salary)} in 2026-27; ${pct(Math.round(effectiveRate * 1000) / 1000)} of your salary goes to income tax and the ACC levy.`;
  return { headline: { label: 'Take-home pay', amount: takeHome }, gross: salary, lines, marginalRate, effectiveRate, summary, notes };
}
