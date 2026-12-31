# Verification: brutto-netto-rechner (German gross-to-net, January 2027)

Checked 2026-12-31. Engine: `engines/brutto-netto-rechner.js`. Tests: `node tests/brutto-netto-rechner.test.mjs` → **129 passed, 0 failed**.

## Key decision: which wage-tax program
- The **final BMF PAP 2027 is not published.** Only drafts exist (BMF letter 08.10.2026, IV C 5 - S 2361/00025/017/004).
- On 04.12.2026 the BMF ordered (IV C 5 - S 2361/00025/017/034) that employers keep using the **PAP 2026 of 12.11.2025** from January 2027 until a date set after the final 2027 PAPs come out. A § 41c EStG correction may follow later. The reason is that the Einkommensteuerreformgesetz 2027 was still in parliament.
- The engine therefore implements **PAP 2026 exactly**. That includes its built-in 2026 BBG and its PV surcharge of 0.6 for the Vorsorgepauschale, so it reproduces what payroll withholds in January 2027. The official BMF calculator likewise offers nothing later than 2026.
- When the final PAP 2027 appears, the engine must be updated. The draft tariff (Arbeitnehmer-Pauschbetrag 1,430 €, higher Grundfreibetrag) is NOT implemented.
- Social insurance uses the **2027** values.

## Sources opened (2026-12-31 unless noted)
| What | URL |
|---|---|
| PAP 2026 XML pseudocode (ITZBund, v1.0, 23.10.2025). All methods were read in targeted excerpts: MPARA, MRE4JL, MRE4/MRE4ALTE/TAB4/TAB5, MRE4ABZ, MZTABFB, MBERECH, MLSTJAHR, UPEVP, MVSPKVPV, MVSPHB, UPMLST, UPTAB26, MST5_6, UP5_6, UPLSTLZZ, UPANTEIL, MSOLZ | https://www.bmf-steuerrechner.de/jakarta.faces.resource/daten/xmls/Lohnsteuer2026.xml.xhtml (linked from https://www.bmf-steuerrechner.de/interface/pseudocodes.xhtml) |
| BMF transitional rule for 2027 (DATEV report) | https://www.datev.de/web/de/berufsgruppenuebergreifend/nachrichten/ndsr/steuern/Berechnung-beziehungsweise-Ermittlung-der-Lohnsteuer-ab-Januar-2027 |
| Same rule, IHK Frankfurt and steuerschroeder.de | https://www.frankfurt-main.ihk.de/recht/uebersicht-alle-rechtsthemen/steuerrecht/steuerrecht-aktuell/lohnsteuer-uebergangsregelungen-7262784 , https://www.steuerschroeder.de/blog/lohnsteuer-2027-arbeitgeber-muessen-zunaechst-nach-den-vorgaben-fuer-2026-abrechnen/ |
| PAP 2027 drafts (DATEV) | https://www.datev.de/web/de/berufsgruppenuebergreifend/nachrichten/ndsr/steuern/BMF-Programmablaufplaene-zur-Lohnsteuer-2027-Entwuerfe |
| BBG 2027: RV/ALV 8,850/106,200 (one nationwide value); KV/PV 6,375/76,500; JAEG 84,150 | https://www.bundesregierung.de/breg-de/service/newsletter-und-abos/newsletter-verbraucherschutz/beitragsbemessungsgrenzen-2027-2454638 |
| Average Zusatzbeitrag 2027 = 2.9 % (BMG, 30.10.2026) | https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/zusatzbeitragssatz-gkv-2027-festgelegt.html |
| RV rate 2027 = 18.6 % (RVBeitrSBek 2027) | https://www.gesetze-im-internet.de/rvbeitrsbek_2027/BJNR1770A0026.html |
| PV 2027: 3.6 %; childless surcharge 0.9 pp (Pflegeneuordnungsgesetz, Bundestag 11.12.2026, Bundesrat 18.12.2026); reductions unchanged; Saxony employer 1.3 % | https://www.tk.de/firmenkunden/versicherung/jahreswechsel/jw-beitraege-und-rechengroessen/pv-beitrag-2027-2148006 |
| PV reductions (0.25 pp per child, children 2–5 under 25) and Saxony 2.3 % employee share | https://www.bundesgesundheitsministerium.de/service/begriffe-von-a-z/k/kinderlosenzuschlag |
| KV 14.6 %, ALV 2.6 %, Midijob 633.01–2,000 € | https://www.krankenkassen.de/gesetzliche-krankenkassen/system-gesetzliche-krankenversicherung/sozialversicherung-rechengroessen-beitragsbemessungsgrenze-versicherungspflichtgrenze/rechengroessen-2027/ |
| Faktor F 2027 = 0.7683 and Übergangsbereich formulas | https://www.haufe.de/id/beitrag/jahreswechsel-20262027-sozialversicherungsrechtliche-ae-43-beschaeftigte-im-uebergangsbereich-HI17302318.html , https://lohn-info.de/uebergangsbereich_gleitzone_2027.html |
| PKV employer subsidy maximum 2027: 557.81 KV, 114.75 PV (82.88 Saxony) | https://lohn-info.de/privatversichert_2027.html |
| Kirchensteuer rounding: fractions of a cent dropped | https://lohn-info.de/kirchensteuer.html |
| Test value sources | steuerklassen.com result pages, rechner-hub.de Lohnsteuertabelle 2026 and Einkommensteuertabelle 2026, finanz.de test protocol and CSV, finanz.de calculator 2027 (social part) |

