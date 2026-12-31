// Roth IRA calculator: how much you may contribute (2026/2027 limits and MAGI phase-outs) and the projected tax-free balance.
// Pure ES module. Limits from IRS Notice 2026-66 and news releases IR-2025-111 / IR-2026-136; reduced-limit method from
// IRS Publication 590-A Worksheet 2-2.
const usd = (x, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(x);
const num = (x, d = 0) => { const n = Number(x); return Number.isFinite(n) ? n : d; };

export const ROTH = {
  2026: { limit: 7500, catchUp: 1100, ranges: { single: [153000, 168000], mfj: [242000, 252000], mfs: [0, 10000] } },
  2027: { limit: 7500, catchUp: 1100, ranges: { single: [158000, 173000], mfj: [250000, 260000], mfs: [0, 10000] } },
};
// Filing statuses mapped to the IRS range they use.
const GROUP = { single: 'single', hoh: 'single', mfs_apart: 'single', mfj: 'mfj', qss: 'mfj', mfs: 'mfs' };

/** Pub 590-A Worksheet 2-2: reduced Roth IRA limit. range = [start, end] of the phase-out. */
export function reducedLimit(base, magi, [lo, hi]) {
  if (magi <= lo) return base;
  if (magi >= hi) return 0;
  const frac = (magi - lo) / (hi - lo);
  let r = base - base * frac;
  r = Math.ceil(r / 10 - 1e-9) * 10; // round up to the next multiple of $10
  return r > 0 && r < 200 ? 200 : r;
}

export function allowedContribution({ year = 2027, filing = 'single', magi = 0, age = 30, compensation = Infinity }) {
  const Y = ROTH[year] || ROTH[2027];
  const base = Math.min(Y.limit + (age >= 50 ? Y.catchUp : 0), compensation);
  const range = Y.ranges[GROUP[filing] || 'single'];
  return { base, allowed: reducedLimit(base, Math.max(0, magi), range), range };
}

export const META = {
  id: 'roth-ira-calculator',
  category: 'savings-and-investing',
  title: 'Roth IRA Calculator 2026 and 2027: Limits, Income Phase-Out and Growth',
  short: 'Roth IRA',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Check how much you can put in a Roth IRA for 2026 or 2027 at your income and filing status, and project your tax-free balance at retirement.',
  checked: '2026-12-31',
  sources: [
    { label: 'IRS Notice 2026-66: 2027 IRA limit and Roth IRA AGI phase-out ranges (with 2026 figures)', url: 'https://www.irs.gov/pub/irs-drop/n-26-66.pdf' },
    { label: 'IRS IR-2026-136: IRA limit remains $7,500 for 2027; Roth phase-out ranges', url: 'https://irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500' },
    { label: 'IRS IR-2025-111: IRA limit increases to $7,500 for 2026; Roth phase-out ranges', url: 'https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500' },
    { label: 'IRS Publication 590-A (2026 draft): Roth IRA limits by filing status and modified AGI', url: 'https://www.irs.gov/pub/irs-dft/p590a--dft.pdf' },
    { label: 'IRS: Retirement topics, IRA contribution limits', url: 'https://www.irs.gov/node/3911' },
    { label: 'Calculator.net Roth IRA calculator (independent check, results in page text)', url: 'https://www.calculator.net/roth-ira-calculator.html' },
  ],
  assumptions: [
    'The yearly limit is $7,500 for 2026 and 2027, plus a $1,100 catch-up if you are 50 or older by the end of the year, and never more than your taxable compensation.',
    'The limit shrinks between these modified AGI levels: 2026 single, head of household or married filing separately and living apart $153,000 to $168,000, married filing jointly $242,000 to $252,000; 2027 $158,000 to $173,000 and $250,000 to $260,000; married filing separately and living together $0 to $10,000 in both years.',
    'For future years the projection keeps the limits and phase-out ranges of the tax year you choose and your income as entered, because later inflation adjustments are not known yet.',
    'The return is the same each year; contributions go in once a year at the start or end of the year as you choose.',
    'The limit is shared with any traditional IRA contributions you make for the same year.',
  ],
  method: [
    'Your full limit is $7,500, or $8,600 at 50 or older.',
    'Inside the phase-out range the IRS worksheet (Publication 590-A, Worksheet 2-2) reduces it by the share of the range your income has passed, rounds the result up to the next $10, and lets you contribute at least $200 if the result is above zero.',
    'Each year the contribution you enter is cut to the limit for your age, then the balance grows by the return: (balance + contribution) x (1 + r) for start-of-year contributions, or balance x (1 + r) + contribution for end-of-year.',
    'Qualified withdrawals (after age 59 and a half and five years after your first Roth contribution) are tax-free, so the whole balance is shown as tax-free.',
  ],
  faq: [
    { q: 'How much can I put in a Roth IRA for 2027?', a: '$7,500, or $8,600 if you are 50 or older, as long as your modified AGI is below $158,000 (single or head of household) or $250,000 (married filing jointly). Above that the limit shrinks, reaching zero at $173,000 and $260,000.' },
    { q: 'What if I am married and file separately?', a: 'If you lived with your spouse at any time during the year, the phase-out is $0 to $10,000, so most people in this situation cannot contribute directly. If you lived apart all year, you use the single ranges.' },
    { q: 'What happens if I put in too much?', a: 'Excess contributions are taxed at 6% a year until you take them out. You can avoid the tax by withdrawing the excess and its earnings by your tax filing deadline, including extensions.' },
    { q: 'Can I contribute for 2026 in 2027?', a: 'Yes. You can make 2026 contributions until the 2026 tax filing deadline in April 2027, using the 2026 limits and income ranges.' },
  ],
  guide: 'A Roth IRA is funded with money you have already paid tax on. In return, the growth is tax-free, and qualified withdrawals in retirement owe no federal income tax. That makes it valuable for people who expect to pay the same or a higher tax rate later, and for younger savers with decades of growth ahead.\n\nHow much you may put in depends on your income. For 2027 the limit is $7,500 ($8,600 at 50 or older), but it starts to shrink once your modified AGI passes $158,000 for single filers and heads of household or $250,000 for married couples filing jointly, and it reaches zero at $173,000 and $260,000. For 2026 the ranges are $153,000 to $168,000 and $242,000 to $252,000. This calculator follows the IRS worksheet in Publication 590-A, including rounding up to the next $10 and the $200 minimum.\n\nThe projection shows the balance at your retirement age if you keep contributing and earn a steady return. Because the IRS raises limits over time in line with inflation, you may be able to put in more in later years than shown here. If your income is above the range, a "backdoor" Roth (a nondeductible traditional IRA contribution converted to a Roth) may still be possible; get advice on the pro-rata rule first.',
};

export const INPUTS = [
  { id: 'contribution', label: 'Yearly contribution', type: 'money', default: 7500, min: 0, step: 100, main: true },
  { id: 'filing', label: 'Filing status', type: 'select', default: 'single', options: [
    { value: 'single', label: 'Single' }, { value: 'hoh', label: 'Head of household' }, { value: 'mfj', label: 'Married filing jointly' },
    { value: 'qss', label: 'Qualifying surviving spouse' }, { value: 'mfs', label: 'Married filing separately (lived with spouse)' },
    { value: 'mfs_apart', label: 'Married filing separately (lived apart all year)' }] },
  { id: 'magi', label: 'Modified AGI', type: 'money', default: 90000, min: 0, step: 1000, help: 'Usually close to your adjusted gross income.' },
  { id: 'year', label: 'Tax year', type: 'select', default: '2027', options: [{ value: '2027', label: '2027' }, { value: '2026', label: '2026' }] },
  { id: 'balance', label: 'Current Roth IRA balance', type: 'money', default: 0, min: 0, step: 500 },
  { id: 'age', label: 'Your age (on December 31 of the tax year)', type: 'number', default: 30, min: 16, max: 90, step: 1 },
  { id: 'retireAge', label: 'Retirement age', type: 'number', default: 65, min: 40, max: 95, step: 1 },
  { id: 'returnRate', label: 'Expected return per year', type: 'percent', default: 6, min: -10, max: 15, step: 0.25 },
  { id: 'timing', label: 'Contribute at', type: 'select', default: 'start', advanced: true, options: [{ value: 'start', label: 'Start of each year' }, { value: 'end', label: 'End of each year' }] },
  { id: 'compensation', label: 'Taxable compensation (if less than the limit)', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'Leave empty unless your earned income is below the limit; you cannot contribute more than you earn.' },
];

export function calculate(v) {
  const year = Number(v.year) === 2026 ? 2026 : 2027;
  const filing = GROUP[v.filing] ? v.filing : 'single';
  const age0 = Math.round(num(v.age, 30)); const years = Math.max(0, Math.round(num(v.retireAge, 65)) - age0);
  const r = num(v.returnRate, 6) / 100; const want = Math.max(0, num(v.contribution));
  const comp = num(v.compensation) > 0 ? num(v.compensation) : Infinity;
  const magi = Math.max(0, num(v.magi));
  const start = v.timing !== 'end';
  const now = allowedContribution({ year, filing, magi, age: age0, compensation: comp });
  let bal = Math.max(0, num(v.balance)); const bal0 = bal; let paid = 0; const rows = [];
  for (let k = 0; k < years; k++) {
    const a = allowedContribution({ year, filing, magi, age: age0 + k, compensation: comp });
    const c = Math.min(want, a.allowed);
    bal = start ? (bal + c) * (1 + r) : bal * (1 + r) + c; paid += c;
    rows.push({ age: age0 + k, c, bal });
  }
  const growth = bal - bal0 - paid;
  const lines = [
    { id: 'allowed', label: `Most you can contribute for ${year}`, amount: now.allowed, kind: 'info' },
    { id: 'start', label: 'Current balance', amount: bal0, kind: 'info' },
    { id: 'contributions', label: 'Total contributions', amount: paid, kind: 'info' },
    { id: 'growth', label: 'Tax-free growth', amount: growth, kind: 'info' },
  ];
  const [lo, hi] = now.range; const notes = [];
  if (now.allowed === 0) notes.push(`With a modified AGI of ${usd(magi)} you are above the ${year} limit (${usd(hi)} for your filing status), so you cannot contribute to a Roth IRA directly.`);
  else if (now.allowed < now.base) notes.push(`Your income is inside the ${year} phase-out range of ${usd(lo)} to ${usd(hi)}, so your limit is reduced from ${usd(now.base)} to ${usd(now.allowed)}.`);
  if (want > now.allowed) notes.push(`You entered ${usd(want)}, more than your ${year} limit of ${usd(now.allowed)}; the projection uses the limit. Excess contributions are taxed at 6% a year until withdrawn.`);
  if (years > 0 && age0 < 50 && age0 + years > 50) notes.push('From the year you turn 50, your limit includes the $1,100 catch-up, but the projection only uses it if your yearly contribution is above $7,500.');
  notes.push('Withdrawals of earnings are tax-free once you are 59 and a half and your first Roth IRA contribution was at least five tax years earlier.');
  const step = Math.max(1, Math.ceil(rows.length / 60));
  const trows = []; let acc = 0;
  rows.forEach((x, i) => { acc += x.c; if ((i + 1) % step === 0 || i === rows.length - 1) { trows.push([String(x.age), usd(acc), usd(x.bal)]); acc = 0; } });
  return {
    headline: { label: `Roth IRA balance at ${age0 + years}`, amount: bal },
    currency: 'USD', gross: null, lines, notes,
    summary: years > 0
      ? `You can contribute up to ${usd(now.allowed)} for ${year}. Putting in ${usd(Math.min(want, now.allowed))} a year at ${+(r * 100).toFixed(2)}% could grow to ${usd(bal)} by age ${age0 + years}, all of it tax-free in retirement.`
      : `You can contribute up to ${usd(now.allowed)} for ${year}.`,
    table: trows.length ? { title: 'Roth IRA by age', columns: ['Age', 'Contributed', 'Balance at year end'], rows: trows } : undefined,
  };
}
