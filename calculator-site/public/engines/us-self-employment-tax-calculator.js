// US self-employment tax calculator (Schedule SE Part I) with the deduction for half of SE tax,
// Additional Medicare Tax, an income tax estimate (with the section 199A deduction) and quarterly estimated payments.
import { FEDERAL_SOURCES as S, FEDERAL_CHECKED, FILING_OPTIONS, yearData, seTax, additionalMedicareTax, standardDeduction,
  ordinaryTax, scheduleTax, qbiDeduction, usd, pct } from './us-federal.js';

export const META = {
  id: 'us-self-employment-tax-calculator',
  title: 'Self-Employment Tax Calculator 2027 and 2026',
  short: 'Self-employment tax',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Calculate 2027 or 2026 self-employment tax (15.3%), the half-SE-tax deduction, income tax on your business profit and your quarterly estimated tax payment.',
  checked: FEDERAL_CHECKED,
  sources: [S.schSE, S.ssa, S.addlMedicare, S.rp2027, S.rp2026],
  assumptions: [
    'Net profit is your Schedule C (or partnership self-employment) profit after business expenses; the optional farm and non-farm methods and church employee income are not used.',
    'Other W-2 wages are your own Social Security wages, which use up part of the Social Security wage base first; on a joint return a spouse\'s wages entered as other income are not counted toward the $250,000 Additional Medicare Tax threshold.',
    'Income tax uses the standard deduction and the qualified business income (section 199A) deduction, assuming a business that pays no W-2 wages to employees and owns no significant property; above the income threshold the deduction phases out.',
    'Qualified business income is taken as net profit minus the deduction for half of SE tax; self-employed health insurance and retirement contributions are not included.',
    'The income tax shown on the business is the extra federal income tax that your profit adds on top of any W-2 wages and other income, assuming your W-2 withholding covers the tax on those wages.',
    'The quarterly payment is this year\'s extra tax divided into four equal payments; paying 100% of last year\'s tax (110% if last year\'s AGI was over $150,000) instead can also avoid an underpayment penalty.',
  ],
  method: [
    'Net earnings from self-employment = net profit x 92.35%; under $400 there is no SE tax.',
    'Social Security part = 12.4% of net earnings, up to the wage base ($192,300 in 2027, $184,500 in 2026) minus your W-2 Social Security wages.',
    'Medicare part = 2.9% of all net earnings; Additional Medicare Tax adds 0.9% on net earnings above $200,000 ($250,000 joint), less your W-2 wages.',
    'Half of the Social Security and Medicare parts is deducted from income for income tax (Schedule SE line 13).',
    'Income tax: income minus half of SE tax, minus the standard deduction and the 20% qualified business income deduction, taxed at that year\'s brackets.',
  ],
  faq: [
    { q: 'What is the self-employment tax rate?', a: '15.3% of 92.35% of your net profit: 12.4% for Social Security up to the yearly wage base and 2.9% for Medicare on everything, plus 0.9% Additional Medicare Tax above $200,000 ($250,000 joint).' },
    { q: 'Why multiply by 92.35%?', a: 'It mirrors the employer half of FICA that employees never see. Taking 7.65% off your profit before applying the 15.3% puts you on a similar footing to an employee.' },
    { q: 'When are quarterly estimated taxes due?', a: 'Usually in mid-April, mid-June, mid-September and mid-January of the next year, using Form 1040-ES. You generally need to pay if you expect to owe $1,000 or more when you file.' },
    { q: 'Do W-2 wages reduce my self-employment tax?', a: 'They can reduce the Social Security part. Social Security tax is charged only up to the wage base on wages and self-employment earnings together, so if your W-2 wages are high, less of your profit pays the 12.4%.' },
  ],
  guide: 'When you work for yourself, nobody withholds Social Security and Medicare from your pay, so you pay both the employee and the employer shares through self-employment tax on Schedule SE. The rate is 15.3%: 12.4% for Social Security and 2.9% for Medicare. It applies to 92.35% of your net profit, which stands in for the employer half that an employee never sees. If that figure is under $400 you owe no self-employment tax.\n\nThe Social Security part stops at the wage base, $192,300 for 2027 and $184,500 for 2026, counting any W-2 wages first. The Medicare part has no cap, and above $200,000 ($250,000 on a joint return) another 0.9% Additional Medicare Tax applies.\n\nSelf-employment tax comes on top of income tax, but two deductions soften the blow. Half of your self-employment tax is deducted from your income, and most sole proprietors can also take the qualified business income deduction of up to 20% of business profit, which the One, Big, Beautiful Bill Act made permanent. Above about $208,000 of taxable income ($417,000 joint) for 2027 that deduction shrinks for businesses without employees.\n\nBecause no tax is withheld, the IRS expects you to pay during the year in four estimated payments with Form 1040-ES. Setting aside the quarterly amount shown here as income comes in is the simplest way to avoid a large bill and an underpayment penalty.',
};

