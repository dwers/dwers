// UK property purchase tax calculator for residential homes: Stamp Duty Land Tax (England and Northern Ireland, rates from
// 1 April 2025), Land and Buildings Transaction Tax with the Additional Dwelling Supplement (Scotland) and Land Transaction Tax
// main and higher residential rates (Wales).

const gbp = (x, d = 0) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x, def = 0) => { const n = Number(x); return Number.isFinite(n) ? n : def; };

// Bands: [upper limit of the slice, rate]. Infinity for the top slice.
export const RATES = {
  sdlt: [[125000, 0], [250000, 0.02], [925000, 0.05], [1500000, 0.10], [Infinity, 0.12]],
  sdltFtb: [[300000, 0], [500000, 0.05]],            // only when the price is £500,000 or less
  lbtt: [[145000, 0], [250000, 0.02], [325000, 0.05], [750000, 0.10], [Infinity, 0.12]],
  lbttFtb: [[175000, 0], [250000, 0.02], [325000, 0.05], [750000, 0.10], [Infinity, 0.12]],
  ltt: [[225000, 0], [400000, 0.06], [750000, 0.075], [1500000, 0.10], [Infinity, 0.12]],
  lttHigher: [[180000, 0.05], [250000, 0.085], [400000, 0.10], [750000, 0.125], [1500000, 0.15], [Infinity, 0.17]],
};
export const SDLT_HIGHER_SURCHARGE = 0.05;   // additional dwellings, from 31 October 2024
export const SDLT_NON_RESIDENT = 0.02;       // non-UK resident surcharge, England and NI
export const SCOT_ADS = 0.08;                // Additional Dwelling Supplement, contracts from 5 December 2024
export const FTB_CAP_ENGLAND = 500000;
export const MIN_HIGHER = 40000;             // higher rates / ADS only apply at £40,000 or more

/** Tax by slices; returns { total, parts: [{ from, to, rate, tax }] }. */
export function banded(price, bands, extra = 0) {
  let lo = 0, total = 0;
  const parts = [];
  for (const [hi, rate] of bands) {
    if (price <= lo) break;
    const slice = Math.min(price, hi) - lo;
    const tax = slice * (rate + extra);
    parts.push({ from: lo, to: Math.min(price, hi), slice, rate: rate + extra, tax });
    total += tax; lo = hi;
  }
  return { total, parts };
}

