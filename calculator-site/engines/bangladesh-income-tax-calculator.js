// Bangladesh income tax calculator for salaried individuals, income year 2026-27 (1 July 2026 to 30 June 2027),
// assessment year 2027-28, under the Income Tax Act 2023 as amended by the Finance Act 2026.
// Thresholds and slabs: Finance Act 2026 as passed (PwC Finance Act 2026 key amendments, PwC Tax Summaries, UNB).
// Salary exemption: Sixth Schedule Part 1 (one-third of salary or Tk 500,000, whichever is lower). Rebate: section 78
// (lowest of 3% of total income, 10% of eligible investment, Tk 750,000). Minimum tax Tk 5,000 (Tk 1,000 new taxpayers).
// Pure ES module, no imports.

export const BD_2027 = {
  thresholds: { general: 400000, women: 450000, thirdgender: 525000, disabled: 525000, freedom: 550000 },
  parentOfDisabledExtra: 50000,
  // Bands above the tax-free threshold: [width, rate]
  bands: [[300000, 0.10], [400000, 0.15], [500000, 0.20], [2000000, 0.25], [Infinity, 0.30]],
  salaryExemption: { share: 1 / 3, cap: 500000 },
  rebate: { incomeShare: 0.03, investShare: 0.10, cap: 750000 },
  minimumTax: 5000,
  minimumTaxNew: 1000,
};

export function slabTax(income, threshold) {
  let left = Math.max(0, income - threshold), tax = 0, rate = 0;
  const parts = [{ from: 0, slice: Math.min(Math.max(0, income), threshold), rate: 0, tax: 0 }];
  let start = threshold;
  for (const [w, r] of BD_2027.bands) {
    if (left <= 0) break;
    const s = Math.min(left, w);
    tax += s * r; parts.push({ from: start, slice: s, rate: r, tax: s * r });
    rate = r; left -= s; start += w;
  }
  return { tax, rate, parts };
}

const fmt = (n) => new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const pct = (x) => `${(x * 100).toFixed(1).replace(/\.0$/, '')}%`;
const num = (x, d = 0) => (x === '' || x == null || !Number.isFinite(Number(x)) ? d : Number(x));
const CATS = { general: 'General', women: 'Woman or aged 65+', thirdgender: 'Third gender', disabled: 'Person with a disability', freedom: 'War-wounded gazetted freedom fighter or July fighter' };

function compute(salary, o) {
  const exempt = Math.min(salary * BD_2027.salaryExemption.share, BD_2027.salaryExemption.cap);
  const total = Math.max(0, salary - exempt + o.other);
  const threshold = BD_2027.thresholds[o.cat] + (o.parent ? BD_2027.parentOfDisabledExtra : 0);
  const st = slabTax(total, threshold);
  const rebate = Math.min(total * BD_2027.rebate.incomeShare, o.invest * BD_2027.rebate.investShare, BD_2027.rebate.cap, st.tax);
  let tax = st.tax - rebate;
  const minimum = o.isNew ? BD_2027.minimumTaxNew : BD_2027.minimumTax;
  const minApplies = total > threshold && tax < minimum;
  if (minApplies) tax = minimum;
  return { exempt, total, threshold, st, rebate, tax, minimum, minApplies };
}