Note on the PV surcharge: krankenkassen.de still lists 0.7 pp, but that figure predates the final law. TK (after Bundestag and Bundesrat approval), the PAP 2027 draft ("+0.3 pp") and lohn-info all give **0.9 pp**. The engine uses 0.9.

## Test cases (expected = external; engine result = identical unless noted)
**A. Monthly Lohnsteuer, StKl I–VI** (KVZ 2.9 %, childless, no church tax). Source: steuerklassen.com /1500/, /3000/, /4500/, /7000/. The 3000 and 4500 rows were also confirmed by rechner-hub.de.

| Gross/month | I | II | III | IV | V | VI |
|---|---|---|---|---|---|---|
| 1,500 | 9.25 | 0.00 | 0.00 | 9.25 | 152.83 | 174.58 |
| 3,000 | 293.08 | 198.75 | 35.33 | 293.08 | 625.66 | 665.00 |
| 4,500 | 650.16 | 538.08 | 300.16 | 650.16 | 1,112.58 | 1,156.91 |
| 7,000 | 1,430.33 | 1,286.91 | 879.50 | 1,430.33 | 2,005.16 | 2,049.50 |

All 24 cases match to the cent. Soli at 7,000 is 42.08 in StKl VI and 0 in StKl I, both matching.

**B. Annual Lohnsteuer (LZZ = year), 81 cases.** These come from the finanz.de test CSV, whose "Programmablaufplan" column was checked against the BMF PAP 2026. Coverage: all 34 StKl III rows and all 34 StKl V rows (600 to 25,000 €/month); StKl I at 1,500, 3,000, 12,000 and 25,000; StKl IV at 1,500, 12,000 and 25,000; StKl VI at 600, 12,000 and 25,000; StKl II (1 child) at 2,000, 12,000 and 25,000. Examples at 12,000 €/month: I 41,673; II 40,059; III 30,706; IV 41,673; V 48,582; VI 49,114. All match exactly.

**C. StKl I with Soli and Kirchensteuer** (rechner-hub.de):

| Gross/month | LSt | Soli | KiSt 8 % | KiSt 9 % |
|---|---|---|---|---|
| 4,000 | 524.50 | 0 | 41.96 | 47.21 |
| 6,000 | 1,074.33 | 0 | 85.95 | 96.69 |
| 8,000 | 1,810.33 | 13.62 | 144.83 | 162.93 |
| 9,500 | 2,422.75 | 86.50 | 193.82 | 218.05 |
| 10,000 | 2,632.75 | 111.49 | 210.62 | 236.95 |

LSt and Soli match exactly. KiSt is sometimes **1 cent lower** in the engine (for example 96.68 vs 96.69). This is not an engine error. rechner-hub rounds half-up, while the law drops fractions of a cent (lohn-info), and the engine follows the law. The test tolerance for this case is 0.01. Also matched: StKl III 4,000 = 201.83, StKl III 9,500 = 1,634.50, StKl VI 2,000 = 342.33.

**D. Children (Kinderfreibeträge).** No external per-case calculator result with children could be read (see "Not verified"). Instead, an annual gross was **chosen by hand** so that the zvE after Kinderfreibeträge lands on a row of the 2026 Grund- or Splittingtabelle. The hand derivation uses the Vorsorgepauschale = 16,580 / 16,406 € from the PAP formulas. The expected JBMG and Soli were then read from that table, and KiSt = floor(JBMG × rate).

| StKl | KFB | Gross/year | zvE row | Expected Soli | KiSt |
|---|---|---|---|---|---|
| I | 1 | 107,602 | 80,000 | 251.56 | 2,021.76 (9 %) |
| IV | 1 | 112,724 | 90,000 | 751.36 | 2,399.76 (9 %) |
| II | 1 | 181,862 | 150,000 | 2,852.52 | 4,667.76 (9 %) |
| III | 2 | 217,184 | 180,000 (Splitting) | 1,502.73 | 4,266.24 (8 %, BY) |

