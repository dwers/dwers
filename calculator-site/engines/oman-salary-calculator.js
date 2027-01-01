// Oman salary calculator: take-home pay in Oman for 2027.
// No personal income tax on 2027 salaries: the Personal Income Tax Law (Royal Decree 56/2025) takes effect on
// 1 January 2028 (5% on income above OMR 42,000 a year). Omani employees pay Social Protection Fund (SPF)
// contributions under the Social Protection Law (Royal Decree 52/2023): 7.5% for old age, disability and death
// (wage capped at OMR 3,000 a month) and 0.5% for the Job Security scheme (no cap). Non-Omanis pay no employee
// contribution. Optional end-of-service gratuity for non-Omanis under Article 61 of the Labour Law (Royal Decree 53/2023).
// Pure ES module, no imports.

export const SPF = {
  pensionCap: 3000,         // OMR a month, old age/disability/death and work injury branches
  employee: { pension: 0.075, jobSecurity: 0.005 },
  employerOmani: { pension: 0.11, injury: 0.01, jobSecurity: 0.005, maternity: 0.01, sick: 0.01 }, // sick leave from 19 July 2026
  employerExpat: { maternity: 0.01, sick: 0.01 },       // work injury for non-Omanis only from 19 July 2028
  savingsExpat: 0.09,       // employer, of basic wage, from 19 July 2027 (replaces gratuity for later service)
};

// 2028 personal income tax, shown only as a look-ahead note: 5% of taxable income above OMR 42,000.
export const PIT_2028 = { threshold: 42000, rate: 0.05 };

// Article 61, Labour Law 53/2023: not less than one basic monthly wage for each year of service, part years pro rata.
export function omanGratuity(basicMonthly, years) {
  const b = Math.max(0, Number(basicMonthly) || 0);
  const y = Math.max(0, Math.min(Number(years) || 0, 60));
  return b > 0 && y > 0 ? b * y : 0;
}

