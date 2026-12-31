// US federal income tax calculator (Form 1040 estimate) for tax years 2026 and 2027, with the
// One, Big, Beautiful Bill deductions (qualified overtime, qualified tips, senior deduction) and the child tax credit.
import { STATES, stateTax } from './us-states.js';
import { FEDERAL_SOURCES as S, FEDERAL_CHECKED, FILING_OPTIONS, yearData, ordinaryTax, scheduleTax, standardDeduction,
  tipsDeduction, overtimeDeduction, seniorDeduction, childTaxCredit, additionalMedicareTax, usd, pct } from './us-federal.js';

export const META = {
  id: 'us-income-tax-calculator',
  title: 'US Federal Income Tax Calculator 2026 and 2027',
  short: 'US income tax',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2026',
  periods: [],
  description: 'Estimate 2026 or 2027 federal income tax with the new overtime, tips and senior deductions, the child tax credit, and your effective and marginal rates.',
  checked: FEDERAL_CHECKED,
  sources: [S.rp2026, S.ir2026, S.rp2027, S.ir2027, S.p1040, S.obbba, S.sch1a, S.otFaq, S.sch8812, S.ctc],
  assumptions: [
    'Income is wages plus other ordinary income such as interest; capital gains and qualified dividends at lower rates are handled by the capital gains calculator.',
    'Pre-tax deductions (traditional 401(k), HSA, Section 125 health) are taken off wages before tax.',
    'Taxable income under $100,000 is taxed with the IRS Tax Table method (tax on the middle of each $50 row, rounded to the dollar); above that, the exact rate schedule.',
    'The overtime deduction uses only the qualified premium you enter, the tips deduction assumes your tips are qualified tips in a listed occupation, and married people must file jointly to claim the overtime, tips and senior deductions.',
    'Modified adjusted gross income for the phase-outs is taken to be your adjusted gross income (no foreign income exclusions).',
    'The child tax credit is limited by your income tax before credits; the refundable part is 15% of earned income above $2,500, up to the per-child limit. The earned income credit, education credits, the charitable deduction for non-itemizers, the 2026 cap on the tax value of itemized deductions for the 37% bracket, and the alternative minimum tax are not included.',
    'Every person counted has a valid Social Security number.',
  ],
  method: [
    'Adjusted gross income is wages minus pre-tax deductions plus other income.',
    'From that we subtract the standard deduction ($16,100 single, $32,200 married filing jointly, $24,150 head of household for 2026; $16,600, $33,200 and $24,925 for 2027, plus the extra amount for each person 65 or older) or your itemized total.',
    'We then subtract the new deductions: qualified overtime premium up to $12,500 ($25,000 joint) and qualified tips up to $25,000, each cut by $100 for every full $1,000 of income above $150,000 ($300,000 joint), and $6,000 for each person 65 or older, cut by 6% of income above $75,000 ($150,000 joint).',
    'Tax on the remaining taxable income uses the 10% to 37% brackets for your year and filing status.',
    'The child tax credit ($2,200 per child for 2026, $2,300 for 2027, and $500 per other dependent) is reduced by $50 for each $1,000 of income above $200,000 ($400,000 joint), applied against your tax, with up to $1,700 (2026) or $1,800 (2027) per child refundable.',
  ],
  faq: [
    { q: 'What is my marginal tax rate?', a: 'It is the share of your next dollar of income that goes to federal income tax. It can be higher than your bracket rate where a deduction or credit is phasing out, for example the senior deduction above $75,000 of income.' },
    { q: 'How does the no tax on overtime deduction work?', a: 'For 2025 through 2028 you can deduct the extra half of time-and-a-half pay that federal law requires, up to $12,500 a year ($25,000 on a joint return). Your regular rate for those hours is still taxed. Social Security and Medicare still apply.' },
    { q: 'Do I need to itemize to get the new deductions?', a: 'No. The overtime, tips, senior and car loan interest deductions are taken on Schedule 1-A whether you take the standard deduction or itemize.' },
    { q: 'Why does 2026 use the Tax Table?', a: 'The IRS requires the Tax Table for taxable income under $100,000. It figures tax on the middle of each $50 band, so results can differ from a pure bracket formula by a few dollars.' },
  ],
  guide: 'Federal income tax is worked out on taxable income, not on your salary. Start with your income for the year, take off pre-tax savings such as a traditional 401(k) or HSA to reach adjusted gross income, then subtract either the standard deduction or your itemized deductions. For tax years 2025 to 2028, three more deductions sit on top of that for many workers and retirees: qualified overtime pay, qualified tips, and an extra $6,000 for each person aged 65 or older.\n\nThe tax itself climbs in steps. For 2026 a single filer pays 10% on the first $12,400 of taxable income, 12% up to $50,400, then 22%, 24%, 32%, 35% and finally 37% above $640,600. Married couples filing jointly have bands roughly twice as wide. The 2027 bands are about 3% higher after the IRS inflation adjustment in Rev. Proc. 2026-35.\n\nCredits come off the tax itself. The child tax credit is $2,200 per child under 17 for 2026 and $2,300 for 2027, and part of it can be paid to you even if you owe no tax, as long as you have earned income above $2,500.\n\nYour effective rate is total federal income tax divided by your income, which is usually far below your top bracket. Your marginal rate tells you what a raise, a bonus or an extra deduction is worth. Social Security and Medicare are separate payroll taxes and are not included in these figures.',
};

