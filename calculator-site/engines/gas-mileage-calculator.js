// Gas mileage calculator: fuel economy from distance driven and fuel used, shown in mpg (US), mpg (UK), L/100 km and
// km/L, plus fuel cost per mile and per km from a price per unit of fuel or the total paid. Exact unit factors:
// mile 1.609344 km, US gallon 3.785411784 L, UK gallon 4.54609 L. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur, d = 2) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(n) ? n : 0);
const nf = (n, d = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s]/g, '');
  return s ? Number(s) : NaN;
};
export const MILE_KM = 1.609344, USGAL = 3.785411784, UKGAL = 4.54609;
const FUEL = { usgal: { label: 'US gallons', one: 'US gallon', L: USGAL }, ukgal: { label: 'UK gallons', one: 'UK gallon', L: UKGAL }, litre: { label: 'litres', one: 'litre', L: 1 } };

const dash = (msg, cur) => ({ headline: { label: 'Fuel economy', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'gas-mileage-calculator',
  category: 'everyday',
  title: 'Gas Mileage Calculator: mpg, L/100 km and Cost per Mile',
  short: 'Gas mileage calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out your car\'s real fuel economy from distance and fuel used, in mpg (US and UK), L/100 km and km/L, plus fuel cost per mile and per km.',
  checked: '2026-12-31',
  sources: [
    { label: 'fueleconomy.gov (US DOE/EPA): My MPG help (miles since the last fill-up ÷ gallons used; fill the tank completely)', url: 'https://fueleconomy.gov/mpg/help.shtml' },
    { label: 'NIST Handbook 44 (2026) Appendix C: mile = 1.609 344 km, US gallon = 3.785 411 784 L', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
    { label: 'NIST SP 811 Appendix B.8: gallon (Canadian and UK Imperial) = 4.546 09 L', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'Inch Calculator: Gas mileage calculator (100 miles on 6 gallons = 16.67 mpg) and mpg to L/100 km table (independent check)', url: 'https://www.inchcalculator.com/gas-mileage-calculator/' },
  ],
  assumptions: [
    'Fuel used is the amount needed to refill the tank after the distance driven. For an accurate figure, fill the tank completely at both ends, as fueleconomy.gov advises.',
    'A US gallon is 3.785411784 litres and a UK (imperial) gallon 4.54609 litres; a mile is 1.609344 km.',
    'Cost per mile and per km use the price you enter, either per unit of fuel or the total you paid for the fuel used.',
  ],
  method: [
    'Convert the distance to km and the fuel to litres.',
    'km/L = km ÷ litres; L/100 km = litres ÷ km x 100.',
    'mpg (US) = miles ÷ US gallons; mpg (UK) = miles ÷ UK gallons.',
    'Cost per mile = fuel cost ÷ miles; cost per km = fuel cost ÷ km.',
  ],
  faq: [
    { q: 'How do I measure my gas mileage?', a: 'Fill the tank and reset the trip meter. Next time, fill the tank again and note the miles driven and the gallons (or litres) it took. Divide the distance by the fuel: 300 miles on 10 gallons is 30 mpg.' },
    { q: 'Why is my mpg lower than the sticker figure?', a: 'Short trips, cold weather, fast driving, idling, roof racks and under-inflated tyres all use more fuel than the standard tests. Averaging several fill-ups gives a fairer figure.' },
    { q: 'How do I convert mpg to L/100 km?', a: 'Divide 235.215 by US mpg, or 282.481 by UK mpg. 30 mpg (US) is 7.84 L/100 km.' },
  ],
  guide: 'Fuel economy is how far a car goes on a given amount of fuel. To measure it yourself, fill the tank to the top, note the odometer, drive as normal, then fill up again. The distance since the last fill-up divided by the fuel it took is your real fuel economy. 100 miles on 6 US gallons is 16.67 mpg.\n\nThe calculator shows the answer in all four common units. Miles per US gallon is used in the United States, miles per UK gallon in the UK, litres per 100 km in Canada, Australia and most of Europe, and kilometres per litre in India, Pakistan and parts of Asia and Latin America. For mpg and km/L, higher is better; for L/100 km, lower is better. A UK gallon holds about 20% more than a US gallon, so the same car shows a higher mpg in UK figures.\n\nAdd the fuel price to see what each mile or kilometre costs. You can enter the price per gallon or litre, or simply what you paid at the pump for that fill-up.\n\nA single tank can be thrown off by a partial fill or a pump that clicks off early, so record a few fill-ups and compare. A sudden drop in mileage can be an early sign of low tyre pressure, a dragging brake or an engine problem worth checking.',
};

export const INPUTS = [
  { id: 'distance', label: 'Distance driven', type: 'number', default: 300, min: 0, step: 1, main: true },
  { id: 'distUnit', label: 'Distance in', type: 'select', default: 'km', options: [{ value: 'km', label: 'Kilometres' }, { value: 'mi', label: 'Miles' }] },
  { id: 'fuel', label: 'Fuel used', type: 'number', default: 22, min: 0, step: 0.01, required: true },
  { id: 'fuelUnit', label: 'Fuel in', type: 'select', default: 'litre', options: [{ value: 'litre', label: 'Litres' }, { value: 'usgal', label: 'US gallons' }, { value: 'ukgal', label: 'UK gallons' }] },
  { id: 'price', label: 'Fuel price (optional)', type: 'money', default: 1.6, min: 0, step: 0.01 },
  { id: 'priceBasis', label: 'Price is', type: 'select', default: 'unit', options: [{ value: 'unit', label: 'Per gallon or litre (unit above)' }, { value: 'total', label: 'Total paid for this fuel' }] },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const d = readNum(v.distance), f = readNum(v.fuel), p = readNum(v.price);
  const mi = v.distUnit === 'mi';
  const fu = FUEL[v.fuelUnit] ? v.fuelUnit : 'litre';
  if (!Number.isFinite(d) || d <= 0) return dash('Enter the distance driven.', cur);
  if (!Number.isFinite(f) || f <= 0) return dash('Enter the fuel used (more than 0).', cur);
  const km = mi ? d * MILE_KM : d;
  const miles = km / MILE_KM;
  const L = f * FUEL[fu].L;
  const kml = km / L, l100 = L / km * 100, mpgUS = miles / (L / USGAL), mpgUK = miles / (L / UKGAL);
  const notes = [];
  if (l100 > 50 || l100 < 1) notes.push('That fuel economy is outside the usual range for road vehicles: check the units.');
  const main = fu === 'usgal' ? { label: 'Fuel economy (mpg US)', val: mpgUS, unit: 'mpg' }
    : fu === 'ukgal' ? { label: 'Fuel economy (mpg UK)', val: mpgUK, unit: 'mpg' }
      : mi ? { label: 'Fuel economy (km/L)', val: kml, unit: 'km/L' } : { label: 'Fuel economy (L/100 km)', val: l100, unit: 'L/100 km' };
  const lines = [
    { id: 'mpgUS', label: 'Miles per US gallon', amount: mpgUS, kind: 'info', unit: 'mpg (US)' },
    { id: 'mpgUK', label: 'Miles per UK gallon', amount: mpgUK, kind: 'info', unit: 'mpg (UK)' },
    { id: 'l100', label: 'Litres per 100 km', amount: l100, kind: 'info', unit: 'L/100 km' },
    { id: 'kml', label: 'Kilometres per litre', amount: kml, kind: 'info', unit: 'km/L' },
  ];
  let costTxt = '';
  if (Number.isFinite(p) && p > 0) {
    const cost = v.priceBasis === 'total' ? p : p * f;
    lines.push({ id: 'cost', label: 'Fuel cost', amount: cost, kind: 'other' });
    lines.push({ id: 'perMile', label: 'Cost per mile', amount: cost / miles, kind: 'info' });
    lines.push({ id: 'perKm', label: 'Cost per km', amount: cost / km, kind: 'info' });
    if (v.priceBasis === 'total') lines.push({ id: 'perUnit', label: `Price per ${FUEL[fu].one}`, amount: p / f, kind: 'info' });
    costTxt = ` Fuel cost ${fmt(cost, cur)}: ${fmt(cost / (mi ? miles : km), cur, 3)} per ${mi ? 'mile' : 'km'}.`;
  }
  return {
    headline: { label: main.label, amount: main.val, display: { amount: main.val, unit: main.unit, digits: 2 } },
    currency: cur,
    gross: null,
    lines,
    summary: `${nf(d)} ${mi ? 'miles' : 'km'} on ${nf(f)} ${FUEL[fu].label} is ${nf(mpgUS)} mpg (US), ${nf(mpgUK)} mpg (UK), ${nf(l100)} L/100 km or ${nf(kml)} km/L.${costTxt}`,
    notes,
  };
}
