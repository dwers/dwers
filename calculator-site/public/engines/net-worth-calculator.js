// Net worth calculator: total assets (8 fields) minus total debts (6 fields), with liquid assets, home equity and the
// share of assets owed. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s%]/g, '');
  return s ? Number(s) : NaN;
};
const pos = (x) => { const n = readNum(x); return Number.isFinite(n) && n > 0 ? n : 0; };
const pc = (x) => `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(x)}%`;

const ASSETS = [
  { id: 'cash', label: 'Cash, checking and savings accounts', def: 15000, liquid: true },
  { id: 'investments', label: 'Investments (stocks, funds, bonds)', def: 20000, liquid: true },
  { id: 'retirement', label: 'Retirement accounts and pensions', def: 60000 },
  { id: 'home', label: 'Home (current market value)', def: 350000 },
  { id: 'property', label: 'Other property', def: 0 },
  { id: 'vehicles', label: 'Cars and other vehicles', def: 18000 },
  { id: 'business', label: 'Business you own (your share)', def: 0 },
  { id: 'otherAssets', label: 'Other assets (valuables, money owed to you)', def: 5000 },
];
const DEBTS = [
  { id: 'mortgage', label: 'Mortgage on your home', def: 240000 },
  { id: 'otherLoans', label: 'Other property loans and home equity loans', def: 0 },
  { id: 'carLoans', label: 'Car loans', def: 12000 },
  { id: 'studentLoans', label: 'Student loans', def: 20000 },
  { id: 'cards', label: 'Credit card balances', def: 3000 },
  { id: 'otherDebts', label: 'Other debts (personal loans, taxes, medical)', def: 0 },
];

export const META = {
  id: 'net-worth-calculator',
  category: 'everyday',
  title: 'Net Worth Calculator: Assets Minus Debts',
  short: 'Net worth',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Add up what you own and what you owe to find your net worth, with your liquid assets, home equity and the share of your assets that is owed.',
  checked: '2026-12-31',
  sources: [
    { label: 'New Mexico State University Extension, Guide G-230: How to Calculate Your Net Worth', url: 'https://pubs.nmsu.edu/_g/G230/index.html' },
    { label: 'Colorado State University Extension: Net worth statements', url: 'https://extension.colostate.edu/resource/net-worth-statements' },
  ],
  assumptions: [
    'Assets are entered at what they would sell for today (current market value), not what you paid, as the NMSU Extension guide advises.',
    'Debts are the balances still owed today, not the monthly payments.',
    'Retirement accounts are counted at their full balance; tax or penalties you might pay on withdrawal are not taken off.',
    'Liquid assets are cash and investments outside retirement accounts, which can usually be turned into cash quickly.',
  ],
  method: [
    'Total assets = the sum of the 8 asset fields.',
    'Total debts = the sum of the 6 debt fields.',
    'Net worth = total assets − total debts (it can be negative).',
    'Home equity = home value − mortgage on your home; debts as a share of assets = total debts ÷ total assets.',
  ],
  faq: [
    { q: 'What is net worth?', a: 'The difference between what you own (assets) and what you owe (debts). If you sold everything and paid off every debt, your net worth is what would be left.' },
    { q: 'Is a negative net worth bad?', a: 'It is common early on, especially with student loans or a new mortgage. What matters most is whether it is rising over time as you pay down debt and save.' },
    { q: 'Should I include my car and furniture?', a: 'You can include anything you could sell, at what it would fetch today. Cars lose value quickly, and household goods sell for far less than they cost, so be cautious with those figures.' },
    { q: 'How often should I work out my net worth?', a: 'Once or twice a year is enough for most people. Comparing the figures from one year to the next shows whether you are moving in the right direction.' },
  ],
  guide: 'Your net worth is a snapshot of your finances on one day: everything you own minus everything you owe. Add up your assets, such as bank accounts, investments, retirement savings, your home and your car, then take away your debts, such as the mortgage, car loan, student loans and card balances.\n\nThe New Mexico State University Extension guide works through an example: assets of $25,000, $160,000, $10,000 and $15,000 total $210,000, debts of $120,000 and $4,000 total $124,000, so net worth is $210,000 − $124,000 = $86,000. It advises valuing assets at what you could receive if you sold them today, not what you paid, and being conservative with personal belongings.\n\nThe calculator also shows a few useful pieces. Liquid assets are the cash and investments you could reach quickly in an emergency, outside retirement accounts. Home equity is the value of your home minus the mortgage on it. Debts as a share of assets shows how much of what you own is borrowed; a falling share means you own more of your assets outright.\n\nNet worth is most useful as a trend. Work it out on the same date each year with the same method and compare. Paying off debt and saving both raise it, while market swings in home and investment values can move it up or down in the short term.',
};

