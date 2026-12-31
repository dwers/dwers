// Electricity cost calculator: energy and cost to run an appliance from its power (watts, kilowatts, or amps x volts),
// hours used a day, days used a year and the price per kWh. Daily kWh = watts x hours ÷ 1000 (US DOE Energy Saver).
// Includes a table of typical appliance wattages from a US DOE EERE data sheet. Pure ES module, no imports.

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
// Typical wattages, US DOE EERE "Energy Efficiency in the Home" data sheet (Standard Appliance Energy Consumption).
export const TYPICAL = [
  ['Clothes dryer', 5000], ['Water heater (family of 4)', 3800], ['Central air conditioner (2.5 tons)', 3500], ['Kettle', 1500],
  ['Dishwasher', 1300], ['Toaster', 1150], ['Room air conditioner (9,000 BTU)', 1050], ['Microwave oven', 1000],
  ['Portable electric heater', 1000], ['Hair dryer', 1000], ['Iron', 1000], ['Coffee maker', 900], ['Vacuum cleaner (portable)', 800],
  ['Refrigerator-freezer (17 cu ft, frost free)', 500], ['Clothes washer', 500], ['Dehumidifier', 350], ['Food freezer (15 cu ft)', 335],
  ['Computer, monitor and printer', 200], ['Portable fan', 115], ['Television', 80], ['Ceiling fan', 60], ['60 W incandescent bulb', 60],
  ['Compact fluorescent bulb (60 W equivalent)', 18],
];
const MAX_W = 1e7;

