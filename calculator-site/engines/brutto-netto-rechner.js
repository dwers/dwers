// Brutto-Netto-Rechner (Deutschland) – Lohnzahlungszeitraum Januar 2027.
//
// Lohnsteuer / Solidaritätszuschlag / Kirchensteuer-Bemessungsgrundlage:
//   Implementierung des amtlichen Programmablaufplans (PAP) für die maschinelle Lohnsteuerberechnung 2026
//   (BMF-Schreiben vom 12.11.2025, XML-Pseudocode "Lohnsteuer2026", ITZBund, Version 1.0 vom 23.10.2025).
//   Nach dem BMF-Schreiben vom 04.12.2026 (IV C 5 - S 2361/00025/017/034) ist dieser PAP 2026 auch ab Januar 2027
//   anzuwenden, bis die endgültigen PAP 2027 veröffentlicht sind (das Einkommensteuerreformgesetz 2027 war am
//   Stichtag noch nicht verkündet; die PAP 2027 liegen nur als Entwurf vom 08.10.2026 vor).
//   Rundungen folgen exakt dem PAP (BigDecimal ROUND_DOWN / ROUND_UP); intern wird mit ganzzahligen Cent gerechnet.
//
// Sozialversicherung: Werte 2027 (Sozialversicherungs-Rechengrößenverordnung 2027, Beitragssätze 2027).

const fmtEUR = (n, dec = 0) =>
  new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);
const fmtPct = (r) => new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }).format(r * 100) + ' %';

// ---------- Sozialversicherung 2027 ----------
export const SV2027 = {
  bbgRvAlvMonat: 8850, bbgRvAlvJahr: 106200,      // eine bundeseinheitliche BBG (allgemeine RV) seit 2025
  bbgKvPvMonat: 6375, bbgKvPvJahr: 76500,
  versicherungspflichtgrenzeJahr: 84150,
  rvSatz: 0.186, alvSatz: 0.026,
  kvSatz: 0.146, zusatzbeitragDurchschnitt: 2.9,    // % (BMG, 30.10.2026)
  pvSatz: 0.036, pvAnSachsen: 0.023, pvAnStandard: 0.018,
  pvKinderlosenzuschlag: 0.009,                      // 2027: 0,9 Prozentpunkte (Pflegeneuordnungsgesetz)
  pvAbschlagJeKind: 0.0025,                          // 2. bis 5. Kind unter 25
  geringfuegigkeitsgrenze: 633, uebergangsbereichOben: 2000, faktorF: 0.7683,
  minijobRvAgSatz: 0.15, minijobMindestBemessung: 175,
};

// ---------- PAP 2026 (Lohnsteuer) ----------
// Alle Geldbeträge in ganzzahligen Cent, außer wo "Euro" steht. Rundung exakt wie im PAP.
const fdiv = (a, b) => Math.floor(a / b);           // ROUND_DOWN für nicht-negative ganze Zahlen
const cdiv = (a, b) => Math.ceil(a / b);            // ROUND_UP für nicht-negative ganze Zahlen

const PAP = {
  BBGRVALV: 101400, BBGKVPV: 69750,                 // Euro (Werte 2026, fest im PAP 2026)
  GFB: 12348, SOLZFREI: 20350,
  W1STKL5: 14071, W2STKL5: 34939, W3STKL5: 222260,
};

// TAB4 (Altersentlastungsbetrag, Prozentsatz in Promille) und TAB5 (Höchstbetrag in Euro), Index 0..54
const TAB4 = [], TAB5 = [];
(function buildTabs() {
  TAB4[0] = 0; TAB5[0] = 0;
  for (let k = 1; k <= 16; k++) { TAB4[k] = 400 - 16 * (k - 1); TAB5[k] = 1900 - 76 * (k - 1); }
  TAB4[17] = 152; TAB5[17] = 722; TAB4[18] = 144; TAB5[18] = 684;
  for (let k = 19; k <= 54; k++) { TAB4[k] = 140 - 4 * (k - 19); TAB5[k] = 665 - 19 * (k - 19); }
})();

// § 32a EStG Tarif 2026 (UPTAB26). X in ganzen Euro, Ergebnis ST in ganzen Euro (vor KZTAB).
function uptab26(X) {
  if (X < PAP.GFB + 1) return 0;
  if (X < 17800) {
    const d = X - 12348;                               // Y = d/10000 (exakt, 4 Nachkommastellen)
    return fdiv((91451 * d + 1400000000) * d, 1e10);   // (914,51·Y + 1400)·Y
  }
  if (X < 69879) {
    const d = X - 17799;
    return fdiv((1731 * d + 239700000) * d + 1034870000000, 1e9); // (173,10·Y + 2397)·Y + 1034,87
  }
  if (X < 277826) return fdiv(42 * X - 1113563, 100);  // 0,42·X − 11.135,63
  return fdiv(45 * X - 1947038, 100);                  // 0,45·X − 19.470,38
}

function up5_6(ZX) {
  const st1 = uptab26(fdiv(ZX * 125, 100));
  const st2 = uptab26(fdiv(ZX * 75, 100));
  const diff = (st1 - st2) * 2;
  const mist = fdiv(ZX * 14, 100);
  return mist > diff ? mist : diff;
}

