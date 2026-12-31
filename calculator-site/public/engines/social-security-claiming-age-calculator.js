// Social Security claiming age calculator (US): monthly retirement benefit at each claiming age from 62 to 70, from the
// benefit at full retirement age (the primary insurance amount, PIA) and year of birth. Rules from ssa.gov (Office of the
// Chief Actuary): early reduction 5/9 of 1% a month for the first 36 months and 5/12 of 1% for each further month;
// delayed retirement credit 8% a year (2/3 of 1% a month) for people born 1943 or later, stopping at 70.
// Pure ES module, no imports.

const usd = (x, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x) => (x === '' || x == null ? NaN : Number(x));

/** Full (normal) retirement age in months for a year of birth (SSA table; 1943-54 = 66, 1960+ = 67). */
export function fraMonths(birthYear) {
  const y = Math.floor(birthYear);
  if (y <= 1954) return 66 * 12;
  if (y >= 1960) return 67 * 12;
  return 66 * 12 + 2 * (y - 1954); // 1955: 66+2m ... 1959: 66+10m
}

/** Benefit as a share of PIA when claiming at ageMonths (born 1943 or later). */
export function factor(ageMonths, fra) {
  const a = Math.min(Math.max(ageMonths, 62 * 12), 70 * 12);
  if (a < fra) {
    const m = fra - a;
    return 1 - (Math.min(m, 36) * 5 / 9 + Math.max(0, m - 36) * 5 / 12) / 100;
  }
  return 1 + (a - fra) * (8 / 12) / 100;
}

const ageTxt = (m) => { const y = Math.floor(m / 12); const r = m - y * 12; return r ? `${y} and ${r} ${r === 1 ? 'month' : 'months'}` : `${y}`; };
const pct = (f) => `${+(f * 100).toFixed(2)}%`;

