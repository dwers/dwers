// Pakistan income tax calculator, Tax Year 2027 (1 July 2026 to 30 June 2027), Finance Act 2026.
// Rates from FBR's Withholding Tax Rates Card (updated to 30 June 2026 as per Finance Act 2026), FBR's Finance Bill 2026
// and KPMG Pakistan's brief of the Finance Act 2026, opened 2026-12-31 (see META.sources). Pure ES module, no imports.

// Slabs: [lower bound, fixed tax at the lower bound, rate on the amount above the lower bound].
export const PK_2027 = {
  // First Schedule, Part I, Division I, salaried individuals (salary is more than 75% of taxable income).
  salaried: [
    [0, 0, 0],
    [600000, 0, 0.01],
    [1200000, 6000, 0.11],
    [2200000, 116000, 0.20],
    [3200000, 316000, 0.25],
    [4100000, 541000, 0.29],
    [5600000, 976000, 0.32],
    [7000000, 1424000, 0.35],
  ],
  // First Schedule, Part I, Division I, individuals and AOPs other than salaried (not revised by Finance Act 2026).
  business: [
    [0, 0, 0],
    [600000, 0, 0.15],
    [1200000, 90000, 0.20],
    [1600000, 170000, 0.30],
    [3200000, 650000, 0.40],
    [5600000, 1610000, 0.45],
  ],
  // Section 4AB surcharge: 10% of income tax where taxable income exceeds Rs 10 million; salaried persons exempt from TY2027.
  surcharge: { threshold: 10000000, rate: 0.10 },
  // Section 4C super tax (Division IIB), persons other than banks, fertilizer and Fifth Schedule: 8% of income above Rs 500 million.
  superTax: { threshold: 500000000, rate: 0.08 },
};

export function slabTax(income, slabs) {
  let row = slabs[0];
  for (const s of slabs) if (income > s[0]) row = s;
  return income > row[0] ? row[1] + (income - row[0]) * row[2] : 0;
}

const fmt = (n) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const pct = (x) => `${(x * 100).toFixed(1).replace(/\.0$/, '')}%`;
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);

function taxFor(income, type) {
  const slabs = type === 'business' ? PK_2027.business : PK_2027.salaried;
  const base = slabTax(income, slabs);
  const surcharge = type === 'business' && income > PK_2027.surcharge.threshold ? base * PK_2027.surcharge.rate : 0;
  const superTax = income > PK_2027.superTax.threshold ? income * PK_2027.superTax.rate : 0;
  return { base, surcharge, superTax, total: base + surcharge + superTax };
}

