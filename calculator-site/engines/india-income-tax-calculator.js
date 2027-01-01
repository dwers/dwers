// India income tax calculator, tax year 2026-27 (FY 2026-27, 1 April 2026 to 31 March 2027), the first tax year under the
// Income-tax Act, 2025, with rates for the year from the Finance Act, 2026. Salaried resident individuals, new regime
// (section 202, default) or old regime. All figures read from incometaxindia.gov.in / EPFO / Ministry of Labour pages on
// 2026-12-31 (see META.sources). Pure ES module, no imports.

export const IN_2026_27 = {
  // Section 202(1) new regime slabs: [lower bound, rate on income above it].
  newSlabs: [[0, 0], [400000, 0.05], [800000, 0.10], [1200000, 0.15], [1600000, 0.20], [2000000, 0.25], [2400000, 0.30]],
  // Old (regular) regime slabs by age (Finance Act 2026, First Schedule, Paragraph A).
  oldSlabs: {
    below60: [[0, 0], [250000, 0.05], [500000, 0.20], [1000000, 0.30]],
    '60to79': [[0, 0], [300000, 0.05], [500000, 0.20], [1000000, 0.30]],
    '80plus': [[0, 0], [500000, 0.20], [1000000, 0.30]],
  },
  // Section 19: standard deduction from salary.
  standardDeduction: { new: 75000, old: 50000 },
  // Section 156 rebate.
  rebate: { new: { limit: 1200000, max: 60000 }, old: { limit: 500000, max: 12500 } },
  // Finance Act 2026 section 3(4): surcharge on income-tax by total income [threshold, rate above it].
  surcharge: {
    old: [[5000000, 0.10], [10000000, 0.15], [20000000, 0.25], [50000000, 0.37]],
    new: [[5000000, 0.10], [10000000, 0.15], [20000000, 0.25]],
  },
  cess: 0.04, // Health and Education Cess on income-tax plus surcharge
  // Section 123 (with Schedule XV) and section 126 limits.
  limit123: 150000,
  limit126Self: { below60: 25000, senior: 50000 },
  limit126Parents: 50000, // Rs 50,000 if a parent is a senior citizen, otherwise Rs 25,000
  // EPF: employee 12% of basic wages (basic + DA); statutory wage ceiling Rs 15,000 a month.
  epfRate: 0.12,
  epfCeilingYear: 15000 * 12,
};

const R = IN_2026_27;
const num = (x) => (Number.isFinite(Number(x)) ? Math.max(0, Number(x)) : 0);
const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const pct = (x) => `${(x * 100).toFixed(1).replace(/\.0$/, '')}%`;

export function slabTax(income, slabs) {
  let tax = 0;
  for (let i = 0; i < slabs.length; i++) {
    const [lo, rate] = slabs[i];
    const hi = i + 1 < slabs.length ? slabs[i + 1][0] : Infinity;
    if (income > lo) tax += (Math.min(income, hi) - lo) * rate;
  }
  return tax;
}

// Income-tax after the section 156 rebate (with its marginal relief in the new regime).
export function taxAfterRebate(ti, regime, age) {
  const slabs = regime === 'new' ? R.newSlabs : R.oldSlabs[age] || R.oldSlabs.below60;
  const tax = slabTax(ti, slabs);
  const rb = R.rebate[regime];
  let rebate = 0;
  if (ti <= rb.limit) rebate = Math.min(tax, rb.max);
  else if (regime === 'new' && tax > ti - rb.limit) rebate = tax - (ti - rb.limit); // marginal relief just above Rs 12 lakh
  return { slab: tax, rebate, tax: tax - rebate };
}

function surchargeRate(ti, regime) {
  let rate = 0;
  for (const [t, r] of R.surcharge[regime]) if (ti > t) rate = r;
  return rate;
}

// Income-tax + surcharge with marginal relief at the threshold just crossed, then cess.
export function totalTax(ti, regime, age) {
  const base = taxAfterRebate(ti, regime, age);
  const rate = surchargeRate(ti, regime);
  let surcharge = base.tax * rate;
  let relief = 0;
  const crossed = R.surcharge[regime].filter(([t]) => ti > t).pop();
  if (crossed) {
    const T = crossed[0];
    const atT = taxAfterRebate(T, regime, age).tax * (1 + surchargeRate(T, regime));
    const cap = atT + (ti - T);
    if (base.tax + surcharge > cap) { relief = base.tax + surcharge - cap; surcharge -= relief; }
  }
  const cess = (base.tax + surcharge) * R.cess;
  return { ...base, surchargeRate: rate, surcharge, relief, cess, total: base.tax + surcharge + cess };
}

