// Kenya PAYE calculator for 2027 (year of income 2027). Monthly PAYE bands from the Finance Act 2023 (unchanged by the
// Finance Act 2026), personal relief, insurance relief, SHIF 2.75% (min KES 300), Affordable Housing Levy 1.5% and
// NSSF Year 4 rates from February 2026 (LEL 9,000, UEL 108,000). SHIF, AHL and pension contributions are deductible
// before PAYE (Tax Laws (Amendment) Act 2024, KRA PAYE guide 2026). Pure ES module, no imports.

export const KE_2027 = {
  // Monthly bands: [width, rate]
  bands: [[24000, 0.10], [8333, 0.25], [467667, 0.30], [300000, 0.325], [Infinity, 0.35]],
  personalRelief: 2400, // per month
  insuranceRelief: { rate: 0.15, capMonth: 5000 },
  shif: { rate: 0.0275, minMonth: 300 },
  ahl: 0.015,
  nssf: { rate: 0.06, lel: 9000, uel: 108000 },
  pensionCapMonth: 30000, // deductible pension contributions (NSSF + registered scheme)
  mortgageCapMonth: 30000,
};

export function monthlyBandTax(taxable) {
  let left = Math.max(0, taxable), tax = 0, rate = 0;
  for (const [w, r] of KE_2027.bands) { if (left <= 0) break; const s = Math.min(left, w); tax += s * r; rate = r; left -= s; }
  return { tax, rate };
}

export function nssfEmployee(monthGross) {
  const { rate, lel, uel } = KE_2027.nssf;
  const g = Math.max(0, monthGross);
  const tier1 = Math.min(g, lel) * rate;
  const tier2 = Math.max(0, Math.min(g, uel) - lel) * rate;
  return { tier1, tier2, total: tier1 + tier2 };
}

const fmt = (n) => new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const pct = (x) => `${(x * 100).toFixed(1).replace(/\.0$/, '')}%`;
const num = (x, d = 0) => (x === '' || x == null || !Number.isFinite(Number(x)) ? d : Number(x));

// Everything per month.
function month(g, o) {
  const n = o.nssf ? nssfEmployee(g) : { tier1: 0, tier2: 0, total: 0 };
  const shif = g > 0 ? Math.max(g * KE_2027.shif.rate, KE_2027.shif.minMonth) : 0;
  const ahl = g * KE_2027.ahl;
  const extraPension = g * o.pensionRate;
  const pensionDeduct = Math.min(n.total + extraPension, KE_2027.pensionCapMonth);
  const mortgage = Math.min(o.mortgageMonth, KE_2027.mortgageCapMonth);
  const taxable = Math.max(0, g - pensionDeduct - shif - ahl - mortgage);
  const bt = monthlyBandTax(taxable);
  const insRelief = Math.min(o.premiumMonth * KE_2027.insuranceRelief.rate, KE_2027.insuranceRelief.capMonth);
  const relief = Math.min(bt.tax, KE_2027.personalRelief + insRelief);
  const paye = bt.tax - relief;
  return { n, shif, ahl, extraPension, pensionDeduct, mortgage, taxable, taxBefore: bt.tax, rate: bt.rate, insRelief, relief, paye,
    net: g - paye - n.total - shif - ahl - extraPension };
}