export const META = {
  id: 'social-security-claiming-age-calculator',
  category: 'savings-and-investing',
  title: 'Social Security Claiming Age Calculator: Benefit at 62 to 70',
  short: 'Social Security claiming age',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'See your monthly Social Security retirement benefit at every claiming age from 62 to 70, from your full retirement age benefit and birth year.',
  checked: '2026-12-31',
  sources: [
    { label: 'SSA Office of the Chief Actuary: Early or late retirement (reduction 5/9 and 5/12 of 1% a month; delayed credit by year of birth)', url: 'https://www.ssa.gov/oact/quickcalc/early_late.html' },
    { label: 'SSA: Normal retirement age by year of birth', url: 'https://www.ssa.gov/oact/ProgData/nra.html' },
    { label: 'SSA: Effect of early or delayed retirement on retirement benefits (percent of PIA by age)', url: 'https://www.ssa.gov/oact/ProgData/ar_drc.html' },
    { label: 'SSA: Benefit reduction for early retirement ($1,000 benefit at 62 by birth year)', url: 'https://www.ssa.gov/benefits/retirement/planner/agereduction.html' },
    { label: 'SSA: Delayed retirement credits (increase stops at 70)', url: 'https://www.ssa.gov/benefits/retirement/planner/delayret.html' },
    { label: 'SSA: Benefit calculation examples for workers retiring in 2026 (rounding down to the dollar)', url: 'https://www.ssa.gov/OACT/ProgData/retirebenefit2.html' },
    { label: 'SSA Handbook section 301: at least 62 throughout the first month of entitlement', url: 'https://www.ssa.gov/OP_Home/handbook/handbook.03/handbook-0301.html' },
  ],
  assumptions: [
    'Your PIA is the monthly benefit at full retirement age shown on your Social Security statement (my Social Security at ssa.gov). Enter it in today\'s dollars.',
    'Covers your own retirement benefit for people born in 1943 or later. Spouse, survivor and disability benefits use different reductions and are not shown.',
    'Benefits are shown in today\'s dollars: cost-of-living increases between now and when you claim are not added.',
    'People born on 1 January use the rules for the previous year of birth, as SSA tables say.',
    'Monthly amounts are rounded down to the whole dollar, as SSA pays them. The earnings test, which can withhold benefits if you work before full retirement age, is not modelled.',
    'If you claim after full retirement age but before 70, SSA may add some of the delayed credits only from the January after you start; the amount shown is the full rate once all credits are added.',
    'Totals to the age you choose are simple sums of monthly payments with no interest or cost-of-living increases.',
  ],
  method: [
    'Full retirement age: 66 if born 1943 to 1954, rising by 2 months a year for 1955 to 1959, and 67 if born 1960 or later.',
    'Claiming early: the benefit is cut by 5/9 of 1% for each of the first 36 months before full retirement age and 5/12 of 1% for each month beyond 36. Claiming at 62 with a full retirement age of 67 is 60 months early, a 30% cut.',
    'Claiming late: delayed retirement credits add 2/3 of 1% for each month after full retirement age (8% a year), up to age 70. At 70 with a full retirement age of 67 you get 124% of your PIA.',
    'Monthly benefit = PIA x that percentage, rounded down to the dollar.',
  ],
  faq: [
    { q: 'How much less do I get if I claim at 62?', a: 'If you were born in 1960 or later, 30% less than your full retirement age benefit for life. A $1,000 benefit at 67 becomes $700 at 62. For people born 1943 to 1954 the cut was 25%.' },
    { q: 'How much more do I get by waiting until 70?', a: 'For anyone born in 1943 or later, 8% for each year you wait past full retirement age. With a full retirement age of 67, that is 24% more at 70. There is no extra credit for waiting beyond 70.' },
    { q: 'Can I start at exactly 62?', a: 'You must be 62 for the whole of your first month of benefits, so for most people the first possible month is the month after their 62nd birthday. If you were born on the 1st of a month, SSA figures your benefit as if your birthday were in the previous month.' },
    { q: 'Where do I find my PIA?', a: 'Sign in to my Social Security at ssa.gov and look at your estimated benefit at full retirement age. That figure is your PIA in today\'s dollars, assuming you keep earning about what you earn now.' },
  ],
  guide: 'You can start Social Security retirement benefits at any time from age 62 to 70, and the age you choose changes your monthly check for life. Start before your full retirement age and the benefit is permanently reduced; start after it and you earn delayed retirement credits.\n\nThe Social Security Administration sets the exact rules. Your full retirement age is 66 if you were born from 1943 to 1954, then rises two months for each birth year until it reaches 67 for anyone born in 1960 or later. For each month you claim early, the benefit is cut by 5/9 of 1% for the first 36 months and 5/12 of 1% for each month after that. For each month you wait past full retirement age, it rises by 2/3 of 1%, which is 8% a year, until 70.\n\nEnter the benefit at full retirement age from your Social Security statement and your year of birth. The table shows the monthly and yearly benefit at each whole age, and the total you would collect by the age you pick, which helps you see the break-even point between claiming early and waiting.\n\nThe right age depends on your health, other income, whether you are still working and, for married couples, the survivor benefit your spouse may get. Waiting gives a larger check that also raises a surviving spouse\'s benefit, while claiming early pays more months. Amounts here are in today\'s dollars; actual benefits rise each year with cost-of-living adjustments.',
};

export const INPUTS = [
  { id: 'pia', label: 'Monthly benefit at full retirement age (PIA)', type: 'money', default: 2000, min: 0, step: 10, main: true, help: 'From your Social Security statement.' },
  { id: 'birthYear', label: 'Year of birth', type: 'number', default: 1965, min: 1943, max: 2015, step: 1, required: true },
  { id: 'claimAge', label: 'Age you plan to claim (years)', type: 'number', default: 67, min: 62, max: 70, step: 1 },
  { id: 'claimExtraMonths', label: 'Plus months', type: 'number', default: 0, min: 0, max: 11, step: 1, advanced: true },
  { id: 'jan1', label: 'Born on 1 January', type: 'checkbox', default: false, advanced: true, help: 'SSA uses the previous year of birth.' },
  { id: 'toAge', label: 'Add up payments to age', type: 'number', default: 85, min: 63, max: 110, step: 1, advanced: true },
];

const empty = (msg) => ({ headline: { label: 'Monthly benefit', amount: 0, display: { text: '–' } }, currency: 'USD', gross: null, lines: [], summary: msg, notes: [] });