export const INPUTS = [
  { id: 'profit', label: 'Net self-employment profit (per year)', type: 'money', default: 60000, min: 0, step: 1000, main: true },
  { id: 'year', label: 'Tax year', type: 'select', default: '2027', options: [{ value: '2027', label: '2027' }, { value: '2026', label: '2026' }] },
  { id: 'filing', label: 'Filing status', type: 'select', default: 'single', options: FILING_OPTIONS },
  { id: 'w2', label: 'Your W-2 wages from a job', type: 'money', default: 0, min: 0, step: 1000, help: 'Your own W-2 wages use up part of the Social Security wage base. Put a spouse\'s wages under other taxable income.' },
  { id: 'otherIncome', label: 'Other taxable income', type: 'money', default: 0, min: 0, step: 500, advanced: true },
  { id: 'sstb', label: 'Specified service business (law, health, consulting, finance and similar)', type: 'checkbox', default: false, advanced: true },
];

function incomeTaxFor({ profit, half, w2, other, year, filing, sstb }) {
  const agi = profit + w2 + other - half;
  const std = standardDeduction(year, filing, 0);
  const beforeQbi = Math.max(0, agi - std);
  const qbi = qbiDeduction({ qbi: profit - half, taxableBeforeQbi: beforeQbi, year, filing, sstb });
  const taxable = Math.max(0, beforeQbi - qbi);
  return { agi, beforeQbi, qbi, taxable, tax: ordinaryTax(taxable, year, filing) };
}

export function calculate(v) {
  const year = yearData(v.year).year;
  const filing = v.filing || 'single';
  const profit = Math.max(0, Number(v.profit) || 0);
  const w2 = Math.max(0, Number(v.w2) || 0);
  const other = Math.max(0, Number(v.otherIncome) || 0);
  const sstb = !!v.sstb;

  const se = seTax({ netProfit: profit, w2SsWages: w2, year });
  const am = additionalMedicareTax({ medicareWages: w2, seIncome: se.nese >= 400 ? se.nese : 0, filing });
  const withBiz = incomeTaxFor({ profit, half: se.deduction, w2, other, year, filing, sstb });
  const noBiz = incomeTaxFor({ profit: 0, half: 0, w2, other, year, filing, sstb });
  const bizIncomeTax = Math.max(0, withBiz.tax - noBiz.tax);
  const totalOnBiz = se.total + am.onSe + bizIncomeTax;
  const quarterly = totalOnBiz / 4;

  // marginal rate on the next $1,000 of profit (rate schedule, to avoid Tax Table steps)
  const marg = (p) => {
    const s = seTax({ netProfit: p, w2SsWages: w2, year });
    const a = additionalMedicareTax({ medicareWages: w2, seIncome: s.nese >= 400 ? s.nese : 0, filing });
    const agi = p + w2 + other - s.deduction;
    const before = Math.max(0, agi - standardDeduction(year, filing, 0));
    const q = qbiDeduction({ qbi: p - s.deduction, taxableBeforeQbi: before, year, filing, sstb });
    return s.total + a.onSe + scheduleTax(Math.max(0, before - q), year, filing);
  };
  const marginalRate = Math.max(0, (marg(profit + 1000) - marg(profit)) / 1000);

  const lines = [
    { id: 'se_social_security', label: 'Social Security part (12.4%)', amount: se.ss, kind: 'social' },
    { id: 'se_medicare', label: 'Medicare part (2.9%)', amount: se.medicare, kind: 'social' },
  ];
  if (am.onSe > 0) lines.push({ id: 'additional_medicare', label: 'Additional Medicare Tax on SE income (0.9%)', amount: am.onSe, kind: 'social' });
  lines.push(
    { id: 'income_tax_on_profit', label: 'Federal income tax on the profit (estimate)', amount: bizIncomeTax, kind: 'tax' },
    { id: 'net_earnings', label: 'Net earnings from self-employment (92.35%)', amount: se.nese, kind: 'info' },
    { id: 'half_se_deduction', label: 'Deduction for half of SE tax', amount: se.deduction, kind: 'info' },
    { id: 'qbi_deduction', label: 'Qualified business income deduction', amount: withBiz.qbi, kind: 'info' },
    { id: 'taxable_income', label: 'Taxable income (all income)', amount: withBiz.taxable, kind: 'info' },
    { id: 'total_income_tax', label: 'Total federal income tax (all income)', amount: withBiz.tax, kind: 'info' },
    { id: 'quarterly_payment', label: 'Quarterly estimated payment', amount: quarterly, kind: 'info' },
  );
  const notes = [];
  if (profit > 0 && se.nese < 400) notes.push('Net earnings are under $400, so no self-employment tax is due.');
  if (am.onWages > 0) notes.push(`Additional Medicare Tax of about ${usd(am.onWages)} on W-2 wages is not included; part of it may already be withheld by your employer.`);
  notes.push('Estimated payments are made with Form 1040-ES, usually in mid-April, mid-June, mid-September and mid-January.');

  return {
    headline: { label: 'Self-employment tax', amount: se.total + am.onSe },
    gross: profit,
    lines,
    marginalRate,
    effectiveRate: profit > 0 ? totalOnBiz / profit : 0,
    summary: `On ${usd(profit)} of profit you owe about ${usd(se.total + am.onSe)} of self-employment tax and ${usd(bizIncomeTax)} of extra federal income tax for ${year}, about ${usd(quarterly)} per quarterly payment (${pct(profit > 0 ? totalOnBiz / profit : 0)} of profit).`,
    notes,
  };
}
