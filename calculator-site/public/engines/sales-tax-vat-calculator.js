// Sales tax, GST/HST/PST/QST and VAT calculator: add tax to a price or take it out. Pure ES module.
// US: state rate + average local rate as published by the Tax Foundation (July 1, 2026 table); exact statutory
// state rates used where the table rounds to two decimals (MN 6.875, NJ 6.625, MO 4.225, NM 4.875).
const US = [
  // code, name, state rate %, average local rate %
  ['AL','Alabama',4,5.46],['AK','Alaska',0,1.82],['AZ','Arizona',5.6,2.94],['AR','Arkansas',6.5,2.98],['CA','California',7.25,1.78],
  ['CO','Colorado',2.9,4.99],['CT','Connecticut',6.35,0],['DE','Delaware',0,0],['DC','District of Columbia',6,0],['FL','Florida',6,0.98],
  ['GA','Georgia',4,3.56],['HI','Hawaii',4,0.5],['ID','Idaho',6,0.03],['IL','Illinois',6.25,2.73],['IN','Indiana',7,0],
  ['IA','Iowa',6,0.94],['KS','Kansas',6.5,2.21],['KY','Kentucky',6,0],['LA','Louisiana',5,5.13],['ME','Maine',5.5,0],
  ['MD','Maryland',6,0],['MA','Massachusetts',6.25,0],['MI','Michigan',6,0],['MN','Minnesota',6.875,1.26],['MS','Mississippi',7,0.06],
  ['MO','Missouri',4.225,4.22],['MT','Montana',0,0],['NE','Nebraska',5.5,1.48],['NV','Nevada',6.85,1.39],['NH','New Hampshire',0,0],
  ['NJ','New Jersey',6.625,0],['NM','New Mexico',4.875,2.8],['NY','New York',4,4.54],['NC','North Carolina',4.75,2.35],['ND','North Dakota',5,2.09],
  ['OH','Ohio',5.75,1.54],['OK','Oklahoma',4.5,4.56],['OR','Oregon',0,0],['PA','Pennsylvania',6,0.34],['RI','Rhode Island',7,0],
  ['SC','South Carolina',6,1.49],['SD','South Dakota',4.2,1.91],['TN','Tennessee',7,2.61],['TX','Texas',6.25,1.95],['UT','Utah',6.1,1.32],
  ['VT','Vermont',6,0.43],['VA','Virginia',5.3,0.47],['WA','Washington',6.5,3.07],['WV','West Virginia',6,0.6],['WI','Wisconsin',5,0.72],['WY','Wyoming',4,1.39],
];
// Canada: [code, name, federal part %, federal label, provincial part %, provincial label]
const CA = [
  ['AB','Alberta',5,'GST',0,''],['BC','British Columbia',5,'GST',7,'PST'],['MB','Manitoba',5,'GST',7,'RST'],
  ['NB','New Brunswick',15,'HST',0,''],['NL','Newfoundland and Labrador',15,'HST',0,''],['NT','Northwest Territories',5,'GST',0,''],
  ['NS','Nova Scotia',14,'HST',0,''],['NU','Nunavut',5,'GST',0,''],['ON','Ontario',13,'HST',0,''],
  ['PE','Prince Edward Island',15,'HST',0,''],['QC','Quebec',5,'GST',9.975,'QST'],['SK','Saskatchewan',5,'GST',6,'PST'],['YT','Yukon',5,'GST',0,''],
];
const OTHER = [
  // value, label, currency, [ [rate %, label] ]
  ['UK-20', 'United Kingdom: VAT standard rate 20%', 'GBP', [[20, 'VAT']]],
  ['UK-5', 'United Kingdom: VAT reduced rate 5%', 'GBP', [[5, 'VAT']]],
  ['UK-0', 'United Kingdom: VAT zero rate 0%', 'GBP', [[0, 'VAT']]],
  ['AU-10', 'Australia: GST 10%', 'AUD', [[10, 'GST']]],
  ['DE-19', 'Germany: VAT (Umsatzsteuer) 19%', 'EUR', [[19, 'VAT']]],
  ['DE-7', 'Germany: reduced VAT 7%', 'EUR', [[7, 'VAT']]],
];

