// Tests for engines/brutto-netto-rechner.js   Run: node tests/brutto-netto-rechner.test.mjs
// Expected values come from external sources (see comment on each block), never from the engine.
// Tolerance: 0 cent for Lohnsteuer/Soli (PAP rounding is exact); 0.01 EUR for single social-insurance items
// (payroll rounding of each contribution to the cent); KiSt vs rechner-hub 0.01 EUR (that site rounds half-up,
// the law truncates fractions of a cent).
import assert from 'node:assert/strict';
import { calculate, pap2026, META, INPUTS } from '../engines/brutto-netto-rechner.js';

let pass = 0, fail = 0;
function check(name, fn) {
  try { fn(); pass++; console.log('PASS', name); }
  catch (e) { fail++; console.log('FAIL', name, '-', e.message); }
}
const near = (got, exp, tol, what) => assert.ok(Math.abs(got - exp) <= tol + 1e-9, `${what}: got ${got}, expected ${exp}`);
const line = (r, id) => r.lines.find((l) => l.id === id).amount;
const base = { zeitraum: 'monat', steuerklasse: '1', kinderfreibetraege: '0', bundesland: 'NW', kirche: false, kv: 'gesetzlich',
  zusatzbeitrag: 2.9, kinderPV: 'auto', geburtsjahr: 0, pkvBeitrag: 0, ppvBeitrag: 0, pkvZuschuss: true, rv: true, alv: true };
const calc = (o) => calculate({ ...base, ...o });

// ---------------------------------------------------------------------------------------------------------
// A) Monthly Lohnsteuer, Steuerklassen I-VI, KV-Zusatzbeitrag 2.9 %, childless, no church tax.
//    Source: steuerklassen.com result pages (PAP 2026 = rules employers apply in January 2027), opened 2026-12-31:
//    https://www.steuerklassen.com/brutto-netto-rechner/1500/  .../3000/  .../4500/  .../7000/
//    3000 and 4500 rows confirmed identically by https://rechner-hub.de/lohnsteuertabelle/2026/
// ---------------------------------------------------------------------------------------------------------
const tableA = {
  1500: [9.25, 0, 0, 9.25, 152.83, 174.58],
  3000: [293.08, 198.75, 35.33, 293.08, 625.66, 665.00],
  4500: [650.16, 538.08, 300.16, 650.16, 1112.58, 1156.91],
  7000: [1430.33, 1286.91, 879.50, 1430.33, 2005.16, 2049.50],
};
for (const [g, arr] of Object.entries(tableA)) {
  arr.forEach((exp, i) => check(`A LSt monthly ${g} EUR StKl ${i + 1} = ${exp}`, () => {
    const r = calc({ brutto: Number(g), steuerklasse: String(i + 1) });
    near(line(r, 'lohnsteuer') / 12, exp, 0, 'Lohnsteuer/Monat');
  }));
}
check('A Soli monthly 7000 EUR StKl VI = 42.08 (steuerklassen.com/7000)', () => near(line(calc({ brutto: 7000, steuerklasse: '6' }), 'soli') / 12, 42.08, 0, 'Soli'));
check('A Soli monthly 7000 EUR StKl I = 0 (steuerklassen.com/7000)', () => near(line(calc({ brutto: 7000 }), 'soli'), 0, 0, 'Soli'));

