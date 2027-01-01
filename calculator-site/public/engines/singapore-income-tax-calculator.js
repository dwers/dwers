// Singapore income tax and take-home pay calculator: resident rates for Year of Assessment 2027 (income year 2026, the
// YA 2024-onward table), earned income relief, CPF relief, non-resident 15% rule, and CPF employee contributions at the
// rates from 1 January 2027 (OW ceiling $8,000, annual salary ceiling $102,000). Sources: IRAS and CPF Board pages opened
// 2026-12-31 / 2027-01-01. Pure ES module, no imports.

// [lower bound, cumulative tax at lower bound, rate]
export const SG_RATES = [
  [0, 0, 0], [20000, 0, 0.02], [30000, 200, 0.035], [40000, 550, 0.07], [80000, 3350, 0.115], [120000, 7950, 0.15],
  [160000, 13950, 0.18], [200000, 21150, 0.19], [240000, 28750, 0.195], [280000, 36550, 0.20], [320000, 44550, 0.22],
  [500000, 84150, 0.23], [1000000, 199150, 0.24],
];
export const SG_TAX = { nonResEmployment: 0.15, reliefCap: 80000, rebate: 0, eir: [[55, 1000], [60, 6000], [Infinity, 8000]] };
// CPF from 1 Jan 2027: [total rate, employee rate] for age bands 55 & below, above 55-60, above 60-65, above 65-70, above 70
export const SG_CPF = {
  owCeiling: 8000, annualCeiling: 102000,
  citizen: [[0.37, 0.20], [0.355, 0.19], [0.26, 0.13], [0.165, 0.075], [0.125, 0.05]],
  spr1: [[0.09, 0.05], [0.09, 0.05], [0.085, 0.05], [0.085, 0.05], [0.085, 0.05]],
  spr2: [[0.24, 0.15], [0.185, 0.125], [0.11, 0.075], [0.085, 0.05], [0.085, 0.05]],
};

export function sgTableTax(ci) {
  const b = SG_RATES;
  let i = b.length - 1;
  while (i > 0 && ci <= b[i][0]) i--;
  const [lo, base, rate] = b[i];
  return { tax: Math.max(0, base + rate * (ci - lo)), rate };
}

// Age in whole years -> CPF band. CPF moves to the next band from the month after the 55th, 60th, 65th and 70th birthday,
// so a worker who has turned 55 is "above 55" for the rest of the year.
export function sgCpfBand(age) {
  return age < 55 ? 0 : age < 60 ? 1 : age < 65 ? 2 : age < 70 ? 3 : 4;
}

// One month of CPF. tw = total wages; ows / aws = ordinary and additional wages subject to CPF.
// Returns { ee, total } with CPF rounding: total to the nearest dollar, employee share rounded down.
export function sgCpfMonth(tw, ows, aws, totalRate, eeRate) {
  const erRate = totalRate - eeRate;
  if (!(tw > 50)) return { ee: 0, total: 0 };
  if (tw <= 500) return { ee: 0, total: Math.round(erRate * tw + 1e-9) };
  if (tw <= 750) {
    const ee = 3 * eeRate * (tw - 500); // e.g. 0.6 x (TW - 500) for age 55 and below
    return { ee: Math.floor(ee + 1e-9), total: Math.round(erRate * tw + ee + 1e-9) };
  }
  return { ee: Math.floor(eeRate * (ows + aws) + 1e-9), total: Math.round(totalRate * (ows + aws) + 1e-9) };
}