function mst5_6(X) {
  const ZZX = X;
  let ST;
  if (ZZX > PAP.W2STKL5) {
    ST = up5_6(PAP.W2STKL5);
    if (ZZX > PAP.W3STKL5) {
      ST = fdiv(ST * 100 + (PAP.W3STKL5 - PAP.W2STKL5) * 42, 100);
      ST = fdiv(ST * 100 + (ZZX - PAP.W3STKL5) * 45, 100);
    } else {
      ST = fdiv(ST * 100 + (ZZX - PAP.W2STKL5) * 42, 100);
    }
  } else {
    ST = up5_6(ZZX);
    if (ZZX > PAP.W1STKL5) {
      const VERGL = ST;
      const st = up5_6(PAP.W1STKL5);
      const HOCH = fdiv(st * 100 + (ZZX - PAP.W1STKL5) * 42, 100);
      ST = HOCH < VERGL ? HOCH : VERGL;
    }
  }
  return ST;
}

/**
 * Lohnsteuer nach PAP 2026 für laufenden Arbeitslohn (ohne sonstige Bezüge, ohne Versorgungsbezüge).
 * p: { LZZ: 1|2, RE4 (Cent), STKL 1..6, ZKF (Zahl), KVZ (Prozent, 2 Nachkommastellen), PKV 0|1, PKPV (Cent/Monat),
 *      PKPVAGZ (Cent/Monat), PVS 0|1, PVZ 0|1, PVA 0..4, R 0|1, KRV 0|1, ALV 0|1, ALTER1 0|1, AJAHR }
 * Rückgabe in Cent für den Lohnzahlungszeitraum: { LSTLZZ, SOLZLZZ, BK } sowie Zwischenwerte.
 */
export function pap2026(p) {
  const LZZ = p.LZZ || 1, STKL = p.STKL, ZKF = p.ZKF || 0;
  // MPARA
  const kvzH = Math.round((p.KVZ || 0) * 100);                       // Zusatzbeitrag in Hundertstel-Prozent
  const KVSATZAN_e6 = 70000 + kvzH * 50;                              // KVZ/2/100 + 0,07 (in Millionstel)
  let PVSATZAN_e6 = p.PVS === 1 ? 23000 : 18000;
  if (p.PVZ === 1) PVSATZAN_e6 += 6000; else PVSATZAN_e6 -= (p.PVA || 0) * 2500;
  // MRE4JL
  const ZRE4J = LZZ === 1 ? p.RE4 : LZZ === 2 ? p.RE4 * 12 : LZZ === 3 ? fdiv(p.RE4 * 360, 7) : p.RE4 * 360;
  // MRE4 (keine Versorgungsbezüge) -> MRE4ALTE
  let ALTE = 0;
  if (p.ALTER1 === 1) {
    const K = p.AJAHR < 2006 ? 1 : p.AJAHR < 2058 ? p.AJAHR - 2004 : 54;
    ALTE = cdiv(ZRE4J * TAB4[K], 100000);                            // Euro, aufgerundet
    if (ALTE > TAB5[K]) ALTE = TAB5[K];
  }
  // MRE4ABZ
  let ZRE4 = ZRE4J - ALTE * 100; if (ZRE4 < 0) ZRE4 = 0;
  const ZRE4VP = ZRE4J;
  // MZTABFB
  let ANP = 0, EFA = 0, SAP = 0, KFB = 0, KZTAB = 1;
  if (STKL < 6 && ZRE4 > 0) ANP = ZRE4 < 123000 ? cdiv(ZRE4, 100) : 1230;
  if (STKL === 1) { SAP = 36; KFB = Math.floor(ZKF * 9756); }
  else if (STKL === 2) { EFA = 4260; SAP = 36; KFB = Math.floor(ZKF * 9756); }
  else if (STKL === 3) { KZTAB = 2; SAP = 36; KFB = Math.floor(ZKF * 9756); }
  else if (STKL === 4) { SAP = 36; KFB = Math.floor(ZKF * 4878); }
  else if (STKL === 5) { SAP = 36; }
  let ZTABFB = (EFA + ANP + SAP) * 100;
  // UPEVP (Vorsorgepauschale), Ergebnis VSP in Euro
  function upevp() {
    let VSPR = 0;
    if (p.KRV !== 1) VSPR = fdiv(Math.min(ZRE4VP, PAP.BBGRVALV * 100) * 93, 1000);
    // MVSPKVPV
    let VSPKVPV;
    if (p.PKV > 0) {
      if (STKL === 6) VSPKVPV = 0;
      else { VSPKVPV = (p.PKPV || 0) * 12 - (p.PKPVAGZ || 0) * 12; if (VSPKVPV < 0) VSPKVPV = 0; }
    } else {
      VSPKVPV = fdiv(Math.min(ZRE4VP, PAP.BBGKVPV * 100) * (KVSATZAN_e6 + PVSATZAN_e6), 1e6);
    }
    let VSP = cdiv(VSPKVPV + VSPR, 100);
    // MVSPHB (Arbeitslosenversicherung, Höchstbetrag 1.900 Euro)
    if (p.ALV !== 1 && STKL !== 6) {
      const VSPALV = fdiv(Math.min(ZRE4VP, PAP.BBGRVALV * 100) * 13, 1000);
      let VSPHB = VSPALV + VSPKVPV; if (VSPHB > 190000) VSPHB = 190000;
      const VSPN = cdiv(VSPR + VSPHB, 100);
      if (VSPN > VSP) VSP = VSPN;
    }
    return VSP;
  }
  // MLSTJAHR: ZVE in Cent, X und ST in Euro
  function mlstjahr() {
    const VSP = upevp();
    let ZVE = ZRE4 - ZTABFB - VSP * 100;
    let X;
    if (ZVE < 100) { ZVE = 0; X = 0; } else X = fdiv(ZVE, 100 * KZTAB);
    const ST = STKL < 5 ? uptab26(X) * KZTAB : mst5_6(X);
    return { VSP, ZVE, X, ST };
  }
  // MBERECH
  const r1 = mlstjahr();
  const LSTJAHR = r1.ST;                                              // f = 1
  const anteil = (JW) => (LZZ === 1 ? JW : LZZ === 2 ? fdiv(JW, 12) : LZZ === 3 ? fdiv(JW * 7, 360) : fdiv(JW, 360));
  const LSTLZZ = anteil(LSTJAHR * 100);
  let JBMG = LSTJAHR;
  if (ZKF > 0) { ZTABFB += KFB * 100; JBMG = mlstjahr().ST; }
  // MSOLZ
  const SOLZFREI = PAP.SOLZFREI * KZTAB;
  let SOLZLZZ = 0, SOLZJ = 0;
  if (JBMG > SOLZFREI) {
    SOLZJ = fdiv(JBMG * 55, 10);                                      // 5,5 % in Cent, abgerundet
    const SOLZMIN = fdiv((JBMG - SOLZFREI) * 119, 10);                // 11,9 % Milderungszone
    if (SOLZMIN < SOLZJ) SOLZJ = SOLZMIN;
    SOLZLZZ = anteil(SOLZJ);
  }
  const BK = p.R > 0 ? anteil(JBMG * 100) : 0;
  return { LSTLZZ, SOLZLZZ, BK, LSTJAHR, JBMG, SOLZJ, VSP: r1.VSP, ZVE: r1.ZVE, ZRE4J, ALTE };
}