export const META = {
  id: 'india-income-tax-calculator',
  category: 'pay-and-salary',
  title: 'India Income Tax Calculator FY 2026-27 (New and Old Regime)',
  short: 'India income tax',
  country: 'IN',
  lang: 'en',
  currency: 'INR',
  year: '2026-27',
  periods: ['year', 'month'],
  description: 'Work out income tax on salary in India for tax year 2026-27 under the new or old regime, with rebate, surcharge, cess, EPF and take-home pay.',
  checked: '2026-12-31',
  sources: [
    { label: 'Income Tax Department: Income-tax Act, 2025, section 202 (new regime slabs)', url: 'https://www.incometaxindia.gov.in/w/section-202-78' },
    { label: 'Income Tax Department: Income-tax Act, 2025, section 156 (rebate up to Rs 60,000 / Rs 12,500)', url: 'https://www.incometaxindia.gov.in/w/section-156-84' },
    { label: 'Income Tax Department: Income-tax Act, 2025, section 19 (standard deduction Rs 75,000 / Rs 50,000)', url: 'https://www.incometaxindia.gov.in/w/section-19-199' },
    { label: 'Income Tax Department: Finance Act, 2026, First Schedule (old regime slabs by age, surcharge, marginal relief)', url: 'https://www.incometaxindia.gov.in/w/first-schedule-104' },
    { label: 'Income Tax Department: Finance Bill 2026, section 3 (tax year 2026-27 surcharge, section 202 surcharge, 4% cess)', url: 'https://incometaxindia.gov.in/Budgets%20and%20Bills/2026/Finance_Bill-2026.pdf' },
    { label: 'Income Tax Department: Income-tax Act, 2025, section 123 (Rs 1,50,000 limit)', url: 'https://www.incometaxindia.gov.in/w/section-123-96' },
    { label: 'Income Tax Department: Income-tax Act, 2025, Schedule XV (employee provident fund contribution qualifies)', url: 'https://www.incometaxindia.gov.in/w/schedule-xv-2' },
    { label: 'Income Tax Department: Income-tax Act, 2025, section 126 (health insurance limits)', url: 'https://www.incometaxindia.gov.in/w/section-126-96' },
    { label: 'Income Tax Department: FAQs on computation of tax (surcharge marginal relief examples, tax year 2026-27)', url: 'https://www.incometaxindia.gov.in/documents/d/guest/faqs-on-computation-of-tax' },
    { label: 'Ministry of Labour and Employment: EPF contribution 12% of wages, wage ceiling Rs 15,000 a month', url: 'https://labour.gov.in/sites/default/files/pib1942083.pdf' },
  ],
  assumptions: [
    'You are a resident individual and salary is your only income for tax year 2026-27 (1 April 2026 to 31 March 2027).',
    'The salary you enter is your yearly gross taxable salary before the standard deduction; tax-free allowances other than HRA are not separated out.',
    'The new regime allows only the Rs 75,000 standard deduction here, so HRA, section 123 (old 80C) and section 126 (old 80D) amounts are ignored under it.',
    'Old-regime deductions are capped at their limits: Rs 1,50,000 for section 123 including your EPF, Rs 25,000 (Rs 50,000 if you are 60 or over) for your own health insurance, and Rs 50,000 for parents (the limit is Rs 25,000 if no parent is a senior citizen).',
    'The HRA exemption is taken as the amount you enter; work it out from your rent, HRA and basic pay first.',
    'EPF is 12% of the basic salary you enter, or of Rs 15,000 a month if you tick the wage ceiling box; employer PF is shown for information.',
    'Professional tax, employer NPS and other special cases are not included.',
  ],
  method: [
    'New regime (default): taxable income = salary minus Rs 75,000; tax is 0% to Rs 4 lakh, 5% to Rs 8 lakh, 10% to Rs 12 lakh, 15% to Rs 16 lakh, 20% to Rs 20 lakh, 25% to Rs 24 lakh and 30% above.',
    'Old regime: taxable income = salary minus Rs 50,000, HRA exemption and capped deductions; tax is 0% to Rs 2.5 lakh (Rs 3 lakh at 60-79, Rs 5 lakh at 80+), 5% to Rs 5 lakh, 20% to Rs 10 lakh and 30% above.',
    'Rebate: up to Rs 60,000 when new-regime taxable income is Rs 12 lakh or less, with marginal relief so tax never exceeds the income above Rs 12 lakh; up to Rs 12,500 in the old regime when taxable income is Rs 5 lakh or less.',
    'Surcharge on tax: 10% above Rs 50 lakh, 15% above Rs 1 crore, 25% above Rs 2 crore and, in the old regime only, 37% above Rs 5 crore, with marginal relief so tax plus surcharge never rises by more than the income above the threshold.',
    'Health and Education Cess of 4% is added to tax plus surcharge; take-home pay is salary minus total tax and your EPF.',
  ],
  faq: [
    { q: 'Is salary up to Rs 12.75 lakh tax-free in the new regime?', a: 'Yes, for a resident whose only income is salary. The Rs 75,000 standard deduction brings Rs 12.75 lakh down to Rs 12 lakh of taxable income, and the section 156 rebate of up to Rs 60,000 cancels the tax on it.' },
    { q: 'Which regime should I choose?', a: 'The new regime is the default and has lower rates but almost no deductions. The old regime can work out cheaper if your HRA exemption, section 123 investments, health insurance and home-loan interest add up to a large amount. Try both here with your own figures.' },
    { q: 'What is marginal relief?', a: 'It stops a small rise in income from causing a big jump in tax. Just above Rs 12 lakh in the new regime, and just above each surcharge threshold, the extra tax is limited to the extra income over the threshold.' },
    { q: 'Do the old section numbers like 80C and 80D still apply?', a: 'From tax year 2026-27 the Income-tax Act, 2025 replaces the 1961 Act. The deductions are the same, but 80C is now section 123, 80D is section 126, the rebate (87A) is section 156 and the new regime (115BAC) is section 202.' },
  ],
  guide: 'Tax year 2026-27 runs from 1 April 2026 to 31 March 2027 and is the first year under the Income-tax Act, 2025, which replaced the 1961 Act. The phrase "assessment year" is gone: income and tax now share one "tax year". The slab rates and limits carried over unchanged, and the Finance Act, 2026 sets the surcharge and cess for the year.\n\nThe new regime is the default for salaried people. After a Rs 75,000 standard deduction, income is taxed from 5% above Rs 4 lakh up to 30% above Rs 24 lakh. A rebate of up to Rs 60,000 wipes out the tax when taxable income is Rs 12 lakh or less, so a salary of Rs 12.75 lakh pays nothing, and marginal relief smooths the step just above that point.\n\nThe old regime keeps the older slabs of 5%, 20% and 30%, with a higher tax-free amount for people aged 60 to 79 and 80 or over. In exchange for higher rates it lets you subtract the HRA exemption, up to Rs 1.5 lakh of investments such as EPF, PPF and life insurance, and health insurance premiums. It only pays off when those deductions are large.\n\nAbove Rs 50 lakh a surcharge is added to the tax, rising to 25% in the new regime and 37% in the old regime above Rs 5 crore, and 4% Health and Education Cess is charged on everything. Your employer deducts tax from your pay each month by spreading the yearly figure over the year, along with your 12% EPF contribution. Enter your basic salary to see your take-home pay after both.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 1500000, min: 0, step: 10000, main: true },
  { id: 'regime', label: 'Tax regime', type: 'select', default: 'new', options: [{ value: 'new', label: 'New regime (default)' }, { value: 'old', label: 'Old regime' }] },
  { id: 'age', label: 'Age (old regime)', type: 'select', default: 'below60', options: [{ value: 'below60', label: 'Below 60' }, { value: '60to79', label: '60 to 79' }, { value: '80plus', label: '80 or over' }] },
  { id: 'basic', label: 'Yearly basic salary (for EPF)', type: 'money', default: 600000, min: 0, step: 10000, advanced: true, help: 'Basic pay plus dearness allowance; leave empty for no EPF.' },
  { id: 'epfCeiling', label: 'EPF on Rs 15,000 a month wage ceiling only', type: 'checkbox', default: false, advanced: true },
  { id: 'hra', label: 'HRA exemption (old regime)', type: 'money', default: 0, min: 0, step: 1000, advanced: true },
  { id: 'd80c', label: 'Other 80C / section 123 investments (old regime)', type: 'money', default: 0, min: 0, step: 1000, advanced: true, help: 'PPF, ELSS, life insurance etc. Your EPF is added automatically; the total is capped at Rs 1,50,000.' },
  { id: 'd80d', label: 'Health insurance, self and family (80D, old regime)', type: 'money', default: 0, min: 0, step: 1000, advanced: true },
  { id: 'd80dParents', label: 'Health insurance, parents (80D, old regime)', type: 'money', default: 0, min: 0, step: 1000, advanced: true },
  { id: 'otherDed', label: 'Other old-regime deductions', type: 'money', default: 0, min: 0, step: 1000, advanced: true, help: 'For example NPS under old 80CCD(1B) or home-loan interest, already within their limits.' },
];

