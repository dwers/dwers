// Qatar salary calculator: take-home pay in Qatar for 2027.
// No personal income tax on salaries (Income Tax Law No. 24 of 2018, Article 2: the law does not apply to
// "salaries, wages, allowances, and the like"). Qatari nationals pay 7% of their contributory wage to the
// General Retirement and Social Insurance Authority (GRSIA) under Social Insurance Law No. 1 of 2022; the employer pays 14%.
// Contributory wage = basic + social allowance + housing allowance (housing counted up to QAR 6,000), capped at QAR 100,000 a month.
// GCC nationals pay their home country's scheme rate; expats pay nothing. Optional end-of-service gratuity under
// Article 54 of Labour Law No. 14 of 2004 (at least three weeks' basic wage per year). Pure ES module, no imports.

export const GRSIA = {
  employee: 0.07,
  employer: 0.14,
  wageMax: 100000,   // QAR a month (Executive Regulations, Cabinet Resolution No. 3 of 2025)
  housingMax: 6000,  // QAR a month of housing allowance counted in the contributory wage
};

// Article 54: not less than three weeks' wage (21 days) of the last basic wage for each year, fractions pro rata,
// only after one year of service. Daily wage = monthly basic / 30 (the usual convention; the law does not give a divisor).
export function qatarGratuity(basicMonthly, years) {
  const b = Math.max(0, Number(basicMonthly) || 0);
  const y = Math.max(0, Number(years) || 0);
  if (b <= 0 || y < 1) return { days: 0, amount: 0 };
  const days = 21 * y;
  return { days, amount: (b / 30) * days };
}