export const META = {
  id: 'bangladesh-income-tax-calculator',
  category: 'pay-and-salary',
  title: 'Bangladesh Income Tax Calculator 2026-27 (Assessment Year 2027-28)',
  short: 'Bangladesh income tax',
  country: 'BD',
  lang: 'en',
  currency: 'BDT',
  year: 'Income year 2026-27 (AY 2027-28)',
  periods: ['year', 'month'],
  description: 'Work out Bangladesh income tax on salary for 2026-27 (AY 2027-28): Tk 4 lakh tax-free limit, slabs, salary exemption, investment rebate, minimum tax.',
  checked: '2026-12-31',
  sources: [
    { label: 'PwC Bangladesh: Finance Act 2026 key amendments (thresholds by category, slabs, rebate cut to 10% / Tk 750,000)', url: 'https://www.pwc.com/bd/en/assets/pdfs/budget/finance-act-2026-key-amendments.pdf' },
    { label: 'PwC Tax Summaries: Bangladesh, taxes on personal income (FY 2026/27 thresholds, Tk 5,000 minimum tax, Tk 1,000 new taxpayers)', url: 'https://taxsummaries.pwc.com/bangladesh/individual/taxes-on-personal-income' },
    { label: 'PwC Tax Summaries: Bangladesh, deductions (one-third of salary or Tk 500,000 exempt; section 78 rebate)', url: 'https://taxsummaries.pwc.com/bangladesh/individual/deductions' },
    { label: 'PwC Tax Summaries: Bangladesh, sample personal income tax calculation', url: 'https://taxsummaries.pwc.com/bangladesh/individual/sample-personal-income-tax-calculation' },
    { label: 'UNB (29 June 2026): Parliament passes Finance Bill, tax-free threshold Tk 4 lakh', url: 'https://unb.com.bd/category/Bangladesh/parliament-passes-finance-bill-tax-free-threshold-set-at-tk-4-lakh-for-next-year/189471' },
    { label: 'KPMG Bangladesh: Salient features of Finance Bill 2026 (parent of a disabled person +Tk 50,000, minimum tax, rebate)', url: 'https://assets.kpmg.com/content/dam/kpmg/bd/pdf/Salient_features_of_Finance_Bill_2026(Tax-and_VAT).pdf' },
    { label: 'The Financial Express (2 June 2025): minimum tax Tk 5,000 in all areas, Tk 1,000 for new taxpayers', url: 'https://thefinancialexpress.com.bd/home/minimum-income-tax-tk-5000-tk-1000-for-first-time-taxpayers' },
    { label: 'NBR: Income Tax Act 2023 (authentic English text)', url: 'https://nbr.gov.bd/uploads/acts/Income_tax_act_2023.pdf' },
  ],
  assumptions: [
    'Rates are for income year 2026-27 (1 July 2026 to 30 June 2027), assessment year 2027-28, under the Income Tax Act 2023 as amended by the Finance Act 2026.',
    'Parliament raised the general tax-free limit to Tk 400,000 when it passed the Finance Bill (the Bill had proposed Tk 375,000); the category limits follow the Act as summarised by PwC.',
    'Salary income is reduced by one-third of the salary or Tk 500,000, whichever is lower, before tax.',
    'The investment rebate is the lowest of 3% of total income, 10% of eligible investment (such as savings certificates, DPS, recognised provident fund and approved shares) and Tk 750,000.',
    'If total income is above the tax-free limit, at least Tk 5,000 tax is payable in every area (Tk 1,000 for a first-time taxpayer). The older area-based minimums (Tk 4,000 and Tk 3,000 outside Dhaka and Chattogram) no longer apply.',
    'The net-wealth surcharge (10% to 35% of tax for net wealth over Tk 40 million) and the return-filing rebate or extra charge are not included.',
    'We could not read the Finance Act 2026 text on the NBR website itself; figures come from PwC and KPMG summaries of the Act and Bill and from news of the passed Act.',
  ],
  method: [
    'Salary exemption = the lower of one-third of salary and Tk 500,000.',
    'Total income = salary minus the exemption, plus any other taxable income.',
    'Tax-free limit: Tk 400,000 (general), Tk 450,000 (women and 65+), Tk 525,000 (third gender and persons with a disability), Tk 550,000 (war-wounded gazetted freedom fighters and July fighters), plus Tk 50,000 for a parent of a person with a disability.',
    'Above the limit: 10% on the next Tk 300,000, 15% on the next Tk 400,000, 20% on the next Tk 500,000, 25% on the next Tk 2,000,000 and 30% on the rest.',
    'Tax payable = tax minus the investment rebate, but at least the minimum tax when income is above the limit. Monthly tax is one twelfth.',
  ],
  faq: [
    { q: 'What is the tax-free income limit in Bangladesh for 2026-27?', a: 'Tk 400,000 for most people, Tk 450,000 for women and people aged 65 or over, Tk 525,000 for third-gender taxpayers and persons with a disability, and Tk 550,000 for war-wounded gazetted freedom fighters and July fighters.' },
    { q: 'How much of my salary is exempt?', a: 'One-third of your total salary, up to Tk 500,000 a year. Once your salary passes Tk 1.5 million, the exemption stays at Tk 500,000.' },
    { q: 'How is the investment rebate worked out?', a: 'From the 2026-27 income year the rebate is the lowest of 3% of your total income, 10% of your eligible investment and Tk 750,000. Before, it was 15% of investment up to Tk 1 million.' },
    { q: 'What is the minimum tax?', a: 'If your income is above the tax-free limit you pay at least Tk 5,000, wherever you live. A first-time taxpayer pays at least Tk 1,000.' },
  ],
  guide: 'Bangladesh taxes salaries for an income year that runs from 1 July to 30 June, and the return is filed in the following assessment year. This calculator covers income year 2026-27, which is assessment year 2027-28, using the Income Tax Act 2023 as amended by the Finance Act 2026.\n\nSalaried people first take off a standard exemption: one-third of their salary or Tk 500,000, whichever is lower. What is left, plus any other taxable income, is total income. The first slice is tax-free, and its size depends on who you are: Tk 400,000 for most people, Tk 450,000 for women and anyone aged 65 or over, Tk 525,000 for third-gender taxpayers and persons with a disability, and Tk 550,000 for war-wounded gazetted freedom fighters and July fighters. Parents or guardians of a person with a disability get another Tk 50,000.\n\nIncome above that limit is taxed at 10% on the next Tk 300,000, 15% on the next Tk 400,000, 20% on the next Tk 500,000, 25% on the next Tk 2 million and 30% on the rest. Investing in approved schemes such as savings certificates, deposit pension schemes, a recognised provident fund or listed shares earns a rebate of the lowest of 3% of total income, 10% of the amount invested and Tk 750,000.\n\nAnyone whose income is above the tax-free limit pays at least Tk 5,000, the same in every city and district; first-time taxpayers pay at least Tk 1,000. Employers deduct tax from salary each month, and the balance is settled when you file your return by the deadline. People with large net wealth also pay a surcharge, which is not included here.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 1200000, min: 0, step: 10000, main: true, help: 'All salary for the income year: basic, allowances and festival bonuses, in taka.' },
  { id: 'category', label: 'Taxpayer category', type: 'select', default: 'general', options: Object.entries(CATS).map(([value, label]) => ({ value, label })) },
  { id: 'parent', label: 'Parent or guardian of a person with a disability (+Tk 50,000)', type: 'checkbox', default: false },
  { id: 'invest', label: 'Eligible investment this year', type: 'money', default: 0, min: 0, step: 10000, help: 'Savings certificates, DPS, recognised provident fund, approved shares and similar. Rebate is the lowest of 3% of income, 10% of this and Tk 750,000.' },
  { id: 'other', label: 'Other taxable income (after its own allowances)', type: 'money', default: 0, min: 0, step: 10000, advanced: true },
  { id: 'isNew', label: 'First-time taxpayer (minimum tax Tk 1,000)', type: 'checkbox', default: false, advanced: true },
];

