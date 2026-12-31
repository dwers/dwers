// Traditional IRA calculator (US): growth of a traditional IRA with the 2027 contribution limit and age-50 catch-up,
// compared with saving the same pre-tax money in an ordinary taxable account. Limits from IRS news release IR-2026-136.
// Pure ES module, no imports.

const usd = (x, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x, d = 0) => { if (x === '' || x == null) return d; const n = Number(x); return Number.isFinite(n) ? n : d; };

export const LIMIT_2027 = { limit: 7500, catchUp: 1100, catchUpAge: 50 };
// Traditional IRA deduction phase-out ranges (modified AGI) for 2027, IR-2026-136.
export const PHASEOUT_2027 = {
  single_self: [83000, 93000], // single or head of household, covered by a workplace plan
  mfj_self: [133000, 153000], // married filing jointly, contributor covered
  mfj_spouse: [250000, 260000], // contributor not covered, spouse covered
  mfs_self: [0, 10000], mfs_spouse: [0, 10000], // married filing separately (not indexed)
};

export function project({ balance = 0, contribution = 0, age = 30, retireAge = 65, rate = 0, taxNow = 0, taxRetire = 0, cap = true }) {
  const n = Math.max(0, retireAge - age);
  let ira = balance; let taxable = balance * (1 - taxNow); let paid = 0; let capped = false;
  const rows = [];
  for (let k = 0; k < n; k++) {
    const a = age + k;
    let c = contribution;
    if (cap) { const lim = LIMIT_2027.limit + (a >= LIMIT_2027.catchUpAge ? LIMIT_2027.catchUp : 0); if (c > lim) { c = lim; capped = true; } }
    ira = ira * (1 + rate) + c;
    taxable = taxable * (1 + rate * (1 - taxNow)) + c * (1 - taxNow);
    paid += c;
    rows.push({ age: a + 1, c, ira, taxable });
  }
  return { n, ira, iraAfterTax: ira * (1 - taxRetire), taxable, paid, capped, rows };
}

export const META = {
  id: 'ira-calculator',
  category: 'savings-and-investing',
  title: 'Traditional IRA Calculator 2027: Growth and Tax Savings',
  short: 'Traditional IRA',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Project a traditional IRA with the 2027 limit of $7,500 ($8,600 at 50+) and compare it after tax with saving the same money in a taxable account.',
  checked: '2026-12-31',
  sources: [
    { label: 'IRS IR-2026-136 (12 Nov 2026): IRA limit remains $7,500 for 2027, catch-up $1,100; deduction phase-out ranges', url: 'https://irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500' },
    { label: 'IRS Publication 590-A: Contributions to IRAs (deduction limits if covered by a workplace plan)', url: 'https://irs.gov/publications/p590a' },
    { label: 'IRS: Required minimum distributions FAQs (RMDs from the year you reach 73)', url: 'https://www.irs.gov/retirement-plans/retirement-plan-and-ira-required-minimum-distributions-faqs' },
    { label: 'Federal Register 2024-14542: RMD applicable age 75 for people born in 1960 or later', url: 'https://www.federalregister.gov/documents/2024/07/19/2024-14542/required-minimum-distributions' },
    { label: 'Calculator.net IRA calculator (independent check of the default example, results in page text)', url: 'https://www.calculator.net/ira-calculator.html' },
  ],
  assumptions: [
    'The 2027 limit is $7,500 a year, plus a $1,100 catch-up from the year you are 50, as announced by the IRS. Later years are assumed to keep the 2027 limit, because future inflation adjustments are not known yet.',
    'You cannot put in more than your taxable compensation for the year; that cap is not checked here.',
    'Contributions go in at the end of each year and are fully deductible. If your deduction is reduced because you or your spouse have a workplace plan, the comparison overstates the IRA\'s advantage.',
    'The taxable account receives the same pre-tax money after income tax at your current rate, and its returns are taxed every year at that rate. Long-term gains and qualified dividends are often taxed at lower rates, which would narrow the gap.',
    'The whole traditional IRA is taxed at your retirement tax rate when you take it out. Early withdrawals before 59 and a half, required minimum distributions and state taxes are not modelled.',
  ],
  method: [
    'Each year your contribution is cut to the IRS limit for your age ($7,500, or $8,600 from age 50) if the cap is on.',
    'IRA balance each year = last year\'s balance x (1 + return) + contribution.',
    'Taxable account: it starts with your current balance x (1 - current tax rate); each year it grows by return x (1 - current tax rate) and receives contribution x (1 - current tax rate).',
    'IRA value after tax = IRA balance x (1 - retirement tax rate). The difference between this and the taxable account is the benefit of tax deferral.',
  ],
  faq: [
    { q: 'How much can I put in an IRA in 2027?', a: '$7,500, or $8,600 if you are 50 or older, across all your traditional and Roth IRAs combined, and no more than your taxable pay for the year.' },
    { q: 'Can I deduct my traditional IRA contribution?', a: 'Yes in full if neither you nor your spouse has a workplace retirement plan. If you are covered, the 2027 deduction phases out between $83,000 and $93,000 of modified AGI for single filers and $133,000 to $153,000 for married couples filing jointly. If only your spouse is covered, it phases out between $250,000 and $260,000.' },
    { q: 'Is a traditional IRA better than a taxable account?', a: 'Usually, because no tax is taken from the growth each year. The gap is largest when your tax rate in retirement is lower than now. If your retirement rate is much higher, the advantage shrinks and a Roth IRA may suit you better.' },
    { q: 'When must I take money out?', a: 'Required minimum distributions start at 73, or 75 if you were born in 1960 or later.' },
  ],
  guide: 'A traditional IRA lets you save for retirement with money that, in most cases, is not taxed in the year you earn it. You deduct the contribution, the investments grow with no yearly tax on dividends or gains, and you pay income tax only when you take money out. For 2027 the IRS kept the limit at $7,500, with a further $1,100 for people aged 50 or over.\n\nThis calculator projects your IRA to the age you plan to retire and compares it with putting the same pre-tax money into an ordinary brokerage or savings account. In the taxable account you first pay income tax on the money, and then tax on its returns every year. In the IRA the full amount is invested and grows untaxed, but the whole balance is taxed at withdrawal. The after-tax comparison shows how much the deferral is worth.\n\nYour deduction can be limited. If you are covered by a retirement plan at work, the 2027 deduction phases out between $83,000 and $93,000 of modified AGI for single filers and heads of household, and between $133,000 and $153,000 for married couples filing jointly. If only your spouse is covered, the range is $250,000 to $260,000. Married people filing separately have a $0 to $10,000 range. Enter your income under More options to see a warning.\n\nResults are estimates at a steady return. Fees, state tax and changes in tax law are not included.',
};

