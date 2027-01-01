// UAE salary calculator: take-home pay in the United Arab Emirates (2027).
// No personal income tax on salaries. UAE nationals pay an employee pension contribution to GPSSA
// (Federal Decree-Law 57 of 2023 for people first insured on/after 31 October 2023, Federal Law 7 of 1999 before that)
// or, in Abu Dhabi emirate, to the Abu Dhabi Pension Fund (ADPF). Expats pay no contribution.
// Optional end-of-service gratuity estimate under Article 51 of Federal Decree-Law 33 of 2021.
// Pure ES module, no imports. Sources in META.sources (opened 2026-12-31 / 2027-01-01).

// Employee / employer rates and monthly contribution-salary limits (AED).
// min = lowest contribution salary used, max = cap. employerLow applies when the contribution salary is below govSupportBelow.
export const UAE_SCHEMES = {
  private: {
    new: { employee: 0.11, min: 3000, max: 70000, employer: 0.15, employerLow: 0.125, govSupport: 0.025, govSupportBelow: 20000 },
    old: { employee: 0.05, min: 1000, max: 50000, employer: 0.125, employerLow: 0.125, govSupport: 0.025, govSupportBelow: Infinity },
  },
  government: {
    new: { employee: 0.11, min: 0, max: 100000, employer: 0.15, employerLow: 0.15, govSupport: 0, govSupportBelow: 0 },
    old: { employee: 0.05, min: 0, max: 300000, employer: 0.15, employerLow: 0.15, govSupport: 0, govSupportBelow: 0 },
  },
  abudhabi: {
    new: { employee: 0.11, min: 0, max: 150000, employer: 0.15, employerLow: 0.15, govSupport: 0, govSupportBelow: 0 },
    old: { employee: 0.05, min: 0, max: 150000, employer: 0.15, employerLow: 0.15, govSupport: 0, govSupportBelow: 0 },
  },
};

// End-of-service gratuity (Article 51, Federal Decree-Law 33 of 2021): 21 days' basic wage per year for the first
// five years, 30 days per year after that, part years pro rata, nothing under one year, capped at two years' wage.
// Daily wage = monthly basic / 30 (the usual convention; the law's text does not give the divisor).
export function uaeGratuity(basicMonthly, years) {
  const b = Math.max(0, Number(basicMonthly) || 0);
  const y = Math.max(0, Number(years) || 0);
  if (b <= 0 || y < 1) return { days: 0, amount: 0, capped: false };
  const days = 21 * Math.min(y, 5) + 30 * Math.max(0, y - 5);
  const raw = (b / 30) * days;
  const cap = b * 24;
  return { days, amount: Math.min(raw, cap), capped: raw > cap };
}

