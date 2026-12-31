// US capital gains tax calculator: short-term gains at ordinary rates, long-term gains and qualified dividends
// at 0/15/20% stacked on top of ordinary income (Qualified Dividends and Capital Gain Tax Worksheet), plus the 3.8% NIIT.
import { FEDERAL_SOURCES as S, FEDERAL_CHECKED, FILING_OPTIONS, yearData, standardDeduction, capitalGainsWorksheet, ordinaryTax, niit, usd, pct } from './us-federal.js';

const SCHD = { label: 'IRS Schedule D (Form 1040) 2026 (netting, $3,000 loss limit, Qualified Dividends and Capital Gain Tax Worksheet)', url: 'https://www.irs.gov/pub/irs-pdf/f1040sd.pdf' };

export const META = {
  id: 'us-capital-gains-tax-calculator',
  title: 'Capital Gains Tax Calculator 2026 and 2027',
  short: 'Capital gains tax',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2026',
  periods: [],
  description: 'Estimate federal tax on short- and long-term capital gains for 2026 or 2027, with 0%, 15% and 20% brackets stacked on your income and the 3.8% NIIT.',
  checked: FEDERAL_CHECKED,
  sources: [S.rp2026, S.rp2027, SCHD, S.niit, S.p1040],
  assumptions: [
    'Short-term gains are on assets held one year or less and are taxed like wages; long-term gains are on assets held more than one year.',
    'Qualified dividends are taxed at the same 0%, 15% and 20% rates as long-term gains.',
    'Losses are netted first; a net capital loss offsets at most $3,000 of other income a year ($1,500 if married filing separately, not offered here), and the rest carries forward.',
    'Gains on collectibles (28%), unrecaptured section 1250 gain on real estate (25%) and the home sale exclusion are not modeled.',
    'The standard deduction is used unless you enter itemized deductions; other income means wages, interest and other ordinary income before deductions.',
    'Net investment income for the 3.8% tax is your net gains, qualified dividends and any other investment income you enter; modified AGI is your AGI.',
    'State tax on gains is not included; most states tax capital gains as ordinary income.',
  ],
  method: [
    'Taxable income = other income + net short-term gain + net long-term gain + qualified dividends - deduction.',
    'Long-term gains and qualified dividends are stacked on top of ordinary taxable income: the part that falls below the 0% limit ($49,450 single, $98,900 joint, $66,200 head of household for 2026; $51,050, $102,100 and $68,350 for 2027) is taxed at 0%.',
    'The part up to the 15% limit ($545,500 single, $613,700 joint, $579,600 head of household for 2026; $563,200, $633,600 and $598,400 for 2027) is taxed at 15%, and the rest at 20%.',
    'Ordinary income and short-term gains are taxed at the regular 10% to 37% brackets (IRS Tax Table under $100,000), and the worksheet keeps the smaller of this result and regular tax on everything.',
    'The 3.8% Net Investment Income Tax applies to the smaller of net investment income and modified AGI above $200,000 ($250,000 joint).',
    'Tax on your gains is total federal tax with the gains minus total federal tax without them.',
  ],
  faq: [
    { q: 'How much capital gains tax will I pay?', a: 'Long-term gains are taxed at 0%, 15% or 20% depending on your total taxable income, and short-term gains at your ordinary rate. High earners may add the 3.8% net investment income tax.' },
    { q: 'Can I really pay 0% on capital gains?', a: 'Yes. For 2026, if your taxable income including the gain stays at or below $49,450 single or $98,900 married filing jointly, long-term gains in that range are taxed at 0%.' },
    { q: 'Why does my salary change the rate on my gains?', a: 'Gains are stacked on top of your ordinary income. The more ordinary income you have, the more of the 0% and 15% bands it uses up before your gains are counted.' },
    { q: 'Is the 3.8% net investment income tax indexed for inflation?', a: 'No. The $200,000 and $250,000 thresholds are fixed in the law, so more people pay it each year.' },
  ],
  guide: 'The federal tax on a capital gain depends first on how long you held the asset. Sell within a year and the gain is short-term: it is added to your other income and taxed at the same 10% to 37% rates as wages. Hold for more than a year and the gain is long-term, taxed at 0%, 15% or 20%. Qualified dividends from most US shares and many foreign shares get the same lower rates.\n\nWhich of those rates applies is decided by stacking. Your ordinary taxable income, after the standard deduction, fills the bands first, and long-term gains sit on top. For 2026 a single person pays 0% on gains that fit under $49,450 of total taxable income and 15% up to $545,500, with 20% above that; married couples filing jointly get $98,900 and $613,700. The 2027 limits rise to $51,050 and $563,200 for single filers. The IRS works this out on the Qualified Dividends and Capital Gain Tax Worksheet, which this calculator follows line by line.\n\nOn top of that, the 3.8% Net Investment Income Tax applies when modified adjusted gross income is above $200,000 for single filers or $250,000 for joint filers. It is charged on the smaller of your investment income or the amount above the threshold. Losses help too: capital losses cancel gains first, and up to $3,000 of any net loss can reduce other income each year.\n\nFor real estate, collectibles and sales of a main home there are special rules this estimate does not cover.',
};