export const INPUTS = [
  { id: 'contribution', label: 'Yearly contribution', type: 'money', default: 7500, min: 0, step: 100, main: true },
  { id: 'balance', label: 'Current IRA balance', type: 'money', default: 30000, min: 0, step: 1000 },
  { id: 'age', label: 'Current age', type: 'number', default: 30, min: 0, max: 100, step: 1 },
  { id: 'retireAge', label: 'Retirement age', type: 'number', default: 65, min: 1, max: 110, step: 1 },
  { id: 'rate', label: 'Expected return (per year)', type: 'percent', default: 6, min: -20, max: 30, step: 0.1 },
  { id: 'taxNow', label: 'Tax rate now (marginal)', type: 'percent', default: 25, min: 0, max: 60, step: 1 },
  { id: 'taxRetire', label: 'Tax rate in retirement', type: 'percent', default: 15, min: 0, max: 60, step: 1 },
  { id: 'cap', label: 'Limit contributions to the 2027 IRS maximum', type: 'checkbox', default: true, advanced: true },
  { id: 'filing', label: 'Filing status (for the deduction check)', type: 'select', default: 'single', advanced: true, options: [
    { value: 'single', label: 'Single or head of household' }, { value: 'mfj', label: 'Married filing jointly' }, { value: 'mfs', label: 'Married filing separately' }] },
  { id: 'covered', label: 'Workplace retirement plan', type: 'select', default: 'none', advanced: true, options: [
    { value: 'none', label: 'Neither of us has one' }, { value: 'self', label: 'I am covered' }, { value: 'spouse', label: 'Only my spouse is covered' }] },
  { id: 'magi', label: 'Modified AGI (for the deduction check)', type: 'money', default: 80000, min: 0, step: 1000, advanced: true },
];

export function deductionNote(filing, covered, magi) {
  if (covered === 'none' || !(magi > 0)) return null;
  let key;
  if (filing === 'mfj') key = covered === 'self' ? 'mfj_self' : 'mfj_spouse';
  else if (filing === 'mfs') key = covered === 'self' ? 'mfs_self' : 'mfs_spouse';
  else { if (covered === 'spouse') return null; key = 'single_self'; }
  const [lo, hi] = PHASEOUT_2027[key];
  if (magi <= lo) return { state: 'full', text: `With a modified AGI of ${usd(magi)} your 2027 contribution is fully deductible (the phase-out starts above ${usd(lo)}).` };
  if (magi >= hi) return { state: 'none', text: `With a modified AGI of ${usd(magi)} you cannot deduct a 2027 traditional IRA contribution (the phase-out ends at ${usd(hi)}). You can still contribute, but the money goes in after tax, so the comparison above overstates the IRA's benefit.` };
  return { state: 'partial', text: `With a modified AGI of ${usd(magi)} your 2027 deduction is only partly allowed (phase-out ${usd(lo)} to ${usd(hi)}). Use the IRS worksheet in Publication 590-A for the exact amount.` };
}