export function calculate(v) {
  const pia = num(v.pia);
  const by = num(v.birthYear);
  if (!(pia > 0)) return empty('Enter your monthly benefit at full retirement age (PIA) from your Social Security statement.');
  if (!Number.isFinite(by) || by < 1943 || by > 2100) return empty('Enter a year of birth from 1943 onwards.');
  const effYear = Math.floor(by) - (v.jan1 === true ? 1 : 0);
  if (effYear < 1943) return empty('This calculator covers people whose SSA birth year is 1943 or later.');
  const fra = fraMonths(effYear);
  const notes = [];
  let ca = num(v.claimAge); if (!Number.isFinite(ca)) ca = fra / 12;
  let cm = num(v.claimExtraMonths); if (!Number.isFinite(cm)) cm = 0;
  let claim = Math.round(ca) * 12 + Math.max(0, Math.min(11, Math.round(cm)));
  if (claim < 62 * 12) { claim = 62 * 12; notes.push('The earliest claiming age is 62, so 62 is used.'); }
  if (claim > 70 * 12) { claim = 70 * 12; notes.push('Delayed credits stop at 70, so 70 is used; waiting longer adds nothing.'); }
  let toAge = num(v.toAge); if (!Number.isFinite(toAge)) toAge = 85; toAge = Math.max(63, Math.min(110, Math.round(toAge)));
  const pay = (m) => Math.floor(pia * factor(m, fra) + 1e-9);
  const f = factor(claim, fra);
  const benefit = pay(claim);
  const atFra = pay(fra);
  const ages = [];
  for (let a = 62; a <= 70; a++) { if (fra > (a - 1) * 12 && fra < a * 12) ages.push(fra); ages.push(a * 12); }
  const total = (m) => Math.max(0, toAge * 12 - m) * pay(m);
  const rows = ages.map((m) => [ageTxt(m) + (m === fra ? ' (full)' : ''), pct(factor(m, fra)), usd(pay(m)), usd(pay(m) * 12), usd(total(m))]);
  const early = Math.max(0, fra - claim); const late = Math.max(0, claim - fra);
  if (effYear !== Math.floor(by)) notes.push(`Born on 1 January ${Math.floor(by)}, so SSA treats you as born in ${effYear}.`);
  notes.push('You must be 62 for the whole of your first month of benefits, so for most people the earliest start is the month after the 62nd birthday.');
  if (toAge * 12 <= claim) notes.push(`The total to age ${toAge} is $0 because you would claim at or after that age.`);
  return {
    headline: { label: `Monthly benefit at ${ageTxt(claim)}`, amount: benefit },
    currency: 'USD',
    gross: null,
    lines: [
      { id: 'fra', label: 'Full retirement age', amount: 0, kind: 'info', text: ageTxt(fra) },
      { id: 'pia', label: 'Benefit at full retirement age', amount: atFra, kind: 'info' },
      { id: 'factor', label: 'Share of full benefit', amount: +(f * 100).toFixed(4), unit: '%', kind: 'info' },
      { id: 'monthsEarly', label: early ? 'Months before full retirement age' : 'Months after full retirement age', amount: early || late, unit: 'months', kind: 'info' },
      { id: 'yearly', label: 'Yearly benefit', amount: benefit * 12, kind: 'info' },
      { id: 'total', label: `Total collected to age ${toAge}`, amount: total(claim), kind: 'info' },
      { id: 'at62', label: 'Monthly benefit at 62', amount: pay(62 * 12), kind: 'info' },
      { id: 'at70', label: 'Monthly benefit at 70', amount: pay(70 * 12), kind: 'info' },
    ],
    summary: `Born in ${Math.floor(by)}, your full retirement age is ${ageTxt(fra)}. Claiming at ${ageTxt(claim)} pays ${pct(f)} of your ${usd(pia, pia % 1 ? 2 : 0)} benefit: ${usd(benefit)} a month, compared with ${usd(pay(62 * 12))} at 62 and ${usd(pay(70 * 12))} at 70 (today's dollars).`,
    notes,
    table: { title: 'Benefit by claiming age (today\'s dollars)', columns: ['Claim at', '% of full', 'Monthly', 'Yearly', `Total to ${toAge}`], rows },
  };
}
