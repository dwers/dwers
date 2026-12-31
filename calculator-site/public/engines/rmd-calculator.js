// Required minimum distribution (RMD) calculator (US): IRA owner's RMD for a year from the 31 December balance of the
// year before and the owner's age, with the IRS Uniform Lifetime Table (26 CFR 1.401(a)(9)-9(c), used from 2022, also
// Publication 590-B Table III). For a spouse who is the sole beneficiary and more than 10 years younger, the Joint and
// Last Survivor Table (26 CFR 1.401(a)(9)-9(d), Pub 590-B Table II) is used; this file holds the part of that table for
// owner ages 73 to 90 and spouse ages 50 and up, transcribed from eCFR and checked (see verify/rmd-calculator.md).
// Pure ES module, no imports.

const usd = (x, d = 2) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x) => (x === '' || x == null ? NaN : Number(x));

// Uniform Lifetime Table, ages 72 to 120 (120 = 120 and over).
const UNIFORM_START = 72;
const UNIFORM_VALUES = [27.4, 26.5, 25.5, 24.6, 23.7, 22.9, 22.0, 21.1, 20.2, 19.4, 18.5, 17.7, 16.8, 16.0, 15.2, 14.4, 13.7, 12.9, 12.2,
  11.5, 10.8, 10.1, 9.5, 8.9, 8.4, 7.8, 7.3, 6.8, 6.4, 6.0, 5.6, 5.2, 4.9, 4.6, 4.3, 4.1, 3.9, 3.7, 3.5, 3.4, 3.3, 3.1, 3.0, 2.9, 2.8,
  2.7, 2.5, 2.3, 2.0];
export function uniformDivisor(age) {
  if (age < UNIFORM_START) return null;
  return UNIFORM_VALUES[Math.min(age, 120) - UNIFORM_START];
}

