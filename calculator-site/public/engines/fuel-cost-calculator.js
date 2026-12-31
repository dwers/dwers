// Fuel cost calculator: trip fuel and cost from distance (miles or km), fuel economy (mpg US, mpg UK, L/100 km or
// km/L) and fuel price (per US gallon, UK gallon or litre), with a return-trip option. Exact unit factors:
// mile 1.609344 km, US gallon 3.785411784 L, UK gallon 4.54609 L. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const nf = (n, d = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s]/g, '');
  return s ? Number(s) : NaN;
};

export const MILE_KM = 1.609344, USGAL = 3.785411784, UKGAL = 4.54609;
const ECON = {
  mpg_us: { label: 'mpg (US)', toKmPerL: (x) => x * MILE_KM / USGAL },
  mpg_uk: { label: 'mpg (UK)', toKmPerL: (x) => x * MILE_KM / UKGAL },
  l100: { label: 'L/100 km', toKmPerL: (x) => 100 / x },
  kml: { label: 'km/L', toKmPerL: (x) => x },
};
const PRICE = { litre: { label: 'litre', litres: 1 }, usgal: { label: 'US gallon', litres: USGAL }, ukgal: { label: 'UK gallon', litres: UKGAL } };
const MAX_DIST_KM = 10_000_000;