export function calculate(v) {
  const contribution = Math.max(0, num(v.contribution));
  const balance = Math.max(0, num(v.balance));
  const age = Math.round(num(v.age, 30));
  const retireAge = Math.round(num(v.retireAge, 65));
  const rate = num(v.rate, 6) / 100;
  const taxNow = Math.min(0.99, Math.max(0, num(v.taxNow) / 100));
  const taxRetire = Math.min(0.99, Math.max(0, num(v.taxRetire) / 100));
  const cap = v.cap !== false;
  if (contribution <= 0 && balance <= 0) return { headline: { label: 'IRA at retirement', amount: 0, display: { text: '–' } }, currency: 'USD', gross: null, lines: [], summary: 'Enter a yearly contribution or a current balance.', notes: [] };
  if (retireAge <= age) return { headline: { label: 'IRA at retirement', amount: 0, display: { text: '–' } }, currency: 'USD', gross: null, lines: [], summary: 'Enter a retirement age above your current age.', notes: [] };
  if (rate <= -1) return { headline: { label: 'IRA at retirement', amount: 0, display: { text: '–' } }, currency: 'USD', gross: null, lines: [], summary: 'Enter a return above -100%.', notes: [] };
  const notes = [];
  let ageUsed = Math.max(0, age); let retUsed = retireAge;
  if (retUsed - ageUsed > 100) { retUsed = ageUsed + 100; notes.push('The projection is capped at 100 years.'); }
  const res = project({ balance, contribution, age: ageUsed, retireAge: retUsed, rate, taxNow, taxRetire, cap });
  if (res.capped) notes.push(`Your contribution was cut to the 2027 limit of ${usd(LIMIT_2027.limit)} a year (${usd(LIMIT_2027.limit + LIMIT_2027.catchUp)} from age 50).`);
  if (!cap && contribution > LIMIT_2027.limit) notes.push(`Above ${usd(LIMIT_2027.limit)} (${usd(LIMIT_2027.limit + LIMIT_2027.catchUp)} at 50+) a year is over the 2027 IRA limit; excess contributions are taxed at 6% a year until removed.`);
  const dn = deductionNote(v.filing, v.covered, num(v.magi));
  if (dn) notes.push(dn.text);
  const gain = res.iraAfterTax - res.taxable;
  const step = Math.max(1, Math.ceil(res.rows.length / 60));
  const rows = res.rows.filter((r, k) => (k + 1) % step === 0 || k === res.rows.length - 1)
    .map((r) => [String(r.age), usd(r.c), usd(r.ira), usd(r.ira * (1 - taxRetire)), usd(r.taxable)]);
  return {
    headline: { label: `IRA at age ${retUsed}`, amount: res.ira },
    currency: 'USD',
    gross: null,
    lines: [
      { id: 'contributions', label: 'Total contributions', amount: res.paid, kind: 'info' },
      { id: 'growth', label: 'Investment growth', amount: res.ira - balance - res.paid, kind: 'info' },
      { id: 'iraAfterTax', label: 'IRA after tax at withdrawal', amount: res.iraAfterTax, kind: 'info' },
      { id: 'taxable', label: 'Taxable account (after tax)', amount: res.taxable, kind: 'info' },
      { id: 'advantage', label: gain >= 0 ? 'IRA advantage after tax' : 'Taxable account ahead by', amount: Math.abs(gain), kind: 'info' },
      { id: 'limit', label: 'IRA limit 2027 at your age', amount: LIMIT_2027.limit + (ageUsed >= LIMIT_2027.catchUpAge ? LIMIT_2027.catchUp : 0), kind: 'info' },
    ],
    summary: `Saving ${usd(res.paid / Math.max(1, res.n))} a year on average for ${res.n} years at ${+(rate * 100).toFixed(2)}%, your traditional IRA reaches ${usd(res.ira)}, worth ${usd(res.iraAfterTax)} after ${+(taxRetire * 100).toFixed(1)}% tax, against ${usd(res.taxable)} in a taxable account.`,
    notes,
    table: { title: step > 1 ? `Balances every ${step} years` : 'Balances by age', columns: ['Age', 'Contribution', 'IRA balance', 'IRA after tax', 'Taxable account'], rows },
  };
}