export const META = {
  id: 'pakistan-income-tax-calculator',
  category: 'pay-and-salary',
  title: 'Pakistan Income Tax Calculator 2026-27 (Tax Year 2027)',
  short: 'Pakistan income tax',
  country: 'PK',
  lang: 'en',
  currency: 'PKR',
  year: 'Tax Year 2027',
  periods: ['year', 'month'],
  description: 'Work out Pakistan income tax on salary for Tax Year 2027 (July 2026 to June 2027) with the Finance Act 2026 slabs, monthly tax and take-home pay.',
  checked: '2026-12-31',
  sources: [
    { label: 'FBR: Withholding Tax Rates Card, updated to 30 June 2026 as per Finance Act 2026 (section 149 salary slabs)', url: 'https://download1.fbr.gov.pk/Docs/202681113864992WithholdingTaxRatesCard2027.pdf' },
    { label: 'FBR: Finance Bill 2026 (salaried slabs, section 4AB surcharge removed for salaried, section 4C super tax)', url: 'https://fbr.gov.pk/Budget2026-27/FinanceBill/Finance-Bill-2026.pdf' },
    { label: 'FBR: Budget 2026-27 salient features (35% top rate now starts at Rs 7 million; super tax abolished up to Rs 500 million)', url: 'https://fbr.gov.pk/Budget2026-27/SalientFeatures/Salient-Feature.pdf' },
    { label: 'FBR: Finance Act 2026 (listed on FBR\'s Finance Acts page)', url: 'https://fbr.gov.pk/Categ/Income-Tax-Ordinance/620' },
    { label: 'FBR: Finance Act 2024 (section 4AB surcharge of 10% for individuals and AOPs above Rs 10 million)', url: 'https://download1.fbr.gov.pk/Docs/2024630146346801FinanceAct-2024.pdf' },
    { label: 'KPMG Pakistan: A Brief of Finance Act 2026 (enacted salaried and non-salaried tables, surcharge exemption for salaried)', url: 'https://assets.kpmg.com/content/dam/kpmgsites/pk/pdf/2026/07/A%20Brief%20of%20Finance%20Act%202026.pdf.coredownload.inline.pdf' },
  ],
  assumptions: [
    'Rates are for Tax Year 2027 (1 July 2026 to 30 June 2027) under the Income Tax Ordinance 2001 as amended by the Finance Act 2026.',
    'The amount you enter is your taxable income for the year: the salary slabs tax the whole of it, so take off any tax-exempt allowances yourself before entering it.',
    'Salaried slabs apply only when salary is more than 75% of your taxable income; otherwise the non-salaried (business) slabs apply.',
    'Salaried people pay no section 4AB surcharge from Tax Year 2027; non-salaried individuals pay 10% of their income tax as surcharge when taxable income is over Rs 10 million.',
    'Super tax under section 4C is applied at 8% of taxable income above Rs 500 million; the exact income for super tax can include items outside taxable income, which are not modelled.',
    'Tax credits and reductions (for example for donations, pension fund contributions or teachers) and EOBI or provincial social security contributions are not included.',
    'Monthly tax is the yearly tax divided by 12, which is how employers spread tax over the year when pay is steady.',
  ],
  method: [
    'Salaried slabs for Tax Year 2027: 0% up to Rs 600,000; 1% of the amount above Rs 600,000 up to Rs 1.2 million; Rs 6,000 plus 11% up to Rs 2.2 million; Rs 116,000 plus 20% up to Rs 3.2 million; Rs 316,000 plus 25% up to Rs 4.1 million; Rs 541,000 plus 29% up to Rs 5.6 million; Rs 976,000 plus 32% up to Rs 7 million; Rs 1,424,000 plus 35% above.',
    'Non-salaried (business) slabs: 0% up to Rs 600,000; 15% up to Rs 1.2 million; Rs 90,000 plus 20% up to Rs 1.6 million; Rs 170,000 plus 30% up to Rs 3.2 million; Rs 650,000 plus 40% up to Rs 5.6 million; Rs 1,610,000 plus 45% above.',
    'Non-salaried individuals add a 10% surcharge on their income tax when taxable income is over Rs 10 million; salaried people do not.',
    'Super tax of 8% of income applies only when income is over Rs 500 million.',
    'Take-home pay = salary minus income tax, surcharge and super tax; monthly figures are the yearly ones divided by 12.',
  ],
  faq: [
    { q: 'How much salary is tax-free in Pakistan in 2026-27?', a: 'Rs 600,000 a year, which is Rs 50,000 a month. Above that, salaried people pay 1% of the amount over Rs 600,000 until income reaches Rs 1.2 million a year.' },
    { q: 'What changed for salaried people in the 2026-27 budget?', a: 'The Finance Act 2026 cut the rates from the Rs 2.2 million slab upwards and moved the start of the 35% top rate from Rs 4.1 million to Rs 7 million. It also ended the surcharge on salaried income, which had been 9% of tax for incomes above Rs 10 million.' },
    { q: 'How much tax is deducted from a Rs 100,000 monthly salary?', a: 'Rs 1.2 million a year falls in the 1% slab: 1% of Rs 600,000 is Rs 6,000 a year, or Rs 500 a month, so you take home Rs 99,500 a month.' },
    { q: 'Who counts as salaried for these rates?', a: 'You use the salaried slabs when salary makes up more than 75% of your taxable income. Business owners, freelancers and people whose other income is larger use the non-salaried slabs, which are steeper.' },
  ],
  guide: 'Pakistan\'s tax year runs from 1 July to 30 June, and the Federal Board of Revenue names it after the year it ends in. The year from July 2026 to June 2027 is Tax Year 2027, and its rates come from the Finance Act 2026, which amended the First Schedule of the Income Tax Ordinance 2001.\n\nSalaried people have their own slab table. The first Rs 600,000 a year is tax-free. Each slab then charges a fixed amount plus a percentage of the income above the slab\'s start, rising from 1% to 35%. For Tax Year 2027 the middle rates fell to 20%, 25%, 29% and 32%, and the 35% rate now begins at Rs 7 million instead of Rs 4.1 million. The surcharge that salaried people used to pay above Rs 10 million has been removed.\n\nBusiness individuals and associations of persons use a separate, steeper table that was not changed this year: 15% above Rs 600,000, climbing to 45% above Rs 5.6 million, with a 10% surcharge on the tax when taxable income exceeds Rs 10 million. Super tax now applies only above Rs 500 million of income, at 8%.\n\nYour employer deducts tax from each month\'s salary under section 149, normally by spreading the yearly tax evenly over the months left in the year. This calculator shows the yearly tax and the even monthly amount. Tax-exempt allowances, tax credits and pension contributions can lower the real figure, and the final amount is settled when you file your return.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 1800000, min: 0, step: 10000, main: true, help: 'Taxable income for the year in rupees. For business income, enter yearly taxable profit.' },
  { id: 'type', label: 'Income type', type: 'select', default: 'salaried', options: [{ value: 'salaried', label: 'Salaried (salary over 75% of income)' }, { value: 'business', label: 'Non-salaried (business or other income)' }] },
];

