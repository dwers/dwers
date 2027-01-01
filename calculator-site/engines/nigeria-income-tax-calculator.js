// Nigeria PAYE / personal income tax calculator for 2027, under the Nigeria Tax Act 2025 (in force from 1 January 2026).
// Bands: Fourth Schedule; eligible deductions and rent relief: section 30(2)(a); minimum-wage exemption: section 58.
// Pension: Pension Reform Act 2014 (PenCom). NHF: National Housing Fund Act s.4(1). Pure ES module, no imports.

// Fourth Schedule bands: [width of band, rate]. Last band has no upper limit.
export const NG_2027 = {
  bands: [
    [800000, 0],
    [2200000, 0.15],
    [9000000, 0.18],
    [13000000, 0.21],
    [25000000, 0.23],
    [Infinity, 0.25],
  ],
  rentRelief: { rate: 0.20, cap: 500000 },
  pension: { employee: 0.08, employer: 0.10 },
  nhf: 0.025,
  minimumWageYear: 70000 * 12, // National Minimum Wage (Amendment) Act 2024: N70,000 a month
};

export function bandTax(income) {
  let left = Math.max(0, income), tax = 0, rate = 0, start = 0;
  const parts = [];
  for (const [width, r] of NG_2027.bands) {
    if (left <= 0) break;
    const slice = Math.min(left, width);
    tax += slice * r;
    parts.push({ from: start, slice, rate: r, tax: slice * r });
    rate = r; left -= slice; start += width;
  }
  return { tax, rate, parts };
}

const fmt = (n) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const pct = (x) => `${(x * 100).toFixed(1).replace(/\.0$/, '')}%`;
const num = (x, d = 0) => (x === '' || x == null || !Number.isFinite(Number(x)) ? d : Number(x));
const share = (x, d) => Math.min(100, Math.max(0, num(x, d))) / 100;