// ---------- Seiten-Metadaten ----------
const BUNDESLAENDER = [
  ['BW', 'Baden-Württemberg'], ['BY', 'Bayern'], ['BE', 'Berlin'], ['BB', 'Brandenburg'], ['HB', 'Bremen'], ['HH', 'Hamburg'],
  ['HE', 'Hessen'], ['MV', 'Mecklenburg-Vorpommern'], ['NI', 'Niedersachsen'], ['NW', 'Nordrhein-Westfalen'],
  ['RP', 'Rheinland-Pfalz'], ['SL', 'Saarland'], ['SN', 'Sachsen'], ['ST', 'Sachsen-Anhalt'], ['SH', 'Schleswig-Holstein'], ['TH', 'Thüringen'],
];

export const META = {
  id: 'brutto-netto-rechner',
  title: 'Brutto-Netto-Rechner 2027',
  short: 'Brutto-Netto',
  country: 'DE',
  lang: 'de',
  currency: 'EUR',
  year: '2027',
  periods: ['year', 'month'],
  description: 'Brutto-Netto-Rechner 2027: Lohnsteuer nach amtlichem BMF-Programmablaufplan, Soli, Kirchensteuer und Sozialabgaben 2027 für alle Steuerklassen.',
  checked: '2026-12-31',
  sources: [
    { label: 'BMF-Steuerrechner: XML-Pseudocode Lohnsteuer 2026 (PAP 2026)', url: 'https://www.bmf-steuerrechner.de/interface/pseudocodes.xhtml' },
    { label: 'DATEV: BMF-Schreiben vom 04.12.2026 – Berechnung der Lohnsteuer ab Januar 2027 (Übergangsregelung)', url: 'https://www.datev.de/web/de/berufsgruppenuebergreifend/nachrichten/ndsr/steuern/Berechnung-beziehungsweise-Ermittlung-der-Lohnsteuer-ab-Januar-2027' },
    { label: 'DATEV: Programmablaufpläne zur Lohnsteuer 2027 (Entwürfe vom 08.10.2026)', url: 'https://www.datev.de/web/de/berufsgruppenuebergreifend/nachrichten/ndsr/steuern/BMF-Programmablaufplaene-zur-Lohnsteuer-2027-Entwuerfe' },
    { label: 'Bundesregierung: Beitragsbemessungsgrenzen steigen 2027', url: 'https://www.bundesregierung.de/breg-de/service/newsletter-und-abos/newsletter-verbraucherschutz/beitragsbemessungsgrenzen-2027-2454638' },
    { label: 'Bundesgesundheitsministerium: Durchschnittlicher Zusatzbeitragssatz 2027 (2,9 %)', url: 'https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/zusatzbeitragssatz-gkv-2027-festgelegt.html' },
    { label: 'Gesetze im Internet: Beitragssatzbekanntmachung Rentenversicherung 2027 (18,6 %)', url: 'https://www.gesetze-im-internet.de/rvbeitrsbek_2027/BJNR1770A0026.html' },
    { label: 'Techniker Krankenkasse: Beitragssatz Pflegeversicherung 2027', url: 'https://www.tk.de/firmenkunden/versicherung/jahreswechsel/jw-beitraege-und-rechengroessen/pv-beitrag-2027-2148006' },
    { label: 'Bundesgesundheitsministerium: Kinderlosenzuschlag, Abschläge und Sachsen-Regel', url: 'https://www.bundesgesundheitsministerium.de/service/begriffe-von-a-z/k/kinderlosenzuschlag' },
    { label: 'krankenkassen.de: Rechengrößen und Beitragssätze 2027', url: 'https://www.krankenkassen.de/gesetzliche-krankenkassen/system-gesetzliche-krankenversicherung/sozialversicherung-rechengroessen-beitragsbemessungsgrenze-versicherungspflichtgrenze/rechengroessen-2027/' },
    { label: 'Haufe: Beschäftigte im Übergangsbereich 2027 (Faktor F 0,7683)', url: 'https://www.haufe.de/id/beitrag/jahreswechsel-20262027-sozialversicherungsrechtliche-ae-43-beschaeftigte-im-uebergangsbereich-HI17302318.html' },
    { label: 'lohn-info.de: Übergangsbereich 2027 und PKV-Zuschuss 2027', url: 'https://lohn-info.de/uebergangsbereich_gleitzone_2027.html' },
  ],
  assumptions: [
    'Die Lohnsteuer wird nach dem amtlichen Programmablaufplan 2026 berechnet, weil das BMF dessen Anwendung ab Januar 2027 angeordnet hat, bis die endgültigen Programmablaufpläne 2027 erscheinen; danach ist eine rückwirkende Korrektur durch den Arbeitgeber möglich.',
    'Das Gehalt ist laufender Arbeitslohn ohne Einmalzahlungen, geldwerte Vorteile, Versorgungsbezüge, Freibeträge oder Faktorverfahren.',
    'Die Sozialabgaben verwenden die Beitragssätze und Beitragsbemessungsgrenzen 2027; für die gesetzliche Krankenversicherung ist der durchschnittliche Zusatzbeitrag von 2,9 % voreingestellt.',
    'Bei der Pflegeversicherung wird angenommen, dass die angegebenen Kinder unter 25 Jahre alt sind, sofern nichts anderes gewählt ist.',
    'Ohne Angabe des Geburtsjahres wird ein Alter zwischen 23 und 63 Jahren angenommen.',
    'Die Kirchensteuer wird ohne Kappung und ohne Mindestbetrag berechnet.',
    'Der Beitrag zur privaten Kranken- und Pflegeversicherung wird als Basisabsicherung behandelt.',
  ],
  method: [
    'Aus dem Bruttogehalt wird nach dem amtlichen Programmablaufplan der Jahresarbeitslohn hochgerechnet; bei monatlicher Eingabe rechnet das Programm mit Lohnzahlungszeitraum Monat (einschließlich der Monatsrundung) und das Ergebnis wird mit 12 multipliziert, bei jährlicher Eingabe direkt mit Lohnzahlungszeitraum Jahr, sodass Monats- und Jahreswerte um wenige Cent abweichen können.',
    'Vom Jahresarbeitslohn werden Arbeitnehmer-Pauschbetrag (1.230 Euro), Sonderausgaben-Pauschbetrag (36 Euro), gegebenenfalls Entlastungsbetrag für Alleinerziehende (4.260 Euro in Steuerklasse II) und die Vorsorgepauschale abgezogen.',
    'Die Vorsorgepauschale setzt sich aus Renten-, Kranken-, Pflege- und Arbeitslosenversicherungsanteil zusammen, wie sie der Programmablaufplan vorgibt.',
    'Auf das zu versteuernde Einkommen wird der Einkommensteuertarif angewendet (Grundfreibetrag 12.348 Euro, Spitzensteuersatz 42 % bzw. 45 %); in Steuerklasse III gilt das Splittingverfahren, in den Klassen V und VI die gesetzliche Sonderberechnung.',
    'Der Solidaritätszuschlag beträgt 5,5 % der Lohnsteuer, fällt aber erst oberhalb einer Jahreslohnsteuer von 20.350 Euro (Steuerklasse III: 40.700 Euro) an; dazwischen gilt eine Milderungszone mit 11,9 %.',
    'Kinderfreibeträge mindern nur die Bemessungsgrundlage für Solidaritätszuschlag und Kirchensteuer; die Kirchensteuer beträgt 8 % in Bayern und Baden-Württemberg, sonst 9 %.',
    'Sozialabgaben 2027 (Arbeitnehmeranteil): Rentenversicherung 9,3 %, Arbeitslosenversicherung 1,3 % bis 8.850 Euro im Monat, Krankenversicherung 7,3 % plus halber Zusatzbeitrag und Pflegeversicherung 1,8 % (Sachsen 2,3 %) bis 6.375 Euro im Monat.',
    'In der Pflegeversicherung zahlen Kinderlose ab 23 Jahren 2027 einen Zuschlag von 0,9 Prozentpunkten; ab dem zweiten Kind unter 25 sinkt der Beitrag um 0,25 Punkte je Kind, höchstens bis zum fünften Kind.',
    'Im Übergangsbereich (633,01 bis 2.000 Euro im Monat) werden die Arbeitnehmerbeiträge aus der reduzierten Bemessungsgrundlage 2.000/1.367 × (Entgelt − 633) berechnet; bis 633 Euro gilt das Gehalt als Minijob.',
    'Bei privater Krankenversicherung wird der Monatsbeitrag abzüglich des steuerfreien Arbeitgeberzuschusses (höchstens die Hälfte, 2027 maximal 557,81 Euro für die Kranken- und 114,75 Euro bzw. in Sachsen 82,88 Euro für die Pflegeversicherung) abgezogen.',
  ],
  faq: [
    { q: 'Warum rechnet der Rechner die Lohnsteuer 2027 mit dem Programmablaufplan 2026?', a: 'Das Bundesfinanzministerium hat am 4. Dezember 2026 angeordnet, dass Arbeitgeber ab Januar 2027 vorerst weiter nach den Programmablaufplänen 2026 abrechnen, weil das Einkommensteuerreformgesetz 2027 noch nicht abgeschlossen war. Genau diesen Betrag sehen Sie daher auf Ihrer Januar-Abrechnung; nach Veröffentlichung der endgültigen Pläne 2027 kann der Arbeitgeber die Lohnsteuer rückwirkend korrigieren.' },
    { q: 'Welche Steuerklasse bringt das meiste Netto?', a: 'Steuerklasse III hat wegen des Splittingverfahrens die niedrigste Lohnsteuer, Steuerklasse V und VI die höchste. Für Ehepaare zählt die gemeinsame Steuer: Mit der Einkommensteuererklärung wird ohnehin die tatsächliche Jahressteuer festgesetzt.' },
    { q: 'Wie wirken sich Kinder auf mein Nettogehalt aus?', a: 'Kinderfreibeträge senken bei der Lohnsteuer nur Solidaritätszuschlag und Kirchensteuer, nicht die Lohnsteuer selbst; diese Entlastung läuft über das Kindergeld. In der Pflegeversicherung entfällt mit Kind der Kinderlosenzuschlag und ab dem zweiten Kind unter 25 sinkt der Beitrag zusätzlich.' },
    { q: 'Was zahle ich 2027 in der Pflegeversicherung als Kinderloser?', a: 'Kinderlose ab 23 Jahren zahlen 2027 als Arbeitnehmer 2,7 % (1,8 % plus 0,9 Prozentpunkte Zuschlag), in Sachsen 3,2 %, jeweils bis zur Beitragsbemessungsgrenze von 6.375 Euro im Monat.' },
    { q: 'Wie hoch ist der Zusatzbeitrag meiner Krankenkasse?', a: 'Der durchschnittliche Zusatzbeitrag 2027 beträgt 2,9 %; Ihre Kasse kann einen höheren oder niedrigeren Satz erheben. Tragen Sie in den erweiterten Optionen den Satz Ihrer Kasse ein – Sie zahlen die Hälfte davon.' },
  ],
  guide: 'Vom Bruttogehalt bleibt in Deutschland meist nur etwa 60 bis 70 Prozent übrig. Abgezogen werden die Lohnsteuer, gegebenenfalls Solidaritätszuschlag und Kirchensteuer sowie die Arbeitnehmeranteile zur Renten-, Arbeitslosen-, Kranken- und Pflegeversicherung. Dieser Rechner bildet die Lohnsteuer mit dem amtlichen Programmablaufplan des Bundesfinanzministeriums nach, also mit genau den Rundungsregeln, die auch Lohnprogramme verwenden.\n\nFür Januar 2027 gilt eine Besonderheit: Weil das Einkommensteuerreformgesetz 2027 bis Dezember 2026 nicht abgeschlossen war, rechnen Arbeitgeber die Lohnsteuer vorerst weiter nach den Regeln von 2026. Die Sozialversicherung dagegen läuft bereits mit den Werten 2027: Die Beitragsbemessungsgrenze steigt in der Renten- und Arbeitslosenversicherung auf 8.850 Euro im Monat und in der Kranken- und Pflegeversicherung auf 6.375 Euro. Kinderlose zahlen in der Pflegeversicherung 0,9 statt 0,6 Prozentpunkte Zuschlag.\n\nDie Steuerklasse entscheidet nur über die monatliche Vorauszahlung, nicht über die endgültige Steuer. Wer verheiratet ist und die Kombination III/V wählt, bekommt mehr Netto auf das höhere Gehalt, muss aber oft eine Steuererklärung abgeben und eventuell nachzahlen. Kinderfreibeträge wirken im Lohnsteuerabzug nur auf Soli und Kirchensteuer.\n\nBei Gehältern zwischen 633,01 und 2.000 Euro im Monat greift der Übergangsbereich (Midijob): Die Arbeitnehmerbeiträge zur Sozialversicherung sind dort deutlich reduziert, die Rentenansprüche aber voll. Privat Krankenversicherte zahlen ihren Beitrag selbst und erhalten vom Arbeitgeber einen steuerfreien Zuschuss bis zur Hälfte des Beitrags.',
};

