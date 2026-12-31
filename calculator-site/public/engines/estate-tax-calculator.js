// US federal estate tax calculator for decedents dying in 2027 (or 2026): taxable estate after debts, expenses, marital,
// charitable and state death tax deductions; tentative tax on taxable estate + adjusted taxable gifts under the IRC
// 2001(c) rate schedule (18%-40%); applicable credit on the basic exclusion amount plus any DSUE (portability).
// Pure ES module, no imports.

const fmt = (n, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const pos = (x) => Math.max(0, num(x));

// IRC 2001(c): [over, base tax, rate] (Form 706 instructions, Table A - Unified Rate Schedule).
export const RATE_SCHEDULE = [
  [0, 0, 0.18], [10000, 1800, 0.20], [20000, 3800, 0.22], [40000, 8200, 0.24], [60000, 13000, 0.26], [80000, 18200, 0.28],
  [100000, 23800, 0.30], [150000, 38800, 0.32], [250000, 70800, 0.34], [500000, 155800, 0.37], [750000, 248300, 0.39], [1000000, 345800, 0.40],
];
// Basic exclusion amount by year of death: 2026 IRC 2010(c)(3)(A) as amended by Pub. L. 119-21; 2027 Rev. Proc. 2026-35 sec. 3.44.
export const BEA = { 2026: 15000000, 2027: 15480000 };

export function tentativeTax(amount) {
  const a = Math.max(0, amount);
  let row = RATE_SCHEDULE[0];
  for (const r of RATE_SCHEDULE) if (a > r[0]) row = r;
  return row[1] + (a - row[0]) * row[2];
}

export const META = {
  id: 'estate-tax-calculator',
  category: 'income-tax',
  title: 'US Estate Tax Calculator 2027 (Federal, with Portability)',
  short: 'US estate tax',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Estimate US federal estate tax for 2027 deaths: $15.48 million exclusion, 18%-40% rates, marital and charitable deductions and portability.',
  checked: '2026-12-31',
  sources: [
    { label: 'IRS news release IR-2026-133: Tax inflation adjustments for tax year 2027 (basic exclusion amount $15,480,000)', url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts' },
    { label: 'IRS Revenue Procedure 2026-35, section 3.44 (basic exclusion amount for 2027)', url: 'https://www.irs.gov/pub/irs-drop/rp-26-35.pdf' },
    { label: 'IRS Instructions for Form 706 (07/2026): Table A unified rate schedule, 2026 basic exclusion $15,000,000 and credit $5,945,800, line 9 DSUE', url: 'https://www.irs.gov/instructions/i706' },
    { label: '26 U.S. Code 2001 (rate schedule and tax computation), Cornell LII', url: 'https://www.law.cornell.edu/uscode/text/26/2001' },
    { label: '26 U.S. Code 2010 (unified credit, basic exclusion amount, DSUE), Cornell LII', url: 'https://www.law.cornell.edu/uscode/text/26/2010' },
    { label: 'IRS: Estate tax (gross estate, deductions, adjusted taxable gifts, filing threshold)', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/estate-tax' },
  ],
  assumptions: [
    'Federal estate tax only. Many states have their own estate or inheritance tax with much lower exemptions.',
    'The marital deduction assumes the surviving spouse is a US citizen (property left to a non-citizen spouse generally needs a qualified domestic trust).',
    'Gift tax payable on lifetime gifts is the amount you enter; with gifts inside the exclusion it is usually zero.',
    'The deceased spousal unused exclusion (DSUE) is the figure from the late spouse\'s timely filed Form 706; it can never exceed the basic exclusion amount, and the calculator caps it there.',
    'Other credits (foreign death taxes, tax on prior transfers), the restored exclusion amount (Form 706 line 9c) and the generation-skipping transfer tax are not included.',
  ],
  method: [
    'Taxable estate = gross estate - debts and expenses - marital deduction - charitable deduction - state death taxes.',
    'Tentative tax = IRC 2001(c) rates (18% up to 40% over $1,000,000) on taxable estate + adjusted taxable gifts, minus gift tax payable on those gifts.',
    'Applicable exclusion = basic exclusion amount ($15,480,000 for 2027 deaths; $15,000,000 for 2026) + DSUE.',
    'Applicable credit = the same rate schedule applied to the applicable exclusion ($6,137,800 on $15,480,000).',
    'Estate tax = tentative tax - applicable credit, not below zero.',
  ],
  faq: [
    { q: 'What is the estate tax exemption for 2027?', a: 'The basic exclusion amount for people who die in 2027 is $15,480,000 (IRS Revenue Procedure 2026-35). It was $15,000,000 for 2026 under the One Big Beautiful Bill Act and is now indexed for inflation.' },
    { q: 'What is portability?', a: 'A surviving spouse can add the unused part of the late spouse\'s exclusion (the DSUE) to their own, but only if the late spouse\'s executor filed a timely estate tax return electing it.' },
    { q: 'Is property left to a spouse taxed?', a: 'Property passing to a surviving spouse who is a US citizen is fully deductible (the unlimited marital deduction), so it is not taxed at the first death. It may be taxed when the surviving spouse dies.' },
    { q: 'Why is the top rate 40% when the table starts at 18%?', a: 'The lower brackets apply to the first $1 million, but they are covered by the credit. In practice every dollar of taxable estate above the exclusion is taxed at 40%.' },
  ],
  guide: "The federal estate tax applies to what a person owns at death, above a large exclusion. For people who die in 2027 the basic exclusion amount is $15,480,000, up from $15,000,000 in 2026, the level the One Big Beautiful Bill Act set before inflation indexing began. Most estates owe nothing, but the tax is 40% on every dollar above the exclusion.\n\nStart with the gross estate: homes, investments, retirement accounts, business interests, life insurance the person owned and other assets at their value on the date of death. Then subtract debts, funeral and administration costs, everything left to a surviving spouse who is a US citizen, gifts to qualified charities and any state estate or inheritance tax paid. What remains is the taxable estate.\n\nLifetime taxable gifts made after 1976 are added back, because estate and gift tax share one exclusion. The 2001(c) rate schedule is applied to the total, gift tax already payable is taken off, and the unified credit removes the tax on the exclusion amount. A surviving spouse can also add the late spouse's unused exclusion (DSUE), if that estate elected portability on a timely Form 706.\n\nThis is an estimate for planning. Valuation, trusts, state taxes and filing rules are complex, and an estate above the filing threshold must file Form 706 within nine months of death, so talk to an estate attorney or tax adviser.",
};

export const INPUTS = [
  { id: 'gross', label: 'Gross estate', type: 'money', default: 20000000, min: 0, step: 10000, main: true, help: 'Everything owned at death, at date-of-death value.' },
  { id: 'year', label: 'Year of death', type: 'select', default: '2027', options: [{ value: '2027', label: '2027' }, { value: '2026', label: '2026' }] },
  { id: 'debts', label: 'Debts, funeral and administration costs', type: 'money', default: 0, min: 0, step: 10000 },
  { id: 'marital', label: 'Left to a surviving spouse (US citizen)', type: 'money', default: 0, min: 0, step: 10000 },
  { id: 'charitable', label: 'Left to qualified charities', type: 'money', default: 0, min: 0, step: 10000 },
  { id: 'gifts', label: 'Adjusted taxable gifts (lifetime, after 1976)', type: 'money', default: 0, min: 0, step: 10000, help: 'Taxable gifts above the yearly gift exclusion, not already in the gross estate.' },
  { id: 'dsue', label: 'DSUE from a late spouse (portability)', type: 'money', default: 0, min: 0, step: 10000, help: "From Part VI of the late spouse's Form 706." },
  { id: 'married', label: 'Survived by a spouse (show unused exclusion)', type: 'checkbox', default: false },
  { id: 'stateTax', label: 'State estate or inheritance tax paid', type: 'money', default: 0, min: 0, step: 1000, advanced: true },
  { id: 'giftTax', label: 'Gift tax payable on those gifts', type: 'money', default: 0, min: 0, step: 1000, advanced: true },
];

export function calculate(v) {
  const year = BEA[String(v.year)] ? String(v.year) : '2027';
  const bea = BEA[year];
  if (v.gross === '' || v.gross === undefined || v.gross === null || num(v.gross) < 0) {
    return { headline: { label: 'Federal estate tax', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter the value of the gross estate.', notes: [] };
  }
  const gross = pos(v.gross);
  const debts = pos(v.debts), marital = pos(v.marital), charitable = pos(v.charitable), stateTax = pos(v.stateTax);
  const deductionsIn = debts + marital + charitable + stateTax;
  const deductions = Math.min(gross, deductionsIn);
  const taxable = gross - deductions;
  const gifts = pos(v.gifts);
  const giftTax = pos(v.giftTax);
  const dsueIn = pos(v.dsue);
  const dsue = Math.min(dsueIn, bea);
  const base = taxable + gifts;
  const tentative = tentativeTax(base);
  const afterGiftTax = Math.max(0, tentative - giftTax);
  const exclusion = bea + dsue;
  const credit = tentativeTax(exclusion);
  const tax = Math.max(0, afterGiftTax - credit);
  const unused = Math.max(0, exclusion - base);
  const portable = Math.min(bea, unused);
  const notes = [];
  if (deductionsIn > gross) notes.push('Deductions are more than the gross estate, so they are limited to the gross estate.');
  if (dsueIn > bea) notes.push(`DSUE capped at the ${year} basic exclusion amount of ${fmt(bea)}.`);
  if (gross + gifts > bea) notes.push(`An estate tax return (Form 706) is generally required when the gross estate plus adjusted taxable gifts is over ${fmt(bea)}, even if no tax is due.`);
  if (marital > 0) notes.push('Property left to the spouse may be taxed later, in the surviving spouse\'s estate.');
  if (tax > 0) notes.push(`Each extra $1 of taxable estate costs 40 cents in federal estate tax.`);
  const lines = [
    { id: 'grossEstate', label: 'Gross estate', amount: gross, kind: 'info' },
    { id: 'deductions', label: 'Total deductions', amount: deductions, kind: 'other' },
    { id: 'taxable', label: 'Taxable estate', amount: taxable, kind: 'info' },
    { id: 'base', label: 'Taxable estate + adjusted taxable gifts', amount: base, kind: 'info' },
    { id: 'tentative', label: 'Tentative tax (after gift tax payable)', amount: afterGiftTax, kind: 'info' },
    { id: 'exclusion', label: `Applicable exclusion (${year} basic ${fmt(bea)}${dsue > 0 ? ' + DSUE' : ''})`, amount: exclusion, kind: 'info' },
    { id: 'credit', label: 'Applicable credit amount', amount: credit, kind: 'info' },
    { id: 'tax', label: 'Federal estate tax', amount: tax, kind: 'tax' },
  ];
  if (v.married === true || v.married === 'true') lines.push({ id: 'portable', label: 'Unused exclusion a spouse could receive (DSUE)', amount: portable, kind: 'info' });
  const effective = gross > 0 ? tax / gross : 0;
  return {
    headline: { label: 'Federal estate tax', amount: tax },
    gross: gross > 0 ? gross : null,
    lines,
    effectiveRate: effective,
    marginalRate: tax > 0 ? 0.4 : 0,
    summary: tax > 0
      ? `A taxable estate of ${fmt(taxable)}${gifts > 0 ? ` plus ${fmt(gifts)} of lifetime gifts` : ''} is ${fmt(base - exclusion)} over the ${fmt(exclusion)} exclusion, so federal estate tax is about ${fmt(tax)} (${+(effective * 100).toFixed(2)}% of the gross estate).`
      : `A taxable estate of ${fmt(taxable)}${gifts > 0 ? ` plus ${fmt(gifts)} of lifetime gifts` : ''} is within the ${fmt(exclusion)} exclusion for ${year}, so no federal estate tax is due.`,
    notes,
  };
}