export const META = {
  id: 'nigeria-income-tax-calculator',
  category: 'pay-and-salary',
  title: 'Nigeria PAYE Income Tax Calculator 2027 (Nigeria Tax Act 2025)',
  short: 'Nigeria PAYE tax',
  country: 'NG',
  lang: 'en',
  currency: 'NGN',
  year: '2027',
  periods: ['year', 'month'],
  description: 'Work out Nigeria PAYE for 2027 under the Nigeria Tax Act 2025 bands, with 8% pension, NHF, NHIS and rent relief, and your monthly take-home pay.',
  checked: '2026-12-31',
  sources: [
    { label: 'Nigeria Tax Act 2025 (published Act): section 30 eligible deductions and rent relief, section 58 minimum-wage exemption', url: 'https://africacheck.org/sites/default/files/media/documents/2025-07/NIGERIA-TAX-ACT-2025.pdf' },
    { label: 'KPMG Nigeria: The Nigeria Tax Act 2025 (Fourth Schedule bands, rent relief replacing CRA)', url: 'https://assets.kpmg.com/content/dam/kpmg/ng/pdf/2025/06/The%20Nigeria%20Tax%20Act%20(NTA),%202025.pdf' },
    { label: 'PwC Worldwide Tax Summaries: Nigeria, taxes on personal income (NTA bands from 1 January 2026)', url: 'https://taxsummaries.pwc.com/nigeria/individual/taxes-on-personal-income' },
    { label: 'PwC Worldwide Tax Summaries: Nigeria, significant developments (CRA removed, rent relief, deductions kept)', url: 'https://taxsummaries.pwc.com/nigeria/individual/significant-developments' },
    { label: 'PenCom: Contributory Pension Scheme FAQ (8% employee, 10% employer of monthly emoluments)', url: 'https://www.pencom.gov.ng/wp-content/uploads/2020/06/FREQUENTLY-ASK-QUESTION-2020-ENGLISH-MAIN-VISUAL.pdf' },
    { label: 'Federal Mortgage Bank of Nigeria: National Housing Fund Act, section 4(1) (2.5% of basic salary)', url: 'https://fmbn.gov.ng/documents/National_Housing_Fund_Act.pdf' },
    { label: 'ThisDay (16 Oct 2026): minimum wage still N70,000, review due 1 June 2027', url: 'https://www.thisdaylive.com/2026/10/16/minimum-wage-review-due-in-june-2027-fg-tells-labour/' },
    { label: 'Legit.ng (Dec 2026): Finance Bill 2027 proposal to raise the 0% band to N1.2 million, not yet law', url: 'https://www.legit.ng/business-economy/money/1749186-tinubu-announces-major-personal-income-tax/' },
  ],
  assumptions: [
    'Figures are for the 2027 year of assessment (January to December 2027) under the Nigeria Tax Act 2025, which took effect on 1 January 2026.',
    'The Finance Bill 2027 proposes a larger 0% band of N1.2 million; it was not law when this page was checked, so the N800,000 band is used.',
    'We could not open a copy of the Act on the Nigeria Revenue Service website; the bands come from the published Act as summarised by KPMG and PwC, and the deductions from the Act text itself.',
    'Pension is 8% of the share of pay you mark as pensionable (at least basic + housing + transport). NHF is 2.5% of basic salary if you contribute. NHIS is whatever percentage of basic your employer deducts, if any.',
    'Pension, NHF, NHIS, life insurance or annuity premiums, mortgage interest on your own home and rent relief (20% of rent, up to N500,000) are taken off before tax, as section 30 allows.',
    'Anyone earning no more than the national minimum wage (N70,000 a month) pays no income tax.',
    'PAYE is worked out on the yearly figures and spread evenly over 12 months. Benefits in kind and state levies are not included.',
  ],
  method: [
    'Eligible deductions = pension (8% of pensionable pay) + NHF (2.5% of basic, if chosen) + NHIS + life insurance premiums + mortgage interest + rent relief.',
    'Rent relief = 20% of yearly rent paid, but no more than N500,000.',
    'Chargeable income = gross salary minus eligible deductions.',
    'Tax on chargeable income: first N800,000 at 0%, next N2.2 million at 15%, next N9 million at 18%, next N13 million at 21%, next N25 million at 23%, and 25% above N50 million.',
    'Take-home pay = gross minus PAYE, pension, NHF and NHIS; monthly figures are the yearly ones divided by 12.',
  ],
  faq: [
    { q: 'How much salary is tax-free in Nigeria from 2026?', a: 'The first N800,000 of chargeable income each year is taxed at 0%, and anyone on the national minimum wage (N70,000 a month) pays no tax at all. Because pension and other deductions come off first, a worker earning up to about N72,460 a month who pays only the 8% pension has no PAYE to pay.' },
    { q: 'What happened to the consolidated relief allowance?', a: 'The Nigeria Tax Act 2025 removed the CRA. In its place, tenants can claim rent relief of 20% of the rent they pay, capped at N500,000 a year, and keep deductions for pension, NHF, NHIS, life insurance and mortgage interest.' },
    { q: 'Is pension deducted before tax?', a: 'Yes. Your 8% contribution under the Pension Reform Act is an eligible deduction, so PAYE is worked out on what is left after it. NHF and NHIS contributions are also deducted before tax.' },
    { q: 'Will the tax bands change in 2027?', a: 'A Finance Bill 2027 sent to the National Assembly in December 2026 proposes raising the 0% band from N800,000 to N1.2 million. Until it is passed and signed, the 2026 bands still apply.' },
  ],
  guide: 'Nigeria rebuilt its personal income tax with the Nigeria Tax Act 2025, which replaced the Personal Income Tax Act from 1 January 2026. The year of assessment is the calendar year, and employers deduct tax monthly through PAYE on behalf of the state where you live, using one national table.\n\nThe new table is simpler and kinder to low earners. The first N800,000 of chargeable income is taxed at 0%, then 15% on the next N2.2 million, 18% on the next N9 million, 21% on the next N13 million, 23% on the next N25 million and 25% on everything above N50 million. People earning the national minimum wage are fully exempt.\n\nThe old consolidated relief allowance is gone. Chargeable income is now gross pay minus eligible deductions: your pension contribution (at least 8% of basic, housing and transport pay), National Housing Fund contributions (2.5% of basic salary), health insurance contributions, life insurance or annuity premiums, interest on a loan for your own home, and rent relief of 20% of the rent you pay, up to N500,000 a year. You may need receipts or a tenancy agreement to claim them.\n\nEnter your yearly gross pay and the options that apply to you. The result shows PAYE, pension, NHF and NHIS, your take-home pay per year and per month, and the employer pension on top. Actual payslips can differ slightly where employers treat allowances or benefits in kind differently.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 6000000, min: 0, step: 50000, main: true, help: 'Total yearly pay before any deductions, in naira (monthly pay x 12).' },
  { id: 'rent', label: 'Yearly rent you pay', type: 'money', default: 0, min: 0, step: 50000, help: 'For rent relief: 20% of rent, up to N500,000. Leave empty if you own your home.' },
  { id: 'pension', label: 'Pension contribution', type: 'percent', default: 8, min: 0, max: 100, step: 0.5, help: 'Employee share under the Pension Reform Act; the legal minimum is 8%.' },
  { id: 'pensionable', label: 'Pensionable pay (basic + housing + transport) as % of gross', type: 'percent', default: 100, min: 0, max: 100, step: 1, advanced: true },
  { id: 'nhf', label: 'I pay National Housing Fund (2.5% of basic)', type: 'checkbox', default: false },
  { id: 'basic', label: 'Basic salary as % of gross', type: 'percent', default: 100, min: 0, max: 100, step: 1, advanced: true, help: 'Used for NHF and NHIS.' },
  { id: 'nhis', label: 'NHIS health insurance (% of basic)', type: 'percent', default: 0, min: 0, max: 20, step: 0.5, advanced: true, help: 'Only if your employer deducts it from your pay.' },
  { id: 'insurance', label: 'Yearly life insurance or annuity premiums', type: 'money', default: 0, min: 0, step: 10000, advanced: true },
  { id: 'mortgage', label: 'Yearly interest on a loan for your own home', type: 'money', default: 0, min: 0, step: 10000, advanced: true },
];