// Joint and Last Survivor Table excerpt: JOINT[ownerAge][spouseAge - 50], spouse ages 50 to ownerAge - 10.
const JOINT = {
  73: [36.8, 36.0, 35.1, 34.2, 33.4, 32.6, 31.7, 30.9, 30.1, 29.4, 28.6, 27.9, 27.2, 26.5],
  74: [36.8, 35.9, 35.0, 34.1, 33.3, 32.4, 31.6, 30.8, 30.0, 29.2, 28.4, 27.7, 27.0, 26.2, 25.5],
  75: [36.7, 35.8, 34.9, 34.1, 33.2, 32.4, 31.5, 30.7, 29.9, 29.1, 28.3, 27.5, 26.8, 26.1, 25.3, 24.6],
  76: [36.6, 35.7, 34.9, 34.0, 33.1, 32.3, 31.4, 30.6, 29.8, 29.0, 28.2, 27.4, 26.6, 25.9, 25.2, 24.4, 23.7],
  77: [36.6, 35.7, 34.8, 33.9, 33.0, 32.2, 31.3, 30.5, 29.7, 28.8, 28.0, 27.3, 26.5, 25.7, 25.0, 24.3, 23.5, 22.9],
  78: [36.5, 35.6, 34.7, 33.9, 33.0, 32.1, 31.2, 30.4, 29.6, 28.7, 27.9, 27.1, 26.4, 25.6, 24.8, 24.1, 23.4, 22.7, 22.0],
  79: [36.5, 35.6, 34.7, 33.8, 32.9, 32.0, 31.2, 30.3, 29.5, 28.7, 27.8, 27.0, 26.2, 25.5, 24.7, 23.9, 23.2, 22.5, 21.8, 21.1],
  80: [36.5, 35.5, 34.6, 33.7, 32.9, 32.0, 31.1, 30.3, 29.4, 28.6, 27.8, 26.9, 26.1, 25.3, 24.6, 23.8, 23.1, 22.3, 21.6, 20.9, 20.2],
  81: [36.4, 35.5, 34.6, 33.7, 32.8, 31.9, 31.1, 30.2, 29.3, 28.5, 27.7, 26.9, 26.0, 25.2, 24.5, 23.7, 22.9, 22.2, 21.5, 20.7, 20.0, 19.4],
  82: [36.4, 35.5, 34.6, 33.7, 32.8, 31.9, 31.0, 30.1, 29.3, 28.4, 27.6, 26.8, 26.0, 25.2, 24.4, 23.6, 22.8, 22.1, 21.3, 20.6, 19.9, 19.2, 18.5],
  83: [36.4, 35.4, 34.5, 33.6, 32.7, 31.8, 31.0, 30.1, 29.2, 28.4, 27.5, 26.7, 25.9, 25.1, 24.3, 23.5, 22.7, 22.0, 21.2, 20.5, 19.7, 19.0, 18.3, 17.7],
  84: [36.3, 35.4, 34.5, 33.6, 32.7, 31.8, 30.9, 30.0, 29.2, 28.3, 27.5, 26.7, 25.8, 25.0, 24.2, 23.4, 22.6, 21.9, 21.1, 20.4, 19.6, 18.9, 18.2, 17.5, 16.8],
  85: [36.3, 35.4, 34.5, 33.6, 32.7, 31.8, 30.9, 30.0, 29.1, 28.3, 27.4, 26.6, 25.8, 25.0, 24.1, 23.3, 22.6, 21.8, 21.0, 20.3, 19.5, 18.8, 18.1, 17.4, 16.7, 16.0],
  86: [36.3, 35.4, 34.5, 33.5, 32.6, 31.7, 30.9, 30.0, 29.1, 28.2, 27.4, 26.6, 25.7, 24.9, 24.1, 23.3, 22.5, 21.7, 20.9, 20.2, 19.4, 18.7, 17.9, 17.2, 16.5, 15.9, 15.2],
  87: [36.3, 35.4, 34.4, 33.5, 32.6, 31.7, 30.8, 29.9, 29.1, 28.2, 27.4, 26.5, 25.7, 24.9, 24.0, 23.2, 22.4, 21.6, 20.9, 20.1, 19.3, 18.6, 17.8, 17.1, 16.4, 15.7, 15.1, 14.4],
  88: [36.3, 35.3, 34.4, 33.5, 32.6, 31.7, 30.8, 29.9, 29.0, 28.2, 27.3, 26.5, 25.6, 24.8, 24.0, 23.2, 22.4, 21.6, 20.8, 20.0, 19.2, 18.5, 17.7, 17.0, 16.3, 15.6, 14.9, 14.3, 13.7],
  89: [36.3, 35.3, 34.4, 33.5, 32.6, 31.7, 30.8, 29.9, 29.0, 28.2, 27.3, 26.4, 25.6, 24.8, 24.0, 23.1, 22.3, 21.5, 20.7, 20.0, 19.2, 18.4, 17.7, 16.9, 16.2, 15.5, 14.8, 14.2, 13.5, 12.9],
  90: [36.3, 35.3, 34.4, 33.5, 32.6, 31.7, 30.8, 29.9, 29.0, 28.1, 27.3, 26.4, 25.6, 24.7, 23.9, 23.1, 22.3, 21.5, 20.7, 19.9, 19.1, 18.4, 17.6, 16.9, 16.1, 15.4, 14.7, 14.1, 13.4, 12.8, 12.2],
};
export function jointDivisor(ownerAge, spouseAge) {
  const row = JOINT[ownerAge];
  if (!row) return null;
  const v = row[spouseAge - 50];
  return v === undefined ? null : v;
}

/** RMD starting age by year of birth (SECURE 2.0; 1959 per the 2024 proposed regulations). */
export function applicableAge(birthYear) {
  if (birthYear >= 1960) return 75;
  if (birthYear >= 1951) return 73;
  return null; // born before 1951: RMDs already started under earlier rules (70 1/2 or 72)
}

/** Divisor for a year; returns { d, table, note }. */
export function divisorFor(ownerAge, spouseAge) {
  if (spouseAge != null && ownerAge - spouseAge > 10) {
    const j = jointDivisor(ownerAge, spouseAge);
    if (j != null) return { d: j, table: 'joint' };
    return { d: uniformDivisor(ownerAge), table: 'uniform', note: 'outside' };
  }
  return { d: uniformDivisor(ownerAge), table: 'uniform' };
}