export const INPUTS = [
  { id: 'wages', label: 'Wages and salary (per year)', type: 'money', default: 75000, min: 0, step: 1000, main: true },
  { id: 'year', label: 'Tax year', type: 'select', default: '2026', options: [{ value: '2026', label: '2026 (filed in 2027)' }, { value: '2027', label: '2027 (filed in 2028)' }] },
  { id: 'filing', label: 'Filing status', type: 'select', default: 'single', options: FILING_OPTIONS },
  { id: 'otherIncome', label: 'Other taxable income (interest, side income)', type: 'money', default: 0, min: 0, step: 500 },
  { id: 'pretax', label: 'Pre-tax deductions (401(k), HSA)', type: 'money', default: 0, min: 0, step: 500 },
  { id: 'kids', label: 'Children under 17', type: 'number', default: 0, min: 0, max: 10, step: 1 },
  { id: 'otherDeps', label: 'Other dependents', type: 'number', default: 0, min: 0, max: 10, step: 1, advanced: true },
  { id: 'overtime', label: 'Qualified overtime premium (the extra half)', type: 'money', default: 0, min: 0, step: 500, help: 'Only the premium part of time-and-a-half that federal law requires.' },
  { id: 'tips', label: 'Qualified tips', type: 'money', default: 0, min: 0, step: 500 },
  { id: 'seniors', label: 'People on the return aged 65 or older', type: 'select', default: '0', options: [{ value: '0', label: 'None' }, { value: '1', label: 'One' }, { value: '2', label: 'Two (joint return)' }] },
  { id: 'deduction', label: 'Deduction', type: 'select', default: 'standard', advanced: true, options: [{ value: 'standard', label: 'Standard deduction' }, { value: 'itemized', label: 'Itemize' }] },
  { id: 'itemized', label: 'Itemized deductions total', type: 'money', default: 0, min: 0, step: 500, advanced: true },
  { id: 'withheld', label: 'Federal tax already withheld', type: 'money', default: 0, min: 0, step: 500, advanced: true },
  { id: 'state', label: 'State (optional estimate)', type: 'select', default: '', advanced: true, options: [{ value: '', label: 'No state estimate' }, ...STATES.map((s) => ({ value: s.code, label: s.name }))] },
];

function core(v, { extra = 0, useTable = true } = {}) {
  const year = yearData(v.year).year;
  const filing = v.filing || 'single';
  const wages = Math.max(0, (Number(v.wages) || 0) + extra);
  const pretax = Math.min(Math.max(0, Number(v.pretax) || 0), wages);
  const other = Math.max(0, Number(v.otherIncome) || 0);
  const earned = wages - pretax;
  const agi = earned + other;
  const seniors = Math.min(filing === 'married' ? 2 : 1, Number(v.seniors) || 0);
  const std = standardDeduction(year, filing, seniors);
  const itemize = v.deduction === 'itemized';
  const baseDed = itemize ? Math.max(0, Number(v.itemized) || 0) : std;
  const otD = overtimeDeduction(Math.min(Number(v.overtime) || 0, earned), agi, filing);
  const tipsD = tipsDeduction(Math.min(Number(v.tips) || 0, earned), agi, filing);
  const senD = seniorDeduction(seniors, agi, filing);
  const taxable = Math.max(0, agi - baseDed - otD - tipsD - senD);
  const tax = useTable ? ordinaryTax(taxable, year, filing) : scheduleTax(taxable, year, filing);
  const ctc = childTaxCredit({ kids: Math.max(0, Math.floor(Number(v.kids) || 0)), others: Math.max(0, Math.floor(Number(v.otherDeps) || 0)),
    magi: agi, filing, taxBeforeCredits: tax, earnedIncome: earned, year });
  const net = tax - ctc.nonrefundable - ctc.refundable;
  return { year, filing, wages, pretax, other, earned, agi, std, itemize, baseDed, otD, tipsD, senD, taxable, tax, ctc, net, seniors };
}