const KFB_OPTIONS = ['0', '0.5', '1', '1.5', '2', '2.5', '3', '3.5', '4', '4.5', '5', '5.5', '6'];

export const INPUTS = [
  { id: 'brutto', label: 'Bruttogehalt', type: 'money', default: 4000, min: 0, step: 50, main: true, help: 'Betrag für den gewählten Abrechnungszeitraum (Monat oder Jahr).' },
  { id: 'zeitraum', label: 'Abrechnungszeitraum', type: 'select', default: 'monat', options: [{ value: 'monat', label: 'Monat' }, { value: 'jahr', label: 'Jahr' }] },
  { id: 'steuerklasse', label: 'Steuerklasse', type: 'select', default: '1', options: [
    { value: '1', label: 'I – ledig, geschieden' }, { value: '2', label: 'II – alleinerziehend' }, { value: '3', label: 'III – verheiratet, höheres Einkommen' },
    { value: '4', label: 'IV – verheiratet, ähnliches Einkommen' }, { value: '5', label: 'V – verheiratet, geringeres Einkommen' }, { value: '6', label: 'VI – Zweitjob' }] },
  { id: 'kinderfreibetraege', label: 'Kinderfreibeträge', type: 'select', default: '0', options: KFB_OPTIONS.map((v) => ({ value: v, label: v.replace('.', ',') })), help: 'Zahl laut Lohnsteuerabzugsmerkmalen (je Kind meist 1,0 bei Ehepaaren, sonst 0,5). Wirkt nur in den Steuerklassen I bis IV.' },
  { id: 'bundesland', label: 'Bundesland', type: 'select', default: 'NW', options: BUNDESLAENDER.map(([value, label]) => ({ value, label })) },
  { id: 'kirche', label: 'Kirchensteuerpflichtig', type: 'checkbox', default: false },
  { id: 'kv', label: 'Krankenversicherung', type: 'select', default: 'gesetzlich', options: [{ value: 'gesetzlich', label: 'Gesetzlich' }, { value: 'privat', label: 'Privat' }] },
  { id: 'zusatzbeitrag', label: 'Zusatzbeitrag der Krankenkasse', type: 'percent', default: 2.9, min: 0, max: 6, step: 0.01, advanced: true, help: 'Durchschnitt 2027: 2,9 %. Nur bei gesetzlicher Versicherung.' },
  { id: 'kinderPV', label: 'Kinder (Pflegeversicherung)', type: 'select', default: 'auto', advanced: true, options: [
    { value: 'auto', label: 'Wie Kinderfreibeträge (Kinder unter 25)' }, { value: '0', label: 'Keine Kinder' }, { value: 'ue25', label: 'Kinder, alle 25 oder älter' },
    { value: '1', label: '1 Kind unter 25' }, { value: '2', label: '2 Kinder unter 25' }, { value: '3', label: '3 Kinder unter 25' }, { value: '4', label: '4 Kinder unter 25' }, { value: '5', label: '5 oder mehr Kinder unter 25' }],
    help: 'Elterneigenschaft und Zahl der Kinder unter 25 für Kinderlosenzuschlag und Beitragsabschläge.' },
  { id: 'geburtsjahr', label: 'Geburtsjahr', type: 'number', default: 0, min: 0, max: 2012, step: 1, advanced: true, help: '0 = keine Angabe. Wirkt auf Kinderlosenzuschlag (ab 23) und Altersentlastungsbetrag (ab 64).' },
  { id: 'pkvBeitrag', label: 'PKV-Beitrag Krankenversicherung (monatlich)', type: 'money', default: 500, min: 0, step: 10, advanced: true, help: 'Nur bei privater Versicherung: Monatsbeitrag der Basisabsicherung.' },
  { id: 'ppvBeitrag', label: 'Beitrag private Pflegeversicherung (monatlich)', type: 'money', default: 60, min: 0, step: 5, advanced: true, help: 'Nur bei privater Versicherung.' },
  { id: 'pkvZuschuss', label: 'Arbeitgeberzuschuss zur PKV', type: 'checkbox', default: true, advanced: true },
  { id: 'rv', label: 'Rentenversicherungspflichtig', type: 'checkbox', default: true, advanced: true },
  { id: 'alv', label: 'Arbeitslosenversicherungspflichtig', type: 'checkbox', default: true, advanced: true },
];

