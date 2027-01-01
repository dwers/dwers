// The country picker must give exactly what each tested country calculator gives for the same inputs.
// Expected values come from the country engines, which carry their own tests against official sources.
import assert from 'node:assert/strict';
import { INPUTS, calculate, META } from '../engines/income-tax-calculator.js';
let n = 0; const t = (m, f) => { f(); n++; console.log('PASS', m); };
const base = () => Object.fromEntries(INPUTS.map(i => [i.id, i.default]));
const CASES = { US: ['us-paycheck-calculator', 85000], UK: ['uk-take-home-pay-calculator', 42000], CA: ['canada-income-tax-calculator', 90000], AU: ['australia-pay-calculator', 95000], DE: ['brutto-netto-rechner', 55000], PK: ['pakistan-income-tax-calculator', 3600000], IN: ['india-income-tax-calculator', 1800000], AE: ['uae-salary-calculator', 240000], SA: ['saudi-salary-calculator', 180000], ZA: ['south-africa-income-tax-calculator', 450000], IE: ['ireland-take-home-pay-calculator', 52000], NZ: ['new-zealand-pay-calculator', 78000], QA: ['qatar-salary-calculator', 240000], KW: ['kuwait-salary-calculator', 18000], OM: ['oman-salary-calculator', 15000], BH: ['bahrain-salary-calculator', 12000], PH: ['philippines-income-tax-calculator', 720000], MY: ['malaysia-income-tax-calculator', 96000], SG: ['singapore-income-tax-calculator', 90000], NG: ['nigeria-income-tax-calculator', 6000000], KE: ['kenya-income-tax-calculator', 1800000], BD: ['bangladesh-income-tax-calculator', 900000], EG: ['egypt-income-tax-calculator', 360000] };
for (const [cc, [id, sal]] of Object.entries(CASES)) {
  const mod = await import(`../engines/${id}.js`);
  t(`${cc} matches ${id} at ${sal}`, () => {
    const dv = Object.fromEntries(mod.INPUTS.map(i => [i.id, i.default])); const main = mod.INPUTS.find(i => i.main);
    dv[main.id] = sal; if (cc === 'DE') dv.zeitraum = 'jahr';
    for (const i of mod.INPUTS) if (INPUTS.find(x => x.id === `${cc}_${i.id}`)?.blank && i.type === 'money') dv[i.id] = dv[i.id]; // same defaults
    const v = { ...base(), country: cc, salary: sal };
    for (const i of mod.INPUTS) if (`${cc}_${i.id}` in v) v[`${cc}_${i.id}`] = dv[i.id];
    const a = calculate(v), b = mod.calculate(dv);
    assert.equal(Math.round(a.headline.amount * 100), Math.round(b.headline.amount * 100));
    assert.equal(a.currency, mod.META.currency);
    assert.equal(a.lines.length, b.lines.length);
  });
}
t('US state choice reaches the US engine (CA state tax > TX)', () => {
  const v = { ...base(), country: 'US', salary: 100000 };
  const tx = calculate({ ...v, US_state: 'TX' }).headline.amount, ca = calculate({ ...v, US_state: 'CA' }).headline.amount; assert.ok(ca < tx);
});
t('Canada province reaches the engine (QC differs from ON)', () => {
  const v = { ...base(), country: 'CA', salary: 100000 };
  assert.notEqual(calculate({ ...v, CA_province: 'ON' }).headline.amount, calculate({ ...v, CA_province: 'QC' }).headline.amount);
});
t('German result uses English labels', () => {
  const r = calculate({ ...base(), country: 'DE', salary: 60000 }); assert.equal(r.headline.label, 'Take-home pay'); assert.ok(r.lines.some(l => l.label.startsWith('Income tax')));
});
t('Every country field is shown only for its country', () => { for (const i of INPUTS.slice(2)) assert.ok(i.showIf && i.showIf.field === 'country' && i.showIf.is.length === 1); });
t('Currency follows the country', () => { assert.equal(META.currencyBy.map.PK, 'PKR'); assert.equal(META.currencyBy.map.IN, 'INR'); assert.equal(META.currencyBy.map.AE, 'AED'); });
console.log(`${n} passed`);