export function calculate(v) {
  const r = core(v);
  const up = core(v, { extra: 1000, useTable: false });
  const base = core(v, { useTable: false });
  const marginal = Math.max(0, (up.net - base.net) / 1000);
  const income = r.wages + r.other;

  const lines = [
    { id: 'federal_income_tax', label: 'Federal income tax after credits', amount: Math.max(0, r.tax - r.ctc.nonrefundable), kind: 'tax' },
  ];
  let st = null;
  if (v.state) {
    st = stateTax({ state: v.state, year: r.year, filing: r.filing, wages: r.wages + r.other, pretax: r.pretax }) || null;
    if (st && st.incomeTax > 0) lines.push({ id: 'state_income_tax', label: 'State income tax (estimate)', amount: st.incomeTax, kind: 'tax' });
  }
  lines.push(
    { id: 'agi', label: 'Adjusted gross income', amount: r.agi, kind: 'info' },
    { id: 'deduction', label: r.itemize ? 'Itemized deductions' : 'Standard deduction', amount: r.baseDed, kind: 'info' },
  );
  if (r.otD > 0) lines.push({ id: 'overtime_deduction', label: 'Qualified overtime deduction', amount: r.otD, kind: 'info' });
  if (r.tipsD > 0) lines.push({ id: 'tips_deduction', label: 'Qualified tips deduction', amount: r.tipsD, kind: 'info' });
  if (r.senD > 0) lines.push({ id: 'senior_deduction', label: 'Senior deduction', amount: r.senD, kind: 'info' });
  lines.push({ id: 'taxable_income', label: 'Taxable income', amount: r.taxable, kind: 'info' },
    { id: 'tax_before_credits', label: 'Tax before credits', amount: r.tax, kind: 'info' });
  if (r.ctc.nonrefundable > 0) lines.push({ id: 'ctc', label: 'Child tax credit used against tax', amount: r.ctc.nonrefundable, kind: 'info' });
  if (r.ctc.refundable > 0) lines.push({ id: 'actc', label: 'Refundable additional child tax credit', amount: r.ctc.refundable, kind: 'info' });

  const notes = [];
  const withheld = Math.max(0, Number(v.withheld) || 0);
  if (withheld > 0) {
    const diff = withheld - r.net;
    notes.push(diff >= 0 ? `With ${usd(withheld)} already withheld you would get a refund of about ${usd(diff)}.` : `With ${usd(withheld)} already withheld you would still owe about ${usd(-diff)}.`);
  }
  if ((Number(v.overtime) > 0 || Number(v.tips) > 0 || Number(v.seniors) > 0) && r.agi > 150000) notes.push('Your income is in or above a phase-out range, so part of the overtime, tips or senior deduction is lost.');
  const am = additionalMedicareTax({ medicareWages: r.wages, filing: r.filing });
  if (am.total > 0) notes.push(`You may also owe ${usd(am.total)} of Additional Medicare Tax on Form 8959 (not included above).`);
  if (st && st.notes) notes.push(...st.notes);

  const fedText = r.net >= 0 ? `Your estimated ${r.year} federal income tax is ${usd(r.net)}` : `Credits exceed your ${r.year} federal income tax, leaving a refundable credit of ${usd(-r.net)}`;
  return {
    headline: { label: 'Federal income tax', amount: r.net },
    gross: income,
    lines,
    marginalRate: marginal,
    effectiveRate: income > 0 ? Math.max(0, r.net) / income : 0,
    summary: `${fedText}: an effective rate of ${pct(income > 0 ? Math.max(0, r.net) / income : 0)} and a marginal rate of ${pct(marginal, 0)}.`,
    notes,
  };
}