export const META = {
  id: 'rmd-calculator',
  category: 'savings-and-investing',
  title: 'RMD Calculator: Required Minimum Distribution for IRAs',
  short: 'RMD',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out your IRA required minimum distribution from last year-end balance and your age, with the IRS Uniform Lifetime Table and start age 73 or 75.',
  checked: '2026-12-31',
  sources: [
    { label: 'eCFR 26 CFR 1.401(a)(9)-9: Uniform Lifetime Table and Joint and Last Survivor Table', url: 'https://www.ecfr.gov/current/title-26/chapter-I/subchapter-A/part-1/subject-group-ECFR6f8c3724b50e44d/section-1.401(a)(9)-9' },
    { label: 'Federal Register 2020-24723 (T.D. 9930): life expectancy tables for distribution years from 1 January 2022', url: 'https://www.govinfo.gov/content/pkg/FR-2020-11-12/html/2020-24723.htm' },
    { label: 'IRS Publication 590-B: Distributions from IRAs (start by 1 April after the year you reach 73; Table II for a spouse more than 10 years younger; worked examples)', url: 'https://www.irs.gov/publications/p590b' },
    { label: 'Federal Register 2024-14542: final RMD regulations (applicable age 73 for births 1951-1958, 75 for 1960 and later)', url: 'https://www.federalregister.gov/documents/2024/07/19/2024-14542/required-minimum-distributions' },
    { label: 'Federal Register 2024-14543: proposed RMD regulations (applicable age 73 for people born in 1959)', url: 'https://govinfo.gov/content/pkg/FR-2024-07-19/pdf/2024-14543.pdf' },
    { label: 'IRS: Retirement plan and IRA required minimum distributions FAQs (excise tax, two RMDs after a delayed first one, still-working rule)', url: 'https://www.irs.gov/retirement-plans/retirement-plan-and-ira-required-minimum-distributions-faqs' },
    { label: 'Morgan Stanley Joint Life Expectancy Table 2022 (spot check of transcribed joint values)', url: 'https://www.morganstanley.com/cs/pdf/Morgan-Stanley-Joint-Life-Expectancy-Table-2022.pdf' },
  ],
  assumptions: [
    'For a traditional IRA owner (not an inherited IRA). Workplace plans such as 401(k)s use the same tables, but if you still work for the employer (and own no more than 5% of it) you can usually delay that plan\'s RMDs until you retire. Original owners of a Roth IRA need not take RMDs.',
    'RMDs start in the year you reach 73 if you were born from 1951 to 1959, and 75 if born in 1960 or later. The age-73 rule for people born in 1959 comes from IRS proposed regulations.',
    'Your age for a year is the age you reach on your birthday in that year.',
    'The Joint and Last Survivor Table is used only when your spouse is your sole beneficiary for the whole year and more than 10 years younger. This calculator holds that table for owner ages 73 to 90 and spouse ages 50 and over; outside that range it uses the Uniform Lifetime Table, which gives a larger RMD than required, unless you enter the divisor yourself.',
    'The projection assumes the same yearly return and that you take exactly the RMD at the end of each year.',
  ],
  method: [
    'Find your age at your birthday in the distribution year.',
    'Look up the distribution period for that age in the Uniform Lifetime Table (26.5 at 73, 24.6 at 75, 20.2 at 80, 12.2 at 90), or in the Joint and Last Survivor Table for your age and your spouse\'s age if your spouse is your sole beneficiary and more than 10 years younger.',
    'RMD = account balance on 31 December of the year before / distribution period.',
    'For the projection, next year\'s balance = (balance - RMD) x (1 + return).',
  ],
  faq: [
    { q: 'When do I have to take my first RMD?', a: 'For the year you reach 73 (75 if you were born in 1960 or later). The first one can wait until 1 April of the next year, but then you must take two RMDs in that year, the delayed one and the one for that year by 31 December.' },
    { q: 'Which balance do I use?', a: 'The fair market value of the IRA on 31 December of the year before the distribution year. For a 2027 RMD, use the balance on 31 December 2026, which your IRA provider reports to you.' },
    { q: 'What if I have several IRAs?', a: 'Work out the RMD for each traditional IRA separately, then you may take the total from any one or more of them. 401(k) and other workplace plan RMDs must be taken from each plan.' },
    { q: 'What if I miss an RMD?', a: 'The amount you should have taken can face an excise tax of 25%, cut to 10% if you correct it within two years. You report it on Form 5329.' },
  ],
  guide: 'Once you reach a certain age, the IRS requires you to take a minimum amount out of your traditional IRA every year, so that tax-deferred savings are eventually taxed. The amount is your account balance at the end of the previous year divided by a life expectancy figure from an IRS table.\n\nMost owners use the Uniform Lifetime Table, in force since 2022. At 73 the divisor is 26.5, so a $100,000 balance means an RMD of about $3,774. The divisor falls each year, so the share you must take rises: about 4.1% at 75, 5% at 80 and 8.2% at 90. If your spouse is your only beneficiary and is more than 10 years younger, you use the Joint and Last Survivor Table instead, which has larger divisors and so smaller RMDs.\n\nUnder the SECURE 2.0 Act, RMDs start at 73 for people born from 1951 to 1959 and at 75 for those born in 1960 or later. Your first RMD may be delayed until 1 April of the following year, but every later one is due by 31 December, so delaying the first means two taxable withdrawals in one year.\n\nEnter the 31 December balance and your year of birth. The calculator gives this year\'s RMD and, with a return you choose, a projection of future RMDs. You may always take more than the minimum; anything you withdraw is generally taxed as ordinary income.',
};

