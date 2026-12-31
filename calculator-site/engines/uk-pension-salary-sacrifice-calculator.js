// UK pension salary sacrifice calculator, tax year 2026/27.
// Reuses the 2026/27 rates and logic of the take-home pay engine.
import { computeTakeHome, gbp } from './uk-take-home-pay-calculator.js';

export const META = {
  id: 'uk-pension-salary-sacrifice-calculator',
  title: 'UK Pension Salary Sacrifice Calculator 2026/27',
  short: 'Salary sacrifice savings',
  country: 'UK',
  lang: 'en',
  currency: 'GBP',
  year: '2026/27',
  periods: ['year', 'month'],
  description: 'See how much salary sacrifice saves you in 2026/27: take-home pay, tax, National Insurance and pension pot compared with a normal pension.',
  checked: '2026-12-31',
  sources: [
    { label: 'GOV.UK: Rates and thresholds for employers 2026 to 2027', url: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027' },
    { label: 'GOV.UK: Income Tax rates and Personal Allowances', url: 'https://www.gov.uk/income-tax-rates' },
    { label: 'gov.scot: Scottish Income Tax rates and bands 2026 to 2027', url: 'https://www.gov.scot/publications/scottish-income-tax-rates-and-bands/pages/2026-to-2027/' },
    { label: 'GOV.UK: Repaying your student loan – what you pay', url: 'https://www.gov.uk/repaying-your-student-loan/what-you-pay' },
    { label: 'GOV.UK: Tax on your private pension – pension tax relief', url: 'https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief' },
    { label: 'GOV.UK: Changes to salary sacrifice for pensions from April 2029', url: 'https://www.gov.uk/government/publications/changes-to-salary-sacrifice-for-pensions-from-april-2029/changes-to-salary-sacrifice-for-pensions-from-april-2029' },
  ],
  assumptions: [
    'The same amount goes into your pension pot from you either way, so only the cost to your take-home pay changes.',
    'Your salary is your only income, paid evenly by one employer for all of 2026/27, with National Insurance category A.',
    'With relief at source, relief above 20% is included as if you claim it from HMRC.',
    'Employer pension contributions you already get are not changed and are not shown.',
    'Salary sacrifice must not take your pay below the National Minimum Wage; the calculator does not check this.',
  ],
  method: [
    'Without salary sacrifice, your contribution is paid the way you choose: net pay (before income tax only), relief at source (you pay 80% from take-home pay) or no pension at all.',
    'With salary sacrifice, your salary is cut by the contribution, so income tax, employee National Insurance (8% up to £50,270, 2% above) and student loan repayments are all worked out on the lower pay.',
    'Your employer saves 15% National Insurance on the sacrificed pay above £5,000; you can choose to add that saving to your pension if your employer passes it on.',
    'The headline shows how much more (or less) take-home pay you have each year with salary sacrifice.',
  ],
  faq: [
    { q: 'How much does salary sacrifice save?', a: 'On pay between £12,570 and £50,270 it saves 8% employee National Insurance on top of income tax relief, and 2% above £50,270. Your employer also saves 15%.' },
    { q: 'Is salary sacrifice being capped?', a: 'From April 2029 only the first £2,000 a year of salary-sacrificed pension contributions will be free of National Insurance. Nothing changes in 2026/27, and income tax relief stays.' },
    { q: 'Can salary sacrifice help over £100,000?', a: 'Yes. It lowers your adjusted net income, so it can restore personal allowance lost between £100,000 and £125,140, giving relief of up to 62% (40% tax, 20% lost allowance, 2% NI).' },
    { q: 'Does salary sacrifice reduce student loan repayments?', a: 'Yes, because repayments are worked out on your pay after the sacrifice. A net pay or relief at source pension does not reduce them.' },
  ],
  guide:
    'Salary sacrifice, sometimes called salary exchange, means you agree to a lower salary and your employer pays the difference straight into your pension. Because your pay is lower, you pay less income tax, less National Insurance and, if you have a student loan, smaller repayments. Your employer also pays less National Insurance, and some employers add part or all of that saving to your pension.\n\n' +
    'For the 2026/27 tax year, employee National Insurance is 8% on earnings between £12,570 and £50,270 and 2% above that, and employer National Insurance is 15% above £5,000. A basic-rate taxpayer contributing £2,000 through salary sacrifice instead of a net pay pension therefore keeps an extra £160 a year, and the employer saves another £300. In Scotland the income tax relief follows the Scottish bands, but the National Insurance saving is the same.\n\n' +
    'Salary sacrifice cannot reduce your pay below the National Minimum Wage, and a lower contractual salary can affect things based on it, such as mortgage applications, statutory maternity pay or life cover worked out on salary. From April 2029 the National Insurance saving will apply only to the first £2,000 a year sacrificed, but income tax relief continues and nothing changes for 2026/27.',
};

export const INPUTS = [
  { id: 'salary', label: 'Annual salary', type: 'money', default: 40000, min: 0, step: 500, main: true },
  { id: 'pension', label: 'Your pension contribution', type: 'percent', default: 5, min: 0, max: 100, step: 0.5, help: 'As a % of your salary.' },
  { id: 'compare', label: 'Compare with', type: 'select', default: 'netpay', options: [
    { value: 'netpay', label: 'Same pension, net pay arrangement' },
    { value: 'ras', label: 'Same pension, relief at source' },
    { value: 'none', label: 'Not paying into a pension' },
  ] },
  { id: 'region', label: 'Where you live', type: 'select', default: 'ruk', options: [{ value: 'ruk', label: 'England, Wales or Northern Ireland' }, { value: 'scotland', label: 'Scotland' }] },
  { id: 'plan', label: 'Student loan', type: 'select', default: 'none', options: [
    { value: 'none', label: 'None' },
    { value: 'plan1', label: 'Plan 1' },
    { value: 'plan2', label: 'Plan 2' },
    { value: 'plan4', label: 'Plan 4 (Scotland)' },
    { value: 'plan5', label: 'Plan 5' },
    { value: 'plan1_2', label: 'Plan 1 and Plan 2' },
  ], advanced: true },
  { id: 'postgrad', label: 'Postgraduate Loan', type: 'checkbox', default: false, advanced: true },
  { id: 'employerPassesNi', label: 'Employer adds its NI saving to my pension', type: 'checkbox', default: false, advanced: true },
];

export function compareSacrifice(v) {
  const base = { salary: v.salary, region: v.region, plan: v.plan, postgrad: v.postgrad, pensionPct: v.pension };
  const ss = computeTakeHome({ ...base, pensionType: 'sacrifice' });
  const alt = v.compare === 'none'
    ? computeTakeHome({ ...base, pensionPct: 0, pensionType: 'netpay' })
    : computeTakeHome({ ...base, pensionType: v.compare === 'ras' ? 'ras' : 'netpay' });
  const employerNiSaved = alt.employerNI - ss.employerNI;
  const potSS = ss.contribution + (v.employerPassesNi ? employerNiSaved : 0);
  const potAlt = alt.contribution;
  return { ss, alt, employerNiSaved, potSS, potAlt };
}

export function calculate(v) {
  const { ss, alt, employerNiSaved, potSS, potAlt } = compareSacrifice(v);
  const change = ss.takeHome - alt.takeHome;
  const niSaved = alt.ni - ss.ni;
  const loanSaved = alt.studentLoan + alt.postgradLoan - ss.studentLoan - ss.postgradLoan;
  // Against no pension: the income tax relief itself. Against another pension type (same pot):
  // the part of the take-home gain that is not NI or student loan, i.e. extra tax relief.
  const taxSaved = v.compare === 'none' ? alt.incomeTax - ss.incomeTax : change - niSaved - loanSaved;
  const tiny = (x) => (Math.abs(x) < 0.005 ? 0 : x);
  const lines = [
    taxSaved >= -0.005
      ? { id: 'tax_saved', label: v.compare === 'none' ? 'Income tax relief' : 'Extra income tax relief', amount: tiny(taxSaved), kind: 'info' }
      : { id: 'tax_relief_lost', label: 'Tax relief you would lose (relief at source pays 20% even if you pay less tax)', amount: -taxSaved, kind: 'info' },
    { id: 'ni_saved', label: 'Your National Insurance saved', amount: niSaved, kind: 'info' },
  ];
  if (loanSaved > 0) lines.push({ id: 'loan_saved', label: 'Student loan repayments reduced by', amount: loanSaved, kind: 'info' });
  lines.push(
    { id: 'sacrifice', label: 'Salary sacrificed', amount: ss.sacrifice, kind: 'pension' },
    { id: 'takehome_ss', label: 'Take-home pay with salary sacrifice', amount: ss.takeHome, kind: 'info' },
    { id: 'takehome_alt', label: v.compare === 'none' ? 'Take-home pay with no pension' : 'Take-home pay without salary sacrifice', amount: alt.takeHome, kind: 'info' },
    { id: 'pot_ss', label: 'Into your pension with salary sacrifice', amount: potSS, kind: 'info' },
    { id: 'pot_alt', label: v.compare === 'none' ? 'Into your pension with no pension' : 'Into your pension without salary sacrifice', amount: potAlt, kind: 'info' },
    { id: 'employer_ni_saved', label: 'Employer National Insurance saved', amount: employerNiSaved, kind: 'info' },
  );

  let headline;
  let summary;
  if (v.compare === 'none') {
    const cost = alt.takeHome - ss.takeHome;
    headline = { label: 'Cost to your take-home pay', amount: cost };
    summary = ss.contribution > 0
      ? `Putting ${gbp(potSS)} a year into your pension by salary sacrifice costs you only ${gbp(cost)} of take-home pay.`
      : 'Enter a contribution to see the cost.';
  } else {
    if (change >= -0.005) {
      headline = { label: 'Extra take-home pay with salary sacrifice', amount: tiny(change) };
      summary = `Salary sacrifice leaves you ${gbp(change)} a year better off for the same ${gbp(ss.contribution)} pension contribution, and saves your employer ${gbp(employerNiSaved)} in National Insurance.`;
    } else {
      headline = { label: 'Less take-home pay with salary sacrifice', amount: -change };
      summary = `At this salary relief at source works out ${gbp(-change)} a year better for you than salary sacrifice, because its 20% top-up is paid even if you pay less tax.`;
    }
  }
  const notes = [];
  if (alt.adjustedNetIncome > 100000) notes.push('Your income is in the £100,000 to £125,140 range where the personal allowance is tapered, so pension contributions give extra relief.');
  notes.push('From April 2029 only the first £2,000 a year of salary sacrifice will be free of National Insurance; this does not affect 2026/27.');

  return {
    headline,
    gross: ss.salary,
    lines,
    effectiveRate: ss.salary > 0 ? (ss.incomeTax + ss.ni) / ss.salary : 0,
    summary,
    notes,
  };
}
