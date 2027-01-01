// Bahrain salary calculator: take-home pay in Bahrain for 2027.
// No personal income tax. The Social Insurance Organization (SIO) deducts, on the monthly wage up to BHD 4,000:
// Bahrainis 7% pension (Law No. 14 of 2022) + 1% unemployment insurance; expats 1% unemployment insurance.
// Employer shares for 2027: private-sector pension 16% (rising 1 point each January to 17% in 2028), government 17%,
// work injury 3%; for expats also the end-of-service contribution (4.2% / 8.4%) the SIO has collected since March 2024.
// Pure ES module, no imports.

export const SIO = {
  wageMax: 4000, // BHD a month
  employee: { pension: 0.07, unemployment: 0.01 },
  employerPension: { private: 0.16, government: 0.17 }, // 2027
  injury: 0.03,      // employer, private sector
  eos: { first3: 0.042, after3: 0.084 }, // employer, expats, end-of-service (from 1 March 2024)
};

const fmt = (n) => new Intl.NumberFormat('en-BH', { style: 'currency', currency: 'BHD', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? 0 : Number(x));
const pct = (x) => `${+(x * 100).toFixed(2)}%`;

export const META = {
  id: 'bahrain-salary-calculator',
  category: 'pay-and-salary',
  title: 'Bahrain Salary Calculator 2027 (Take-Home Pay After SIO)',
  short: 'Bahrain take-home pay',
  country: 'BH',
  lang: 'en',
  currency: 'BHD',
  year: '2027',
  periods: ['year', 'month'],
  description: 'Work out Bahrain take-home pay for 2027: no income tax, SIO pension and unemployment insurance for Bahrainis, 1% unemployment insurance for expats.',
  checked: '2026-12-31',
  sources: [
    { label: 'Bahrain Legislation and Legal Opinion Commission: Law No. 14 of 2022 amending the Social Insurance Law (insured 7%, employer 17%, employer transitional rate 11% rising 1 point a year)', url: 'https://www.lloc.gov.bh/FullEn/K1422.docx' },
    { label: 'GPSSA (UAE) report of the SIO announcement: government employer 17% from May 2022, employee 7% from January 2023; private employer rising each January to 2028', url: 'https://www.gpssa.gov.ae/pages/en/media-center/news/kingdom-bahrain-announces-increase-contribution-rate-insured-individuals' },
    { label: 'Oracle HCM: Social insurance for Bahrain citizens in the private sector (employer 16% and employee 7% from 1 January 2027)', url: 'https://docs.oracle.com/en/cloud/saas/readiness/hcm/24b/payr-24b/24B-payroll-wn-f33023.htm' },
    { label: 'News of Bahrain (SIO legal affairs): employer contributions 17% in 2025, 18% in 2026, 20% by 2028; employee fixed at 7%', url: 'https://www.newsofbahrain.com/en/article/bahrain-to-gradually-raise-employer-insurance-contributions-wk_post-118098' },
    { label: 'ISSA country profile: Bahrain (pension 7% insured, max BHD 4,000; work injury 3% employer; unemployment 1% + 1%, any nationality)', url: 'https://www.issa.int/sites/default/files/documents/2025-10/The%20Kingdom%20of%20Bahrain_0.pdf' },
    { label: 'PwC Worldwide Tax Summaries: Bahrain other taxes (SIO 26% for locals: 18% employer, 8% employee; 4% for expats: 3% employer, 1% employee)', url: 'https://taxsummaries.pwc.com/bahrain/individual/other-taxes' },
    { label: 'PwC Worldwide Tax Summaries: Bahrain – no personal income tax regime', url: 'https://taxsummaries.pwc.com/bahrain/individual/taxes-on-personal-income' },
    { label: 'Lockton: Bahrain social insurance pension reforms (contributions on salary up to BHD 4,000 a month)', url: 'https://global.lockton.com/us/en/news-insights/bahrain-introduces-social-insurance-pension-reforms' },
    { label: 'EY: Bahrain moves to monthly wage-based social insurance contributions from 1 January 2027 (Ministerial Resolution No. 41 of 2026)', url: 'https://taxnews.ey.com/news/2026-2735-bahrain-introduces-monthly-wage-based-social-insurance-contributions-effective-1-january-2027' },
    { label: 'AAP Tax Law: Bahrain SIO for expats (1% unemployment, 3% injury, end-of-service 4.2% / 8.4% via SIO from March 2024)', url: 'https://www.aaptaxlaw.com/bahrain/social-insurance-sio.html' },
  ],
  assumptions: [
    'Bahrain has no personal income tax, so income tax on salary is zero for Bahrainis and expats.',
    'Bahraini employees pay 7% of their monthly wage for pension and 1% for unemployment insurance; expats pay 1% for unemployment insurance. All are worked out on the wage up to BHD 4,000 a month.',
    'The wage is your gross pay / 12 unless you enter the SIO wage (basic plus the allowances SIO counts) under More options. From 1 January 2027 SIO uses each month\'s actual wage instead of the January wage, so a pay rise counts from the month it starts.',
    'The 2027 employer pension rate for Bahrainis in the private sector is 16% (Law No. 14 of 2022 raises it by one point each January to 17% in 2028); in government it is 17%. Employers also pay 3% work injury insurance in the private sector.',
    'The employer\'s 1% unemployment share is not added to the employer cost, because SIO and PwC figures for what employers pay (18% for Bahrainis in 2026, 3% for expats) leave it out; ISSA says the Labour Fund pays it for the private sector.',
    'For expats, employers have paid the end-of-service benefit through SIO since 1 March 2024: 4.2% of the wage a month for the first three years of service and 8.4% after that. It is shown as part of the employer cost, not deducted from pay.',
    'GCC nationals working in Bahrain pay their home country\'s scheme rate; enter it under More options. It is applied to the wage without a cap.',
  ],
  method: [
    'Income tax on salary is zero.',
    'Insurable wage = monthly wage, capped at BHD 4,000.',
    'Bahrainis: pension 7% + unemployment insurance 1% = 8% of the insurable wage, x 12.',
    'Expats: unemployment insurance 1% of the insurable wage, x 12.',
    'Employer cost adds pension 16% (private) or 17% (government) and 3% work injury for Bahrainis; 3% work injury and the 4.2% or 8.4% end-of-service contribution for expats.',
    'Take-home pay = gross salary minus the employee SIO deductions.',
  ],
  faq: [
    { q: 'Is there income tax on salaries in Bahrain?', a: 'No. Bahrain has no personal income tax, so salaries are not taxed for Bahrainis or expats. Only social insurance is deducted.' },
    { q: 'How much SIO is deducted from a Bahraini salary?', a: '8% of the monthly wage up to BHD 4,000: 7% for the pension and 1% for unemployment insurance. The most that can be deducted is BHD 320 a month.' },
    { q: 'Do expats pay social insurance in Bahrain?', a: 'Yes, but only 1% of the wage (up to BHD 4,000 a month) for unemployment insurance. The employer pays 3% work injury insurance and the end-of-service contribution.' },
    { q: 'What is the employer pension rate in 2027?', a: 'For Bahrainis in the private sector it is 16% in 2027, rising to 17% in January 2028; in government it is 17%. The employee rate stays at 7%.' },
    { q: 'How is end-of-service paid for expats now?', a: 'Since March 2024 employers pay it monthly to SIO (4.2% of the wage for the first three years, 8.4% after) and SIO pays the benefit when you leave: half a month per year for the first three years and a month per year after.' },
  ],
  guide: 'Bahrain does not levy personal income tax, so salaries are paid without tax for both Bahrainis and expats. The only deductions are social insurance contributions collected by the Social Insurance Organization (SIO).\n\nBahraini employees pay 7% of their monthly wage into the pension scheme and 1% into unemployment insurance, 8% in all, on a wage of up to BHD 4,000 a month. Law No. 14 of 2022 set the employee rate at 7% from January 2023 and the employer pension rate at 17%; in the private sector the employer rate rises one point each January, so it is 16% in 2027 and reaches 17% in 2028. Private employers also pay 3% for work injury insurance, so an employer pays about 19% on top of a Bahraini\'s wage in 2027.\n\nExpats pay only the 1% unemployment insurance, on the same BHD 4,000 cap. Their employers pay 3% work injury insurance and, since March 2024, a monthly end-of-service contribution to SIO of 4.2% of the wage for the first three years and 8.4% after that. SIO then pays the end-of-service benefit when the job ends. GCC nationals working in Bahrain pay their home country\'s rate instead.\n\nFrom 1 January 2027 SIO works contributions out on each month\'s actual wage rather than fixing the wage each January, so a pay rise changes your deduction from the month it starts. If your SIO wage differs from gross pay / 12, enter it under More options.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 12000, min: 0, step: 100, main: true },
  { id: 'nationality', label: 'Nationality', type: 'select', default: 'expat', options: [{ value: 'expat', label: 'Expat / non-GCC' }, { value: 'bahraini', label: 'Bahraini national' }, { value: 'gcc', label: 'Other GCC national' }] },
  { id: 'sector', label: 'Where you work', type: 'select', default: 'private', options: [{ value: 'private', label: 'Private sector' }, { value: 'government', label: 'Government' }] },
  { id: 'contribWage', label: 'SIO wage per month', type: 'money', default: 0, min: 0, step: 50, advanced: true, help: 'The wage SIO counts. Leave empty to use gross pay / 12.' },
  { id: 'gccRate', label: 'Home scheme employee rate (GCC nationals)', type: 'percent', default: 0, min: 0, max: 30, step: 0.25, advanced: true, help: 'Only for citizens of other GCC states: the employee rate of your home pension scheme.' },
  { id: 'years', label: 'Years with this employer (expats)', type: 'number', default: 0, min: 0, max: 60, step: 0.5, advanced: true, blank: true, help: 'Sets the employer end-of-service rate: 4.2% for the first 3 years, 8.4% after.' },
];

export function calculate(v) {
  const gross = Math.max(0, num(v.salary));
  if (!(gross > 0)) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in BHD to see your take-home pay.', notes: [] };
  }
  const nat = ['bahraini', 'gcc'].includes(v.nationality) ? v.nationality : 'expat';
  const gov = v.sector === 'government';
  const entered = num(v.contribWage) > 0;
  const w = entered ? num(v.contribWage) : gross / 12;
  const base = Math.min(w, SIO.wageMax);
  const lines = [{ id: 'income_tax', label: 'Income tax (none in Bahrain)', amount: 0, kind: 'tax' }];
  const notes = [];
  let employee = 0, employer = 0, marginal = 0;
  const unemp = base * SIO.employee.unemployment * 12;
  if (nat === 'bahraini') {
    const pension = base * SIO.employee.pension * 12;
    employee = pension + unemp;
    const erRate = gov ? SIO.employerPension.government : SIO.employerPension.private;
    const erPension = base * erRate * 12;
    const injury = gov ? 0 : base * SIO.injury * 12;
    employer = erPension + injury;
    lines.push({ id: 'pension', label: 'SIO pension (7%)', amount: pension, kind: 'pension' });
    lines.push({ id: 'unemployment', label: 'Unemployment insurance (1%)', amount: unemp, kind: 'social' });
    lines.push({ id: 'insurable_wage', label: 'Insurable wage used (yearly)', amount: base * 12, kind: 'info' });
    lines.push({ id: 'employer_pension', label: `Employer pension share (${pct(erRate)})`, amount: erPension, kind: 'info' });
    if (!gov) lines.push({ id: 'employer_injury', label: 'Employer work injury insurance (3%)', amount: injury, kind: 'info' });
    marginal = !entered && w < SIO.wageMax ? SIO.employee.pension + SIO.employee.unemployment : 0;
    if (!gov) notes.push('The private-sector employer pension rate rises to 17% in January 2028; the employee rate stays at 7%.');
  } else if (nat === 'gcc') {
    const rate = Math.min(Math.max(num(v.gccRate), 0), 30) / 100;
    const home = w * rate * 12;
    employee = home;
    lines.push({ id: 'pension', label: rate > 0 ? `Home-country pension (${pct(rate)})` : 'Home-country pension (enter your rate)', amount: home, kind: 'pension' });
    marginal = entered ? 0 : rate;
    notes.push('GCC nationals pay their home scheme\'s rate through SIO. Enter your home scheme\'s employee rate under More options; its own wage cap is not applied here.');
  } else {
    employee = unemp;
    const yrs = num(v.years);
    const eosRate = yrs > 3 ? SIO.eos.after3 : SIO.eos.first3;
    const injury = gov ? 0 : base * SIO.injury * 12;
    const eos = w * eosRate * 12;
    employer = injury + eos;
    lines.push({ id: 'pension', label: 'Pension (none for expats)', amount: 0, kind: 'pension' });
    lines.push({ id: 'unemployment', label: 'Unemployment insurance (1%)', amount: unemp, kind: 'social' });
    lines.push({ id: 'insurable_wage', label: 'Insurable wage used (yearly)', amount: base * 12, kind: 'info' });
    if (!gov) lines.push({ id: 'employer_injury', label: 'Employer work injury insurance (3%)', amount: injury, kind: 'info' });
    lines.push({ id: 'employer_eos', label: `Employer end-of-service contribution to SIO (${pct(eosRate)})`, amount: eos, kind: 'info' });
    marginal = !entered && w < SIO.wageMax ? SIO.employee.unemployment : 0;
    notes.push(yrs > 3 ? 'After three years of service the employer end-of-service contribution is 8.4% of the wage.' : 'The employer end-of-service contribution is 4.2% of the wage for the first three years and 8.4% after that; enter your years of service under More options.');
    notes.push('The end-of-service contribution is worked out on the full wage here; SIO may apply its own wage limit.');
  }
  if (nat !== 'gcc' && w > SIO.wageMax) notes.push(`SIO contributions stop at ${fmt(SIO.wageMax)} a month of wage.`);
  if (nat !== 'gcc') notes.push('From 1 January 2027 SIO uses each month\'s actual wage, so a pay rise changes your deduction from the month it starts.');
  lines.push({ id: 'employer_cost', label: 'Employer cost (salary + employer SIO)', amount: gross + employer, kind: 'info' });
  const net = gross - employee;
  return {
    headline: { label: 'Take-home pay', amount: net },
    gross,
    lines,
    marginalRate: marginal,
    effectiveRate: employee / gross,
    summary: employee > 0
      ? `You keep ${fmt(net)} a year (${fmt(net / 12)} a month); there is no income tax and ${fmt(employee)} goes to social insurance.`
      : `You keep all ${fmt(net)} a year (${fmt(net / 12)} a month): Bahrain has no income tax.`,
    notes,
  };
}
