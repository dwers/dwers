// Australia income tax calculator (2026-27, with 2025-26 for people lodging returns).
// Also exports the shared Australian tax helpers used by australia-pay-calculator.js.
// All rates taken from official ATO pages, opened 2026-12-30/31 (see META.sources).

// ---------- Rates ----------
// Brackets: [lower bound, rate] — rate applies to each dollar above the lower bound up to the next bound.
export const AU_RATES = {
  '2026-27': {
    resident: [[0, 0], [18200, 0.15], [45000, 0.30], [135000, 0.37], [190000, 0.45]],
    foreign: [[0, 0.30], [135000, 0.37], [190000, 0.45]],
    whm: [[0, 0.15], [45000, 0.30], [135000, 0.37], [190000, 0.45]],
    // Study and training loan (HELP etc.) marginal repayment system.
    help: { t1: 69528, t2: 129717, base2: 9028, t3: 186050, r1: 0.15, r2: 0.17, top: 0.10 },
    // Medicare levy surcharge tiers (income for MLS purposes).
    mls: { single: [105000, 123000, 164000], family: [210000, 246000, 328000] },
    // Medicare levy low-income thresholds: 2026-27 figures not yet published; latest official (2025-26) used.
    medicare: { single: 28011, singleUpper: 35013, family: 47238, perChild: 4338, latest: '2025-26' },
    standardDeduction: 1000, // $1,000 standard deduction for work-related expenses, first applies 2026-27
  },
  '2025-26': {
    resident: [[0, 0], [18200, 0.16], [45000, 0.30], [135000, 0.37], [190000, 0.45]],
    foreign: [[0, 0.30], [135000, 0.37], [190000, 0.45]],
    whm: [[0, 0.15], [45000, 0.30], [135000, 0.37], [190000, 0.45]],
    help: { t1: 67000, t2: 125000, base2: 8700, t3: 179285, r1: 0.15, r2: 0.17, top: 0.10 },
    mls: { single: [101000, 118000, 158000], family: [202000, 236000, 316000] },
    medicare: { single: 28011, singleUpper: 35013, family: 47238, perChild: 4338, latest: '2025-26' },
    standardDeduction: 0,
  },
};
export const MEDICARE_RATE = 0.02;
export const MLS_RATES = [0.01, 0.0125, 0.015];
export const MLS_CHILD_INCREMENT = 1500; // family threshold rises by $1,500 per MLS dependent child after the first
export const CONCESSIONAL_CAP = { '2026-27': 32500, '2025-26': 30000 };

export function bracketTax(income, brackets) {
  let tax = 0;
  for (let i = 0; i < brackets.length; i++) {
    const [lo, rate] = brackets[i];
    const hi = i + 1 < brackets.length ? brackets[i + 1][0] : Infinity;
    if (income > lo) tax += (Math.min(income, hi) - lo) * rate;
  }
  return tax;
}

// Low income tax offset (residents only). Same amounts for 2025-26 and 2026-27.
export function lito(ti) {
  if (ti <= 37500) return 700;
  if (ti <= 45000) return 700 - 0.05 * (ti - 37500);
  if (ti <= 66667) return Math.max(0, 325 - 0.015 * (ti - 45000));
  return 0;
}

// Compulsory study and training loan repayment on repayment income.
export function helpRepayment(ri, year) {
  const h = AU_RATES[year].help;
  if (ri <= h.t1) return 0;
  if (ri <= h.t2) return (ri - h.t1) * h.r1;
  if (ri <= h.t3) return h.base2 + (ri - h.t2) * h.r2;
  return ri * h.top;
}

// Medicare levy with the low-income reduction (single and family tests) and exemptions.
// exemption: 'none' | 'half' | 'full'
export function medicareLevy({ ti, year, exemption = 'none', family = false, spouseTi = 0, children = 0 }) {
  if (exemption === 'full' || ti <= 0) return 0;
  const m = AU_RATES[year].medicare;
  const full = MEDICARE_RATE * ti;
  let levy = full;
  // Single test: nil up to the lower threshold, then 10c per $1 above it until 2% is reached.
  if (ti <= m.single) levy = 0;
  else levy = Math.min(full, 0.10 * (ti - m.single));
  // Family test (spouse or dependent children): based on combined taxable income.
  if (family || children > 0) {
    const famIncome = ti + Math.max(0, spouseTi);
    const famThreshold = m.family + m.perChild * Math.max(0, children);
    let famLevy = full;
    if (famIncome <= famThreshold) famLevy = 0;
    else {
      const reduction = Math.max(0, MEDICARE_RATE * famThreshold - 0.08 * (famIncome - famThreshold));
      famLevy = Math.max(0, full - reduction * (ti / famIncome));
    }
    levy = Math.min(levy, famLevy);
  }
  return exemption === 'half' ? levy / 2 : levy;
}

