// UK Capital Gains Tax calculator, tax year 2026/27 (individuals).
import { personalAllowance, gbp } from './uk-take-home-pay-calculator.js';

const pos = (x) => (x > 0 ? x : 0);

// Read from GOV.UK on 2026-12-31 (see META.sources).
export const CGT_2026 = {
  annualExemptAmount: 3000,
  basicRateBand: 37700, // UK basic rate band, used for CGT by every UK taxpayer, Scottish taxpayers included
  lowerRate: 0.18,
  higherRate: 0.24,
  badrRate: 0.18, // Business Asset Disposal Relief / Investors' Relief from 6 April 2026
};

/**
 * taxableIncome: income after personal allowance and reliefs.
 * Returns band split and tax.
 */
export function cgt({ gain, losses = 0, taxableIncome = 0, assetType = 'other' }) {
  const C = CGT_2026;
  const netGain = pos(gain - losses);
  const exempt = Math.min(C.annualExemptAmount, netGain);
  const chargeable = netGain - exempt;
  if (assetType === 'badr') {
    return { netGain, exempt, chargeable, atLower: chargeable, atHigher: 0, tax: chargeable * C.badrRate };
  }
  const bandLeft = pos(C.basicRateBand - pos(taxableIncome));
  const atLower = Math.min(chargeable, bandLeft);
  const atHigher = chargeable - atLower;
  return { netGain, exempt, chargeable, atLower, atHigher, tax: atLower * C.lowerRate + atHigher * C.higherRate };
}

export const META = {
  id: 'uk-capital-gains-tax-calculator',
  title: 'UK Capital Gains Tax Calculator 2026/27',
  short: 'UK capital gains tax',
  country: 'UK',
  lang: 'en',
  currency: 'GBP',
  year: '2026/27',
  periods: [],
  description: 'Work out UK Capital Gains Tax for 2026/27 on property, shares and other assets, with the £3,000 allowance and 18% and 24% rates.',
  checked: '2026-12-31',
  sources: [
    { label: 'GOV.UK: Capital Gains Tax rates and allowances', url: 'https://www.gov.uk/guidance/capital-gains-tax-rates-and-allowances' },
    { label: 'GOV.UK: Capital Gains Tax – rates', url: 'https://www.gov.uk/capital-gains-tax/rates' },
    { label: 'GOV.UK: Income Tax rates and Personal Allowances', url: 'https://www.gov.uk/income-tax-rates' },
    { label: 'HMRC Capital Gains Manual CG21204: available basic rate band', url: 'https://www.gov.uk/hmrc-internal-manuals/capital-gains-manual/cg21204' },
    { label: 'GOV.UK: Business Asset Disposal Relief', url: 'https://www.gov.uk/business-asset-disposal-relief' },
    { label: 'GOV.UK: Report and pay your Capital Gains Tax (UK property)', url: 'https://www.gov.uk/report-and-pay-your-capital-gains-tax/if-you-sold-a-property-in-the-uk-on-or-after-6-april-2020' },
  ],
  assumptions: [
    'You are a UK-resident individual, not a trustee or personal representative, and the gain is made in 2026/27.',
    'The gain you enter is already after costs of buying, selling and improving the asset, and after any reliefs such as Private Residence Relief.',
    'Your other income is all taxable non-savings income; the calculator takes off the personal allowance (tapered above £100,000) to find your taxable income.',
    'You have not used any of your £3,000 annual exempt amount on other gains this year.',
    'Gift Aid donations and relief-at-source pension contributions, which would widen your basic rate band, are not included.',
  ],
  method: [
    'Allowable losses and then the £3,000 annual exempt amount are taken off your gain.',
    'Your taxable income is your income minus the personal allowance of £12,570 (reduced by £1 for every £2 over £100,000).',
    'Any part of the remaining gain that fits in the unused £37,700 basic rate band is taxed at 18%; the rest at 24%.',
    'Residential property and other assets are taxed at the same 18% and 24% rates in 2026/27.',
    'Gains that qualify for Business Asset Disposal Relief or Investors\' Relief are taxed at 18%.',
  ],
  faq: [
    { q: 'What is the Capital Gains Tax allowance for 2026/27?', a: 'The annual exempt amount is £3,000 for individuals (£1,500 for most trusts).' },
    { q: 'What are the CGT rates in 2026/27?', a: '18% on gains that fall within your unused basic rate band and 24% above it, for both residential property and other assets. Business Asset Disposal Relief gains are taxed at 18%.' },
    { q: 'Do Scottish taxpayers use Scottish bands for CGT?', a: 'No. Capital Gains Tax uses the UK basic rate band of £37,700 for everyone, so Scottish income tax bands do not change your CGT rate.' },
    { q: 'When do I pay CGT on a UK property sale?', a: 'UK residents must report and pay CGT on UK residential property within 60 days of completion, unless the total gains are within the tax-free allowance.' },
    { q: 'Do I pay CGT on selling my home?', a: 'Usually not, because Private Residence Relief covers your main home if you lived in it throughout. Enter only the part of the gain that is taxable.' },
  ],
  guide:
    'Capital Gains Tax is charged on the profit you make when you sell or give away an asset that has gone up in value, such as a second home, buy-to-let property, shares outside an ISA or pension, or a valuable possession. It is the gain that is taxed, not the sale price, so take off what you paid and the costs of buying, selling and improving the asset first.\n\n' +
    'For 2026/27 everyone gets a tax-free annual exempt amount of £3,000. What is left is added on top of your taxable income. The part that fits within the £37,700 basic rate band is taxed at 18% and anything above at 24%. In 2026/27 residential property and other assets such as shares are taxed at the same rates. Gains qualifying for Business Asset Disposal Relief are taxed at 18% from 6 April 2026.\n\n' +
    'If you live in Scotland, you still use the UK basic rate band for Capital Gains Tax, even though your income tax uses Scottish bands. Losses on other disposals in the same year, or carried forward from earlier years, reduce your gain before the allowance. For UK residential property you must usually report and pay within 60 days of completion; other gains are normally reported through Self Assessment by 31 January after the tax year ends.',
};