const round2 = (x) => Math.round(Number((x * 100).toFixed(6))) / 100;   // kaufmännisch auf Cent (Gleitkommafehler bereinigt)

function num(v, d) { const n = Number(v); return Number.isFinite(n) ? n : d; }

function compute(v) {
  const SV = SV2027;
  const monatlich = (v.zeitraum || 'monat') !== 'jahr';
  const brutto = Math.max(0, num(v.brutto, 0));
  const jahresBrutto = monatlich ? brutto * 12 : brutto;
  const mBrutto = jahresBrutto / 12;
  const stkl = Math.min(6, Math.max(1, parseInt(v.steuerklasse || '1', 10) || 1));
  let zkf = Math.max(0, num(v.kinderfreibetraege, 0));
  if (stkl >= 5) zkf = 0;
  const land = v.bundesland || 'NW';
  const sachsen = land === 'SN';
  const kirche = !!v.kirche;
  const privat = v.kv === 'privat';
  const zusatz = Math.max(0, num(v.zusatzbeitrag, SV.zusatzbeitragDurchschnitt));
  const rvPflicht = v.rv !== false;
  const alvPflicht = v.alv !== false;
  const gj = Math.round(num(v.geburtsjahr, 0));
  const alter = gj > 1900 ? 2027 - gj : null;                         // Alter, das 2027 erreicht wird
  const notes = [];

  // Kinder für die Pflegeversicherung
  let elternteil, kinderU25;
  const kpv = v.kinderPV || 'auto';
  if (kpv === 'auto') { kinderU25 = Math.ceil(Math.max(0, num(v.kinderfreibetraege, 0))); elternteil = kinderU25 > 0; }
  else if (kpv === 'ue25') { kinderU25 = 0; elternteil = true; }
  else { kinderU25 = parseInt(kpv, 10) || 0; elternteil = kinderU25 > 0; }
  const pva = Math.max(0, Math.min(4, kinderU25 - 1));
  const zuschlagspflichtig = !elternteil && (alter === null || (alter >= 23 && gj >= 1940));

  // Beschäftigungsart
  const minijob = mBrutto > 0 && mBrutto <= SV.geringfuegigkeitsgrenze;
  const midijob = mBrutto > SV.geringfuegigkeitsgrenze && mBrutto <= SV.uebergangsbereichOben;

  // ---- Sozialversicherung (Arbeitnehmeranteil) ----
  const kvAnSatz = SV.kvSatz / 2 + zusatz / 200;
  const pvAnSatz = (sachsen ? SV.pvAnSachsen : SV.pvAnStandard) + (zuschlagspflichtig ? SV.pvKinderlosenzuschlag : 0) - (elternteil ? pva * SV.pvAbschlagJeKind : 0);
  let kv = 0, pv = 0, rv = 0, alv = 0, agZuschussKV = 0, agZuschussPV = 0;
  let pkvMonat = 0, ppvMonat = 0, zuschussKVMonat = 0, zuschussPVMonat = 0;
  if (minijob) {
    if (rvPflicht) {
      const basis = Math.max(mBrutto, SV.minijobMindestBemessung);
      const rvMonat = round2(basis * SV.rvSatz - mBrutto * SV.minijobRvAgSatz);
      rv = rvMonat * 12;
    }
    notes.push(`Bis ${fmtEUR(SV.geringfuegigkeitsgrenze)} im Monat ist das ein Minijob: Es wird angenommen, dass der Arbeitgeber die Pauschalsteuer trägt; Sie zahlen nur den Rentenversicherungsanteil von 3,6 % (Befreiung auf Antrag möglich).`);
  } else {
    // Bemessungsgrundlagen
    if (monatlich || midijob) {
      // monatliche Berechnung mit Rundung je Monat
      let beAN_RV = Math.min(mBrutto, SV.bbgRvAlvMonat), beAN_KV = Math.min(mBrutto, SV.bbgKvPvMonat);
      let beGesamt = beAN_KV;
      if (midijob) {
        // § 20 Abs. 2a SGB IV: reduzierte Bemessungsgrundlage für den Arbeitnehmeranteil;
        // der Kinderlosenzuschlag wird aus der (fiktiven) beitragspflichtigen Einnahme insgesamt berechnet.
        const G = SV.geringfuegigkeitsgrenze, OG = SV.uebergangsbereichOben, F = SV.faktorF;
        const beAN = (OG / (OG - G)) * (mBrutto - G);
        beGesamt = F * G + ((OG / (OG - G)) - (G / (OG - G)) * F) * (mBrutto - G);
        beAN_RV = beAN; beAN_KV = beAN;
      }
      if (rvPflicht) rv = round2(beAN_RV * SV.rvSatz / 2) * 12;
      if (alvPflicht) alv = round2(beAN_RV * SV.alvSatz / 2) * 12;
      if (!privat) {
        kv = round2(beAN_KV * kvAnSatz) * 12;
        const zuschlag = zuschlagspflichtig ? SV.pvKinderlosenzuschlag : 0;
        pv = round2(beAN_KV * (pvAnSatz - zuschlag) + beGesamt * zuschlag) * 12;
      }
    } else {
      const bRV = Math.min(jahresBrutto, SV.bbgRvAlvJahr), bKV = Math.min(jahresBrutto, SV.bbgKvPvJahr);
      if (rvPflicht) rv = round2(bRV * SV.rvSatz / 2);
      if (alvPflicht) alv = round2(bRV * SV.alvSatz / 2);
      if (!privat) { kv = round2(bKV * kvAnSatz); pv = round2(bKV * pvAnSatz); }
    }
    if (privat) {
      pkvMonat = Math.max(0, num(v.pkvBeitrag, 0));
      ppvMonat = Math.max(0, num(v.ppvBeitrag, 0));
      if (v.pkvZuschuss !== false) {
        const basis = Math.min(mBrutto, SV.bbgKvPvMonat);
        const maxKV = round2(basis * (SV.kvSatz / 2 + SV.zusatzbeitragDurchschnitt / 200));
        const maxPV = round2(basis * (sachsen ? SV.pvSatz - SV.pvAnSachsen : SV.pvAnStandard));
        zuschussKVMonat = Math.min(round2(pkvMonat / 2), maxKV);
        zuschussPVMonat = Math.min(round2(ppvMonat / 2), maxPV);
      }
      kv = round2((pkvMonat - zuschussKVMonat) * 12);
      pv = round2((ppvMonat - zuschussPVMonat) * 12);
      agZuschussKV = zuschussKVMonat * 12; agZuschussPV = zuschussPVMonat * 12;
      if (jahresBrutto <= SV.versicherungspflichtgrenzeJahr) notes.push(`Arbeitnehmer mit einem Jahresgehalt bis ${fmtEUR(SV.versicherungspflichtgrenzeJahr)} sind 2027 in der Regel gesetzlich versicherungspflichtig; eine private Versicherung ist dann nur in Ausnahmefällen möglich.`);
    }
    if (midijob) notes.push(`Ihr Gehalt liegt im Übergangsbereich (${fmtEUR(633.01, 2)} bis ${fmtEUR(2000)} im Monat): Ihre Sozialabgaben werden aus einer reduzierten Bemessungsgrundlage berechnet.`);
  }

  // ---- Lohnsteuer nach PAP 2026 ----
  let lst = 0, soli = 0, kist = 0;
  if (!minijob && jahresBrutto > 0) {
    const r = pap2026({
      LZZ: monatlich ? 2 : 1,
      RE4: Math.round(brutto * 100),
      STKL: stkl, ZKF: zkf, KVZ: privat ? 0 : zusatz,
      PKV: privat ? 1 : 0,
      PKPV: privat ? Math.round((pkvMonat + ppvMonat) * 100) : 0,
      PKPVAGZ: privat ? Math.round((zuschussKVMonat + zuschussPVMonat) * 100) : 0,
      PVS: sachsen ? 1 : 0, PVZ: zuschlagspflichtig ? 1 : 0, PVA: elternteil ? pva : 0,
      R: kirche ? 1 : 0, KRV: rvPflicht ? 0 : 1, ALV: alvPflicht ? 0 : 1,
      ALTER1: gj > 1900 && gj <= 1962 ? 1 : 0, AJAHR: gj + 65,
    });
    const mult = monatlich ? 12 : 1;
    lst = (r.LSTLZZ / 100) * mult;
    soli = (r.SOLZLZZ / 100) * mult;
    if (kirche) {
      const satz = land === 'BY' || land === 'BW' ? 8 : 9;
      kist = (Math.floor(r.BK * satz / 100) / 100) * mult;
    }
  }
  lst = round2(lst); soli = round2(soli); kist = round2(kist);
  kv = round2(kv); pv = round2(pv); rv = round2(rv); alv = round2(alv);
  const abzuege = lst + soli + kist + kv + pv + rv + alv;
  const netto = round2(jahresBrutto - abzuege);
  return { jahresBrutto, netto, lst, soli, kist, kv, pv, rv, alv, agZuschussKV, agZuschussPV, privat, abzuege, notes, alter, stkl, monatlich };
}