// ---------------------------------------------------------------------------------------------------------
// B) Annual Lohnsteuer (LZZ = Jahr), finanz.de test protocol CSV, checked against the BMF PAP 2026 there
//    (column "Lohnsteuer Programmablaufplan pro Jahr"). https://www.finanz.de/redaktion/rechner-pruefung/
//    CSV: https://www.finanz.de/assets/pruefung/lohnsteuer-2026.csv  (opened 2026-12-31)
//    Inputs: monthly gross x 12 as annual salary, statutory KV 2.9 %, no church tax, no children (StKl II: one child).
// ---------------------------------------------------------------------------------------------------------
const csv = {
  3: '600 0;850 0;1000 0;1250 0;1500 0;2000 0;2500 0;2750 54;3000 424;3250 846;3500 1322;3750 1850;4000 2422;4250 3006;4500 3602;4750 4206;5000 4822;5500 6082;5812.5 6890;6000 7448;6500 8976;7000 10554;7500 12182;8000 13864;8450 15418;9000 17582;10000 21708;12000 30706;15000 45656;18000 60776;20000 70856;25000 96056',
  5: '600 614;850 944;1000 1142;1250 1472;1500 1834;1750 2570;2000 3576;2250 4582;2500 5588;2750 6594;3000 7508;3250 8410;3500 9352;3750 10334;4000 11339;4250 12345;4500 13351;4750 14357;5000 15364;5500 17376;5812.5 18633;6000 19491;6500 21776;7000 24062;7500 26347;8000 28633;8450 30690;9000 33462;10000 38502;12000 48582;15000 63702;18000 78822;20000 88902;25000 115885',
  1: '1500 111;3000 3517;12000 41673;25000 107310',
  4: '1500 111;12000 41673;25000 107310',
  6: '600 804;12000 49114;25000 116455',
  2: '2000 219;12000 40059;25000 105581',
};
for (const [stkl, list] of Object.entries(csv)) {
  for (const item of list.split(';')) {
    const [g, exp] = item.split(' ').map(Number);
    check(`B LSt annual StKl ${stkl} at ${g}/month = ${exp}`, () => {
      const o = { zeitraum: 'jahr', brutto: g * 12, steuerklasse: stkl };
      if (stkl === '2') o.kinderfreibetraege = '1';
      // annual Lohnsteuer is computed directly by the PAP (no minijob shortcut): use the PAP for <= 633/month
      const got = g <= 633
        ? pap2026({ LZZ: 1, RE4: g * 1200, STKL: Number(stkl), ZKF: 0, KVZ: 2.9, PKV: 0, PVS: 0, PVZ: 1, PVA: 0, R: 0, KRV: 0, ALV: 0 }).LSTJAHR
        : line(calc(o), 'lohnsteuer');
      near(got, exp, 0, 'Lohnsteuer/Jahr');
    });
  }
}

// ---------------------------------------------------------------------------------------------------------
// C) Steuerklasse I with Soli and Kirchensteuer 8 % / 9 %, monthly.
//    Source: https://rechner-hub.de/lohnsteuertabelle/2026/ (opened 2026-12-31)
// ---------------------------------------------------------------------------------------------------------
const tableC = [
  [4000, 524.50, 0, 41.96, 47.21], [6000, 1074.33, 0, 85.95, 96.69], [8000, 1810.33, 13.62, 144.83, 162.93],
  [9500, 2422.75, 86.50, 193.82, 218.05], [10000, 2632.75, 111.49, 210.62, 236.95],
];
for (const [g, lst, soli, k8, k9] of tableC) {
  check(`C StKl I ${g}/month: LSt ${lst}, Soli ${soli}, KiSt 8% ${k8}, 9% ${k9}`, () => {
    const by = calc({ brutto: g, kirche: true, bundesland: 'BY' });
    const nw = calc({ brutto: g, kirche: true, bundesland: 'NW' });
    near(line(by, 'lohnsteuer') / 12, lst, 0, 'LSt');
    near(line(by, 'soli') / 12, soli, 0, 'Soli');
    near(line(by, 'kirchensteuer') / 12, k8, 0.01, 'KiSt 8 %');
    near(line(nw, 'kirchensteuer') / 12, k9, 0.01, 'KiSt 9 %');
  });
}
check('C rechner-hub row StKl III 4000 = 201.83, 9500 = 1634.50, StKl VI 2000 = 342.33', () => {
  near(line(calc({ brutto: 4000, steuerklasse: '3' }), 'lohnsteuer') / 12, 201.83, 0, 'III 4000');
  near(line(calc({ brutto: 9500, steuerklasse: '3' }), 'lohnsteuer') / 12, 1634.50, 0, 'III 9500');
  near(line(calc({ brutto: 2000, steuerklasse: '6' }), 'lohnsteuer') / 12, 342.33, 0, 'VI 2000');
});