export function calculate(v) {
  const type = v.type === 'business' ? 'business' : 'salaried';
  const raw = Number(v.salary);
  if (v.salary === '' || v.salary == null || !Number.isFinite(raw) || raw < 0) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in rupees to see your tax.', notes: [] };
  }
  const income = raw;
  const t = taxFor(income, type);
  const takeHome = income - t.total;
  // Marginal rate on the next rupee (ignores the one-off jumps where the surcharge or super tax starts).
  const slabs = type === 'business' ? PK_2027.business : PK_2027.salaried;
  let slabRate = 0;
  for (const s of slabs) if (income >= s[0]) slabRate = s[2];
  const marginalRate = slabRate * (t.surcharge > 0 ? 1 + PK_2027.surcharge.rate : 1) + (t.superTax > 0 ? PK_2027.superTax.rate : 0);
  const effectiveRate = income > 0 ? t.total / income : 0;

  const lines = [{ id: 'income_tax', label: type === 'business' ? 'Income tax (non-salaried slabs)' : 'Income tax (salaried slabs)', amount: t.base, kind: 'tax' }];
  if (t.surcharge > 0) lines.push({ id: 'surcharge', label: 'Surcharge (10% of tax, section 4AB)', amount: t.surcharge, kind: 'tax' });
  if (t.superTax > 0) lines.push({ id: 'super_tax', label: 'Super tax (8%, section 4C)', amount: t.superTax, kind: 'tax' });
  lines.push({ id: 'taxable_income', label: 'Taxable income', amount: income, kind: 'info' });
  lines.push({ id: 'monthly_tax', label: 'Tax per month', amount: t.total / 12, kind: 'info' });
  lines.push({ id: 'monthly_take_home', label: 'Take-home per month', amount: takeHome / 12, kind: 'info' });

  const notes = ['Tax Year 2027 (1 July 2026 to 30 June 2027) rates from the Finance Act 2026.'];
  if (type === 'salaried' && income > PK_2027.surcharge.threshold) notes.push('Salaried people no longer pay the section 4AB surcharge on income over Rs 10 million (it was 9% of tax in Tax Year 2026).');
  if (type === 'salaried') notes.push('Salaried rates apply only if salary is more than 75% of your taxable income.');
  if (type === 'business' && income > 0) notes.push('Non-salaried tax is normally paid through withholding and advance tax during the year, with the balance due when you file.');
  if (t.superTax > 0) notes.push('Super tax is worked out here on taxable income; the law uses a slightly wider measure of income.');

  const summary = income === 0
    ? 'With no income there is no tax to pay.'
    : `On ${fmt(income)} a year you pay ${fmt(t.total)} in tax (${fmt(t.total / 12)} a month) and keep ${fmt(takeHome)} (${fmt(takeHome / 12)} a month); that is ${pct(effectiveRate)} of your income.`;

  return {
    headline: { label: 'Take-home pay', amount: takeHome },
    gross: income,
    lines,
    marginalRate,
    effectiveRate,
    summary,
    notes,
  };
}
