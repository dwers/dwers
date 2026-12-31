import assert from 'node:assert/strict';
import { calculate, INPUTS } from '../engines/sales-tax-vat-calculator.js';
let n = 0;
const near = (a, b, tol, msg) => { assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`); console.log('PASS', msg); n++; };
const base = Object.fromEntries(INPUTS.map(i => [i.id, i.default]));
const T = r => r.lines.filter(l => l.kind === 'tax').reduce((s, l) => s + l.amount, 0);
const c = x => Math.round(x * 100) / 100;
// GOV.UK rates of VAT page: car seat net £100 at 5% -> VAT £5, total £105; book £20 at 0% -> £0
let r = calculate({ ...base, region: 'UK-5', amount: 100 });
near(T(r), 5, 1e-9, 'GOV.UK reduced rate example £5'); near(r.headline.amount, 105, 1e-9, 'GOV.UK total £105');
r = calculate({ ...base, region: 'UK-0', amount: 20 }); near(T(r), 0, 0, 'GOV.UK zero-rate book £0');
// GOV.UK VAT rates: standard 20%; removing VAT from £120 = £100
r = calculate({ ...base, region: 'UK-20', mode: 'remove', amount: 120 }); near(r.headline.amount, 100, 1e-9, 'remove 20% VAT from £120');
// ATO How GST works: 10%; GST in a GST-inclusive price = 1/11 ($110 -> $10)
r = calculate({ ...base, region: 'AU-10', mode: 'remove', amount: 110 }); near(T(r), 10, 1e-9, 'ATO 1/11 rule $110 -> $10');
r = calculate({ ...base, region: 'AU-10', amount: 100 }); near(r.headline.amount, 110, 1e-9, 'ATO $100 + GST = $110');
// Revenu Québec: GST 5% and QST 9.975% both on the sale price -> $100 => $5.00 + $9.98 = $114.98
r = calculate({ ...base, region: 'CA-QC', amount: 100 });
near(c(r.lines.find(l => l.label.startsWith('GST')).amount), 5, 0, 'QC GST $5.00');
near(c(r.lines.find(l => l.label.startsWith('QST')).amount), 9.98, 0, 'QC QST $9.98');
near(c(r.headline.amount), 114.98, 1e-9, 'QC total $114.98');
// CRA table: Ontario HST 13% ($100 -> $113); Nova Scotia 14% since April 1, 2025; BC 5% GST + 7% PST
r = calculate({ ...base, region: 'CA-ON', amount: 100 }); near(r.headline.amount, 113, 1e-9, 'ON HST 13%');
r = calculate({ ...base, region: 'CA-NS', amount: 100 }); near(r.headline.amount, 114, 1e-9, 'NS HST 14%');
r = calculate({ ...base, region: 'CA-BC', amount: 100 }); near(r.headline.amount, 112, 1e-9, 'BC GST+PST 12%');
// German UStG s.12: 19% and 7%
r = calculate({ ...base, region: 'DE-19', amount: 100 }); near(r.headline.amount, 119, 1e-9, 'DE 19%');
r = calculate({ ...base, region: 'DE-7', mode: 'remove', amount: 107 }); near(r.headline.amount, 100, 1e-9, 'DE remove 7%');
// Tax Foundation midyear 2026: CA 7.25% state; CA combined with avg local 9.03%; TX 6.25%; OR 0%; NJ 6.625% (table 6.63)
r = calculate({ ...base, region: 'US-CA', amount: 100 }); near(T(r), 7.25, 1e-9, 'CA state 7.25%');
r = calculate({ ...base, region: 'US-CA', amount: 100, avgLocal: true }); near(T(r), 9.03, 1e-9, 'CA combined avg 9.03%');
r = calculate({ ...base, region: 'US-TX', amount: 100, avgLocal: true }); near(T(r), 8.20, 1e-9, 'TX combined avg 8.20%');
r = calculate({ ...base, region: 'US-OR', amount: 100 }); near(T(r), 0, 0, 'Oregon no sales tax');
r = calculate({ ...base, region: 'US-NJ', amount: 1000 }); near(T(r), 66.25, 1e-9, 'NJ 6.625%');
r = calculate({ ...base, region: 'US-NY', amount: 100, local: 4.5 }); near(T(r), 8.5, 1e-9, 'NY 4% + 4.5% custom local (NYC 8.875 incl. MCTD not modeled)');
console.log(`${n} checks passed`);