// ---------------------------------------------------------------------------------------------------------
// D) Children: Kinderfreibeträge reduce the base for Soli/KiSt (PAP: KFB 9,756 EUR per child, 4,878 in StKl IV).
//    Expected Soli is read from the official 2026 income-tax tables (Grund-/Splittingtabelle incl. Soli column) at
//    https://rechner-hub.de/einkommensteuer-rechner/einkommensteuertabelle/ (opened 2026-12-31). The annual gross was
//    chosen BY HAND so that zvE after Kinderfreibeträge hits a table row:
//    gross > 101,400 => Vorsorgepauschale (PAP 2026) = ceil(101,400*9.3% + 69,750*(8.45% + PV)) EUR.
//    PV with 1 child 1.8 % -> VSP 16,580; with 2 children 1.55 % -> VSP 16,406.
//    KiSt expected = floor(JBMG * rate) to the cent (fractions of a cent are dropped, lohn-info.de/kirchensteuer.html).
// ---------------------------------------------------------------------------------------------------------
const tableD = [
  // [stkl, zkf, annual gross, land, table ESt (= JBMG), Soli from table]
  ['1', '1', 107602, 'NW', 22464, 251.56],   // 107602-1266-16580-9756 = 80,000 (Grundtabelle)
  ['4', '1', 112724, 'NW', 26664, 751.36],   // 112724-1266-16580-4878 = 90,000 (Grundtabelle)
  ['2', '1', 181862, 'NW', 51864, 2852.52],  // 181862-(4260+1266)-16580-9756 = 150,000 (Grundtabelle)
  ['3', '2', 217184, 'BY', 53328, 1502.73],  // 217184-1266-16406-19512 = 180,000 (Splittingtabelle)
];
for (const [stkl, zkf, g, land, jbmg, soli] of tableD) {
  check(`D StKl ${stkl} with ${zkf} Kinderfreibetrag(e), ${g}/year: Soli ${soli}`, () => {
    const r = calc({ zeitraum: 'jahr', brutto: g, steuerklasse: stkl, kinderfreibetraege: zkf, kirche: true, bundesland: land });
    near(line(r, 'soli'), soli, 0, 'Soli');
    const rate = land === 'BY' ? 8 : 9;
    near(line(r, 'kirchensteuer'), Math.floor(jbmg * rate) / 100, 0, 'KiSt');
  });
}
check('D children do not change Lohnsteuer itself (StKl I, 1 KFB vs 0, both without PV surcharge)', () => {
  const a = calc({ zeitraum: 'jahr', brutto: 107602, kinderfreibetraege: '1' });
  const b = calc({ zeitraum: 'jahr', brutto: 107602, kinderfreibetraege: '0', kinderPV: '1' });
  near(line(a, 'lohnsteuer'), line(b, 'lohnsteuer'), 0, 'LSt');
  assert.ok(line(a, 'soli') < line(b, 'soli'), 'Soli lower with Kinderfreibetrag');
});

// ---------------------------------------------------------------------------------------------------------
// E) Social insurance 2027 (employee shares, monthly), Steuerklasse I, childless, KV-Zusatzbeitrag 2.9 %.
//    Source: finanz.de Brutto-Netto-Rechner 2027 (social part uses the adopted 2027 values), opened 2026-12-31:
//    https://www.finanz.de/steuern/brutto-netto-rechner/?brutto=3990 / ?brutto=6027 / ?brutto=9500 / ?brutto=1500
// ---------------------------------------------------------------------------------------------------------
const tableE = [
  [3990, 349.13, 107.73, 371.07, 51.87],
  [6027, 527.36, 162.73, 560.51, 78.35],
  [9500, 557.81, 172.13, 823.05, 115.05],  // above both BBG (KV/PV 6,375; RV/ALV 8,850)
  [1500, 110.99, 35.85, 117.97, 16.49],    // Übergangsbereich (Midijob) 2027
];
for (const [g, kv, pv, rv, alv] of tableE) {
  check(`E SV 2027 ${g}/month: KV ${kv}, PV ${pv}, RV ${rv}, ALV ${alv}`, () => {
    const r = calc({ brutto: g });
    near(line(r, 'kv') / 12, kv, 0.01, 'KV'); near(line(r, 'pv') / 12, pv, 0.01, 'PV');
    near(line(r, 'rv') / 12, rv, 0.01, 'RV'); near(line(r, 'alv') / 12, alv, 0.01, 'ALV');
  });
}
// Midijob worked example 2027 (1,000 EUR, Zusatzbeitrag 3.0 %, with child, not Saxony):
// https://lohn-info.de/uebergangsbereich_gleitzone_2027.html -> AN: KV 47.25, PV 9.66, RV 49.94, ALV 6.98
check('E Midijob 1000/month lohn-info example: KV 47.25, PV 9.66, RV 49.94, ALV 6.98', () => {
  const r = calc({ brutto: 1000, zusatzbeitrag: 3.0, kinderPV: '1' });
  near(line(r, 'kv') / 12, 47.25, 0.01, 'KV'); near(line(r, 'pv') / 12, 9.66, 0.01, 'PV');
  near(line(r, 'rv') / 12, 49.94, 0.01, 'RV'); near(line(r, 'alv') / 12, 6.98, 0.01, 'ALV');
});
// PV employee rates 2027 from TK (https://www.tk.de/firmenkunden/versicherung/jahreswechsel/jw-beitraege-und-rechengroessen/pv-beitrag-2027-2148006):
// childless 2.7 %, 1 child 1.8 %, 3 children under 25 1.3 %, 5+ 0.8 %; Saxony employee 2.3 % + surcharge.
check('E PV 2027 rates at 4000/month: childless 108.00, 1 child 72.00, 3 children 52.00, 5 children 32.00, Saxony childless 128.00', () => {
  near(line(calc({ brutto: 4000 }), 'pv') / 12, 108.00, 0.01, 'childless');
  near(line(calc({ brutto: 4000, kinderPV: '1' }), 'pv') / 12, 72.00, 0.01, '1 child');
  near(line(calc({ brutto: 4000, kinderPV: '3' }), 'pv') / 12, 52.00, 0.01, '3 children');
  near(line(calc({ brutto: 4000, kinderPV: '5' }), 'pv') / 12, 32.00, 0.01, '5 children');
  near(line(calc({ brutto: 4000, bundesland: 'SN' }), 'pv') / 12, 128.00, 0.01, 'Saxony');
  near(line(calc({ brutto: 4000, geburtsjahr: 2006 }), 'pv') / 12, 72.00, 0.01, 'under 23: no surcharge');
});
// PKV employer subsidy 2027 maximum: 557.81 KV, 114.75 PV (82.88 Saxony) – https://lohn-info.de/privatversichert_2027.html
check('E PKV 2027: subsidy capped at 557.81 + 114.75; net premium deducted', () => {
  const r = calc({ brutto: 8000, kv: 'privat', pkvBeitrag: 1400, ppvBeitrag: 300 });
  near(line(r, 'kv') / 12, 1400 - 557.81, 0.01, 'KV net'); near(line(r, 'pv') / 12, 300 - 114.75, 0.01, 'PV net');
  const s = calc({ brutto: 8000, kv: 'privat', pkvBeitrag: 1400, ppvBeitrag: 300, bundesland: 'SN' });
  near(line(s, 'pv') / 12, 300 - 82.88, 0.01, 'PV net Saxony');
  const h = calc({ brutto: 8000, kv: 'privat', pkvBeitrag: 600, ppvBeitrag: 80 });
  near(line(h, 'kv') / 12, 300, 0.01, 'half-of-premium rule');
});