export const INPUTS = [
  ...ASSETS.map((a, k) => ({ id: a.id, label: a.label, type: 'money', default: a.def, min: 0, step: 100, ...(k === 0 ? { main: true, allowZero: true } : {}) })),
  ...DEBTS.map((d) => ({ id: d.id, label: d.label, type: 'money', default: d.def, min: 0, step: 100 })),
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const a = Object.fromEntries(ASSETS.map((x) => [x.id, pos(v[x.id])]));
  const d = Object.fromEntries(DEBTS.map((x) => [x.id, pos(v[x.id])]));
  const assets = ASSETS.reduce((s, x) => s + a[x.id], 0);
  const debts = DEBTS.reduce((s, x) => s + d[x.id], 0);
  const net = assets - debts;
  const liquid = ASSETS.filter((x) => x.liquid).reduce((s, x) => s + a[x.id], 0);
  const notes = [];
  if (assets === 0 && debts === 0) {
    return { headline: { label: 'Net worth', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: 'Enter what you own and what you owe to see your net worth.', notes };
  }
  const lines = [
    ...ASSETS.filter((x) => a[x.id] > 0).map((x) => ({ id: x.id, label: x.label, amount: a[x.id], kind: 'info' })),
    { id: 'assets', label: 'Total assets', amount: assets, kind: 'info' },
    ...DEBTS.filter((x) => d[x.id] > 0).map((x) => ({ id: x.id, label: x.label, amount: d[x.id], kind: 'loan' })),
    { id: 'debts', label: 'Total debts', amount: debts, kind: 'info' },
    { id: 'liquid', label: 'Liquid assets (cash and investments)', amount: liquid, kind: 'info' },
  ];
  if (a.home > 0 || d.mortgage > 0) lines.push({ id: 'homeEquity', label: 'Home equity (home − mortgage)', amount: a.home - d.mortgage, kind: 'info' });
  if (assets > 0) lines.push({ id: 'debtShare', label: 'Debts as a share of assets', amount: debts / assets * 100, kind: 'info', unit: '%' });
  if (net < 0) notes.push(`You owe ${fmt(-net, cur)} more than you own. This is common with student loans or a new mortgage; paying down debt and saving both raise net worth.`);
  if (a.home > 0 && d.mortgage > a.home) notes.push('Your mortgage is larger than the value of your home (negative equity).');
  if (debts > 0 && d.cards > 0 && d.cards >= liquid) notes.push('Your card balances are at least as large as your cash and investments.');
  const summary = `You own ${fmt(assets, cur)} and owe ${fmt(debts, cur)}, so your net worth is ${fmt(net, cur)}${assets > 0 ? ` (debts are ${pc(debts / assets * 100)} of your assets)` : ''}.`;
  const rows = [
    ...ASSETS.filter((x) => a[x.id] > 0).map((x) => ['Asset', x.label, fmt(a[x.id], cur)]),
    ['Asset', 'Total assets', fmt(assets, cur)],
    ...DEBTS.filter((x) => d[x.id] > 0).map((x) => ['Debt', x.label, fmt(d[x.id], cur)]),
    ['Debt', 'Total debts', fmt(debts, cur)],
    ['', 'Net worth', fmt(net, cur)],
  ];
  return {
    headline: { label: 'Net worth', amount: net },
    currency: cur,
    gross: null,
    lines,
    summary,
    notes,
    table: { title: 'Net worth statement', columns: ['Type', 'Item', 'Value'], rows },
  };
}