export const META = {
  id: 'kenya-income-tax-calculator',
  category: 'pay-and-salary',
  title: 'Kenya PAYE Tax Calculator 2027 (SHIF, Housing Levy, NSSF)',
  short: 'Kenya PAYE',
  country: 'KE',
  lang: 'en',
  currency: 'KES',
  year: '2027',
  periods: ['year', 'month'],
  description: 'Work out Kenya PAYE, SHIF, Housing Levy and NSSF for 2027 with KRA bands, personal and insurance relief, and your monthly net pay.',
  checked: '2026-12-31',
  sources: [
    { label: 'KRA: PAYE brochure 2026 (monthly and annual bands, personal and insurance relief, SHIF and AHL deductible, pension caps)', url: 'https://www.kra.go.ke/images/publications/PAYE-Brochure-2026.pdf' },
    { label: 'KRA: Pay As You Earn guide (January 2025): personal relief KES 2,400 a month, AHL 1.5%, mortgage interest cap', url: 'https://www.kra.go.ke/images/publications/PAYE-AS-YOU-EARN-PAYE_4-01-2025.pdf' },
    { label: 'KRA: Finance Act 2026, what it means for you (no PAYE band changes)', url: 'https://www.kra.go.ke/finance-act-2026-what-it-means-for-you?tmpl=component' },
    { label: 'PwC Kenya: Finance Act 2026 tax alert ("the Act does not provide for any review of the PAYE tax bands")', url: 'https://www.pwc.com/ke/en/assets/pdf/tax-alert-finance-act-2026.pdf' },
    { label: 'NSSF: Notice to employers, Year 4 (2026) contribution rates from February 2026 (LEL 9,000, UEL 108,000)', url: 'https://gaa.go.ke/sites/default/files/2026-02/Notice%20To%20Employers%20%E2%80%94%20Year%204%20%282026%29%20NSSF%20Contribution%20Rates%20.pdf' },
    { label: 'NSSF: Notice to employers, Year 4 (2026) contribution rates (posted 18 Feb 2026)', url: 'https://www.nssf.or.ke/notice-to-employers-year-4-2026-nssf-contribution-rates' },
    { label: 'KPMG Kenya: Phase 4 of NSSF contribution rates (Year 5 onwards limits set by gazette)', url: 'https://assets.kpmg.com/content/dam/kpmgsites/ke/pdf/thought_leaderships/tax/2026/Phase-4-of-NSSF-Contribution-Rates-effective-February-2026.pdf.coredownload.inline.pdf' },
    { label: 'PwC Kenya: Year 4 NSSF rates 2026', url: 'https://www.pwc.com/ke/en/assets/pdf/tax-alert-year-4nssf-rates-2026.pdf' },
    { label: 'Social Health Insurance (General) Regulations 2024, regulation 17 (2.75% of gross, at least KES 300 a month)', url: 'https://www.refworld.org/sites/default/files/2026-09/kenya_the_social_health_insurance_regulations.pdf' },
  ],
  assumptions: [
    'Figures are for the 2027 year of income. The PAYE bands are those of the Finance Act 2023; the Finance Act 2026 did not change them.',
    'PAYE is worked out month by month on one twelfth of the yearly salary, as employers do, and multiplied by 12.',
    'NSSF is the Year 4 rate from February 2026: 6% of pay up to KES 9,000 (Tier I) plus 6% of pay between KES 9,000 and KES 108,000 (Tier II), at most KES 6,480 a month for the employee. From Year 5 (February 2027) the limits are to be gazetted each year; none had been published when this was checked, so the Year 4 limits are used for all of 2027.',
    'SHIF (2.75% of gross, at least KES 300 a month) and the Affordable Housing Levy (1.5% of gross) are taken off before tax, as the law has allowed since December 2024. The old affordable housing relief no longer applies.',
    'NSSF plus any extra pension contribution is deductible up to KES 30,000 a month; mortgage interest on your own home up to KES 30,000 a month.',
    'Insurance relief is 15% of qualifying life, education or health insurance premiums, up to KES 5,000 a month. Relief cannot make PAYE negative.',
    'Assumes a resident employee with one job; allowances and benefits are treated as part of the gross salary you enter.',
  ],
  method: [
    'Monthly pay = yearly salary / 12.',
    'NSSF = 6% of pay up to KES 9,000 plus 6% of pay from KES 9,000 to KES 108,000; SHIF = 2.75% of pay (at least KES 300); Housing Levy = 1.5% of pay.',
    'Taxable pay = pay minus NSSF and other pension (up to KES 30,000), SHIF, Housing Levy and mortgage interest (up to KES 30,000).',
    'Tax: 10% on the first KES 24,000, 25% on the next 8,333, 30% on the next 467,667, 32.5% on the next 300,000 and 35% above KES 800,000 a month.',
    'PAYE = tax minus personal relief of KES 2,400 and any insurance relief (15% of premiums, up to KES 5,000), never below zero.',
    'Net pay = pay minus PAYE, NSSF, SHIF, Housing Levy and any extra pension.',
  ],
  faq: [
    { q: 'Is SHIF deducted before PAYE?', a: 'Yes. Since the Tax Laws (Amendment) Act 2024, SHIF contributions and the Affordable Housing Levy are deducted from gross pay before PAYE is worked out, so they lower your tax.' },
    { q: 'How much NSSF is deducted in 2026 and 2027?', a: 'From February 2026 (Year 4 of the NSSF Act 2013), the employee pays 6% of pay up to KES 108,000 a month: KES 540 for Tier I and up to KES 5,940 for Tier II, so at most KES 6,480 a month. Your employer pays the same again.' },
    { q: 'What salary is free of PAYE in Kenya?', a: 'Personal relief of KES 2,400 a month cancels the 10% tax on the first KES 24,000 of taxable pay. After NSSF, SHIF and the Housing Levy, a gross pay of up to about KES 26,740 a month pays no PAYE.' },
    { q: 'Did the Finance Act 2026 change the tax bands?', a: 'No. The Finance Act 2026, in force from 1 July 2026, left the PAYE bands and personal relief as they were set in 2023.' },
  ],
  guide: 'Kenyan employers deduct Pay As You Earn every month and pay it to the Kenya Revenue Authority by the 9th of the next month. The year of income is the calendar year, and the tax is worked out on each month\'s pay using monthly bands: 10% on the first KES 24,000, 25% on the next KES 8,333, 30% up to KES 500,000, 32.5% up to KES 800,000 and 35% above that.\n\nBefore the bands are applied, several contributions come off gross pay. The National Social Security Fund takes 6% of pay up to KES 108,000 a month in 2026 and 2027, the fourth year of the NSSF Act 2013 phase-in. The Social Health Insurance Fund takes 2.75% of gross pay with a minimum of KES 300, and the Affordable Housing Levy takes 1.5%. Since late 2024 all three reduce taxable pay. Pension contributions count up to KES 30,000 a month and interest on a mortgage for your own home up to KES 30,000 a month.\n\nAfter the tax is worked out, every resident employee gets personal relief of KES 2,400 a month. If you pay premiums on a qualifying life, education or health policy, insurance relief adds 15% of those premiums, up to KES 5,000 a month.\n\nEnter your yearly gross salary and any options that apply. The result shows PAYE, NSSF, SHIF and the Housing Levy, your net pay per year and per month, and what your employer pays on top. Payslips may differ by a few shillings where employers round each item.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 1200000, min: 0, step: 12000, main: true, help: 'Total yearly pay before deductions, in shillings (monthly gross x 12).' },
  { id: 'nssf', label: 'NSSF contributions', type: 'select', default: 'yes', options: [{ value: 'yes', label: 'Yes (Tier I and Tier II)' }, { value: 'no', label: 'No NSSF deducted' }] },
  { id: 'premiums', label: 'Yearly life, education or health insurance premiums', type: 'money', default: 0, min: 0, step: 1000, help: 'For insurance relief: 15% of premiums, up to KES 5,000 a month.' },
  { id: 'pension', label: 'Extra pension contribution (% of gross)', type: 'percent', default: 0, min: 0, max: 100, step: 0.5, advanced: true, help: 'To a registered pension or provident fund, on top of NSSF.' },
  { id: 'mortgage', label: 'Yearly mortgage interest on your own home', type: 'money', default: 0, min: 0, step: 1000, advanced: true },
];