export function calculate(v) {
  const raw = Number(v.salary);
  if (v.salary === '' || v.salary == null || !Number.isFinite(raw) || raw < 0) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in taka to see your income tax.', notes: [] };
  }
  const salary = raw;
  const o = {
    cat: CATS[v.category] ? v.category : 'general',
    parent: v.parent === true || v.parent === 'true',
    invest: Math.max(0, num(v.invest)),
    other: Math.max(0, num(v.other)),
    isNew: v.isNew === true || v.isNew === 'true',
  };
  const r = compute(salary, o);
  const takeHome = salary - r.tax;
  const effectiveRate = salary > 0 ? r.tax / salary : 0;
  const r2 = compute(salary + 100, o);
  const marginalRate = Math.max(0, (r2.tax - r.tax) / 100);

  const lines = [{ id: 'income_tax', label: 'Income tax', amount: r.tax, kind: 'tax' }];
  lines.push({ id: 'salary_exemption', label: 'Salary exemption (1/3, up to Tk 500,000)', amount: r.exempt, kind: 'info' });
  lines.push({ id: 'taxable_income', label: 'Total taxable income', amount: r.total, kind: 'info' });
  lines.push({ id: 'tax_free_limit', label: 'Tax-free limit', amount: r.threshold, kind: 'info' });
  lines.push({ id: 'tax_before_rebate', label: 'Tax before rebate', amount: r.st.tax, kind: 'info' });
  if (r.rebate > 0) lines.push({ id: 'rebate', label: 'Investment rebate', amount: r.rebate, kind: 'info' });
  lines.push({ id: 'monthly_tax', label: 'Tax per month', amount: r.tax / 12, kind: 'info' });
  lines.push({ id: 'monthly_take_home', label: 'Take-home per month', amount: takeHome / 12, kind: 'info' });

  const notes = ['Income year 2026-27 (assessment year 2027-28) under the Finance Act 2026.'];
  if (r.minApplies) notes.push(`Your income is above the tax-free limit, so the minimum tax of ${fmt(r.minimum)} applies.`);
  if (r.total <= r.threshold && salary > 0) notes.push('Your taxable income is within the tax-free limit, so no tax is due. You may still need to file a return.');
  if (o.invest > 0 && r.rebate > 0 && r.rebate === r.total * BD_2027.rebate.incomeShare) notes.push('Your rebate is limited to 3% of your total income; investing more would not raise it.');
  if (o.invest * BD_2027.rebate.investShare > BD_2027.rebate.cap) notes.push('The rebate is capped at Tk 750,000.');
  notes.push('A surcharge of 10% to 35% of tax applies if your net wealth is over Tk 40 million; it is not included.');

  const table = r.total > r.threshold ? { title: 'Tax by slab', columns: ['Slab', 'Income in slab', 'Rate', 'Tax'], rows: r.st.parts.map((p, i) => [i === 0 ? `First ${fmt(r.threshold)}` : `Next ${fmt(p.slice)}${p.rate === 0.30 ? ' (rest)' : ''}`, fmt(p.slice), pct(p.rate), fmt(p.tax)]) } : undefined;

  const summary = salary === 0
    ? 'With no salary there is no tax to pay.'
    : `On a salary of ${fmt(salary)} your taxable income is ${fmt(r.total)} and your tax is ${fmt(r.tax)} (${fmt(r.tax / 12)} a month), leaving ${fmt(takeHome)} (${fmt(takeHome / 12)} a month); that is ${pct(effectiveRate)} of your salary.`;

  return { headline: { label: 'Take-home pay', amount: takeHome }, gross: salary, lines, marginalRate, effectiveRate, summary, notes, table };
}
