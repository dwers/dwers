// Malaysia income tax and take-home pay calculator for the year of assessment 2027 (income earned in 2027), with YA 2026
// as an option. Rates, reliefs and rebates from LHDN (hasil.gov.my) and the Budget 2027 speech; EPF from KWSP's Third
// Schedule; SOCSO, EIS and LINDUNG 24 Jam from PERKESO. Sources opened 2026-12-31 / 2027-01-01. Pure ES module, no imports.

// [lower bound, cumulative tax at lower bound, rate]
export const MY_RATES = {
  2027: [[0, 0, 0], [5000, 0, 0.01], [20000, 150, 0.03], [35000, 600, 0.06], [50000, 1500, 0.11], [70000, 3700, 0.18],
    [100000, 9100, 0.24], [150000, 21100, 0.25], [400000, 83600, 0.26], [600000, 135600, 0.28], [1000000, 247600, 0.30]],
  2026: [[0, 0, 0], [5000, 0, 0.01], [20000, 150, 0.03], [35000, 600, 0.06], [50000, 1500, 0.11], [70000, 3700, 0.19],
    [100000, 9400, 0.25], [400000, 84400, 0.26], [600000, 136400, 0.28], [2000000, 528400, 0.30]],
};
export const MY_RELIEF = {
  individual: { 2027: 12000, 2026: 9000 },
  spouse: 4000, child: 2000, childHigher: 8000,
  epf: 4000, life: 3000, epfLife: 7000, socso: 350,
  rebate: 400, rebateLimit: 35000, nonResident: 0.30,
};
export const MY_SOCIAL = { ceiling: 6000, socsoEe: 0.005, socsoEr: 0.0175, socsoEr60: 0.0125, eis: 0.002, lindung: 0.0075 };

export function myTableTax(ci, ya) {
  const b = MY_RATES[ya] || MY_RATES[2027];
  let i = b.length - 1;
  while (i > 0 && ci <= b[i][0]) i--;
  const [lo, base, rate] = b[i];
  return { tax: Math.max(0, base + rate * (ci - lo)), rate };
}

// KWSP Third Schedule: RM20 bands up to RM5,000, RM100 bands to RM20,000 (amount = rate x top of band, rounded up to
// the next ringgit); above RM20,000 the exact percentage.
export function myEpfMonthly(wage, rate) {
  if (!(wage > 10) || !(rate > 0)) return 0;
  if (wage > 20000) return rate * wage;
  const top = wage <= 5000 ? Math.ceil(wage / 20 - 1e-9) * 20 : Math.ceil(wage / 100 - 1e-9) * 100;
  return Math.ceil(rate * top - 1e-9);
}

// PERKESO tables: contribution on the middle of each RM100 wage band, capped at the RM6,000 ceiling (RM5,950 assumed wage);
// amounts rounded up to 5 sen.
export function myPerkesoWage(wage) {
  if (!(wage > 0)) return 0;
  return Math.min(MY_SOCIAL.ceiling, Math.ceil(wage / 100 - 1e-9) * 100) - 50;
}
const sen5 = (x) => Math.ceil(x * 20 - 1e-9) / 20;