export const INPUTS = [
  { id: 'longTerm', label: 'Long-term capital gain (held over 1 year)', type: 'money', default: 20000, step: 1000, main: true, help: 'Enter a loss as a negative number.' },
  { id: 'shortTerm', label: 'Short-term capital gain (held 1 year or less)', type: 'money', default: 0, step: 500, help: 'Enter a loss as a negative number.' },
  { id: 'otherIncome', label: 'Other income (wages, interest) before deductions', type: 'money', default: 60000, min: 0, step: 1000 },
  { id: 'filing', label: 'Filing status', type: 'select', default: 'single', options: FILING_OPTIONS },
  { id: 'year', label: 'Tax year', type: 'select', default: '2026', options: [{ value: '2026', label: '2026 (filed in 2027)' }, { value: '2027', label: '2027 (filed in 2028)' }] },
  { id: 'qualifiedDividends', label: 'Qualified dividends', type: 'money', default: 0, min: 0, step: 500, advanced: true },
  { id: 'otherInvestment', label: 'Of your other income: interest, rent and other investment income', type: 'money', default: 0, min: 0, step: 500, advanced: true, help: 'Used only for the 3.8% net investment income tax.' },
  { id: 'itemized', label: 'Itemized deductions (0 = standard deduction)', type: 'money', default: 0, min: 0, step: 500, advanced: true },
];

function totalTax({ other, st, lt, qd, otherInv, itemized, year, filing }) {
  const net = st + lt;
  const capInIncome = net >= 0 ? net : Math.max(-3000, net);   // Schedule D line 21 loss limit
  const netCapitalGain = Math.max(0, Math.min(lt, net));        // smaller of Schedule D lines 15 and 16
  const agi = Math.max(0, other + capInIncome + qd);
  const ded = itemized > 0 ? itemized : standardDeduction(year, filing, 0);
  const taxable = Math.max(0, agi - ded);
  const pref = qd + netCapitalGain;
  const ws = pref > 0 ? capitalGainsWorksheet(taxable, pref, year, filing) : { tax: ordinaryTax(taxable, year, filing), at0: 0, at15: 0, at20: 0, tax15: 0, tax20: 0 };
  const nii = Math.max(0, capInIncome) + qd + Math.min(otherInv, other);
  const n = niit({ nii, magi: agi, filing });
  return { agi, taxable, pref, ws, incomeTax: ws.tax, niit: n, total: ws.tax + n };
}

export function calculate(v) {
  const year = yearData(v.year).year;
  const filing = v.filing || 'single';
  const args = {
    other: Math.max(0, Number(v.otherIncome) || 0), st: Number(v.shortTerm) || 0, lt: Number(v.longTerm) || 0,
    qd: Math.max(0, Number(v.qualifiedDividends) || 0), otherInv: Math.max(0, Number(v.otherInvestment) || 0),
    itemized: Math.max(0, Number(v.itemized) || 0), year, filing,
  };
  const withG = totalTax(args);
  const without = totalTax({ ...args, st: 0, lt: 0, qd: 0 });
  const gainTax = withG.total - without.total;
  const gains = args.st + args.lt + args.qd;
  const ltTax = withG.ws.tax15 + withG.ws.tax20;
  const niitExtra = withG.niit - without.niit;
  const ordinaryExtra = gainTax - ltTax - niitExtra;

  const lines = [];
  if (ordinaryExtra > 0.005) lines.push({ id: 'short_term_tax', label: 'Tax on short-term gains (ordinary rates)', amount: ordinaryExtra, kind: 'tax' });
  lines.push({ id: 'long_term_tax', label: 'Tax on long-term gains and qualified dividends (0/15/20%)', amount: ltTax, kind: 'tax' });
  if (niitExtra > 0) lines.push({ id: 'niit', label: 'Net investment income tax (3.8%)', amount: niitExtra, kind: 'tax' });
  lines.push(
    { id: 'at_0', label: 'Long-term gain taxed at 0%', amount: withG.ws.at0, kind: 'info' },
    { id: 'at_15', label: 'Long-term gain taxed at 15%', amount: withG.ws.at15, kind: 'info' },
    { id: 'at_20', label: 'Long-term gain taxed at 20%', amount: withG.ws.at20, kind: 'info' },
    { id: 'taxable_income', label: 'Taxable income', amount: withG.taxable, kind: 'info' },
    { id: 'total_federal', label: 'Total federal income tax incl. NIIT', amount: withG.total, kind: 'info' },
  );
  const notes = [];
  if (ordinaryExtra < -0.005) notes.push(`Your net capital loss lowers tax on your other income by about ${usd(-gainTax)}.`);
  if (args.st + args.lt < -3000) notes.push(`Only $3,000 of your net loss can be used this year; ${usd(-(args.st + args.lt) - 3000)} carries forward to later years.`);
  if (withG.niit > 0 && without.niit > 0) notes.push('Part of the net investment income tax comes from your other investment income and is not counted as tax on the gains.');
  notes.push('State income tax on the gains is not included.');

  return {
    headline: { label: 'Federal tax on your gains', amount: gainTax },
    gross: gains > 0 ? gains : null,
    lines,
    effectiveRate: gains > 0 ? Math.max(0, gainTax) / gains : 0,
    summary: gains > 0
      ? `Your ${usd(gains)} of gains adds about ${usd(gainTax)} of federal tax for ${year}, an average of ${pct(Math.max(0, gainTax) / gains)} (you keep ${usd(gains - gainTax)}).`
      : gains < 0 ? `Your net capital loss lowers your ${year} federal tax by about ${usd(-gainTax)}.` : 'Enter a gain to see the federal tax on it.',
    notes,
  };
}