const fmt = (n) => new Intl.NumberFormat('en-SG', { style: 'currency', currency: 'SGD', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? 0 : Number(x));

export const META = {
  id: 'singapore-income-tax-calculator',
  category: 'pay-and-salary',
  title: 'Singapore Income Tax Calculator YA 2027 (with 2027 CPF Rates)',
  short: 'Singapore income tax',
  country: 'SG',
  lang: 'en',
  currency: 'SGD',
  year: 'YA 2027',
  periods: ['year', 'month'],
  description: 'Work out Singapore income tax for YA 2027 and take-home pay after CPF at 2027 rates, with earned income relief, PR and foreigner options and non-resident rules.',
  checked: '2026-12-31',
  sources: [
    { label: 'IRAS: individual income tax rates (resident rates from YA 2024; non-resident 15% or resident rates)', url: 'https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/individual-income-tax-rates' },
    { label: 'IRAS: sample income tax calculations (YA 2026 worked examples)', url: 'https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/sample-income-tax-calculations' },
    { label: 'IRAS: earned income relief', url: 'https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-reliefs-rebates-and-deductions/tax-reliefs/earned-income-relief' },
    { label: 'IRAS: CPF relief for employees (OW ceiling $8,000 from 2026, $102,000 annual ceiling, $80,000 relief cap)', url: 'https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-reliefs-rebates-and-deductions/tax-reliefs/central-provident-fund(cpf)-relief-for-employees' },
    { label: 'IRAS: personal income tax rebate (YA 2024 and YA 2025 only)', url: 'https://www.iras.gov.sg/taxes/individual-income-tax/employees/deductions-for-individuals/personal-reliefs-and-tax-rebates/personal-tax-rebate' },
    { label: 'MOF: Budget 2026 statement (no personal tax rebate; CPF increase for senior workers in 2027)', url: 'https://isomer-user-content.by.gov.sg/137/9b54e0c5-c8d6-4b71-9e6f-9e057b551f3a/fy2026_budget_statement.pdf' },
    { label: 'CPF Board: contribution rates from 1 January 2027 (Tables 1 to 3, rounding rules)', url: 'https://www.cpf.gov.sg/content/dam/web/employer/employer-obligations/documents/jan2027cpfcontributionrates.pdf' },
    { label: 'CPF Board: changes for senior workers from 1 January 2027', url: 'https://www.cpf.gov.sg/service/article/what-are-the-changes-to-the-cpf-contribution-rates-for-senior-workers-that-will-take-effect-from-1-january-2027' },
    { label: 'CPF Board: Ordinary Wage ceiling ($8,000 from 1 January 2026)', url: 'https://www.cpf.gov.sg/service/article/what-is-the-ordinary-wage-ow-ceiling' },
    { label: 'CPF Board: Additional Wage ceiling ($102,000 less OW subject to CPF)', url: 'https://www.cpf.gov.sg/service/article/what-is-the-additional-wage-aw-ceiling' },
  ],
  assumptions: [
    'Income tax uses the resident rates for YA 2027, which taxes income earned in 2026. The table has applied since YA 2024, and no change has been announced for later years, so it also shows the likely tax on a salary earned in 2027.',
    'No personal income tax rebate applies: IRAS granted one for YA 2024 and YA 2025 only, and Budget 2026 announced none for YA 2026 or YA 2027. Budget 2027 (February 2027) may change this.',
    'CPF is worked out month by month at the rates from 1 January 2027, on ordinary wages up to the $8,000 ceiling, with any bonus paid in one month as additional wages up to the $102,000 annual ceiling; totals are rounded to the nearest dollar and the employee share is rounded down.',
    'Your CPF band is taken from your age: under 55, 55 to 59 (above 55 to 60), 60 to 64, 65 to 69 and 70 or over, as CPF moves you up from the month after your birthday. The same age is used for earned income relief.',
    'Reliefs included are earned income relief ($1,000 under 55, $6,000 from 55, $8,000 from 60) and CPF relief on your compulsory CPF. The $80,000 cap on total reliefs is applied. Other reliefs (spouse, child, parent, course fees, SRS, CPF top-ups) and rebates such as the Parenthood Tax Rebate are not included.',
    'Singapore permanent residents in their first two years pay the lower graduated CPF rates (Tables 2 and 3). The $500 to $750 wage band uses the same phase-in formula for all groups.',
    'Foreigners pay no CPF. Non-residents (in Singapore under 183 days) pay the higher of 15% of employment income or resident rates on it, with no reliefs.',
  ],
  method: [
    'Monthly ordinary wage = (salary - bonus) / 12, capped at $8,000 for CPF. Bonus subject to CPF is capped at $102,000 minus 12 months of capped ordinary wages.',
    'Employee CPF each month = 20% of wages under 55, 19% from 55, 13% from 60, 7.5% from 65 and 5% from 70 (2027 rates), rounded down to the dollar.',
    'Chargeable income = salary - earned income relief - employee CPF.',
    'Tax from the resident table: 0% to $20,000, 2% to $30,000, 3.5% to $40,000, 7% to $80,000, 11.5% to $120,000, 15%, 18%, 19%, 19.5%, 20%, 22% to $500,000, 23% to $1 million and 24% above.',
    'Non-residents: tax = the higher of 15% of salary and resident rates on salary.',
    'Take-home pay = salary - income tax - employee CPF.',
  ],
  faq: [
    { q: 'How much tax do I pay on $60,000 in Singapore?', a: 'A citizen under 55 pays $12,000 of CPF and gets $13,000 of reliefs, leaving $47,000 chargeable income and $1,040 of tax for the year.' },
    { q: 'What is the most CPF I pay?', a: 'From 2026 ordinary wages count up to $8,000 a month, so an employee under 55 pays at most $1,600 a month. Bonuses count too, until total wages reach $102,000 in the year.' },
    { q: 'Is there a tax rebate for YA 2027?', a: 'None has been announced. IRAS gave 50% (capped at $200) for YA 2024 and 60% (capped at $200) for YA 2025. Budget 2027 in February 2027 is the next chance for one.' },
    { q: 'What changes in CPF in 2027?', a: 'Rates for workers above 55 rise again: to 35.5% in total (19% from the employee) for ages above 55 to 60, and 26% (13% from the employee) for above 60 to 65. Rates for younger workers stay at 37%.' },
    { q: 'How are non-residents taxed on salary?', a: 'If you work in Singapore for fewer than 183 days in the year, your employment income is taxed at 15% or at resident rates, whichever gives more tax, with no personal reliefs.' },
  ],
  guide: 'Singapore taxes income a year in arrears: the Year of Assessment 2027 taxes what you earned in 2026. Tax residents pay progressive rates that start at 0% on the first $20,000 of chargeable income and climb in small steps to 24% on income above $1 million. This table has been used since YA 2024 and is still the one in force.\n\nChargeable income is your salary less reliefs. Every working resident gets earned income relief: $1,000 below age 55, $6,000 from 55 and $8,000 from 60. Citizens and permanent residents also deduct the CPF they pay as employees, which for most people is the biggest relief. No personal tax rebate has been announced for YA 2027.\n\nCPF is Singapore\'s compulsory savings scheme and comes straight out of each pay packet. In 2027 an employee aged 55 or below pays 20% and the employer adds 17%, on ordinary wages up to $8,000 a month. Older workers pay less, and from January 2027 the rates for those above 55 to 65 rise again as part of a planned increase. Bonuses also attract CPF, until all wages for the year reach $102,000. New permanent residents pay lower rates in their first two years, and foreigners on work passes pay no CPF at all.\n\nIf you spend less than 183 days working in Singapore, you are a non-resident and your salary is taxed at 15% or at resident rates, whichever is higher, without reliefs. Enter your age and status to match your situation, and add any bonus under the options so CPF is worked out correctly.',
};

export const INPUTS = [
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 72000, min: 0, step: 1000, main: true, help: 'Include any bonus.' },
  { id: 'status', label: 'Status', type: 'select', default: 'citizen', options: [
    { value: 'citizen', label: 'Singapore citizen or PR (3rd year on)' },
    { value: 'spr1', label: 'PR, 1st year' },
    { value: 'spr2', label: 'PR, 2nd year' },
    { value: 'foreigner', label: 'Foreigner, tax resident (no CPF)' },
    { value: 'nonres', label: 'Non-resident (under 183 days)' },
  ] },
  { id: 'age', label: 'Age', type: 'number', default: 30, min: 14, max: 100, step: 1 },
  { id: 'bonus', label: 'Bonus included in the salary', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'Paid once in the year; CPF treats it as additional wages.' },
];