// Medicare levy surcharge rate for income for MLS purposes.
export function mlsRate({ mlsIncome, year, family = false, children = 0 }) {
  const tiers = AU_RATES[year].mls[family ? 'family' : 'single'];
  const add = family ? MLS_CHILD_INCREMENT * Math.max(0, children - 1) : 0;
  if (mlsIncome <= tiers[0] + add) return 0;
  if (mlsIncome <= tiers[1] + add) return MLS_RATES[0];
  if (mlsIncome <= tiers[2] + add) return MLS_RATES[1];
  return MLS_RATES[2];
}

// Income tax (after LITO) for a residency type.
export function incomeTax(ti, year, residency) {
  const r = AU_RATES[year];
  const brackets = residency === 'foreign' ? r.foreign : residency === 'whm' ? r.whm : r.resident;
  const gross = bracketTax(Math.max(0, ti), brackets);
  const offset = residency === 'resident' ? Math.min(gross, lito(ti)) : 0;
  return { gross, lito: offset, net: gross - offset };
}

export const fmtAUD = (n) =>
  new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 }).format(n);
const pct = (x) => `${(x * 100).toFixed(1).replace(/\.0$/, '')}%`;

// ---------- Page ----------
export const META = {
  id: 'australia-income-tax-calculator',
  title: 'Australia Income Tax Calculator 2026-27',
  short: 'Australian income tax',
  country: 'AU',
  lang: 'en',
  currency: 'AUD',
  year: '2026-27',
  periods: [],
  description: 'Work out Australian income tax for 2026-27 or 2025-26: tax rates, LITO, Medicare levy, levy surcharge and HELP repayments, from ATO rates.',
  checked: '2026-12-31',
  sources: [
    { label: 'ATO: Tax rates – Australian residents', url: 'https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents' },
    { label: 'ATO: Tax rates – foreign residents', url: 'https://www.ato.gov.au/tax-rates-and-codes/tax-rates-foreign-residents' },
    { label: 'ATO: Tax rates – working holiday makers', url: 'https://www.ato.gov.au/tax-rates-and-codes/tax-rates-working-holiday-makers' },
    { label: 'ATO: Schedule 15 – working holiday makers (from 1 July 2026)', url: 'https://www.ato.gov.au/tax-rates-and-codes/schedule-15-tax-table-for-working-holiday-makers' },
    { label: 'ATO: Low income tax offset', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/tax-offsets/low-income-tax-offset' },
    { label: 'ATO: Medicare levy reduction for low-income earners', url: 'https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction/medicare-levy-reduction-for-low-income-earners' },
    { label: 'ATO: Medicare levy reduction – family income', url: 'https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction/medicare-levy-reduction-family-income' },
    { label: 'ATO: Medicare levy surcharge income, thresholds and rates', url: 'https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy-surcharge/medicare-levy-surcharge-income-thresholds-and-rates' },
    { label: 'ATO: Study and training loan repayment thresholds and rates', url: 'https://www.ato.gov.au/tax-rates-and-codes/study-and-training-support-loans-rates-and-repayment-thresholds' },
    { label: 'ATO: Personal income tax – new tax cuts (15% rate from 1 July 2026)', url: 'https://www.ato.gov.au/about-ato/new-legislation/in-detail/individuals/personal-income-tax-new-tax-cuts-for-every-australian-taxpayer' },
    { label: 'ATO: Standard deduction for work-related expenses', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/standard-deduction-for-work-related-expenses' },
  ],
  assumptions: [
    'You were a resident, foreign resident or working holiday maker for the whole income year (no part-year residency).',
    'The taxable income you enter is after all deductions, including the $1,000 standard deduction for work-related expenses that applies from 2026-27.',
    'Only the low income tax offset is applied; the seniors and pensioners tax offset and other offsets are not included.',
    'The 2026-27 Medicare levy low-income thresholds have not been published yet, so the latest official (2025-26) thresholds are used.',
    'Working holiday makers and foreign residents are treated as not paying the Medicare levy or the surcharge and not getting the low income tax offset.',
    'Medicare levy surcharge applies for the whole year when you tick that you have no private hospital cover.',
  ],
  method: [
    'Income tax is worked out from the ATO rate table for your residency: residents pay 0% to $18,200, 15% to $45,000 (16% in 2025-26), 30% to $135,000, 37% to $190,000 and 45% above.',
    'Foreign residents pay 30% from the first dollar to $135,000; working holiday makers pay 15% on the first $45,000, then the same rates as residents.',
    'Residents get the low income tax offset: $700 up to $37,500, reducing by 5c per dollar to $45,000 and then by 1.5c per dollar until it runs out at $66,667.',
    'The Medicare levy is 2% of taxable income, reduced for low incomes (nil up to $28,011, then 10c per dollar above that) and by the family income test where it applies.',
    'The Medicare levy surcharge of 1%, 1.25% or 1.5% applies to taxable income plus reportable fringe benefits if you have no private hospital cover and your income for surcharge purposes is above $105,000 single or $210,000 family (2026-27).',
    'HELP and other study loan repayments use the marginal system: 15c per dollar of repayment income above $69,528, 17c above $129,717 (plus $9,028), and 10% of all repayment income above $186,050 (2026-27).',
  ],
  faq: [
    { q: 'What are the Australian tax rates for 2026-27?', a: 'For residents: nil to $18,200, 15% from $18,201 to $45,000, 30% to $135,000, 37% to $190,000 and 45% above, plus the 2% Medicare levy. The 16% rate became 15% on 1 July 2026.' },
    { q: 'Does the tax rate drop again in 2027-28?', a: 'Yes. Legislation already passed cuts the 15% rate to 14% from 1 July 2027.' },
    { q: 'How are HELP repayments worked out now?', a: 'Since 2025-26 repayments are marginal: you repay only on income above the threshold ($69,528 in 2026-27), at 15c per dollar, then 17c above $129,717, until a flat 10% of all repayment income applies above $186,050.' },
    { q: 'When do I pay the Medicare levy surcharge?', a: 'If you do not hold an appropriate level of private hospital cover and your income for surcharge purposes is above $105,000 single or $210,000 family in 2026-27. The rate is 1% to 1.5%.' },
    { q: 'Do foreign residents pay the Medicare levy?', a: 'Foreign residents for the whole year are exempt from the Medicare levy, but they pay 30% from the first dollar and get no tax-free threshold or low income tax offset.' },
  ],
  guide: 'Australian income tax is worked out on your taxable income for the income year, which runs from 1 July to 30 June. For 2026-27 the lowest resident rate fell from 16% to 15%, so most residents earning over $18,200 pay up to $268 less than in 2025-26. The rest of the scale is unchanged: 30% from $45,001, 37% from $135,001 and 45% from $190,001.\n\nOn top of income tax, most residents pay the 2% Medicare levy. People on low incomes pay less or none, and families have a higher threshold that grows with each dependent child. If you earn above $105,000 (or $210,000 as a family) and do not hold private hospital cover, the Medicare levy surcharge adds 1% to 1.5%. The surcharge test counts more than taxable income: reportable fringe benefits, reportable super contributions and net investment losses are added in, and for families both partners\' incomes count.\n\nIf you have a HELP, VSL or other study and training loan, a compulsory repayment is added to your assessment once your repayment income passes $69,528. Under the marginal system you repay a share of the income above that threshold rather than a percentage of everything you earn, until a flat 10% applies above $186,050.\n\nThe low income tax offset cuts tax by up to $700 for residents earning up to $37,500 and phases out at $66,667. From 2026-27 the ATO also applies a $1,000 standard deduction for work-related expenses when you have labour income, unless you claim more in actual expenses. Enter your taxable income after that deduction. Foreign residents and working holiday makers have their own rate scales and no tax-free threshold.',
};

export const INPUTS = [
  { id: 'taxableIncome', label: 'Taxable income', type: 'money', default: 80000, min: 0, step: 1000, main: true, help: 'Income after deductions for the year.' },
  { id: 'year', label: 'Income year', type: 'select', default: '2026-27', options: [{ value: '2026-27', label: '2026-27 (1 July 2026 to 30 June 2027)' }, { value: '2025-26', label: '2025-26 (tax return due now)' }] },
  { id: 'residency', label: 'Residency for tax', type: 'select', default: 'resident', options: [{ value: 'resident', label: 'Australian resident' }, { value: 'foreign', label: 'Foreign resident' }, { value: 'whm', label: 'Working holiday maker' }] },
  { id: 'help', label: 'I have a HELP or other study loan', type: 'checkbox', default: false },
  { id: 'hospitalCover', label: 'I have private hospital cover', type: 'checkbox', default: false, help: 'Without it, the Medicare levy surcharge applies above $105,000 single or $210,000 family.' },
  { id: 'family', label: 'Family status', type: 'select', default: 'single', options: [{ value: 'single', label: 'Single, no dependants' }, { value: 'family', label: 'Spouse or dependent children' }] },
  { id: 'spouseIncome', label: "Spouse's taxable income", type: 'money', default: 0, min: 0, step: 1000, advanced: true },
  { id: 'children', label: 'Dependent children', type: 'number', default: 0, min: 0, max: 15, step: 1, advanced: true },
  { id: 'medicareExemption', label: 'Medicare levy exemption', type: 'select', default: 'none', advanced: true, options: [{ value: 'none', label: 'None' }, { value: 'half', label: 'Half exemption' }, { value: 'full', label: 'Full exemption' }] },
  { id: 'rfb', label: 'Reportable fringe benefits', type: 'money', default: 0, min: 0, step: 500, advanced: true },
  { id: 'otherIncome', label: 'Reportable super contributions and net investment losses', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'Counted for the surcharge test and HELP repayment income.' },
];

export function calculate(v) {
  const year = AU_RATES[v.year] ? v.year : '2026-27';
  const residency = ['resident', 'foreign', 'whm'].includes(v.residency) ? v.residency : 'resident';
  const ti = Math.max(0, Number(v.taxableIncome) || 0);
  const rfb = Math.max(0, Number(v.rfb) || 0);
  const other = Math.max(0, Number(v.otherIncome) || 0);
  const family = v.family === 'family';
  const children = family ? Math.max(0, Math.floor(Number(v.children) || 0)) : 0;
  const spouseTi = family ? Math.max(0, Number(v.spouseIncome) || 0) : 0;
  const resident = residency === 'resident';
  const exemption = resident ? (v.medicareExemption || 'none') : 'full';

  const tax = incomeTax(ti, year, residency);
  const levy = medicareLevy({ ti, year, exemption, family, spouseTi, children });
  const mlsIncome = ti + rfb + other + (family ? spouseTi : 0); // spouse's other MLS items not asked for
  const sRate = resident && exemption !== 'full' && !v.hospitalCover ? mlsRate({ mlsIncome, year, family, children }) : 0;
  const mls = sRate * (ti + rfb);
  const repaymentIncome = ti + rfb + other;
  const help = v.help ? helpRepayment(repaymentIncome, year) : 0;

  const f = (x) => incomeTax(x, year, residency).net + medicareLevy({ ti: x, year, exemption, family, spouseTi, children });
  const marginalRate = Math.max(0, f(ti + 1) - f(ti));
  const totalTax = tax.net + levy + mls;
  const effectiveRate = ti > 0 ? totalTax / ti : 0;

  const lines = [
    { id: 'income_tax', label: 'Income tax (after offsets)', amount: tax.net, kind: 'tax' },
    { id: 'medicare', label: 'Medicare levy', amount: levy, kind: 'social' },
  ];
  if (mls > 0) lines.push({ id: 'mls', label: `Medicare levy surcharge (${pct(sRate)})`, amount: mls, kind: 'social' });
  if (v.help) lines.push({ id: 'help', label: 'HELP / study loan repayment', amount: help, kind: 'loan' });
  lines.push({ id: 'gross_tax', label: 'Tax on taxable income before offsets', amount: tax.gross, kind: 'info' });
  if (tax.lito > 0) lines.push({ id: 'lito', label: 'Low income tax offset', amount: tax.lito, kind: 'info' });

  const notes = [];
  if (year === '2026-27' && resident) notes.push('Medicare levy low-income thresholds are the latest official (2025-26) figures; the ATO has not yet published 2026-27 thresholds.');
  if (!resident) notes.push(residency === 'foreign' ? 'Foreign residents get no tax-free threshold or low income tax offset and are treated as exempt from the Medicare levy.' : 'Working holiday makers pay 15% from the first dollar up to $45,000; most are foreign residents, so no Medicare levy or tax offset is included.');
  if (v.help && !resident) notes.push('Study loan repayments use the same thresholds; if you live overseas you must also report worldwide income.');
  if (resident && v.hospitalCover && mlsRate({ mlsIncome, year, family, children }) > 0) notes.push('With private hospital cover you avoid the Medicare levy surcharge.');
  if (resident && year === '2026-27') notes.push('From 2026-27 the ATO applies a $1,000 standard deduction for work-related expenses if you have labour income; enter taxable income after it.');
  if (family && mls > 0) notes.push("The surcharge test uses combined family income; your spouse's fringe benefits and other surcharge items are not included here.");

  let summary = `On a taxable income of ${fmtAUD(ti)} in ${year} you pay ${fmtAUD(totalTax)} in income tax and Medicare (${pct(effectiveRate)} of your income)`;
  summary += v.help && help > 0 ? `, plus a ${fmtAUD(help)} study loan repayment.` : '.';

  return {
    headline: { label: 'Tax payable', amount: totalTax },
    gross: ti,
    lines,
    marginalRate,
    effectiveRate,
    summary,
    notes,
  };
}