const fmt = (n) => new Intl.NumberFormat('en-QA', { style: 'currency', currency: 'QAR', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? 0 : Number(x));
const pct = (x) => `${+(x * 100).toFixed(2)}%`;

export const META = {
  id: 'qatar-salary-calculator',
  category: 'pay-and-salary',
  title: 'Qatar Salary Calculator 2027 (Take-Home Pay)',
  short: 'Qatar take-home pay',
  country: 'QA',
  lang: 'en',
  currency: 'QAR',
  year: '2027',
  periods: ['year', 'month'],
  description: 'Work out Qatar take-home pay for 2027: no income tax on salaries, 7% GRSIA pension for Qataris, nothing for expats, and an end-of-service gratuity estimate.',
  checked: '2026-12-31',
  sources: [
    { label: 'Qatar Income Tax Law No. 24 of 2018 and Executive Regulations (KPMG compilation of the official text): Article 2, the law does not apply to "salaries, wages, allowances, and the like"', url: 'https://assets.kpmg.com/content/dam/kpmg/qa/pdf/2024/12/qatars-tax-law-and-regulations_feb1_digital-2024.pdf' },
    { label: 'General Tax Authority: Taxes in Qatar – Income Tax (taxable income streams do not include employment income)', url: 'https://gta.gov.qa/en/taxes-info' },
    { label: 'PwC Worldwide Tax Summaries: Qatar – income tax is not imposed on employed individuals\' salaries, wages and allowances', url: 'https://taxsummaries.pwc.com/qatar/individual/taxes-on-personal-income' },
    { label: 'ISSA country profile: Qatar (Law No. 1 of 2022; insured 7%, employer 14%; base includes social and housing allowances; maximum QAR 100,000 a month; foreign workers excluded)', url: 'https://www.issa.int/sites/default/files/documents/2025-10/Qatar.pdf' },
    { label: 'Paul Hastings: Qatar social insurance – 14% employer, 7% employee, contributory wage basic + social + housing, cap QAR 100,000 incl. QAR 6,000 housing (Cabinet Resolution 3 of 2025)', url: 'https://www.paulhastings.com/thought-leadership/2026/02/qatar' },
    { label: 'Al Tamimi: Qatar 2025 roundup – Executive Regulations cap the contributory wage at QAR 100,000 including QAR 6,000 housing', url: 'https://www.tamimi.com/news/state-of-qatar-qatar-financial-centre-2025-roundup-what-employers-need-to-know/' },
    { label: 'Clyde & Co: Qatar Social Insurance Law – 21% total (14% employer, 7% employee); GCC nationals pay their home-country rate', url: 'https://www.clydeco.com/en/insights/2022/09/qatar-announces-new-retirement-pension-plan' },
    { label: 'Oracle HCM: Social insurance calculation for Qatar (7% / 14% from 3 Jan 2023, QAR 100,000 limit, housing capped at QAR 6,000)', url: 'https://docs.oracle.com/en/cloud/saas/human-resources/faapq/social-insurance-calculation-for-qatar.html' },
    { label: 'Qatar Labour Law No. 14 of 2004 (English text), Article 54: end-of-service gratuity of at least three weeks\' wage per year, fractions pro rata, last basic wage', url: 'https://www4.aucegypt.edu/CMRS/Files/Law_14_2004_3961%20(1).pdf' },
    { label: 'Doha Guides: gratuity worked example (basic QAR 1,500 / 30 x 21 x 5.6 years = QAR 5,880)', url: 'https://www.dohaguides.com/calculate-end-of-service-gratuity-qatar' },
    { label: 'Commoner Law: Qatar gratuity worked example (basic QAR 5,000, 8 years = QAR 28,000)', url: 'https://commoner-law.com/qatar/workers-rights/end-of-service-gratuity' },
  ],
  assumptions: [
    'Salaries, wages and allowances are outside Qatar\'s Income Tax Law (Article 2 of Law No. 24 of 2018), for Qataris and expats alike, so income tax on salary is zero.',
    'Qatari nationals pay 7% of their contributory wage to GRSIA under Social Insurance Law No. 1 of 2022 (in force 3 January 2023). The contributory wage is basic salary plus social allowance plus housing allowance, with housing counted up to QAR 6,000, and is capped at QAR 100,000 a month.',
    'If you leave the contribution wage empty, gross pay / 12 is used. Enter basic + social + housing under More options if your pay has other allowances.',
    'Qataris who were already contributing on a salary above QAR 100,000 before the new law may keep their higher base; this calculator applies the QAR 100,000 cap.',
    'GCC nationals working in Qatar pay their home country\'s scheme rate through GRSIA. Their rates and caps differ by country, so enter your home scheme\'s employee rate; it is applied to the contribution wage without a cap.',
    'Expats (non-GCC) pay no social insurance in Qatar.',
    'The GRSIA website could not be opened when we checked (it redirected and failed), so the contribution figures come from ISSA, law-firm and payroll summaries of the law and its 2025 Executive Regulations.',
    'The gratuity estimate uses the legal minimum of 21 days of the last basic wage per year (basic / 30 per day), pro rata for part years, nothing under one year. Your contract may give more. Qataris covered by social insurance may get pension benefits instead of the Labour Law gratuity.',
  ],
  method: [
    'Income tax on salary is zero.',
    'Qatari nationals: contribution wage (monthly) = basic + social + housing allowance (housing up to QAR 6,000), capped at QAR 100,000; employee pension = 7% of it x 12.',
    'Employer cost adds 14% of the same contribution wage for Qatari employees.',
    'GCC nationals: the home scheme employee rate you enter x the contribution wage x 12.',
    'Expats: no deduction, so take-home pay equals gross pay.',
    'Gratuity = basic per month / 30 x 21 x years of service (from one year, part years pro rata).',
  ],
  faq: [
    { q: 'Is there income tax on salaries in Qatar?', a: 'No. Qatar\'s Income Tax Law does not apply to salaries, wages and allowances, whether you are Qatari or an expat. Tax applies to business and some investment income, not to employment pay.' },
    { q: 'How much pension do Qataris pay?', a: 'Qatari nationals pay 7% of basic salary plus social and housing allowances (housing up to QAR 6,000), on at most QAR 100,000 a month. The employer adds 14%.' },
    { q: 'Do expats pay social security in Qatar?', a: 'No. The social insurance scheme covers Qatari nationals and GCC nationals. Other foreign workers have nothing deducted and get an end-of-service gratuity instead.' },
    { q: 'How is end-of-service gratuity worked out in Qatar?', a: 'At least three weeks of your last basic wage for each year of service, with part years pro rata, once you have worked one year. With QAR 5,000 basic and 8 years that is QAR 28,000.' },
    { q: 'What about GCC nationals working in Qatar?', a: 'Citizens of other GCC states stay in their home country\'s pension scheme and pay its rate, collected through GRSIA. Pick the GCC option and enter your home scheme\'s employee rate.' },
  ],
  guide: 'Qatar does not tax employment income. Article 2 of the Income Tax Law (Law No. 24 of 2018) lists salaries, wages, allowances and the like among the items the law does not apply to, and the General Tax Authority\'s list of taxable income covers business and investment income only. For an expat, take-home pay is therefore the whole gross salary.\n\nQatari nationals are covered by Social Insurance Law No. 1 of 2022, run by the General Retirement and Social Insurance Authority (GRSIA), which took effect on 3 January 2023 for both the government and private sector. The employee pays 7% and the employer 14% of the contributory wage, which is basic salary plus social allowance plus housing allowance. The Executive Regulations issued in 2025 cap it at QAR 100,000 a month, of which housing can count for up to QAR 6,000. If your pay includes other allowances, enter the contributory wage under More options for a closer figure.\n\nGCC nationals working in Qatar remain in their home country\'s scheme and pay its rate through GRSIA. Choose the GCC option and enter that rate. All other foreign workers pay no social insurance.\n\nPrivate-sector workers with at least one year of service earn an end-of-service gratuity under Article 54 of the Labour Law: no less than three weeks of the last basic wage for each year, with part years paid pro rata. Enter your basic salary and years of service to see the legal minimum; many contracts pay more. Qataris registered with social insurance may receive pension benefits in place of this gratuity.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 240000, min: 0, step: 1000, main: true },
  { id: 'nationality', label: 'Nationality', type: 'select', default: 'expat', options: [{ value: 'expat', label: 'Expat / non-GCC' }, { value: 'qatari', label: 'Qatari national' }, { value: 'gcc', label: 'Other GCC national' }] },
  { id: 'contribWage', label: 'Basic + social + housing per month', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'The contribution wage (housing counts up to QAR 6,000). Leave empty to use gross pay / 12.' },
  { id: 'gccRate', label: 'Home scheme employee rate (GCC nationals)', type: 'percent', default: 0, min: 0, max: 30, step: 0.25, advanced: true, help: 'Only for citizens of other GCC states: the employee rate of your home pension scheme.' },
  { id: 'basic', label: 'Basic salary per month (for gratuity)', type: 'money', default: 0, min: 0, step: 500, advanced: true },
  { id: 'years', label: 'Years of service (for gratuity)', type: 'number', default: 0, min: 0, max: 60, step: 0.5, advanced: true, blank: true },
];

export function calculate(v) {
  const gross = Math.max(0, num(v.salary));
  if (!(gross > 0)) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in QAR to see your take-home pay.', notes: [] };
  }
  const nat = ['qatari', 'gcc'].includes(v.nationality) ? v.nationality : 'expat';
  const entered = num(v.contribWage) > 0;
  const wage = entered ? num(v.contribWage) : gross / 12;
  const lines = [{ id: 'income_tax', label: 'Income tax (none on salaries)', amount: 0, kind: 'tax' }];
  const notes = [];
  let pension = 0, employer = 0, marginal = 0;
  if (nat === 'qatari') {
    const base = Math.min(wage, GRSIA.wageMax);
    pension = base * GRSIA.employee * 12;
    employer = base * GRSIA.employer * 12;
    lines.push({ id: 'pension', label: 'Pension contribution (GRSIA, 7%)', amount: pension, kind: 'pension' });
    lines.push({ id: 'contrib_wage', label: 'Contribution wage used (yearly)', amount: base * 12, kind: 'info' });
    lines.push({ id: 'employer_pension', label: 'Employer pension share (14%)', amount: employer, kind: 'info' });
    marginal = !entered && wage < GRSIA.wageMax ? GRSIA.employee : 0;
    if (wage > GRSIA.wageMax) notes.push(`Contributions stop at the cap of ${fmt(GRSIA.wageMax)} a month of contribution wage.`);
    if (!entered) notes.push('GRSIA works contributions out on basic + social + housing allowance (housing up to QAR 6,000). Enter that figure under More options if your pay has other allowances.');
  } else if (nat === 'gcc') {
    const rate = Math.min(Math.max(num(v.gccRate), 0), 30) / 100;
    pension = wage * rate * 12;
    lines.push({ id: 'pension', label: rate > 0 ? `Home-country pension (${pct(rate)})` : 'Home-country pension (enter your rate)', amount: pension, kind: 'pension' });
    if (rate > 0) lines.push({ id: 'contrib_wage', label: 'Contribution wage used (yearly)', amount: wage * 12, kind: 'info' });
    marginal = entered ? 0 : rate;
    notes.push('GCC nationals pay their home scheme\'s rate through GRSIA. Enter your home scheme\'s employee rate under More options; its own wage cap (in your home currency) is not applied here.');
  } else {
    lines.push({ id: 'pension', label: 'Pension contribution (none for expats)', amount: 0, kind: 'pension' });
  }
  lines.push({ id: 'employer_cost', label: nat === 'qatari' ? 'Employer cost (salary + employer pension)' : 'Employer cost (salary)', amount: gross + employer, kind: 'info' });
  const basic = num(v.basic), years = num(v.years);
  if (basic > 0 && years > 0) {
    if (years < 1) notes.push('No end-of-service gratuity is due before one year of service.');
    else {
      const g = qatarGratuity(basic, years);
      lines.push({ id: 'gratuity', label: `End-of-service gratuity, legal minimum (${+g.days.toFixed(2)} days)`, amount: g.amount, kind: 'info' });
      if (nat === 'qatari') notes.push('Qataris registered with GRSIA may get pension-law benefits in place of the Labour Law gratuity; check your contract and GRSIA.');
    }
  }
  const net = gross - pension;
  return {
    headline: { label: 'Take-home pay', amount: net },
    gross,
    lines,
    marginalRate: marginal,
    effectiveRate: pension / gross,
    summary: pension > 0
      ? `You keep ${fmt(net)} a year (${fmt(net / 12)} a month); there is no income tax and ${fmt(pension)} goes to your pension.`
      : `You keep all ${fmt(net)} a year (${fmt(net / 12)} a month): there is no income tax on salaries in Qatar${nat === 'expat' ? ' and no social insurance for expats' : ''}.`,
    notes,
  };
}