export function calculate(v) {
  const raw = Number(v.salary);
  if (v.salary === '' || v.salary == null || !Number.isFinite(raw) || raw < 0) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in shillings to see your PAYE and net pay.', notes: [] };
  }
  const gross = raw;
  const o = {
    nssf: v.nssf !== 'no',
    pensionRate: Math.min(100, Math.max(0, num(v.pension))) / 100,
    premiumMonth: Math.max(0, num(v.premiums)) / 12,
    mortgageMonth: Math.max(0, num(v.mortgage)) / 12,
  };
  const g = gross / 12;
  const m = month(g, o);
  const y = (x) => x * 12;
  const takeHome = y(m.net);
  const deductionsYear = gross - takeHome;
  const effectiveRate = gross > 0 ? (y(m.paye + m.n.total + m.shif + m.ahl)) / gross : 0;
  // Marginal rate of PAYE + contributions on one more shilling a month (numeric).
  const m2 = month(g + 1, o);
  const marginalRate = Math.max(0, (m2.paye + m2.n.total + m2.shif + m2.ahl) - (m.paye + m.n.total + m.shif + m.ahl));

  const lines = [{ id: 'income_tax', label: 'PAYE income tax', amount: y(m.paye), kind: 'tax' }];
  if (m.n.total > 0) lines.push({ id: 'nssf', label: 'NSSF (Tier I and II)', amount: y(m.n.total), kind: 'pension' });
  if (m.shif > 0) lines.push({ id: 'shif', label: 'SHIF health insurance (2.75%)', amount: y(m.shif), kind: 'social' });
  if (m.ahl > 0) lines.push({ id: 'ahl', label: 'Affordable Housing Levy (1.5%)', amount: y(m.ahl), kind: 'social' });
  if (m.extraPension > 0) lines.push({ id: 'pension', label: 'Extra pension contribution', amount: y(m.extraPension), kind: 'pension' });
  lines.push({ id: 'taxable_income', label: 'Taxable pay', amount: y(m.taxable), kind: 'info' });
  lines.push({ id: 'tax_before_relief', label: 'Tax before reliefs', amount: y(m.taxBefore), kind: 'info' });
  lines.push({ id: 'personal_relief', label: 'Personal and insurance relief used', amount: y(m.relief), kind: 'info' });
  lines.push({ id: 'monthly_tax', label: 'PAYE per month', amount: m.paye, kind: 'info' });
  lines.push({ id: 'monthly_take_home', label: 'Net pay per month', amount: m.net, kind: 'info' });
  const employer = o.nssf ? m.n.total : 0;
  lines.push({ id: 'employer_cost', label: 'Cost to employer (salary + employer NSSF and Housing Levy)', amount: gross + y(employer + m.ahl), kind: 'info' });

  const notes = ['2027 figures: KRA PAYE bands (unchanged by the Finance Act 2026) and NSSF Year 4 rates from February 2026. NSSF limits from February 2027 may change once gazetted.'];
  if (m.n.total + m.extraPension > KE_2027.pensionCapMonth) notes.push('Only KES 30,000 a month of pension contributions is deductible; the rest is taxed.');
  if (o.mortgageMonth > KE_2027.mortgageCapMonth) notes.push('Mortgage interest is deductible only up to KES 30,000 a month.');
  if (o.premiumMonth * KE_2027.insuranceRelief.rate > KE_2027.insuranceRelief.capMonth) notes.push('Insurance relief is capped at KES 5,000 a month.');
  if (g > 0 && g * KE_2027.shif.rate < KE_2027.shif.minMonth) notes.push('SHIF is at least KES 300 a month.');
  if (m.taxBefore > 0 && m.paye === 0) notes.push('Your reliefs cover all the tax, so no PAYE is due.');

  const summary = gross === 0
    ? 'With no salary there is no PAYE to pay.'
    : `On ${fmt(gross)} a year (${fmt(g)} a month) you pay ${fmt(m.paye)} PAYE and ${fmt(m.n.total + m.shif + m.ahl)} in NSSF, SHIF and Housing Levy each month, taking home ${fmt(m.net)} a month (${fmt(takeHome)} a year); ${pct(deductionsYear / gross)} of your pay goes in deductions.`;

  return { headline: { label: 'Take-home pay', amount: takeHome }, gross, lines, marginalRate, effectiveRate, summary, notes };
}
