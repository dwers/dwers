// Income tax and take-home pay by country: one page where the visitor picks a country (and its state, region or
// options), backed by the tested country engines. Each country's own inputs appear only when that country is chosen.
import * as US from './us-paycheck-calculator.js';
import * as UK from './uk-take-home-pay-calculator.js';
import * as CA from './canada-income-tax-calculator.js';
import * as AU from './australia-pay-calculator.js';
import * as DE from './brutto-netto-rechner.js';
import * as PK from './pakistan-income-tax-calculator.js';
import * as IN from './india-income-tax-calculator.js';
import * as AE from './uae-salary-calculator.js';
import * as SA from './saudi-salary-calculator.js';
import * as ZA from './south-africa-income-tax-calculator.js';
import * as IE from './ireland-take-home-pay-calculator.js';
import * as NZ from './new-zealand-pay-calculator.js';
import * as QA from './qatar-salary-calculator.js';
import * as KW from './kuwait-salary-calculator.js';
import * as OM from './oman-salary-calculator.js';
import * as BH from './bahrain-salary-calculator.js';
import * as PH from './philippines-income-tax-calculator.js';
import * as MY from './malaysia-income-tax-calculator.js';
import * as SG from './singapore-income-tax-calculator.js';
import * as NG from './nigeria-income-tax-calculator.js';
import * as KE from './kenya-income-tax-calculator.js';
import * as BD from './bangladesh-income-tax-calculator.js';
import * as EG from './egypt-income-tax-calculator.js';

// Order = how the list shows. name is what visitors pick; page is the country's own calculator.
const C = [
  ['US', 'United States', US], ['UK', 'United Kingdom', UK], ['CA', 'Canada', CA], ['AU', 'Australia', AU],
  ['DE', 'Germany', DE], ['IN', 'India', IN], ['PK', 'Pakistan', PK], ['AE', 'United Arab Emirates', AE],
  ['SA', 'Saudi Arabia', SA], ['QA', 'Qatar', QA], ['KW', 'Kuwait', KW], ['OM', 'Oman', OM], ['BH', 'Bahrain', BH],
  ['PH', 'Philippines', PH], ['MY', 'Malaysia', MY], ['SG', 'Singapore', SG], ['BD', 'Bangladesh', BD], ['NG', 'Nigeria', NG], ['KE', 'Kenya', KE], ['EG', 'Egypt', EG],
  ['IE', 'Ireland', IE], ['NZ', 'New Zealand', NZ], ['ZA', 'South Africa', ZA],
].map(([code, name, mod]) => ({ code, name, mod, main: mod.INPUTS.find(i => i.main) }));
const BY = Object.fromEntries(C.map(c => [c.code, c]));
export const COMING_SOON = ['Netherlands', 'France', 'Spain', 'Italy', 'Switzerland', 'Japan', 'Brazil', 'Mexico', 'Indonesia', 'Turkey', 'Sri Lanka', 'Nepal', 'Ghana', 'Poland', 'Sweden', 'Belgium', 'Portugal', 'Austria', 'Thailand', 'Vietnam'];

// English wording for the German engine's own fields and lines (the German page keeps its German text).
const DE_LABEL = { steuerklasse: 'Tax class', kinderfreibetraege: 'Child allowances', bundesland: 'State (Bundesland)', kirche: 'Church tax', kv: 'Health insurance', zusatzbeitrag: 'Health insurance top-up rate', kinderPV: 'Children for care insurance', geburtsjahr: 'Year of birth', pkvBeitrag: 'Private health insurance (month)', ppvBeitrag: 'Private care insurance (month)', pkvZuschuss: 'Employer pays half of private cover', rv: 'Pension insurance', alv: 'Unemployment insurance' };
const DE_OPT = { '1': 'I: single, divorced', '2': 'II: single parent', '3': 'III: married, higher earner', '4': 'IV: married, similar incomes', '5': 'V: married, lower earner', '6': 'VI: second job', gesetzlich: 'Statutory', privat: 'Private', auto: 'Same as child allowances (children under 25)', ue25: 'Children, all 25 or older' };
const DE_LINE = { lohnsteuer: 'Income tax (Lohnsteuer)', soli: 'Solidarity surcharge', kirchensteuer: 'Church tax', kv: 'Health insurance', pv: 'Long-term care insurance', rv: 'Pension insurance', alv: 'Unemployment insurance' };
const HIDE = { DE: ['zeitraum'], '*': ['currency'] };

const sub = [];
for (const c of C) for (const i of c.mod.INPUTS) {
  if (i.main || (HIDE[c.code] || []).includes(i.id) || HIDE['*'].includes(i.id)) continue;
  const x = { ...i, id: `${c.code}_${i.id}`, showIf: { field: 'country', is: [c.code] } };
  delete x.main; delete x.required;
  if (['pension', 'overtimeHours'].includes(i.id) || i.type === 'money') x.blank = true; // start empty, like the country pages
  if (c.code === 'DE') { x.label = DE_LABEL[i.id] || i.label; if (i.options) x.options = i.options.map(o => ({ ...o, label: DE_OPT[o.value] && ['steuerklasse', 'kv', 'kinderPV'].includes(i.id) ? DE_OPT[o.value] : o.label })); }
  sub.push(x);
}