export function calculate(v) {
  const r = compute(v);
  const lines = [
    { id: 'lohnsteuer', label: 'Lohnsteuer', amount: r.lst, kind: 'tax' },
    { id: 'soli', label: 'Solidaritätszuschlag', amount: r.soli, kind: 'tax' },
    { id: 'kirchensteuer', label: 'Kirchensteuer', amount: r.kist, kind: 'tax' },
    { id: 'kv', label: r.privat ? 'Private Krankenversicherung (nach AG-Zuschuss)' : 'Krankenversicherung', amount: r.kv, kind: 'social' },
    { id: 'pv', label: r.privat ? 'Private Pflegeversicherung (nach AG-Zuschuss)' : 'Pflegeversicherung', amount: r.pv, kind: 'social' },
    { id: 'rv', label: 'Rentenversicherung', amount: r.rv, kind: 'social' },
    { id: 'alv', label: 'Arbeitslosenversicherung', amount: r.alv, kind: 'social' },
  ];
  if (r.privat && (r.agZuschussKV + r.agZuschussPV) > 0) {
    lines.push({ id: 'pkv_zuschuss', label: 'Steuerfreier Arbeitgeberzuschuss zur PKV/PPV', amount: round2(r.agZuschussKV + r.agZuschussPV), kind: 'info' });
  }
  // Grenzbelastung: +100 € im Monat bzw. +1.200 € im Jahr
  const delta = r.monatlich ? 100 : 1200;
  const r2 = compute({ ...v, brutto: Math.max(0, num(v.brutto, 0)) + delta });
  const marginalRate = r.jahresBrutto > 0 ? Math.max(0, Math.min(1, (r2.abzuege - r.abzuege) / 1200)) : 0;
  const effectiveRate = r.jahresBrutto > 0 ? r.abzuege / r.jahresBrutto : 0;
  const notes = [...r.notes];
  notes.push('Lohnsteuer für Januar 2027 nach Programmablaufplan 2026 (BMF-Übergangsregelung); nach Veröffentlichung der Programmablaufpläne 2027 kann der Arbeitgeber rückwirkend korrigieren.');
  if (r.alter !== null && r.alter >= 66) notes.push('Wer die Regelaltersgrenze erreicht hat, zahlt keinen Arbeitnehmerbeitrag zur Arbeitslosenversicherung mehr und kann sich von der Rentenversicherung befreien lassen – passen Sie die Optionen dann an.');
  if (r.lst > 0 && r.stkl === 4) notes.push('Das Faktorverfahren (Steuerklasse IV mit Faktor) ist nicht berücksichtigt.');
  const summary = r.jahresBrutto > 0
    ? `Von ${fmtEUR(r.jahresBrutto / 12)} brutto im Monat bleiben ${fmtEUR(r.netto / 12, 2)} netto (${fmtEUR(r.netto)} im Jahr); ${fmtPct(effectiveRate)} gehen an Steuern und Sozialabgaben.`
    : 'Geben Sie Ihr Bruttogehalt ein, um Ihr Nettogehalt zu berechnen.';
  return {
    headline: { label: 'Nettogehalt', amount: r.netto },
    gross: r.jahresBrutto,
    lines,
    marginalRate,
    effectiveRate,
    summary,
    notes,
  };
}