const fmt = (n) => new Intl.NumberFormat('en-MY', { style: 'currency', currency: 'MYR', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? 0 : Number(x));
const isBlank = (x) => x === '' || x === null || x === undefined || !Number.isFinite(Number(x));
const on = (x, d) => (x === undefined || x === null || x === '' ? d : x !== false && x !== 'false');
const count = (x) => Math.min(30, Math.max(0, Math.floor(num(x))));

export const META = {
  id: 'malaysia-income-tax-calculator',
  category: 'pay-and-salary',
  title: 'Malaysia Income Tax Calculator 2027 (YA 2027, EPF, SOCSO, EIS)',
  short: 'Malaysian income tax',
  country: 'MY',
  lang: 'en',
  currency: 'MYR',
  year: 'YA 2027',
  periods: ['year', 'month'],
  description: 'Work out Malaysian income tax and take-home pay for YA 2027 with the new Budget 2027 rates and RM12,000 relief, plus EPF, SOCSO and EIS. YA 2026 option.',
  checked: '2026-12-31',
  sources: [
    { label: 'LHDN: MTD (PCB) computerised calculation specification 2027 (YA 2027 rates, reliefs, rebates, worked example)', url: 'https://www.hasil.gov.my/wp-content/uploads/Spesifikasi-Kaedah-Pengiraan-Berkomputer-PCB-2027.pdf' },
    { label: 'LHDN: tax rates for resident individuals (YA 2023 to 2025 table, unchanged for YA 2026)', url: 'https://www.hasil.gov.my/en/individu/kadar-cukai/' },
    { label: 'LHDN: tax reliefs for individuals', url: 'https://www.hasil.gov.my/en/individual/individual-life-cycle/income-declaration/tax-reliefs/' },
    { label: 'LHDN: Form TP1 (1/2026) relief limits (EPF RM4,000, life insurance RM3,000, SOCSO/EIS RM350)', url: 'https://www.hasil.gov.my/wp-content/uploads/bi-tp1-form-2026-1.pdf' },
    { label: 'LHDN: rebates for chargeable income up to RM35,000', url: 'https://www.hasil.gov.my/en/individual/individual-life-cycle/income-declaration/rebates/' },
    { label: 'MOF: Budget 2027 speech (RM12,000 relief, 18% and 24% bands, 30% above RM1 million)', url: 'https://mof.gov.my/portal/images/2026/10/09/Budget-2027-Speech.pdf' },
    { label: 'KPMG: Malaysia Budget 2027 personal tax changes (YA 2027)', url: 'https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2026/11/fa26-282.pdf.coredownload.pdf' },
    { label: 'The Star: Dewan Rakyat passes Finance Bill 2026 (30 November 2026)', url: 'https://www.thestar.com.my/business/business-news/2026/11/30/dewan-rakyat-passes-finance-bill-2026' },
    { label: 'KWSP: employer mandatory contribution rates (from October 2025)', url: 'https://www.kwsp.gov.my/en/employer/responsibilities/mandatory-contribution' },
    { label: 'KWSP: contribution for non-Malaysian citizen employees (2% each from October 2025)', url: 'https://www.kwsp.gov.my/en/employer/responsibilities/non-malaysian-citizen-employees' },
    { label: 'KWSP: Third Schedule, rate of monthly contributions', url: 'https://www.kwsp.gov.my/documents/d/guest/jadual_ketiga_bi__new_2012-pdf?preview=' },
    { label: 'PERKESO: contribution rate and RM6,000 wage ceiling (from 1 October 2024)', url: 'https://www.perkeso.gov.my/en/contribution-rate/' },
    { label: 'PERKESO: employed workers (0.5% Act 4, 0.2% Act 800)', url: 'https://perkeso.gov.my/en/our-services/protection/pekerja-bermajikan.html' },
    { label: 'PERKESO: LINDUNG 24 Jam FAQ (0.75% employee, voluntary for locals from 8 July 2026)', url: 'https://www.perkeso.gov.my/images/lindung/lindung-24-jam/130826-FAQ%20_LINDUNG24Jam_EN_version.pdf' },
  ],
  assumptions: [
    'YA 2027 covers income earned from 1 January to 31 December 2027 and uses the Budget 2027 rates and RM12,000 individual relief, which LHDN has built into its 2027 PCB rules. YA 2026 uses the earlier table and RM9,000 relief.',
    'The salary is paid evenly over 12 months and is your only income. You are tax resident (in Malaysia 182 days or more) unless you pick non-resident.',
    'Reliefs included: individual, spouse with no income, children (RM2,000 each under 18, RM8,000 each aged 18 or over in diploma or degree study), EPF up to RM4,000, life insurance or takaful up to RM3,000 (RM7,000 together), and SOCSO, EIS and LINDUNG 24 Jam contributions up to RM350. Other reliefs (medical, lifestyle, education, parents) are not included.',
    'A rebate of RM400 applies if chargeable income is RM35,000 or less, plus RM400 for a spouse with no income. It cannot exceed the tax.',
    'EPF follows the KWSP Third Schedule: 11% under 60 for citizens and PRs, 0% for citizens aged 60 or over, 5.5% for PRs aged 60 or over, and 2% for non-Malaysians from October 2025. A rate you enter is applied as an exact percentage.',
    'SOCSO is 0.5% and EIS 0.2% of pay up to the RM6,000 ceiling, worked out on the middle of each RM100 wage band as in the PERKESO tables; neither applies from age 60 (EIS) or to the employee from age 60 (SOCSO), and the employee shares are not charged to non-Malaysians.',
    'LINDUNG 24 Jam is 0.75% of pay up to RM6,000 (RM44.65 a month at most). It is voluntary for Malaysians from 8 July 2026 but employees who did not opt out are enrolled, so it is on by default.',
    'Non-residents pay a flat 30% on employment income with no reliefs or rebate.',
  ],
  method: [
    'Monthly pay = salary / 12. EPF, SOCSO, EIS and LINDUNG 24 Jam are worked out on monthly pay and multiplied by 12.',
    'Chargeable income = salary - individual relief (RM12,000 for YA 2027, RM9,000 for YA 2026) - spouse and child reliefs - EPF and life insurance (up to RM4,000 + RM3,000) - SOCSO, EIS and LINDUNG (up to RM350).',
    'Tax for YA 2027: 0% to RM5,000, 1% to RM20,000, 3% to RM35,000, 6% to RM50,000, 11% to RM70,000, 18% to RM100,000, 24% to RM150,000, 25% to RM400,000, 26% to RM600,000, 28% to RM1 million and 30% above.',
    'Less the RM400 rebate (RM800 with a non-working spouse) when chargeable income is RM35,000 or less.',
    'Take-home pay = salary - income tax - EPF - SOCSO - EIS - LINDUNG 24 Jam.',
  ],
  faq: [
    { q: 'What changed for YA 2027?', a: 'Budget 2027 raised the individual relief from RM9,000 to RM12,000, the first rise since 2010, cut the 19% band (RM70,001 to RM100,000) to 18%, taxed RM100,001 to RM150,000 at 24%, and applied the 30% top rate from RM1 million instead of RM2 million.' },
    { q: 'How much can I earn before paying tax in Malaysia?', a: 'For YA 2027 a single employee with only the individual and EPF reliefs pays no tax on a salary up to about RM44,700 a year: reliefs of about RM16,350 come off first, the first RM5,000 of chargeable income is tax-free, and the RM400 rebate cancels the small tax above that.' },
    { q: 'How much EPF is taken from my salary?', a: 'Employees under 60 pay 11% and the employer adds 13% (12% when pay is above RM5,000 a month). Malaysians aged 60 or over pay nothing and the employer pays 4%. Non-Malaysians pay 2% each since October 2025.' },
    { q: 'What is the most I pay to SOCSO and EIS?', a: 'Both stop at the RM6,000 monthly ceiling: RM29.75 a month for SOCSO and RM11.90 for EIS. LINDUNG 24 Jam adds up to RM44.65 a month if you stay in it.' },
    { q: 'How are non-residents taxed?', a: 'If you are in Malaysia for less than 182 days in the year, employment income is taxed at a flat 30% with no personal reliefs or rebates.' },
  ],
  guide: 'Malaysia taxes resident individuals on chargeable income, which is what is left after personal reliefs. Each year of assessment (YA) matches a calendar year, so the salary you earn in 2027 falls in YA 2027. Budget 2027, passed in the Finance Bill 2026, brings the biggest change in years: the individual relief rises to RM12,000 and the rates for RM70,001 to RM150,000 fall by one point, while income above RM1 million is now taxed at 30%. LHDN has already built these figures into its 2027 monthly tax deduction (PCB) rules.\n\nThe main reliefs for employees are the individual relief, RM4,000 for a spouse with no income, RM2,000 for each child under 18 (RM8,000 for one in diploma or degree study), up to RM4,000 for EPF, up to RM3,000 for life insurance or takaful, and up to RM350 for SOCSO and EIS. If chargeable income is RM35,000 or less, a RM400 rebate comes off the tax.\n\nFrom your salary your employer also takes EPF, normally 11%, plus SOCSO at 0.5% and EIS at 0.2% of pay up to RM6,000 a month. LINDUNG 24 Jam, a newer PERKESO cover for accidents outside work, costs 0.75% and became voluntary for Malaysians in July 2026; untick it if you opted out.\n\nPick YA 2026 to see last year\'s rules, or non-resident if you spend fewer than 182 days in Malaysia, in which case a flat 30% applies and EPF is 2%. Figures are estimates for a full year of regular salary; bonuses, benefits in kind and other reliefs change the result.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 72000, min: 0, step: 1000, main: true },
  { id: 'ya', label: 'Year of assessment', type: 'select', default: '2027', options: [{ value: '2027', label: 'YA 2027 (Budget 2027 rates)' }, { value: '2026', label: 'YA 2026' }] },
  { id: 'status', label: 'Residency', type: 'select', default: 'citizen', options: [{ value: 'citizen', label: 'Malaysian citizen' }, { value: 'pr', label: 'Permanent resident' }, { value: 'foreign', label: 'Foreign employee, tax resident' }, { value: 'nonres', label: 'Non-resident (under 182 days)' }] },
  { id: 'age', label: 'Age', type: 'select', default: 'under60', options: [{ value: 'under60', label: 'Under 60' }, { value: '60plus', label: '60 or over' }] },
  { id: 'spouse', label: 'Spouse with no income', type: 'checkbox', default: false, help: 'Claims the RM4,000 spouse relief (joint assessment).' },
  { id: 'kids', label: 'Children under 18', type: 'number', default: 0, min: 0, max: 30, step: 1 },
  { id: 'kidsHigher', label: 'Children 18+ in diploma or degree study', type: 'number', default: 0, min: 0, max: 30, step: 1, advanced: true },
  { id: 'epfRate', label: 'Your EPF rate', type: 'percent', default: 11, min: 0, max: 100, step: 0.5, blank: true, advanced: true, help: 'Leave blank for the statutory rate. Enter a higher rate if you chose to pay more.' },
  { id: 'life', label: 'Life insurance or takaful premiums per year', type: 'money', default: 0, min: 0, step: 100, advanced: true },
  { id: 'perkeso', label: 'Pay SOCSO and EIS', type: 'checkbox', default: true, advanced: true },
  { id: 'lindung', label: 'LINDUNG 24 Jam (0.75%)', type: 'checkbox', default: true, advanced: true, help: 'Voluntary for Malaysians since July 2026. Untick if you opted out.' },
];

export function calculate(v) {
  const gross = Math.max(0, num(v.salary));
  if (!(gross > 0)) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in ringgit to see your tax and take-home pay.', notes: [] };
  }
  const notes = [];
  const ya = String(v.ya) === '2026' ? 2026 : 2027;
  const status = ['citizen', 'pr', 'foreign', 'nonres'].includes(v.status) ? v.status : 'citizen';
  const senior = v.age === '60plus';
  const local = status === 'citizen' || status === 'pr';
  const w = gross / 12;

  // EPF
  const statRate = !local ? 0.02 : senior ? (status === 'pr' ? 0.055 : 0) : 0.11;
  const custom = !isBlank(v.epfRate);
  const eeRate = custom ? Math.min(100, Math.max(0, num(v.epfRate))) / 100 : statRate;
  const epfM = custom ? (eeRate > 0 ? Math.ceil(eeRate * w - 1e-9) : 0) : (local ? myEpfMonthly(w, eeRate) : Math.ceil(eeRate * w - 1e-9));
  const epf = 12 * epfM;
  const erRate = !local ? 0.02 : senior ? (status === 'pr' ? (w <= 5000 ? 0.065 : 0.06) : 0.04) : (w <= 5000 ? 0.13 : 0.12);
  const epfEr = 12 * (local ? myEpfMonthly(w, erRate) : Math.ceil(erRate * w - 1e-9));

  // PERKESO
  const aw = myPerkesoWage(w);
  const perkesoOn = on(v.perkeso, true) && local;
  const socso = perkesoOn && !senior ? 12 * sen5(MY_SOCIAL.socsoEe * aw) : 0;
  const eis = perkesoOn && !senior ? 12 * sen5(MY_SOCIAL.eis * aw) : 0;
  const lindung = on(v.lindung, true) ? 12 * sen5(MY_SOCIAL.lindung * aw) : 0;
  const socsoEr = on(v.perkeso, true) ? 12 * sen5((senior || !local ? MY_SOCIAL.socsoEr60 : MY_SOCIAL.socsoEr) * aw) : 0;
  const eisEr = perkesoOn && !senior ? 12 * sen5(MY_SOCIAL.eis * aw) : 0;
  const social = socso + eis + lindung;

  // Tax
  const R = MY_RELIEF;
  const life = Math.max(0, num(v.life));
  const kids = count(v.kids), kidsHigher = count(v.kidsHigher);
  const spouse = on(v.spouse, false);
  let tax = 0, rate = 0, ci = gross, relief = 0, rebate = 0, taxBefore = 0;
  if (status === 'nonres') {
    tax = R.nonResident * gross; rate = R.nonResident; taxBefore = tax;
    notes.push('Non-residents pay a flat 30% on employment income and get no personal reliefs or rebate.');
  } else {
    const epfRelief = Math.min(epf, R.epf);
    const lifeRelief = Math.min(life, R.life, R.epfLife - epfRelief);
    relief = R.individual[ya] + (spouse ? R.spouse : 0) + kids * R.child + kidsHigher * R.childHigher + epfRelief + lifeRelief + Math.min(social, R.socso);
    ci = Math.max(0, gross - relief);
    const t = myTableTax(ci, ya); taxBefore = t.tax; rate = t.rate;
    if (ci <= R.rebateLimit) rebate = Math.min(taxBefore, R.rebate + (spouse ? R.rebate : 0));
    tax = taxBefore - rebate;
    if (tax === 0) notes.push(`You pay no income tax: after reliefs your chargeable income is ${fmt(ci)}${rebate > 0 ? ', and the RM400 rebate covers the tax on it' : ''}.`);
  }
  const net = gross - tax - epf - social;
  const lines = [
    { id: 'income_tax', label: `Income tax (${ya === 2027 ? 'YA 2027' : 'YA 2026'})`, amount: tax, kind: 'tax' },
    { id: 'epf', label: `EPF (${+(eeRate * 100).toFixed(2)}%)`, amount: epf, kind: 'pension' },
    { id: 'socso', label: 'SOCSO (0.5%)', amount: socso, kind: 'social' },
    { id: 'eis', label: 'EIS (0.2%)', amount: eis, kind: 'social' },
  ];
  if (lindung > 0) lines.push({ id: 'lindung', label: 'LINDUNG 24 Jam (0.75%)', amount: lindung, kind: 'social' });
  if (status !== 'nonres') {
    lines.push({ id: 'reliefs', label: 'Reliefs claimed', amount: relief, kind: 'info' });
    lines.push({ id: 'chargeable', label: 'Chargeable income', amount: ci, kind: 'info' });
    if (rebate > 0) lines.push({ id: 'rebate', label: 'Tax rebate used', amount: rebate, kind: 'info' });
  }
  lines.push({ id: 'employer_cost', label: 'Employer cost (salary + employer EPF, SOCSO, EIS)', amount: gross + epfEr + socsoEr + eisEr, kind: 'info' });
  if (custom && eeRate !== statRate) notes.push(`EPF is worked out at the ${+(eeRate * 100).toFixed(2)}% rate you entered; the statutory rate for you is ${+(statRate * 100).toFixed(1)}%. Only RM4,000 a year of EPF is tax relief.`);
  if (status === 'foreign' || status === 'nonres') notes.push('Non-Malaysian employees pay 2% EPF since October 2025; SOCSO and EIS employee shares do not apply.');
  if (ya === 2026) notes.push('YA 2026 figures are for income earned in 2026. Pick YA 2027 for salary earned in 2027.');
  const eff = (tax + social) / gross;
  return {
    headline: { label: 'Take-home pay', amount: net },
    gross,
    lines,
    marginalRate: tax > 0 ? rate : 0,
    effectiveRate: eff,
    summary: `You keep ${fmt(net)} a year (${fmt(net / 12)} a month); ${fmt(tax)} goes to income tax for ${ya === 2027 ? 'YA 2027' : 'YA 2026'} and ${fmt(epf + social)} to EPF, SOCSO and EIS.`,
    notes,
  };
}