export const INPUTS = [
  { id: 'balance', label: 'IRA balance on 31 December of last year', type: 'money', default: 100000, min: 0, step: 1000, main: true },
  { id: 'birthYear', label: 'Your year of birth', type: 'number', default: 1953, min: 1900, max: 2010, step: 1, required: true },
  { id: 'year', label: 'Distribution year', type: 'number', default: 2027, min: 2023, max: 2100, step: 1 },
  { id: 'spouse', label: 'Sole beneficiary', type: 'select', default: 'other', options: [{ value: 'other', label: 'Not a spouse 10+ years younger' }, { value: 'spouse', label: 'My spouse, more than 10 years younger' }] },
  { id: 'spouseBirthYear', label: 'Spouse\'s year of birth', type: 'number', default: 1965, min: 1900, max: 2030, step: 1, blank: true },
  { id: 'rate', label: 'Return for the projection (per year)', type: 'percent', default: 5, min: -50, max: 30, step: 0.5, advanced: true },
  { id: 'divisor', label: 'Use my own divisor (optional)', type: 'number', default: 0, min: 0, max: 100, step: 0.1, advanced: true, blank: true, help: 'From Publication 590-B, if your case is not covered here.' },
];

const empty = (msg) => ({ headline: { label: 'RMD', amount: 0, display: { text: '–' } }, currency: 'USD', gross: null, lines: [], summary: msg, notes: [] });