export function calculate(v) {
  const raw = Number(v.salary);
  if (v.salary === '' || v.salary == null || !Number.isFinite(raw) || raw < 0) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in rupees to see your tax.', notes: [] };
  }
  const salary = raw;
  const regime = v.regime === 'old' ? 'old' : 'new';
  const age = ['below60', '60to79', '80plus'].includes(v.age) ? v.age : 'below60';
  const senior = age !== 'below60';

  const basic = Math.min(num(v.basic), salary);
  const epfWages = v.epfCeiling ? Math.min(basic, R.epfCeilingYear) : basic;
  const epf = epfWages * R.epfRate;

  const sd = Math.min(R.standardDeduction[regime], salary);
  let hra = 0; let ded123 = 0; let ded126 = 0; let other = 0;
  if (regime === 'old') {
    hra = num(v.hra);
    ded123 = Math.min(R.limit123, epf + num(v.d80c));
    ded126 = Math.min(num(v.d80d), senior ? R.limit126Self.senior : R.limit126Self.below60) + Math.min(num(v.d80dParents), R.limit126Parents);
    other = num(v.otherDed);
  }
  const ti = Math.max(0, salary - sd - hra - ded123 - ded126 - other);
  const t = totalTax(ti, regime, age);
  const takeHome = salary - t.total - epf;

  const step = 100;
  const marginalRate = Math.round(Math.max(0, (totalTax(ti + step, regime, age).total - t.total) / step) * 1e6) / 1e6;
  const effectiveRate = salary > 0 ? t.total / salary : 0;

  const lines = [
    { id: 'income_tax', label: 'Income tax (after rebate)', amount: t.tax, kind: 'tax' },
  ];
  if (t.surcharge > 0) lines.push({ id: 'surcharge', label: `Surcharge (${pct(t.surchargeRate)}${t.relief > 0 ? ', after marginal relief' : ''})`, amount: t.surcharge, kind: 'tax' });
  lines.push({ id: 'cess', label: 'Health and Education Cess (4%)', amount: t.cess, kind: 'tax' });
  if (epf > 0) lines.push({ id: 'epf', label: 'Employee EPF (12% of basic)', amount: epf, kind: 'pension' });
  lines.push({ id: 'standard_deduction', label: 'Standard deduction', amount: sd, kind: 'info' });
  if (regime === 'old') {
    if (hra > 0) lines.push({ id: 'hra', label: 'HRA exemption', amount: hra, kind: 'info' });
    if (ded123 > 0) lines.push({ id: 'ded_123', label: 'Section 123 (80C) incl. EPF', amount: ded123, kind: 'info' });
    if (ded126 > 0) lines.push({ id: 'ded_126', label: 'Section 126 (80D) health insurance', amount: ded126, kind: 'info' });
    if (other > 0) lines.push({ id: 'other_ded', label: 'Other deductions', amount: other, kind: 'info' });
  }
  lines.push({ id: 'taxable_income', label: 'Taxable income', amount: ti, kind: 'info' });
  if (t.rebate > 0) lines.push({ id: 'rebate', label: 'Rebate under section 156 (already deducted)', amount: t.rebate, kind: 'info' });
  if (t.relief > 0) lines.push({ id: 'marginal_relief', label: 'Marginal relief on surcharge (already deducted)', amount: t.relief, kind: 'info' });
  if (epf > 0) lines.push({ id: 'employer_pf', label: 'Employer PF contribution (12%, paid on top)', amount: epf, kind: 'info' });
  lines.push({ id: 'monthly_tax', label: 'Tax per month', amount: t.total / 12, kind: 'info' });

  const notes = ['Tax year 2026-27 (FY 2026-27), Income-tax Act, 2025 with Finance Act, 2026 rates; resident individual with salary income only.'];
  if (regime === 'new' && (num(v.hra) + num(v.d80c) + num(v.d80d) + num(v.d80dParents) + num(v.otherDed)) > 0) notes.push('HRA and old-regime deductions do not count in the new regime, so they were left out. Switch to the old regime to use them.');
  if (regime === 'new' && age !== 'below60') notes.push('The new regime has the same slabs at every age; the age choice only changes old-regime tax.');
  if (regime === 'old' && epf + num(v.d80c) > R.limit123) notes.push(`Your EPF and other section 123 investments come to ${fmt(epf + num(v.d80c))}, so only ${fmt(R.limit123)} is deducted.`);
  if (t.rebate > 0 && ti > R.rebate.new.limit) notes.push('Marginal relief applies: your tax is limited to the amount your taxable income is above Rs 12 lakh.');
  if (t.relief > 0) notes.push('Marginal relief on surcharge applies, so tax plus surcharge rises by no more than your income above the surcharge threshold.');

  const summary = salary === 0
    ? 'With no salary there is no tax to pay.'
    : `Under the ${regime} regime you pay ${fmt(t.total)} in tax (${fmt(t.total / 12)} a month)${epf > 0 ? ` and ${fmt(epf)} EPF` : ''}, and take home ${fmt(takeHome)} a year (${fmt(takeHome / 12)} a month); tax is ${pct(effectiveRate)} of your salary.`;

  return {
    headline: { label: 'Take-home pay', amount: takeHome },
    gross: salary,
    lines,
    marginalRate,
    effectiveRate,
    summary,
    notes,
  };
}