function region(code) {
  const [c, s] = String(code || '').split('-');
  if (c === 'US') { const r = US.find(x => x[0] === s); if (r) return { country: 'US', name: r[1], currency: 'USD', parts: [[r[2], 'State sales tax']], avgLocal: r[3] }; }
  if (c === 'CA') { const r = CA.find(x => x[0] === s); if (r) { const parts = [[r[2], r[3]]]; if (r[4]) parts.push([r[4], r[5]]); return { country: 'CA', name: r[1], currency: 'CAD', parts }; } }
  const o = OTHER.find(x => x[0] === code); if (o) return { country: c, name: o[1].split(':')[0], currency: o[2], parts: o[3] };
  return null;
}

export const META = {
  id: 'sales-tax-vat-calculator',
  title: 'Sales Tax, GST and VAT Calculator',
  short: 'Sales tax and VAT',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  category: 'everyday',
  periods: [],
  description: 'Add sales tax, GST, HST, PST, QST or VAT to a price, or take it out, for every US state, Canadian province, the UK, Australia and Germany.',
  checked: '2026-12-31',
  sources: [
    { label: 'Tax Foundation: State and local sales tax rates, midyear 2026 (rates as of July 1, 2026)', url: 'https://taxfoundation.org/data/all/state/2026-sales-tax-rates-midyear/' },
    { label: 'Canada Revenue Agency: GST/HST calculator and rates', url: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate/calculator.html' },
    { label: 'Revenu Québec: Calculating the taxes (GST and QST)', url: 'https://www.revenuquebec.ca/en/businesses/consumption-taxes/gsthst-and-qst/collecting-gst-and-qst/calculating-the-taxes/' },
    { label: 'GOV.UK: VAT rates', url: 'https://www.gov.uk/vat-rates' },
    { label: 'GOV.UK: Rates of VAT on different goods and services', url: 'https://www.gov.uk/guidance/rates-of-vat-on-different-goods-and-services' },
    { label: 'Australian Taxation Office: How GST works', url: 'https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/how-gst-works' },
    { label: 'German VAT Act (UStG) section 12: tax rates', url: 'https://www.gesetze-im-internet.de/ustg_1980/__12.html' },
  ],
  assumptions: [
    'US figures use the state rate; local city and county rates vary by address, so add your own or use the state average.',
    'Each tax is worked out on the price before tax, as the CRA and Revenu Québec rules require for GST and QST.',
    'Results are not rounded line by line beyond the cent; a till may round slightly differently.',
    'Some items are exempt or taxed at other rates (for example groceries in many US states).',
  ],
  method: [
    'Adding tax: tax = price before tax x rate, and total = price + tax.',
    'Removing tax from a price that already includes it: price before tax = total / (1 + combined rate), and tax = total - price before tax.',
    'In Quebec, GST (5%) and QST (9.975%) are each worked out on the price before tax, so the combined rate is 14.975%.',
    'In Australia, the GST inside a GST-inclusive price is one eleventh of the price (10% / 110%).',
  ],
  faq: [
    { q: 'How do I work out the price before VAT?', a: 'Divide the price including VAT by 1 plus the rate. At the UK standard rate of 20%, a £120 price is £120 / 1.2 = £100 before VAT, so the VAT is £20.' },
    { q: 'How much GST is in an Australian price?', a: 'One eleventh of the GST-inclusive price. A $110 price includes $10 of GST.' },
    { q: 'Is Quebec QST charged on top of GST?', a: 'No. Since 2013, QST at 9.975% is worked out on the price before GST, so $100 becomes $100 + $5.00 GST + $9.98 QST = $114.98.' },
    { q: 'Why is my US receipt different?', a: 'Most US states let cities and counties add their own rate. Enter your local rate, or tick the state average, to match your receipt more closely.' },
  ],
  guide: 'A sales tax, GST or VAT is a percentage added to the price of most goods and services. To add it, multiply the price before tax by the rate and add the result. To take it out of a price that already includes it, divide by 1 plus the rate; simply subtracting the rate from the total gives the wrong answer.\n\nIn the United States each state sets its own rate, from 0% in Delaware, Montana, New Hampshire and Oregon to 7.25% in California, and most states also let cities and counties add a local rate. This page uses the state rate and lets you add your local rate or the state average published by the Tax Foundation.\n\nCanada charges either a single Harmonized Sales Tax (13% in Ontario, 14% in Nova Scotia, 15% in New Brunswick, Newfoundland and Labrador and Prince Edward Island) or the 5% GST with a separate provincial tax: PST in British Columbia and Saskatchewan, RST in Manitoba and QST in Quebec. Each is worked out on the price before tax.\n\nThe UK charges VAT at 20%, with a 5% reduced rate and a 0% rate for items such as most food and children\'s clothes. Australia charges GST at 10%, and Germany charges VAT at 19% with a 7% reduced rate for items such as most food and books.',
};

const regionOptions = [
  ...US.map(r => ({ value: `US-${r[0]}`, label: `${r[1]} (${r[2]}% state)`, group: 'United States' })),
  ...CA.map(r => ({ value: `CA-${r[0]}`, label: `${r[1]} (${r[4] ? `${r[2]}% ${r[3]} + ${r[4]}% ${r[5]}` : `${r[2]}% ${r[3]}`})`, group: 'Canada' })),
  ...OTHER.map(o => ({ value: o[0], label: o[1], group: 'UK, Australia and Germany' })),
];

export const INPUTS = [
  { id: 'mode', label: 'I want to', type: 'select', default: 'add', options: [
    { value: 'add', label: 'Add tax to a price' }, { value: 'remove', label: 'Take tax out of a price' }] },
  { id: 'amount', label: 'Price', type: 'money', default: 100, min: 0, step: 1, main: true, help: 'The price before tax, or the total including tax if you chose to take tax out.' },
  { id: 'region', label: 'Where', type: 'select', default: 'US-CA', options: regionOptions },
  { id: 'avgLocal', label: 'Add the state average local rate (US only)', type: 'checkbox', default: false, advanced: true },
  { id: 'local', label: 'Your local rate (US only)', type: 'percent', default: 0, min: 0, max: 10, step: 0.025, advanced: true, help: 'City, county and district rates added on top of the state rate.' },
];

export function calculate(v) {
  const reg = region(v.region) || region('US-CA');
  const amount = Math.max(0, Number(v.amount) || 0);
  const parts = reg.parts.map(([rate, label]) => ({ rate: rate / 100, label }));
  if (reg.country === 'US') {
    const local = (v.avgLocal ? reg.avgLocal : 0) + Math.max(0, Number(v.local) || 0);
    if (local > 0) parts.push({ rate: local / 100, label: v.avgLocal && !(Number(v.local) > 0) ? 'Average local sales tax' : 'Local sales tax' });
  }
  const combined = parts.reduce((s, p) => s + p.rate, 0);
  const net = v.mode === 'remove' ? amount / (1 + combined) : amount;
  const lines = parts.map((p, i) => ({ id: `tax${i}`, label: `${p.label} (${+(p.rate * 100).toFixed(4)}%)`, amount: net * p.rate, kind: 'tax' }));
  const tax = lines.reduce((s, l) => s + l.amount, 0);
  const total = net + tax;
  const cur = reg.currency;
  const fmt = n => new Intl.NumberFormat('en', { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const pct = +(combined * 100).toFixed(4);
  return {
    headline: v.mode === 'remove' ? { label: 'Price before tax', amount: net } : { label: 'Total with tax', amount: total },
    currency: cur,
    gross: null,
    lines: [
      { id: 'net', label: 'Price before tax', amount: net, kind: 'info' },
      ...lines,
      { id: 'total', label: 'Total with tax', amount: total, kind: 'info' },
    ],
    effectiveRate: combined,
    summary: v.mode === 'remove'
      ? `${fmt(amount)} including ${pct}% tax in ${reg.name} is ${fmt(net)} before tax, so the tax is ${fmt(tax)}.`
      : `${fmt(amount)} plus ${pct}% tax in ${reg.name} is ${fmt(total)}, including ${fmt(tax)} of tax.`,
    notes: reg.country === 'US' && !(v.avgLocal || Number(v.local) > 0) && reg.avgLocal > 0
      ? [`Local rates in ${reg.name} average ${reg.avgLocal}% on top of the state rate; add yours under More options.`] : [],
  };
}