export const INPUTS = [
  { id: 'gain', label: 'Gain on the sale', type: 'money', default: 20000, min: 0, step: 500, main: true, help: 'Sale price minus purchase price and allowable costs.' },
  { id: 'income', label: 'Your other income this tax year', type: 'money', default: 35000, min: 0, step: 500, help: 'Salary, pension and other income before the personal allowance.' },
  { id: 'assetType', label: 'What did you sell?', type: 'select', default: 'property', options: [
    { value: 'property', label: 'Residential property (not your main home)' },
    { value: 'other', label: 'Shares, funds or other assets' },
    { value: 'badr', label: 'Business asset with Business Asset Disposal Relief' },
  ] },
  { id: 'losses', label: 'Allowable losses to offset', type: 'money', default: 0, min: 0, step: 100, advanced: true },
  { id: 'region', label: 'Where you live', type: 'select', default: 'ruk', advanced: true, options: [{ value: 'ruk', label: 'England, Wales or Northern Ireland' }, { value: 'scotland', label: 'Scotland' }] },
];

export function calculate(v) {
  const income = pos(Number(v.income) || 0);
  const gain = pos(Number(v.gain) || 0);
  const taxableIncome = pos(income - personalAllowance(income));
  const r = cgt({ gain, losses: pos(Number(v.losses) || 0), taxableIncome, assetType: v.assetType });
  const lines = [];
  if (v.assetType === 'badr') {
    lines.push({ id: 'cgt_badr', label: 'Tax at 18% (Business Asset Disposal Relief)', amount: r.tax, kind: 'tax' });
  } else {
    lines.push({ id: 'cgt_18', label: `Tax at 18% on ${gbp(r.atLower)}`, amount: r.atLower * CGT_2026.lowerRate, kind: 'tax' });
    lines.push({ id: 'cgt_24', label: `Tax at 24% on ${gbp(r.atHigher)}`, amount: r.atHigher * CGT_2026.higherRate, kind: 'tax' });
  }
  lines.push(
    { id: 'exempt', label: 'Annual exempt amount used', amount: r.exempt, kind: 'info' },
    { id: 'chargeable', label: 'Chargeable gain', amount: r.chargeable, kind: 'info' },
    { id: 'taxable_income', label: 'Your taxable income', amount: taxableIncome, kind: 'info' },
  );
  const notes = [];
  if (v.region === 'scotland') notes.push('Scottish taxpayers use the UK £37,700 basic rate band for Capital Gains Tax, not the Scottish income tax bands.');
  if (v.assetType === 'property' && r.tax > 0) notes.push('For UK residential property, report and pay within 60 days of completion using HMRC\'s UK property account.');
  if (v.assetType === 'badr') notes.push('Business Asset Disposal Relief is subject to a lifetime limit on qualifying gains; gains above it are taxed at the normal rates.');
  if (gain > 0 && r.chargeable === 0) notes.push('Your gain is covered by the £3,000 allowance and any losses, so no tax is due.');
  return {
    headline: { label: 'Capital Gains Tax', amount: r.tax },
    gross: gain,
    lines,
    marginalRate: v.assetType === 'badr' ? CGT_2026.badrRate : (r.atHigher > 0 || taxableIncome >= CGT_2026.basicRateBand ? CGT_2026.higherRate : CGT_2026.lowerRate),
    effectiveRate: gain > 0 ? r.tax / gain : 0,
    summary: `You owe ${gbp(r.tax)} Capital Gains Tax on a gain of ${gbp(gain)}, an effective rate of ${gain > 0 ? (r.tax / gain * 100).toFixed(1) : '0'}%.`,
    notes,
  };
}