export const META = {
  id: 'uk-stamp-duty-calculator',
  category: 'mortgages-and-loans',
  title: 'UK Stamp Duty Calculator 2026/27 (SDLT, LBTT and LTT)',
  short: 'UK stamp duty',
  country: 'UK',
  lang: 'en',
  currency: 'GBP',
  year: '2026/27',
  periods: [],
  description: 'Stamp Duty in England and Northern Ireland, LBTT in Scotland and LTT in Wales, with first-time buyer relief, second home surcharges and the non-resident rate.',
  checked: '2026-12-31',
  sources: [
    { label: 'GOV.UK: Stamp Duty Land Tax residential property rates', url: 'https://www.gov.uk/stamp-duty-land-tax/residential-property-rates' },
    { label: 'GOV.UK: Higher rates of Stamp Duty Land Tax (additional properties)', url: 'https://www.gov.uk/guidance/stamp-duty-land-tax-buying-an-additional-residential-property' },
    { label: 'HMRC Stamp Duty Land Tax Manual SDLTM09870: non-resident 2% surcharge', url: 'https://gov.uk/hmrc-internal-manuals/stamp-duty-land-tax-manual/sdltm09870' },
    { label: 'Revenue Scotland: LBTT residential rates and worked examples', url: 'https://www.revenue.scot/node/1148/revisions/4531/view' },
    { label: 'Revenue Scotland: ADS rises to 8% from 5 December 2024', url: 'https://www.revenue.scot/news-publications/news/scottish-budget-2025-2026-changes-land-buildings' },
    { label: 'Scottish Government: Scottish Budget 2027 to 2028 tax ready reckoners (LBTT bands, first-time buyer £175,000, ADS 8%)', url: 'https://www.gov.scot/publications/scottish-budget-2027-2028-scottish-tax-ready-reckoners/pages/4/' },
    { label: 'Welsh Government / WRA: Land Transaction Tax rates and bands', url: 'https://www.gov.wales/land-transaction-tax-rates-and-bands' },
    { label: 'Welsh Government: Higher rates of Land Transaction Tax overview', url: 'https://www.gov.wales/higher-rates-land-transaction-tax-overview' },
  ],
  assumptions: [
    'The purchase is a single residential property (freehold or the premium of a lease), bought by individuals, not a company.',
    'England and Northern Ireland: first-time buyer relief applies only at £500,000 or less; above that the standard rates apply to the whole price.',
    'Higher rates (England and NI, Wales) and the Additional Dwelling Supplement (Scotland) apply to purchases of £40,000 or more when you will own more than one home and are not replacing your main home. If you are replacing your main home, you usually pay the normal rates (or reclaim the extra if your old home sells within the allowed time).',
    'The 2% non-UK resident surcharge applies only in England and Northern Ireland and is added to every band, including first-time buyer and higher rates.',
    'Reliefs such as multiple dwellings relief, shared ownership and linked transactions are not included.',
  ],
  method: [
    'The price is split into slices (bands) and each slice is taxed at its own rate; the tax is the sum of the slices.',
    'England and NI standard rates: 0% up to £125,000, 2% to £250,000, 5% to £925,000, 10% to £1.5 million and 12% above. First-time buyers: 0% to £300,000 and 5% to £500,000.',
    'Additional properties in England and NI add 5% to every band; non-UK residents add 2% to every band.',
    'Scotland: 0% to £145,000 (£175,000 for first-time buyers), 2% to £250,000, 5% to £325,000, 10% to £750,000 and 12% above, plus ADS of 8% of the whole price for an additional home.',
    'Wales: 0% to £225,000, 6% to £400,000, 7.5% to £750,000, 10% to £1.5 million and 12% above; higher rates 5%, 8.5%, 10%, 12.5%, 15% and 17% on the same kind of slices from £180,000, £250,000, £400,000, £750,000 and £1.5 million.',
  ],
  faq: [
    { q: 'How much stamp duty does a first-time buyer pay in England?', a: 'Nothing on a home up to £300,000, then 5% on the part from £300,001 to £500,000, so £10,000 on a £500,000 home. Above £500,000 first-time buyer relief is lost and the normal rates apply to the whole price.' },
    { q: 'How much is stamp duty on a second home?', a: 'In England and NI you pay the normal rates plus 5% on every band: £20,000 on a £300,000 second home. In Scotland the ADS adds 8% of the whole price, and Wales has its own higher rates starting at 5%.' },
    { q: 'Is there first-time buyer relief in Wales?', a: 'No. Wales has no separate first-time buyer relief, but its nil-rate band runs to £225,000 for everyone buying their only home.' },
    { q: 'Do I pay the second home rate if I am moving house?', a: 'Not if you are replacing your main home. In England and NI, if you buy before selling, you pay the extra 5% at first and can claim it back if your previous main home is sold within 36 months.' },
  ],
  guide: 'Stamp Duty Land Tax applies when you buy a home in England or Northern Ireland. Scotland has Land and Buildings Transaction Tax (LBTT) and Wales has Land Transaction Tax (LTT), each with its own bands. All three work in slices: you pay nothing on the first part of the price and a rising rate on each slice above it, so the tax is not a single percentage of the whole price.\n\nFirst-time buyers in England and NI pay nothing up to £300,000 and 5% on the part up to £500,000, but the relief disappears entirely above £500,000. In Scotland first-time buyers get a higher nil-rate band of £175,000, worth up to £600. Wales has no first-time buyer relief, though its nil-rate band of £225,000 applies to every main-home purchase.\n\nIf you will own more than one home after buying, for example a buy-to-let or holiday home, extra tax applies at £40,000 or more: 5 percentage points on every band in England and NI, the 8% Additional Dwelling Supplement on the whole price in Scotland, and the higher residential rates in Wales. If you are replacing your main home but have not yet sold the old one, you may pay the higher amount first and claim it back once the sale completes. Buyers who are not UK resident pay a further 2% in England and NI.\n\nRates here are for purchases completing now; always check your figure with your solicitor, especially for reliefs, mixed-use property or company purchases.',
};

export const INPUTS = [
  { id: 'price', label: 'Property price', type: 'money', default: 300000, min: 0, step: 5000, main: true },
  { id: 'region', label: 'Where the property is', type: 'select', default: 'england', options: [{ value: 'england', label: 'England or Northern Ireland (SDLT)' }, { value: 'scotland', label: 'Scotland (LBTT)' }, { value: 'wales', label: 'Wales (LTT)' }] },
  { id: 'buyer', label: 'Buyer', type: 'select', default: 'mover', options: [
    { value: 'mover', label: 'Buying my only or main home (not first)' }, { value: 'ftb', label: 'First-time buyer' }, { value: 'additional', label: 'Additional property (second home, buy-to-let)' }] },
  { id: 'nonResident', label: 'Non-UK resident buyer (England and NI only)', type: 'checkbox', default: false },
];