const dash = (msg, cur) => ({ headline: { label: 'Cost per year', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'electricity-cost-calculator',
  category: 'everyday',
  title: 'Electricity Cost Calculator: Cost to Run an Appliance',
  short: 'Electricity cost',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out how much electricity an appliance uses and what it costs to run per day, month and year, from its watts (or amps and volts) and your price per kWh.',
  checked: '2026-12-31',
  sources: [
    { label: 'US DOE Energy Saver: Estimating appliance and home electronic energy use (formula and kettle and shredder examples)', url: 'https://www.energy.gov/node/365749' },
    { label: 'US DOE EERE: Energy Efficiency in the Home, Standard Appliance Energy Consumption data sheet (typical wattages)', url: 'https://www1.eere.energy.gov/education/pdfs/efficiency_energyinhome.pdf' },
    { label: 'NIST SP 811 Appendix B.8: kilowatt hour = 3.6 x 10^6 joules (exact)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
  ],
  assumptions: [
    'The appliance draws the power you enter for the whole time it is on. The wattage on a label is the maximum, so fridges, heaters and others with thermostats often use less on average.',
    'Watts = amps x volts. US and Canadian homes use about 120 volts; the UK, Europe, Australia, Pakistan and India about 230 volts.',
    'A month is one twelfth of a year. Standby power when the appliance is switched off is not included.',
    'The wattage table shows typical values from a US DOE data sheet; your appliance may be quite different, so check its label.',
    'Prices per kWh are entered by you; no tariff, standing charge or tax is added.',
  ],
  method: [
    'Power in watts = watts, or kilowatts x 1000, or amps x volts.',
    'Energy per day of use (kWh) = watts x hours a day ÷ 1000.',
    'Energy per year = kWh per day x days used a year; per month = per year ÷ 12.',
    'Cost = kWh x price per kWh.',
  ],
  faq: [
    { q: 'How much does it cost to run a 1,500 watt heater?', a: 'It uses 1.5 kWh each hour. At $0.17 per kWh that is about $0.26 an hour, or $2.04 for 8 hours a day.' },
    { q: 'My appliance only shows amps. What do I do?', a: 'Choose amps and enter the voltage of your supply. A shredder rated at 3 amps on 120 volts draws 360 watts.' },
    { q: 'Why is my real bill different?', a: 'Labels show maximum power, many appliances cycle on and off, and bills add standing charges, taxes and time-of-use rates. A plug-in power meter gives the most accurate reading for one appliance.' },
  ],
  guide: 'Electricity is billed in kilowatt-hours (kWh). One kWh is 1,000 watts used for one hour. To find what an appliance uses, multiply its wattage by the hours it runs and divide by 1,000. The US Department of Energy gives the example of a 1,500 W kettle used for about an hour a day: 1.5 kWh a day, 547.5 kWh a year, and at 11 cents per kWh about $60 a year.\n\nThe wattage is usually printed on a label on the back or bottom of the appliance. If only the current is shown, multiply amps by volts: 3 amps at 120 volts is 360 watts. Enter how many hours a day it runs and how many days a year; a shredder used once a week runs about 52 days a year.\n\nFind your price per kWh on your electricity bill. The calculator then gives the cost per day of use, per month and per year. The table lists typical wattages for common appliances from a DOE data sheet, with the cost of one hour at your price, to help when the label is missing; real models vary, and newer ones are often more efficient.\n\nThe label figure is the most the appliance can draw. Fridges, freezers, air conditioners and heaters switch on and off with their thermostats, so their average use is lower than the label suggests. Many devices also draw a little standby power when switched off; unplugging them or using a power strip avoids that.',
};

export const INPUTS = [
  { id: 'power', label: 'Power rating', type: 'number', default: 1500, min: 0, step: 1, main: true, help: 'In the unit chosen below (watts, kilowatts or amps).' },
  { id: 'powerUnit', label: 'Power is in', type: 'select', default: 'W', options: [{ value: 'W', label: 'Watts (W)' }, { value: 'kW', label: 'Kilowatts (kW)' }, { value: 'A', label: 'Amps (A) x volts below' }] },
  { id: 'volts', label: 'Volts (for amps only)', type: 'number', default: 230, min: 0, step: 1, help: 'About 120 V in the US and Canada, 230 V in most other countries.' },
  { id: 'hours', label: 'Hours used a day', type: 'number', default: 1, min: 0, max: 24, step: 0.25, required: true },
  { id: 'days', label: 'Days used a year', type: 'number', default: 365, min: 0, max: 366, step: 1, help: 'Use 365 for every day, or about 52 for once a week.' },
  { id: 'price', label: 'Price per kWh', type: 'money', default: 0.17, min: 0, step: 0.01 },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const p = readNum(v.power), h = readNum(v.hours);
  const unit = ['W', 'kW', 'A'].includes(v.powerUnit) ? v.powerUnit : 'W';
  if (!Number.isFinite(p) || p <= 0) return dash('Enter the power rating.', cur);
  if (!Number.isFinite(h) || h <= 0) return dash('Enter how many hours a day the appliance is used.', cur);
  const notes = [];
  let watts;
  if (unit === 'A') {
    const V = readNum(v.volts);
    if (!Number.isFinite(V) || V <= 0) return dash('Enter the voltage to turn amps into watts.', cur);
    watts = p * V;
    if (V > 480) notes.push('That voltage is higher than household supplies: check it.');
  } else watts = unit === 'kW' ? p * 1000 : p;
  if (watts > MAX_W) { watts = MAX_W; notes.push('Power capped at 10,000 kW.'); }
  let hours = h;
  if (h > 24) { hours = 24; notes.push('Hours a day capped at 24.'); }
  let days = readNum(v.days);
  if (!Number.isFinite(days) || days < 0) days = 365;
  if (days > 366) { days = 366; notes.push('Days a year capped at 366.'); }
  const kwhDay = watts * hours / 1000;
  const kwhYear = kwhDay * days;
  const kwhMonth = kwhYear / 12;
  const price = readNum(v.price);
  const hasPrice = Number.isFinite(price) && price > 0;
  if (hasPrice && price > 5 && (cur === 'USD' || cur === 'GBP' || cur === 'EUR' || cur === 'CAD' || cur === 'AUD')) notes.push('That price per kWh looks high: check that it is per kWh, not per MWh or in cents.');
  const lines = [
    { id: 'watts', label: 'Power', amount: watts, kind: 'info', unit: 'W' },
    { id: 'kwhHour', label: 'Energy per hour', amount: watts / 1000, kind: 'info', unit: 'kWh' },
    { id: 'kwhDay', label: 'Energy per day of use', amount: kwhDay, kind: 'info', unit: 'kWh' },
    { id: 'kwhMonth', label: 'Energy per month', amount: kwhMonth, kind: 'info', unit: 'kWh' },
    { id: 'kwhYear', label: 'Energy per year', amount: kwhYear, kind: 'info', unit: 'kWh' },
  ];
  if (hasPrice) {
    lines.push({ id: 'costHour', label: 'Cost per hour', amount: watts / 1000 * price, kind: 'other' });
    lines.push({ id: 'costDay', label: 'Cost per day of use', amount: kwhDay * price, kind: 'other' });
    lines.push({ id: 'costMonth', label: 'Cost per month', amount: kwhMonth * price, kind: 'other' });
    lines.push({ id: 'costYear', label: 'Cost per year', amount: kwhYear * price, kind: 'other' });
  } else notes.push('Enter your price per kWh to see the cost.');
  if (days < 365) notes.push(`Used ${nf(days)} days a year, so the month figure is a yearly average.`);
  const pw = unit === 'A' ? `${nf(p)} A x ${nf(readNum(v.volts))} V = ${nf(watts)} W` : `${nf(watts)} W`;
  const summary = hasPrice
    ? `${pw} for ${nf(hours)} ${hours === 1 ? 'hour' : 'hours'} a day on ${nf(days)} days a year uses ${nf(kwhYear)} kWh, costing ${fmt(kwhYear * price, cur)} a year (${fmt(kwhMonth * price, cur)} a month, ${fmt(kwhDay * price, cur)} a day of use).`
    : `${pw} for ${nf(hours)} ${hours === 1 ? 'hour' : 'hours'} a day on ${nf(days)} days a year uses ${nf(kwhDay)} kWh a day of use and ${nf(kwhYear)} kWh a year.`;
  const rows = TYPICAL.map(([name, w]) => [name, `${nf(w)} W`, hasPrice ? fmt(w / 1000 * price, cur, w < 100 ? 3 : 2) : `${nf(w / 1000, 3)} kWh`]);
  return {
    headline: hasPrice ? { label: 'Cost per year', amount: kwhYear * price } : { label: 'Energy per year', amount: kwhYear, display: { amount: kwhYear, unit: 'kWh', digits: 2 } },
    currency: cur,
    gross: null,
    lines,
    summary,
    notes,
    table: { title: 'Typical appliance wattages (typical values only; check your label)', columns: ['Appliance', 'Typical power', hasPrice ? 'Cost per hour' : 'Energy per hour'], rows },
  };
}