// ---------------------------------------------------------------------------------------------------------
// F) Full net pay cross-check = gross - Lohnsteuer/Soli (rechner-hub PAP 2026 table) - social 2027 (finanz.de / official rates)
// ---------------------------------------------------------------------------------------------------------
check('F Net 9500/month StKl I NW = 9500 - 2422.75 - 86.50 - 1668.04 = 5322.71', () => near(calc({ brutto: 9500 }).headline.amount / 12, 5322.71, 0.02, 'Netto'));
check('F Net 4000/month StKl I NW = 4000 - 524.50 - (350+108+372+52) = 2593.50', () => near(calc({ brutto: 4000 }).headline.amount / 12, 2593.50, 0.02, 'Netto'));
check('F Net 4000/month StKl III NW, childless = 4000 - 201.83 - (350+108+372+52) = 2916.17', () =>
  near(calc({ brutto: 4000, steuerklasse: '3' }).headline.amount / 12, 2916.17, 0.02, 'Netto'));
check('F Net 6000/month StKl I NW = 6000 - 1074.33 - (525+162+558+78) = 3602.67', () => near(calc({ brutto: 6000 }).headline.amount / 12, 3602.67, 0.02, 'Netto'));

// ---------------------------------------------------------------------------------------------------------
// G) Contract shape
// ---------------------------------------------------------------------------------------------------------
check('G META/INPUTS contract', () => {
  assert.equal(META.id, 'brutto-netto-rechner'); assert.equal(META.lang, 'de'); assert.equal(META.currency, 'EUR');
  assert.deepEqual(META.periods, ['year', 'month']);
  assert.ok(META.description.length <= 155, 'description length ' + META.description.length);
  assert.ok(META.faq.length >= 2 && META.faq.length <= 5);
  const words = META.guide.split(/\s+/).length; assert.ok(words >= 150 && words <= 400, 'guide words ' + words);
  assert.equal(INPUTS.filter((i) => i.main).length, 1);
  const r = calc({ brutto: 4000 });
  assert.equal(r.gross, 48000); assert.equal(r.lines.length, 7);
  assert.ok(r.effectiveRate > 0.3 && r.effectiveRate < 0.4); assert.ok(r.marginalRate > 0.4 && r.marginalRate < 0.6);
  assert.ok(typeof r.summary === 'string' && r.summary.includes('€'));
  const z = calc({ brutto: 0 }); assert.equal(z.headline.amount, 0);
});
check('G Minijob 600/month: only RV 3.6 % (21.60), no tax', () => {
  const r = calc({ brutto: 600 });
  near(line(r, 'rv') / 12, 21.60, 0.01, 'RV'); near(line(r, 'lohnsteuer'), 0, 0, 'LSt'); near(line(r, 'kv'), 0, 0, 'KV');
});

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