export function calculate(v) {
  const price = Math.max(0, num(v.price));
  const region = ['england', 'scotland', 'wales'].includes(v.region) ? v.region : 'england';
  const buyer = ['mover', 'ftb', 'additional'].includes(v.buyer) ? v.buyer : 'mover';
  const nonRes = !!v.nonResident && region === 'england';
  const additional = buyer === 'additional' && price >= MIN_HIGHER;
  const notes = [];
  const lines = [];
  let total = 0, taxName;
  const pct = (r) => `${+(r * 100).toFixed(2)}%`;
  const addBands = (parts, prefix = '') => parts.forEach((p, k) => {
    if (p.slice <= 0) return;
    lines.push({ id: `band_${k}`, label: `${prefix}${pct(p.rate)} on ${gbp(p.slice)} (${gbp(p.from)} to ${gbp(p.to)})`, amount: p.tax, kind: 'tax' });
  });

  if (region === 'england') {
    taxName = 'Stamp Duty Land Tax';
    const ftbOk = buyer === 'ftb' && price <= FTB_CAP_ENGLAND;
    if (buyer === 'ftb' && !ftbOk) notes.push('First-time buyer relief only applies to homes costing £500,000 or less, so the standard rates apply to the whole price.');
    const base = banded(price, ftbOk ? RATES.sdltFtb : RATES.sdlt);
    addBands(base.parts);
    total = base.total;
    if (additional) { const s = price * SDLT_HIGHER_SURCHARGE; lines.push({ id: 'higher_rates', label: `Higher rates for additional property (5% of ${gbp(price)})`, amount: s, kind: 'tax' }); total += s; }
    if (nonRes) { const s = price * SDLT_NON_RESIDENT; lines.push({ id: 'non_resident', label: `Non-UK resident surcharge (2% of ${gbp(price)})`, amount: s, kind: 'tax' }); total += s; }
    if (ftbOk) notes.push(`First-time buyer relief saves you ${gbp(banded(price, RATES.sdlt).total + (nonRes ? price * SDLT_NON_RESIDENT : 0) - total)} compared with the standard rates.`);
  } else if (region === 'scotland') {
    taxName = 'Land and Buildings Transaction Tax';
    const base = banded(price, buyer === 'ftb' ? RATES.lbttFtb : RATES.lbtt);
    addBands(base.parts);
    total = base.total;
    if (buyer === 'ftb') { const relief = banded(price, RATES.lbtt).total - base.total; if (relief > 0) notes.push(`First-time buyer relief saves you ${gbp(relief)} (the nil-rate band rises to £175,000).`); }
    if (additional) { const s = price * SCOT_ADS; lines.push({ id: 'ads', label: `Additional Dwelling Supplement (8% of ${gbp(price)})`, amount: s, kind: 'tax' }); total += s; }
  } else {
    taxName = 'Land Transaction Tax';
    const base = banded(price, additional ? RATES.lttHigher : RATES.ltt);
    addBands(base.parts, additional ? 'Higher rate ' : '');
    total = base.total;
    if (buyer === 'ftb') notes.push('Wales has no separate first-time buyer relief; the main residential rates apply.');
    if (additional) notes.push(`Higher residential rates apply. At the main rates the tax would be ${gbp(banded(price, RATES.ltt).total)}.`);
  }
  if (buyer === 'additional' && price < MIN_HIGHER && price > 0) notes.push('Higher rates and the Additional Dwelling Supplement do not apply to purchases under £40,000.');
  if (v.nonResident && region !== 'england') notes.push('The non-UK resident surcharge applies only in England and Northern Ireland, so it is not added here.');
  if (lines.length === 0) lines.push({ id: 'band_0', label: `0% on ${gbp(price)}`, amount: 0, kind: 'tax' });

  return {
    headline: { label: taxName, amount: total },
    gross: price,
    lines,
    effectiveRate: price > 0 ? total / price : 0,
    summary: `${taxName} on a ${gbp(price)} purchase is ${gbp(total)}, ${price > 0 ? (total / price * 100).toFixed(2).replace(/\.?0+$/, '') : 0}% of the price.`,
    notes,
  };
}