export function calculate(v) {
  const raw = Number(v.salary);
  if (v.salary === '' || v.salary == null || !Number.isFinite(raw) || raw < 0) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in naira to see your PAYE and take-home pay.', notes: [] };
  }
  const gross = raw;
  const pRate = Math.min(100, Math.max(0, num(v.pension, 8))) / 100;
  const pensionable = gross * share(v.pensionable, 100);
  const basic = gross * share(v.basic, 100);
  const pension = pensionable * pRate;
  const nhf = v.nhf === true || v.nhf === 'true' ? basic * NG_2027.nhf : 0;
  const nhisRate = Math.min(20, Math.max(0, num(v.nhis, 0))) / 100;
  const nhis = basic * nhisRate;
  const insurance = Math.max(0, num(v.insurance));
  const mortgage = Math.max(0, num(v.mortgage));
  const rent = Math.max(0, num(v.rent));
  const rentRelief = Math.min(rent * NG_2027.rentRelief.rate, NG_2027.rentRelief.cap);
  const deductions = pension + nhf + nhis + insurance + mortgage + rentRelief;
  const chargeable = Math.max(0, gross - deductions);
  const minWage = gross > 0 && gross <= NG_2027.minimumWageYear;
  const bt = bandTax(chargeable);
  const tax = minWage ? 0 : bt.tax;
  const contributions = pension + nhf + nhis;
  const takeHome = gross - tax - contributions;

  // Marginal rate on one more naira of gross: contributions per naira plus tax on what is left after them.
  const cPer = share(v.pensionable, 100) * pRate + (nhf > 0 ? share(v.basic, 100) * NG_2027.nhf : 0) + share(v.basic, 100) * nhisRate;
  const marginalRate = minWage || chargeable <= 0 ? cPer : bt.rate * (1 - cPer) + cPer;
  const effectiveRate = gross > 0 ? (tax + contributions) / gross : 0;

  const lines = [{ id: 'income_tax', label: 'PAYE income tax', amount: tax, kind: 'tax' }];
  if (pension > 0) lines.push({ id: 'pension', label: `Pension (${+(pRate * 100).toFixed(2)}%)`, amount: pension, kind: 'pension' });
  if (nhf > 0) lines.push({ id: 'nhf', label: 'National Housing Fund (2.5% of basic)', amount: nhf, kind: 'social' });
  if (nhis > 0) lines.push({ id: 'nhis', label: 'NHIS health insurance', amount: nhis, kind: 'social' });
  if (rentRelief > 0) lines.push({ id: 'rent_relief', label: 'Rent relief (taken off before tax)', amount: rentRelief, kind: 'info' });
  lines.push({ id: 'taxable_income', label: 'Chargeable income', amount: chargeable, kind: 'info' });
  lines.push({ id: 'monthly_tax', label: 'PAYE per month', amount: tax / 12, kind: 'info' });
  lines.push({ id: 'monthly_take_home', label: 'Take-home per month', amount: takeHome / 12, kind: 'info' });
  const employerPension = pensionable * NG_2027.pension.employer;
  lines.push({ id: 'employer_pension', label: 'Employer pension (10%)', amount: employerPension, kind: 'info' });
  lines.push({ id: 'employer_cost', label: 'Cost to employer (salary + employer pension)', amount: gross + employerPension, kind: 'info' });

  const notes = ['2027 figures under the Nigeria Tax Act 2025. A Finance Bill 2027 proposes a larger 0% band of N1.2 million; it is not law yet.'];
  if (minWage) notes.push('Pay at or below the national minimum wage (N70,000 a month) is exempt from income tax.');
  if (rent > 0 && rent * NG_2027.rentRelief.rate > NG_2027.rentRelief.cap) notes.push('Rent relief is capped at N500,000 a year.');
  if (pRate < NG_2027.pension.employee && pRate > 0) notes.push('The legal minimum employee pension contribution is 8%.');
  if (chargeable > 50000000) notes.push('Income above N50 million is taxed at the top rate of 25%.');

  const table = bt.parts.length && !minWage ? { title: 'Tax by band', columns: ['Band', 'Income in band', 'Rate', 'Tax'], rows: bt.parts.map((p) => [p.rate === 0.25 ? `Above ${fmt(p.from)}` : `${fmt(p.from)} to ${fmt(p.from + (NG_2027.bands.find((b) => b[1] === p.rate) || [0])[0])}`, fmt(p.slice), pct(p.rate), fmt(p.tax)]) } : undefined;

  const summary = gross === 0
    ? 'With no salary there is no tax to pay.'
    : `On ${fmt(gross)} a year you pay ${fmt(tax)} PAYE (${fmt(tax / 12)} a month) and ${fmt(contributions)} in pension and other contributions, keeping ${fmt(takeHome)} (${fmt(takeHome / 12)} a month); that is ${pct(effectiveRate)} of your pay in deductions.`;

  return { headline: { label: 'Take-home pay', amount: takeHome }, gross, lines, marginalRate, effectiveRate, summary, notes, table };
}