const fmt = (n) => new Intl.NumberFormat('en-OM', { style: 'currency', currency: 'OMR', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? 0 : Number(x));
const pct = (x) => `${+(x * 100).toFixed(2)}%`;

export const META = {
  id: 'oman-salary-calculator',
  category: 'pay-and-salary',
  title: 'Oman Salary Calculator 2027 (Take-Home Pay After SPF)',
  short: 'Oman take-home pay',
  country: 'OM',
  lang: 'en',
  currency: 'OMR',
  year: '2027',
  periods: ['year', 'month'],
  description: 'Work out Oman take-home pay for 2027: no income tax until 2028, Social Protection Fund deductions for Omanis, nothing for expats, and a gratuity estimate.',
  checked: '2026-12-31',
  sources: [
    { label: 'Oman Tax Authority: Personal Income Tax Law & Regulations (Royal Decree 56/2025)', url: 'https://tms.taxoman.gov.om/portal/web/taxportal/personal-income-tax-law-and-regulation' },
    { label: 'Oman Tax Authority: Personal Income Tax FAQs (5% on income above OMR 42,000; salaries included; employer withholding)', url: 'https://tms.taxoman.gov.om/portal/web/taxportal//personal-income-tax-faqs' },
    { label: 'PwC: Oman introduces Personal Income Tax (Royal Decree 56/2025, effective 1 January 2028)', url: 'https://www.pwc.com/m1/en/services/tax/middle-east-tax-news-alerts/2025/oman-introduces-personal-income-tax.html' },
    { label: 'KPMG Oman: Oman publishes the Personal Income Tax Law (in effect from 1 January 2028)', url: 'https://kpmg.com/om/en/home/insights/2025/07/oman-publishes-the-personal-income-tax-law.html' },
    { label: 'Social Protection Fund: insurance schemes (old age, disability and death; job security; sick and other leaves – Omanis covered)', url: 'https://www.spf.gov.om/en' },
    { label: 'ISSA country profile: Oman (Royal Decree 52/2023: insured 7.5%, employer 11%, cap OMR 3,000; job security 0.5% + 0.5%; citizens only)', url: 'https://www.issa.int/sites/default/files/documents/2025-10/Oman.pdf' },
    { label: 'CMS: Oman Social Protection Law key changes (Art. 68: 11% / 7.5%; Art. 116: job security 0.5% / 0.5%; Art. 128 maternity 1%)', url: 'https://cms.law/en/omn/legal-updates/the-new-oman-social-protection-fund-law-key-changes' },
    { label: 'PwC: GCC social security updates 2026 (sick leave branch from 19 July 2026: Omani employer 14.5%, non-Omani employer 2%)', url: 'https://www.pwc.com/m1/en/tax/documents/2026/gcc-social-security-employment-updates.pdf' },
    { label: 'PwC: GCC social security alert Q1 2026 (Oman rates by branch, OMR 3,000 ceiling, 9% savings scheme for non-Omanis)', url: 'https://www.pwc.com/m1/en/tax/documents/2026/social-security-alert-gcc-q1-2026.pdf' },
    { label: 'Oman Observer: Royal Decree 60/2025 – savings scheme for non-Omanis from 19 July 2027, sick leave branch from 19 July 2026', url: 'https://www.omanobserver.om/article/1173396/oman/his-majesty/amendments-made-to-social-protection-law-related-to-expats' },
    { label: 'Oman Observer: Labour Ministry clarifies end-of-service gratuity (new law: not less than one basic wage per year)', url: 'https://www.omanobserver.om/article/1194067/oman/labour/labour-ministry-clarifies-end-of-service-gratuity' },
    { label: 'AAP Tax Law: Oman Labour Law 2023 end-of-service gratuity (Article 61, pro rata part years)', url: 'https://www.aaptaxlaw.com/oman/labour-law-end-of-service-2023.html' },
  ],
  assumptions: [
    'Oman has no personal income tax on 2027 income. The Personal Income Tax Law (Royal Decree 56/2025) applies from 1 January 2028 at 5% on taxable income above OMR 42,000 a year; this calculator shows that only as a look-ahead note.',
    'Omani employees pay 7.5% of their monthly wage (basic plus fixed contractual allowances) for old age, disability and death, on at most OMR 3,000 a month, and 0.5% for the Job Security scheme, with no ceiling. These rates are taken as the same in government and the private sector under the unified Social Protection Law.',
    'If you leave the contribution wage empty, gross pay / 12 is used. Bonuses and overtime are not part of the contribution wage, so enter the fixed monthly wage under More options if your pay includes them.',
    'Non-Omani (expat) employees have no employee contribution. Their employer pays 1% maternity and 1% sick leave insurance; from 19 July 2027 the employer also pays 9% of basic wage into the new savings scheme, which replaces the gratuity for later service.',
    'GCC nationals working in Oman pay their home country\'s scheme rate; enter it under More options. It is applied to the contribution wage without a cap.',
    'The SPF website lists the schemes and who they cover but not the contribution rates, so rates come from the ISSA profile and law-firm summaries of the law\'s articles, which agree.',
    'The gratuity estimate is for non-Omanis on contracts under the 2023 Labour Law: one month of the last basic wage per year, part years pro rata. Service under the old law earned 15 days a year for the first three years, and service from 19 July 2027 falls under the savings scheme instead.',
  ],
  method: [
    'Income tax on 2027 salary is zero (the new tax starts on 1 January 2028).',
    'Omanis: pension contribution = 7.5% of the monthly contribution wage capped at OMR 3,000, x 12.',
    'Omanis: Job Security = 0.5% of the monthly contribution wage (no cap), x 12.',
    'Employer cost for Omanis adds 11% pension and 1% work injury (both capped at OMR 3,000) plus 0.5% job security, 1% maternity and 1% sick leave.',
    'Expats: no employee deduction; employer cost adds 1% maternity and 1% sick leave.',
    'Gratuity (expats) = last basic monthly wage x years of service.',
  ],
  faq: [
    { q: 'Is there income tax on salaries in Oman in 2027?', a: 'No. Oman\'s new personal income tax starts on 1 January 2028, so 2027 salaries are not taxed. From 2028 it is 5% on taxable income above OMR 42,000 a year, which affects only high earners.' },
    { q: 'How much is deducted from an Omani employee\'s salary?', a: '8% of the monthly wage: 7.5% to the Social Protection Fund for pension (on at most OMR 3,000 a month) and 0.5% for the Job Security scheme.' },
    { q: 'Do expats pay social security in Oman?', a: 'No employee contribution is taken from non-Omanis. The employer pays small insurance contributions and, from 19 July 2027, 9% of basic wage into a savings scheme that replaces the gratuity.' },
    { q: 'How is end-of-service gratuity worked out for expats?', a: 'Under the 2023 Labour Law it is at least one month of your last basic wage for each year of service, pro rata for part years. With OMR 500 basic and 4 years that is OMR 2,000.' },
    { q: 'Who will pay the 2028 income tax?', a: 'Residents whose taxable income is above OMR 42,000 a year, Omani or expat. Only the part above OMR 42,000 is taxed, at 5%, and employers will withhold it from salaries.' },
  ],
  guide: 'Salaries in Oman are not taxed in 2027. Oman has published a Personal Income Tax Law (Royal Decree 56/2025), but it only takes effect on 1 January 2028. From then, residents will pay 5% on taxable income above OMR 42,000 a year, with employers withholding it from pay. For 2027 the income tax line is zero.\n\nOmani employees contribute to the Social Protection Fund under the Social Protection Law (Royal Decree 52/2023), which brought the pension schemes together from 1 January 2024. Two parts come out of pay: 7.5% for old age, disability and death insurance, worked out on the monthly wage up to OMR 3,000, and 0.5% for the Job Security scheme, which has no ceiling. That is 8% in total for most people. The employer pays 11% for pension, 1% work injury, 0.5% job security, 1% maternity and, since 19 July 2026, 1% sick leave insurance.\n\nExpats have nothing deducted from their pay. Their employer pays 1% maternity and 1% sick leave insurance. From 19 July 2027 employers also start paying 9% of each expat\'s basic wage into a savings scheme run by the Fund, which replaces the end-of-service gratuity for service after that date. GCC nationals pay into their home country\'s scheme instead; enter that rate under More options.\n\nExpats on contracts under the 2023 Labour Law earn a gratuity of at least one month of their last basic wage for each year of service. Enter your basic wage and years of service to see an estimate; service before the new law or after the savings scheme starts is treated differently.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 12000, min: 0, step: 100, main: true },
  { id: 'nationality', label: 'Nationality', type: 'select', default: 'expat', options: [{ value: 'expat', label: 'Expat / non-GCC' }, { value: 'omani', label: 'Omani national' }, { value: 'gcc', label: 'Other GCC national' }] },
  { id: 'contribWage', label: 'Contribution wage per month', type: 'money', default: 0, min: 0, step: 50, advanced: true, help: 'Basic plus fixed allowances. Leave empty to use gross pay / 12.' },
  { id: 'gccRate', label: 'Home scheme employee rate (GCC nationals)', type: 'percent', default: 0, min: 0, max: 30, step: 0.25, advanced: true, help: 'Only for citizens of other GCC states: the employee rate of your home pension scheme.' },
  { id: 'basic', label: 'Basic wage per month (for gratuity)', type: 'money', default: 0, min: 0, step: 50, advanced: true },
  { id: 'years', label: 'Years of service (for gratuity)', type: 'number', default: 0, min: 0, max: 60, step: 0.5, advanced: true, blank: true },
];

export function calculate(v) {
  const gross = Math.max(0, num(v.salary));
  if (!(gross > 0)) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in OMR to see your take-home pay.', notes: [] };
  }
  const nat = ['omani', 'gcc'].includes(v.nationality) ? v.nationality : 'expat';
  const entered = num(v.contribWage) > 0;
  const w = entered ? num(v.contribWage) : gross / 12;
  const capped = Math.min(w, SPF.pensionCap);
  const lines = [{ id: 'income_tax', label: 'Income tax (none in 2027)', amount: 0, kind: 'tax' }];
  const notes = [];
  let employee = 0, employer = 0, marginal = 0;
  if (nat === 'omani') {
    const pension = capped * SPF.employee.pension * 12;
    const js = w * SPF.employee.jobSecurity * 12;
    employee = pension + js;
    const r = SPF.employerOmani;
    employer = 12 * (capped * (r.pension + r.injury) + w * (r.jobSecurity + r.maternity + r.sick));
    lines.push({ id: 'spf_pension', label: 'SPF pension (old age, disability, death, 7.5%)', amount: pension, kind: 'pension' });
    lines.push({ id: 'job_security', label: 'Job Security scheme (0.5%)', amount: js, kind: 'social' });
    lines.push({ id: 'contrib_wage', label: 'Contribution wage used (yearly)', amount: w * 12, kind: 'info' });
    lines.push({ id: 'spf_month', label: 'Monthly SPF deduction', amount: employee / 12, kind: 'info' });
    lines.push({ id: 'employer_spf', label: 'Employer SPF share (pension, injury, job security, maternity, sick leave)', amount: employer, kind: 'info' });
    if (!entered) marginal = w < SPF.pensionCap ? SPF.employee.pension + SPF.employee.jobSecurity : SPF.employee.jobSecurity;
    if (w > SPF.pensionCap) notes.push(`The 7.5% pension contribution stops at ${fmt(SPF.pensionCap)} a month of wage; the 0.5% Job Security contribution has no ceiling.`);
    if (!entered) notes.push('SPF contributions are worked out on basic pay plus fixed allowances. Enter that figure under More options if your pay includes bonuses or overtime.');
  } else if (nat === 'gcc') {
    const rate = Math.min(Math.max(num(v.gccRate), 0), 30) / 100;
    employee = w * rate * 12;
    lines.push({ id: 'spf_pension', label: rate > 0 ? `Home-country pension (${pct(rate)})` : 'Home-country pension (enter your rate)', amount: employee, kind: 'pension' });
    marginal = entered ? 0 : rate;
    notes.push('GCC nationals pay their home scheme\'s rate through the Social Protection Fund. Enter your home scheme\'s employee rate under More options; its own wage cap is not applied here.');
  } else {
    const r = SPF.employerExpat;
    employer = w * (r.maternity + r.sick) * 12;
    lines.push({ id: 'spf_pension', label: 'Social protection (no employee contribution for expats)', amount: 0, kind: 'pension' });
    lines.push({ id: 'employer_spf', label: 'Employer SPF share (maternity 1%, sick leave 1%)', amount: employer, kind: 'info' });
    notes.push('From 19 July 2027 your employer also pays 9% of your basic wage into the Social Protection Fund savings scheme, which replaces the gratuity for service after that date. It is not deducted from your pay.');
  }
  lines.push({ id: 'employer_cost', label: 'Employer cost (salary + employer SPF)', amount: gross + employer, kind: 'info' });
  if (gross > PIT_2028.threshold) {
    notes.push(`Looking ahead: from 1 January 2028 Oman taxes taxable income above ${fmt(PIT_2028.threshold)} a year at 5%. On this salary that would be about ${fmt((gross - PIT_2028.threshold) * PIT_2028.rate)} a year before any deductions; it does not apply in 2027.`);
  }
  const basic = num(v.basic), years = num(v.years);
  if (basic > 0 && years > 0) {
    const g = omanGratuity(basic, years);
    lines.push({ id: 'gratuity', label: 'End-of-service gratuity estimate (1 month basic per year)', amount: g, kind: 'info' });
    if (nat === 'omani') notes.push('Omanis covered by the Social Protection Fund get pension-law benefits, not the Labour Law gratuity; the gratuity line is for non-Omanis.');
    else notes.push('Gratuity uses the 2023 Labour Law rate. Service under the old law earned 15 days a year for the first three years, and service from 19 July 2027 is covered by the savings scheme instead.');
    if (years > 60) notes.push('Years of service are capped at 60.');
  }
  const net = gross - employee;
  return {
    headline: { label: 'Take-home pay', amount: net },
    gross,
    lines,
    marginalRate: marginal,
    effectiveRate: employee / gross,
    summary: employee > 0
      ? `You keep ${fmt(net)} a year (${fmt(net / 12)} a month); there is no income tax in 2027 and ${fmt(employee)} goes to social protection.`
      : `You keep all ${fmt(net)} a year (${fmt(net / 12)} a month): there is no income tax in 2027${nat === 'expat' ? ' and no employee social contribution for expats' : ''}.`,
    notes,
  };
}