export function calculate(v) {
  const bal = num(v.balance);
  const by = Math.round(num(v.birthYear));
  let year = Math.round(num(v.year)); if (!Number.isFinite(year)) year = 2027;
  if (!(bal > 0)) return empty('Enter the IRA balance on 31 December of the year before.');
  if (!Number.isFinite(by) || by < 1900 || by > year) return empty('Enter your year of birth.');
  const useSpouse = v.spouse === 'spouse';
  const sby = Math.round(num(v.spouseBirthYear));
  if (useSpouse && !Number.isFinite(sby)) return empty('Enter your spouse\'s year of birth, or choose the other beneficiary option.');
  const own = num(v.divisor) > 0 ? num(v.divisor) : null;
  const rate = Number.isFinite(num(v.rate)) ? num(v.rate) / 100 : 0.05;
  const age = year - by;
  const appAge = applicableAge(by);
  const startYear = appAge ? by + appAge : null;
  const notes = [];
  if (useSpouse && by >= sby) return empty('Your spouse is not younger than you, so the Uniform Lifetime Table applies: choose the other beneficiary option.');
  if (useSpouse && age - (year - sby) <= 10) notes.push('Your spouse is not more than 10 years younger, so the Uniform Lifetime Table is used.');
  const spouseAgeAt = (y) => (useSpouse ? y - sby : null);
  const lookup = (y) => { const a = y - by; if (own && y === year) return { d: own, table: 'own' }; return divisorFor(a, spouseAgeAt(y)); };
  const due = startYear == null || year >= startYear;
  const firstYear = due ? year : startYear;
  // projection rows (from the first year that needs an RMD), max 40 rows or to age 120
  const rows = []; let B = bal; let first = null;
  if (!due) { // grow the balance to the 31 December before the first RMD year
    for (let y = year; y < startYear; y++) B *= (1 + rate);
  }
  for (let y = firstYear, k = 0; k < 40 && (k === 0 || y - by <= 120); y++, k++) {
    const L = lookup(y); if (!L.d) break;
    const r = B / L.d;
    rows.push([String(y), String(y - by), String(L.d), usd(B, 0), usd(r, 0), `${+(100 / L.d).toFixed(2)}%`]);
    if (!first) first = { rmd: r, ...L, bal: B };
    B = Math.max(0, (B - r) * (1 + rate));
  }
  if (!first) return empty('No distribution period found for that age.');
  if (first.note === 'outside') notes.push('Your ages are outside the part of the Joint and Last Survivor Table held here, so the Uniform Lifetime Table was used; it gives a larger RMD than you must take. Look up Table II in Publication 590-B and enter the divisor to get the exact minimum.');
  if (useSpouse && rows.length > 1) notes.push('In later projected years the joint table is used while your ages are covered here, then the Uniform Lifetime Table.');
  if (by < 1951) notes.push('Born before 1951, your RMDs started under earlier rules (age 70 and a half or 72); the same tables apply now.');
  const tableName = first.table === 'joint' ? 'Joint and Last Survivor Table' : first.table === 'own' ? 'your own divisor' : 'Uniform Lifetime Table';
  if (!due) {
    notes.push(`No RMD is required for ${year}. Your first RMD is for ${startYear}, the year you reach ${appAge}, and can be taken as late as 1 April ${startYear + 1}.`);
    return {
      headline: { label: `RMD for ${year}`, amount: 0, display: { text: 'None required' } },
      currency: 'USD', gross: null,
      lines: [
        { id: 'startAge', label: 'RMDs start at age', amount: appAge, unit: 'years', kind: 'info' },
        { id: 'firstYear', label: 'First RMD year', amount: 0, text: String(startYear), kind: 'info' },
        { id: 'firstRmd', label: `Estimated first RMD (${startYear})`, amount: first.rmd, kind: 'info' },
        { id: 'divisor', label: `Divisor in ${startYear}`, amount: first.d, kind: 'info', text: String(first.d) },
      ],
      summary: `Born in ${by}, you do not need an RMD for ${year}. Your first is for ${startYear} (age ${appAge}); at ${+(rate * 100).toFixed(2)}% growth it would be about ${usd(first.rmd, 0)}.`,
      notes,
      table: { title: 'Projected RMDs', columns: ['Year', 'Age', 'Divisor', 'Balance 31 Dec before', 'RMD', '% of balance'], rows },
    };
  }
  if (year === startYear) notes.push(`${year} is your first RMD year: you can take it as late as 1 April ${year + 1}, but the ${year + 1} RMD is then also due by 31 December ${year + 1}.`);
  return {
    headline: { label: `RMD for ${year}`, amount: first.rmd },
    currency: 'USD',
    gross: null,
    lines: [
      { id: 'age', label: `Your age in ${year}`, amount: age, unit: 'years', kind: 'info' },
      { id: 'divisor', label: `Divisor (${tableName})`, amount: first.d, kind: 'info', text: String(first.d) },
      { id: 'share', label: 'Share of balance', amount: +(100 / first.d).toFixed(4), unit: '%', kind: 'info' },
      { id: 'monthly', label: 'Spread over 12 months', amount: first.rmd / 12, kind: 'info' },
      { id: 'startAge', label: 'RMDs started at age', amount: appAge || 0, unit: 'years', kind: 'info', ...(appAge ? {} : { text: 'Earlier rules' }) },
    ],
    summary: `Your ${year} RMD is ${usd(first.rmd)}: the ${usd(bal, 0)} balance divided by ${first.d} from the ${tableName} at age ${age}${first.table === 'joint' ? ` and spouse age ${year - sby}` : ''}. Take it by 31 December ${year}${year === startYear ? ` (or by 1 April ${year + 1} for your first one)` : ''}.`,
    notes,
    table: { title: `Projected RMDs at ${+(rate * 100).toFixed(2)}% a year`, columns: ['Year', 'Age', 'Divisor', 'Balance 31 Dec before', 'RMD', '% of balance'], rows },
  };
}