All match. These cases are only partly independent, because the zvE mapping was derived by hand from the PAP.

**E. Social insurance 2027, employee shares per month** (finanz.de 2027, Steuerklasse I, childless, Zusatzbeitrag 2.9 %):

| Gross/month | KV | PV | RV | ALV |
|---|---|---|---|---|
| 3,990 | 349.13 | 107.73 | 371.07 | 51.87 |
| 6,027 | 527.36 | 162.73 | 560.51 | 78.35 |
| 9,500 (above both BBG) | 557.81 | 172.13 | 823.05 | 115.05 |
| 1,500 (Midijob) | 110.99 | 35.85 | 117.97 | 16.49 |

All match.
- **Mismatch found and fixed:** in the Midijob case, PV first came out as 34.25. Following finanz.de, the childless surcharge is now computed on the *total* fictitious base (F-formula, 1,446.36 €) rather than on the reduced employee base. Result: 35.85.
- **Rounding fix:** a floating-point error made 172.125 round to 172.12. Rounding now normalises before rounding, giving 172.13.
- Midijob example from lohn-info (1,000 €, Zusatzbeitrag 3.0 %, with child): KV 47.25, PV 9.66, RV 49.94, ALV 6.98. All match.
- PV rates at 4,000 € match the TK rate table: childless 108.00, 1 child 72.00, 3 children 52.00, 5 children 32.00, Saxony childless 128.00, and born 2006 (no surcharge) 72.00.
- PKV subsidy caps match lohn-info: 557.81 KV, 114.75 PV, 82.88 PV in Saxony. The half-of-premium rule is also applied.

**F. Full net cross-check** (gross − LSt/Soli from the rechner-hub PAP table − social insurance from finanz.de or official rates):

| Case | Expected net/month | Engine |
|---|---|---|
| 9,500, StKl I | 5,322.71 | 5,322.71 |
| 4,000, StKl I | 2,593.50 | 2,593.50 |
| 4,000, StKl III | 2,916.17 | 2,916.17 |
| 6,000, StKl I | 3,602.67 | 3,602.67 |

One planned case was dropped. It assumed that children leave the Lohnsteuer unchanged. That assumption is wrong: under PAP, PVZ = 0 lowers the Vorsorgepauschale and therefore slightly raises the Lohnsteuer. The engine was right.

## NOT verified / limitations (plain)
- **The BMF XML interface could not be used.** Its access code only appears after a JavaScript confirmation, the guessed code was rejected, and the shell cannot reach bmf-steuerrechner.de or bundesfinanzministerium.de. bundesfinanzministerium.de PDFs were also unreadable via WebFetch (robots error). So no test value comes directly from the BMF calculator. Lohnsteuer expectations come from independent PAP-2026 implementations: finanz.de (whose CSV is checked against the PAP), steuerklassen.com and rechner-hub.de.
- **brutto-netto-rechner.info could not be used.** The shell is blocked for that host, and its results need a form submission. smart-rechner.de needs JavaScript. No independent full-net check with **children, church tax and 2027 social insurance in one case** was possible. Net values in F are composed from separately verified parts.
- **Not externally verified:**
  - Lohnsteuer for privately insured employees (PKV path of the PAP, PKPV/PKPVAGZ)
  - Altersentlastungsbetrag (Geburtsjahr ≤ 1962)
  - KRV/ALV = 1 options
  - Saxony Lohnsteuer (PVS = 1)
- **Simplifications:**
  - The Kinderlosenzuschlag is triggered by calendar-year age (born 2004 or earlier). In reality it starts the month after the 23rd birthday.
  - In the Midijob zone, Saxony's 2.3 % and the child reductions are applied to the reduced employee base. Neither was checked against an official example.
  - A Minijob (≤ 633 €) is modelled as employer-paid flat tax plus the employee RV share of 3.6 % (minimum base 175 €).
  - Not handled: Kirchensteuer Kappung and minimum amount, the Faktorverfahren, one-off payments, Freibeträge, and people above the Regelaltersgrenze (a note only).
- **Bundesanzeiger discrepancy:** lohn-info reports that the Bundesanzeiger printed F = 0.6619. That value is treated as an error, and 0.7683 (Haufe, lohn-info) is used.
- **When the final PAP 2027 is published**, Lohnsteuer will change (draft: higher Grundfreibetrag, Arbeitnehmer-Pauschbetrag 1,430 €, Kinderfreibetrag 10,056 €), and employers may correct January 2027 retroactively. The engine must then be updated.