const dash = (msg, cur) => ({ headline: { label: 'Fuel cost', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'fuel-cost-calculator',
  category: 'everyday',
  title: 'Fuel Cost Calculator: Trip Petrol or Gas Cost',
  short: 'Fuel cost calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out the fuel and cost for a trip from the distance, your car\'s mpg or L/100 km and the price per gallon or litre, one way or return.',
  checked: '2026-12-31',
  sources: [
    { label: 'fueleconomy.gov (US DOE/EPA): Gasoline vehicle label explained (mpg, consumption per 100 miles, 10 vs 15 mpg over 1,000 miles)', url: 'https://fueleconomy.gov/feg/label/learn-more-gasoline-label.shtml' },
    { label: 'NIST Handbook 44 (2026) Appendix C: mile = 1.609 344 km, US gallon = 3.785 411 784 L', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
    { label: 'NIST SP 811 Appendix B.8: gallon (Canadian and UK Imperial) = 4.546 09 L', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'UK Weights and Measures Act 1985, Schedule 1: gallon = 4.546 09 cubic decimetres', url: 'https://www.legislation.gov.uk/ukpga/1985/72/schedule/1' },
  ],
  assumptions: [
    'Fuel economy is the same for the whole trip. Real use varies with speed, traffic, load, weather and air conditioning, so treat the result as an estimate.',
    'A US gallon is 3.785411784 litres and a UK (imperial) gallon 4.54609 litres, so 30 mpg in the UK is only about 25 mpg in US gallons.',
    'Return trip doubles the distance. Tolls, parking and other running costs are not included.',
  ],
  method: [
    'Convert the fuel economy to kilometres per litre (L/100 km: 100 ÷ value; mpg: value x 1.609344 ÷ litres per gallon).',
    'Fuel used (litres) = distance in km ÷ km per litre; doubled for a return trip.',
    'Cost = litres x price per litre, where a price per gallon is divided by 3.785411784 (US) or 4.54609 (UK).',
  ],
  faq: [
    { q: 'How much does it cost to drive 100 miles?', a: 'Divide 100 by your mpg and multiply by the price per gallon. At 25 mpg and $3.50 a gallon, that is 4 gallons, or $14.' },
    { q: 'Why does a UK mpg figure look better than a US one?', a: 'Because a UK gallon is about 20% bigger (4.546 litres against 3.785). The same car that does 30 mpg (US) does about 36 mpg (UK).' },
    { q: 'Is a lower L/100 km better?', a: 'Yes. L/100 km measures fuel used, so lower is better, while mpg and km/L measure distance per fuel, so higher is better.' },
    { q: 'Should I use the official or my real fuel economy?', a: 'Your real figure from fill-ups gives a more accurate cost. Official ratings are measured in set test cycles and real driving often uses more fuel.' },
  ],
  guide: 'The cost of a trip depends on three things: how far you go, how much fuel your car uses for that distance, and what the fuel costs. Divide the distance by the fuel economy to get the fuel used, then multiply by the price. A 300-mile drive in a car that does 30 mpg uses 10 US gallons; at $3.50 a gallon that is $35.\n\nFuel economy comes in two kinds of unit. Miles per gallon and kilometres per litre measure how far you go on a set amount of fuel, so higher is better. Litres per 100 km, used across Europe, Canada and Australia, measures fuel used over a set distance, so lower is better. The calculator converts between them exactly, and it handles the difference between the US gallon (3.785 litres) and the larger UK gallon (4.546 litres), which is why UK mpg figures look higher.\n\nYou can enter the price per litre or per US or UK gallon, in any of the listed currencies. Tick the return option for a round trip.\n\nThe US government\'s fueleconomy.gov notes that comparing cars by fuel used is clearer than by mpg: over 1,000 miles, moving from 10 to 15 mpg saves about 33 gallons. By the same arithmetic, moving from 30 to 35 mpg saves less than 5 gallons. For the most realistic trip cost, use the fuel economy your own car achieves rather than the official label value.',
};

export const INPUTS = [
  { id: 'distance', label: 'Trip distance', type: 'number', default: 300, min: 0, step: 1, main: true },
  { id: 'distUnit', label: 'Distance in', type: 'select', default: 'km', options: [{ value: 'km', label: 'Kilometres' }, { value: 'mi', label: 'Miles' }] },
  { id: 'economy', label: 'Fuel economy', type: 'number', default: 7.5, min: 0, step: 0.1, required: true },
  { id: 'econUnit', label: 'Fuel economy in', type: 'select', default: 'l100', options: [{ value: 'l100', label: 'L/100 km' }, { value: 'kml', label: 'km per litre' }, { value: 'mpg_us', label: 'mpg (US gallon)' }, { value: 'mpg_uk', label: 'mpg (UK gallon)' }] },
  { id: 'price', label: 'Fuel price', type: 'money', default: 1.6, min: 0, step: 0.01 },
  { id: 'priceUnit', label: 'Price is per', type: 'select', default: 'litre', options: [{ value: 'litre', label: 'Litre' }, { value: 'usgal', label: 'US gallon' }, { value: 'ukgal', label: 'UK gallon' }] },
  { id: 'returnTrip', label: 'Return trip (double the distance)', type: 'checkbox', default: false },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const d = readNum(v.distance), e = readNum(v.economy), p = readNum(v.price);
  const distUnit = v.distUnit === 'mi' ? 'mi' : 'km';
  const econ = ECON[v.econUnit] ? v.econUnit : 'l100';
  const pu = PRICE[v.priceUnit] ? v.priceUnit : 'litre';
  if (!Number.isFinite(d) || d <= 0) return dash('Enter the trip distance.', cur);
  if (!Number.isFinite(e) || e <= 0) return dash('Enter your fuel economy (more than 0).', cur);
  const notes = [];
  const ret = v.returnTrip === true || v.returnTrip === 'true';
  let km = (distUnit === 'mi' ? d * MILE_KM : d) * (ret ? 2 : 1);
  if (km > MAX_DIST_KM) { km = MAX_DIST_KM; notes.push('Distance capped at 10 million km.'); }
  const kmPerL = ECON[econ].toKmPerL(e);
  const litres = km / kmPerL;
  const hasPrice = Number.isFinite(p) && p > 0;
  const perL = hasPrice ? p / PRICE[pu].litres : 0;
  const cost = litres * perL;
  const shownDist = distUnit === 'mi' ? km / MILE_KM : km;
  const du = distUnit === 'mi' ? 'mile' : 'km';
  if (econ === 'l100' && e > 50) notes.push('Over 50 L/100 km is very high: check that you chose the right unit.');
  if ((econ === 'mpg_us' || econ === 'mpg_uk') && e < 5) notes.push('Under 5 mpg is very low: check that you chose the right unit.');
  if (!hasPrice) notes.push('Enter a fuel price to see the cost.');
  const lines = [
    { id: 'distance', label: ret ? 'Distance (there and back)' : 'Distance', amount: shownDist, kind: 'info', unit: distUnit === 'mi' ? 'miles' : 'km' },
    { id: 'litres', label: 'Fuel used (litres)', amount: litres, kind: 'info', unit: 'L' },
    { id: 'usgal', label: 'Fuel used (US gallons)', amount: litres / USGAL, kind: 'info', unit: 'US gal' },
    { id: 'ukgal', label: 'Fuel used (UK gallons)', amount: litres / UKGAL, kind: 'info', unit: 'UK gal' },
  ];
  if (hasPrice) {
    lines.push({ id: 'cost', label: 'Fuel cost', amount: cost, kind: 'other' });
    lines.push({ id: 'perDist', label: `Cost per ${du}`, amount: cost / shownDist, kind: 'info' });
    if (ret) lines.push({ id: 'oneWay', label: 'Cost each way', amount: cost / 2, kind: 'info' });
  }
  const fuelTxt = pu === 'litre' ? `${nf(litres)} litres` : pu === 'usgal' ? `${nf(litres / USGAL)} US gallons` : `${nf(litres / UKGAL)} UK gallons`;
  const summary = hasPrice
    ? `${nf(shownDist)} ${distUnit === 'mi' ? 'miles' : 'km'}${ret ? ' there and back' : ''} at ${nf(e)} ${ECON[econ].label} uses ${fuelTxt} of fuel, costing ${fmt(cost, cur)} at ${fmt(p, cur)} per ${PRICE[pu].label}.`
    : `${nf(shownDist)} ${distUnit === 'mi' ? 'miles' : 'km'}${ret ? ' there and back' : ''} at ${nf(e)} ${ECON[econ].label} uses ${fuelTxt} of fuel.`;
  return {
    headline: hasPrice ? { label: 'Fuel cost', amount: cost } : { label: 'Fuel used', amount: litres, display: { amount: litres, unit: 'L', digits: 2 } },
    currency: cur,
    gross: null,
    lines,
    summary,
    notes,
  };
}