const fmt = (n) => new Intl.NumberFormat('en-AE', { style: 'currency', currency: 'AED', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? 0 : Number(x));
const pct = (x) => `${+(x * 100).toFixed(2)}%`;

export const META = {
  id: 'uae-salary-calculator',
  category: 'pay-and-salary',
  title: 'UAE Salary Calculator 2027 (Take-Home Pay)',
  short: 'UAE take-home pay',
  country: 'AE',
  lang: 'en',
  currency: 'AED',
  year: '2027',
  periods: ['year', 'month'],
  description: 'Work out UAE take-home pay for 2027: no income tax on salaries, GPSSA or Abu Dhabi pension for UAE nationals, and an end-of-service gratuity estimate.',
  checked: '2026-12-31',
  sources: [
    { label: 'UAE Government portal (u.ae): Taxation – "The UAE does not levy income tax on individuals"', url: 'https://u.ae/en/information-and-services/finance-and-investment/taxation' },
    { label: 'UAE Ministry of Finance: personal income from employment is outside the scope of Corporate Tax', url: 'https://mof.gov.ae/en/news/ministry-of-finance-announces-issuance-of-uae-cabinet-decision-on-treatment-of-natural-persons-undertaking-a-business-or-business-activity/' },
    { label: 'GPSSA: Most prominent features of Federal Law No. 57 of 2023 (11% / 15%, caps AED 70,000 private and AED 100,000 government)', url: 'https://www.gpssa.gov.ae/pages/en/media-center/news/gpssa-reviews-most-prominent-features-federal-law-no-57-2023' },
    { label: 'GPSSA: FAQ (1999 law: 5% insured, 12.5% + 2.5% private, caps AED 50,000 / 300,000, private minimum AED 1,000)', url: 'https://gpssa.gov.ae/pages/en/help/faq' },
    { label: 'GPSSA: Distribution of contributions due from insured individuals', url: 'https://gpssa.gov.ae/pages/en/help/faq/what-distribution-contributions-due-insured-individuals' },
    { label: 'GPSSA: GCC insurance protection extension (GCC nationals stay in their home scheme)', url: 'https://www.gpssa.gov.ae/pages/en/services/gcc-overview' },
    { label: 'Zawya (WAM report of GPSSA guidance): private-sector contribution salary minimum AED 3,000 and maximum AED 70,000 under Law 57 of 2023', url: 'https://www.zawya.com/en/legal/regulations/uae-gpssa-explains-rules-for-calculating-contributions-following-applicable-law-f3015kwe' },
    { label: 'Abu Dhabi Pension Fund: Guide for Entities (11% / 15% for new members from 1 December 2023, 5% for in-service members, cap AED 150,000)', url: 'https://www.pension.gov.ae/Publications/Guide%20for%20Entities.pdf' },
    { label: 'Abu Dhabi Media Office: Abu Dhabi Pension Fund amends retirement law', url: 'https://www.mediaoffice.abudhabi/en/government-affairs/abu-dhabi-pension-fund-amends-retirement-law-and-introduces-new-benefits/' },
    { label: 'UAE Government portal: End of service benefits for employees in the private sector (Article 51, Decree-Law 33 of 2021)', url: 'https://beta.government.ae/information-and-services/jobs/end-of-service-benefits-for-employees-in-the-private-sector' },
    { label: 'Khaleej Times: UAE gratuity calculator and worked examples (daily wage = basic / 30)', url: 'https://www.khaleejtimes.com/uae/jobs/gratuity-calculator' },
  ],
  assumptions: [
    'There is no personal income tax on salaries in the UAE, so the only employee deduction is the pension contribution for UAE nationals.',
    'GCC nationals working in the UAE pay into their home country\'s scheme at that scheme\'s rate and cap; this calculator offers only "UAE national" and "Expat", so GCC nationals should not use the UAE national option.',
    'UAE nationals first insured on or after 31 October 2023 (1 December 2023 for the Abu Dhabi Pension Fund) pay 11%; people insured before then pay 5%.',
    'The contribution salary is your monthly gross pay unless you enter a different figure. In the private sector it is the contract salary; in government it is basic salary plus set allowances, so enter it if it differs.',
    'Contributions are worked out on the contribution salary held between the scheme\'s minimum and maximum. Private-sector contribution salaries are fixed each January, so the monthly figure is taken as the same all year.',
    'The Abu Dhabi Pension Fund cap of AED 150,000 comes from the Fund\'s own guide; a press report gave AED 100,000 for new entrants. The Fund\'s employer rate for in-service members is shown as 15%, as the guide\'s wording is unclear.',
    'The gratuity estimate uses monthly basic salary / 30 as the daily wage, assumes an unlimited or ended contract with no unpaid leave, and applies to private-sector employees under the Labour Law.',
  ],
  method: [
    'Income tax on salary is zero: the UAE does not levy income tax on individuals.',
    'UAE nationals: contribution salary (monthly) is held between the scheme\'s minimum and cap, then multiplied by the employee rate (11% new law, 5% old law) and by 12.',
    'GPSSA caps: private sector AED 70,000 a month (AED 50,000 old law, minimum AED 3,000 new law and AED 1,000 old law); government AED 100,000 (AED 300,000 old law). Abu Dhabi Pension Fund: AED 150,000.',
    'Employer cost adds the employer share: 15% (12.5% plus 2.5% paid by the government for private-sector salaries below AED 20,000, and 12.5% plus 2.5% for all private-sector old-law members).',
    'Expats (non-GCC) pay no pension contribution, so take-home pay equals gross pay.',
    'Gratuity = basic / 30 x (21 days for each of the first five years + 30 days for each later year), nothing under one year, capped at 24 months of basic salary.',
  ],
  faq: [
    { q: 'Is there income tax on salaries in the UAE?', a: 'No. The UAE does not levy income tax on individuals, and the Ministry of Finance confirms that personal income from employment is outside Corporate Tax. Your gross salary is taxed at 0%.' },
    { q: 'How much pension do UAE nationals pay?', a: 'Emiratis first insured on or after 31 October 2023 pay 11% of their contribution salary to GPSSA (or the Abu Dhabi Pension Fund), up to AED 70,000 a month in the private sector. Those insured earlier keep the 5% rate.' },
    { q: 'Do expats pay social security in the UAE?', a: 'No. GPSSA and the Abu Dhabi Pension Fund cover UAE nationals only. Expats in the private sector get an end-of-service gratuity from their employer instead.' },
    { q: 'What about GCC nationals?', a: 'Citizens of Saudi Arabia, Kuwait, Bahrain, Oman and Qatar working in the UAE stay in their home country\'s pension scheme, paid through GPSSA, at their home scheme\'s rates. This calculator does not include those rates.' },
    { q: 'How is gratuity worked out?', a: '21 days of basic pay for each of the first five years and 30 days for each year after, pro rata for part years, once you have one year of service, up to two years\' pay. With AED 12,000 basic and 8 years it is AED 78,000.' },
  ],
  guide: 'Salaries in the UAE are free of income tax. The federal government portal states plainly that the UAE does not levy income tax on individuals, and the Corporate Tax rules leave employment income out of scope. For most expats take-home pay is therefore the same as gross pay.\n\nUAE nationals pay a monthly pension contribution. Under Federal Decree-Law 57 of 2023, Emiratis who were first insured on or after 31 October 2023 pay 11% of their contribution salary and the employer pays 15% (in the private sector the government pays 2.5% of that when the contribution salary is below AED 20,000). The private-sector contribution salary is at least AED 3,000 and at most AED 70,000 a month; in government it is capped at AED 100,000. Emiratis insured before that date stay on the 1999 law at 5%, with caps of AED 50,000 (private) and AED 300,000 (government). Abu Dhabi emirate has its own fund, the Abu Dhabi Pension Fund, with the same 11% and 5% employee rates.\n\nGCC nationals working in the UAE remain in their own country\'s scheme at its rates, so pick the expat option only for non-GCC workers and check your home scheme.\n\nPrivate-sector employees also earn an end-of-service gratuity under Article 51 of the Labour Law: 21 days of basic salary for each of the first five years and 30 days for each later year, with no gratuity under one year and a cap of two years\' pay. Enter your basic salary and years of service under More options to see an estimate.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 180000, min: 0, step: 1000, main: true },
  { id: 'nationality', label: 'Nationality', type: 'select', default: 'expat', options: [{ value: 'expat', label: 'Expat / non-GCC' }, { value: 'uae', label: 'UAE national' }] },
  { id: 'scheme', label: 'Where you work (UAE nationals)', type: 'select', default: 'private', options: [{ value: 'private', label: 'Private sector (GPSSA)' }, { value: 'government', label: 'Federal or local government (GPSSA)' }, { value: 'abudhabi', label: 'Abu Dhabi emirate (Abu Dhabi Pension Fund)' }] },
  { id: 'joined', label: 'First insured (UAE nationals)', type: 'select', default: 'new', options: [{ value: 'new', label: 'On or after 31 Oct 2023 (11%)' }, { value: 'old', label: 'Before 31 Oct 2023 (5%)' }] },
  { id: 'contribSalary', label: 'Contribution salary per month', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'Leave empty to use your gross pay / 12.' },
  { id: 'basic', label: 'Basic salary per month (for gratuity)', type: 'money', default: 0, min: 0, step: 500, advanced: true },
  { id: 'years', label: 'Years of service (for gratuity)', type: 'number', default: 0, min: 0, max: 60, step: 0.5, advanced: true, blank: true },
];

export function calculate(v) {
  const gross = Math.max(0, num(v.salary));
  if (!(gross > 0)) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in AED to see your take-home pay.', notes: [] };
  }
  const uae = v.nationality === 'uae';
  const schemeKey = UAE_SCHEMES[v.scheme] ? v.scheme : 'private';
  const joined = v.joined === 'old' ? 'old' : 'new';
  const s = UAE_SCHEMES[schemeKey][joined];
  const monthly = gross / 12;
  const cs = num(v.contribSalary) > 0 ? num(v.contribSalary) : monthly;
  const lines = [{ id: 'income_tax', label: 'Income tax (none in the UAE)', amount: 0, kind: 'tax' }];
  const notes = [];
  let pension = 0, employer = 0, marginal = 0, base = 0;
  if (uae) {
    base = Math.min(Math.max(cs, s.min), s.max);
    pension = base * s.employee * 12;
    const low = base < s.govSupportBelow;
    employer = base * (low ? s.employerLow : s.employer) * 12;
    const gov = low ? base * s.govSupport * 12 : 0;
    const schemeName = schemeKey === 'abudhabi' ? 'Abu Dhabi Pension Fund' : 'GPSSA';
    lines.push({ id: 'pension', label: `Pension contribution (${schemeName}, ${pct(s.employee)})`, amount: pension, kind: 'pension' });
    lines.push({ id: 'contrib_salary', label: 'Contribution salary used (yearly)', amount: base * 12, kind: 'info' });
    lines.push({ id: 'employer_pension', label: `Employer pension share (${pct(low ? s.employerLow : s.employer)})`, amount: employer, kind: 'info' });
    if (gov > 0) lines.push({ id: 'gov_support', label: 'Government pension support (2.5%)', amount: gov, kind: 'info' });
    marginal = num(v.contribSalary) > 0 ? 0 : (monthly >= s.min && monthly < s.max ? s.employee : 0);
    if (cs > s.max) notes.push(`Contributions stop at the cap of ${fmt(s.max)} a month of contribution salary.`);
    if (cs < s.min) notes.push(`Your contribution salary is below the minimum of ${fmt(s.min)} a month, so contributions are worked out on the minimum.`);
    if (schemeKey === 'private') notes.push('Private-sector contribution salaries are set from the January salary each year (or the joining-month salary for new joiners).');
  } else {
    lines.push({ id: 'pension', label: 'Pension contribution (none for expats)', amount: 0, kind: 'pension' });
    notes.push('GCC nationals pay into their home country\'s scheme at its own rate; this option is for non-GCC expats.');
  }
  const net = gross - pension;
  lines.push({ id: 'employer_cost', label: 'Employer cost (salary + employer pension)', amount: gross + employer, kind: 'info' });
  const basic = num(v.basic), years = num(v.years);
  if (basic > 0 && years > 0) {
    const g = uaeGratuity(basic, years);
    if (years < 1) notes.push('No end-of-service gratuity is due before one year of continuous service.');
    else {
      lines.push({ id: 'gratuity', label: `End-of-service gratuity estimate (${+g.days.toFixed(2)} days)`, amount: g.amount, kind: 'info' });
      if (g.capped) notes.push('The gratuity is capped at two years\' basic pay.');
      if (uae) notes.push('UAE nationals registered with a pension fund may get pension-law end-of-service benefits instead of the Labour Law gratuity; check with GPSSA or your fund.');
    }
  }
  const eff = gross > 0 ? pension / gross : 0;
  return {
    headline: { label: 'Take-home pay', amount: net },
    gross,
    lines,
    marginalRate: marginal,
    effectiveRate: eff,
    summary: uae
      ? `You keep ${fmt(net)} a year (${fmt(net / 12)} a month); there is no income tax and ${fmt(pension)} goes to your pension.`
      : `You keep all ${fmt(net)} a year (${fmt(net / 12)} a month): there is no income tax on salaries in the UAE and no pension contribution for expats.`,
    notes,
  };
}