export function calculate(v) {
  const gross = Math.max(0, num(v.salary));
  if (!(gross > 0)) {
    return { headline: { label: 'Take-home pay', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter your yearly gross salary in Singapore dollars to see your tax, CPF and take-home pay.', notes: [] };
  }
  const notes = [];
  const status = ['citizen', 'spr1', 'spr2', 'foreigner', 'nonres'].includes(v.status) ? v.status : 'citizen';
  const ageIn = num(v.age);
  const age = ageIn > 0 ? Math.min(120, ageIn) : 30;
  if (!(ageIn > 0)) notes.push('No age entered, so age 30 was used.');
  let bonus = Math.max(0, num(v.bonus));
  if (bonus > gross) { bonus = gross; notes.push('The bonus was more than the salary, so it was capped at the salary.'); }
  const ow = (gross - bonus) / 12;

  let cpf = 0, cpfTotal = 0;
  const hasCpf = status === 'citizen' || status === 'spr1' || status === 'spr2';
  const band = sgCpfBand(age);
  if (hasCpf) {
    const [totalRate, eeRate] = SG_CPF[status === 'citizen' ? 'citizen' : status][band];
    const ows = Math.min(ow, SG_CPF.owCeiling);
    const awCeiling = Math.max(0, SG_CPF.annualCeiling - 12 * ows);
    const aws = Math.min(bonus, awCeiling);
    const normal = sgCpfMonth(ow, ows, 0, totalRate, eeRate);
    const bonusMonth = sgCpfMonth(ow + bonus, ows, aws, totalRate, eeRate);
    cpf = 11 * normal.ee + bonusMonth.ee;
    cpfTotal = 11 * normal.total + bonusMonth.total;
    if (ow > SG_CPF.owCeiling) notes.push(`CPF stops at the $8,000 monthly ordinary wage ceiling, so your CPF is at most ${fmt(Math.floor(eeRate * SG_CPF.owCeiling))} a month.`);
    if (bonus > aws) notes.push(`Only ${fmt(aws)} of your bonus attracts CPF because of the $102,000 annual salary ceiling.`);
  }

  let tax, rate, ci, relief = 0, eir = 0;
  if (status === 'nonres') {
    const res = sgTableTax(gross);
    const flat = SG_TAX.nonResEmployment * gross;
    tax = Math.max(flat, res.tax); rate = flat >= res.tax ? SG_TAX.nonResEmployment : res.rate; ci = gross;
    notes.push(flat >= res.tax ? 'As a non-resident you pay the flat 15% rate, which is higher than resident rates on your salary.' : 'As a non-resident you pay resident rates without reliefs, because they give more tax than the flat 15%.');
  } else {
    eir = Math.min(gross, SG_TAX.eir.find(([lim]) => age < lim)[1]);
    relief = Math.min(SG_TAX.reliefCap, eir + cpf);
    ci = Math.max(0, gross - relief);
    const t = sgTableTax(ci); tax = t.tax; rate = t.rate;
    if (tax === 0) notes.push(`You pay no income tax: your chargeable income of ${fmt(ci)} is within the first $20,000, which is taxed at 0%.`);
  }
  const net = gross - tax - cpf;
  const lines = [{ id: 'income_tax', label: 'Income tax (YA 2027 rates)', amount: tax, kind: 'tax' }];
  lines.push({ id: 'cpf', label: 'CPF employee contribution', amount: cpf, kind: 'pension' });
  if (status !== 'nonres') {
    lines.push({ id: 'eir', label: 'Earned income relief', amount: eir, kind: 'info' });
    lines.push({ id: 'chargeable', label: 'Chargeable income', amount: ci, kind: 'info' });
  }
  lines.push({ id: 'employer_cpf', label: 'Employer CPF', amount: cpfTotal - cpf, kind: 'info' });
  lines.push({ id: 'employer_cost', label: 'Employer cost (salary + employer CPF)', amount: gross + cpfTotal - cpf, kind: 'info' });
  if (status === 'foreigner') notes.push('Foreigners on work passes do not pay CPF.');
  const eff = tax / gross;
  return {
    headline: { label: 'Take-home pay', amount: net },
    gross,
    lines,
    marginalRate: tax > 0 ? rate : 0,
    effectiveRate: eff,
    summary: `You keep ${fmt(net)} a year (${fmt(net / 12)} a month) after ${fmt(tax)} of income tax${cpf > 0 ? ` and ${fmt(cpf)} of CPF` : ''}; your average tax rate is ${(eff * 100).toFixed(1)}%.`,
    notes,
  };
}