export const META = {
  id: 'income-tax-calculator',
  category: 'pay-and-salary',
  title: 'Income Tax and Take-Home Pay Calculator by Country',
  short: 'Tax by country',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  currencyBy: { field: 'country', map: Object.fromEntries(C.map(c => [c.code, c.mod.META.currency])) },
  year: 'each country\'s current tax year',
  periods: ['year', 'month', 'week'],
  description: 'Pick your country and state to see income tax, social contributions and take-home pay at the current official rates for 23 countries.',
  checked: C.map(c => c.mod.META.checked).sort()[0],
  sources: C.flatMap(c => (c.mod.META.sources || []).slice(0, 2).map(s => ({ label: `${c.name}: ${s.label}`, url: s.url }))),
  assumptions: [
    'Each country uses its own tested calculator, with the tax year shown in the result. Open the country\'s own page for every option and the full method.',
    'Salary is yearly gross pay in the country\'s own currency.',
    `Coming soon: ${COMING_SOON.join(', ')}. A country goes live only once its rates are taken from its official tax authority for the current year and pass our tests.`,
  ],
  method: [
    'Choose a country; its state, region and other options appear below it.',
    'Your salary and options go to that country\'s calculator, which applies the official tax brackets, credits and social contributions for its current tax year.',
    'Take-home pay = gross salary minus income tax and employee contributions, shown per year, month or week.',
  ],
  faq: [
    { q: 'Which tax year does each country use?', a: 'Each country\'s current tax year: for example 2027 in the US, 2026/27 in the UK (April to April), 2026-27 in Australia (July to June), Tax Year 2027 in Pakistan (July 2026 to June 2027) and 2026-27 in India (April to March). The result names the year used.' },
    { q: 'Why are the UAE and Saudi Arabia results close to my salary?', a: 'Neither country taxes salaries. Only pension or social insurance contributions are taken, and mostly from citizens, so expats usually keep their full gross pay.' },
    { q: 'My country is missing. Can you add it?', a: 'Yes. Use Request a calculator at the bottom of the page. Countries are added in order of demand, once their official rates are confirmed and tested.' },
  ],
  guide: 'Income tax works differently in every country, so one number rarely fits everyone. This calculator lets you choose your country first, then the things that change your tax there: your state in the US, your province in Canada, Scotland or the rest of the UK, your German tax class, the new or old regime in India, or whether you are a citizen or an expat in the Gulf.\n\nBehind each country is its own calculator, tested against the tax authority\'s published tables and worked examples: the IRS and state revenue departments, HMRC, the Canada Revenue Agency, the Australian Taxation Office, Germany\'s Federal Ministry of Finance, FBR in Pakistan, the Income Tax Department in India, SARS, Revenue in Ireland and Inland Revenue in New Zealand. For the UAE and Saudi Arabia, where salaries are not taxed, it applies the official pension and social insurance rules. Qatar, Kuwait, Oman, Bahrain, the Philippines, Malaysia, Singapore, Bangladesh, Nigeria, Kenya and Egypt are covered the same way, each from its own tax or social insurance authority.\n\nThe answer shows your take-home pay and every deduction, with the tax year it uses. Rates are checked regularly, and each country\'s page shows the date it was last checked. For more options, open the country\'s own calculator from the result.',
};

export const INPUTS = [
  { id: 'country', label: 'Country', type: 'select', default: 'US', options: C.map(c => ({ value: c.code, label: c.name })) },
  { id: 'salary', label: 'Yearly gross salary', type: 'money', default: 60000, min: 0, step: 500, main: true, help: 'In your country\'s currency, before tax.' },
  ...sub,
];

export function calculate(v) {
  const c = BY[v.country] || C[0];
  const dv = Object.fromEntries(c.mod.INPUTS.map(i => [i.id, i.default]));
  for (const i of c.mod.INPUTS) { const k = `${c.code}_${i.id}`; if (k in v && v[k] !== undefined) dv[i.id] = v[k]; }
  dv[c.main.id] = Number(v.salary) || 0;
  if (c.code === 'DE') dv.zeitraum = 'jahr';
  const r = c.mod.calculate(dv);
  const lines = (r.lines || []).map(l => (c.code === 'DE' && DE_LINE[l.id] ? { ...l, label: DE_LINE[l.id] } : l));
  const headline = { ...r.headline, label: c.code === 'DE' ? 'Take-home pay' : r.headline.label };
  return {
    ...r, headline, lines, currency: r.currency || c.mod.META.currency,
    notes: [...(r.notes || []), `${c.name}: ${/tax year/i.test(c.mod.META.year) ? c.mod.META.year : c.mod.META.year + ' tax year'}, rates checked ${c.mod.META.checked}. More options on the ${c.mod.META.short || c.name} calculator: dwers.com/${c.mod.META.id}`],
    summary: c.code === 'DE' ? `On a yearly gross salary of ${new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(dv.brutto)}, you keep ${new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(r.headline.amount)} a year in Germany.` : r.summary,
  };
}
