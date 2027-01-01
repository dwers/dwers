# Verification: kenya-income-tax-calculator

Checked 2026-12-31. Test file: `tests/kenya-income-tax-calculator.test.mjs` (16 cases, all PASS). Year: 2027 year of income.

## Sources opened (2026-12-31)
- KRA PAYE brochure 2026: https://www.kra.go.ke/images/publications/PAYE-Brochure-2026.pdf — monthly bands 24,000 @10%, next 8,333 @25%, next 467,667 @30%, next 300,000 @32.5%, above 800,000 @35% (Finance Act 2023, from 1 July 2023); insurance relief 15% up to 5,000/month; SHIF and AHL listed as deductible; pension and provident contributions deductible up to 30,000/month; post-retirement medical fund 15,000/month; gratuity 31% cap from 1 July 2026 (so this brochure post-dates the Finance Act 2026).
- KRA PAYE guide January 2025: https://www.kra.go.ke/images/publications/PAYE-AS-YOU-EARN-PAYE_4-01-2025.pdf — personal relief KES 2,400/month; AHL 1.5% employee + 1.5% employer; mortgage interest cap 360,000/year.
- KRA "Finance Act 2026 – what it means for you" and PwC Kenya Finance Act 2026 alert — no review of PAYE bands; most changes from 1 July 2026.
- NSSF Notice to Employers, Year 4 (2026): LEL 9,000, UEL 108,000, max employee 540 (Tier I) + 5,940 (Tier II), total max 12,960 per employee, from February 2026. Confirmed by PwC Kenya Year 4 NSSF alert.
- Social Health Insurance (General) Regulations 2024, reg. 17: 2.75% of gross salary, not less than KES 300 a month, no cap.
- CountryTaxCalc Kenya PAYE guide 2026 (independent worked examples used in tests).

## Cases (monthly; expected vs engine)
| Case | Expected PAYE / net | Source | Engine |
| --- | --- | --- | --- |
| 50,000 | 5,845.85 / 39,029.15 | CTC (page PAYE) / PY | same |
| 100,000 | 19,308.35 / 70,441.65 | CTC | same |
| 200,000 | NSSF 6,480; taxable 185,020; 47,889.35 / 137,130.65 | CTC | same |
| 0 | 0 / 0 | PY | same |
| 8,000 (SHIF minimum 300) | 0 / 7,100 | PY | same |
| 26,000 | 0 / 23,335 | PY | same |
| 30,000 | 731.25 / 26,193.75 | PY | same |
| 500,000 | 134,064.35 / 338,205.65 | PY | same |
| 1,000,000 | 292,740.35 / 658,279.65 | PY | same |
| 5,000,000 | 1,633,240.35 / 3,147,779.65 | PY | same |
| 100,000 + 10,000 premiums | 17,808.35 / 71,941.65 | PY | same |
| 100,000 + 50,000 premiums (relief cap) | 14,308.35 / 75,441.65 | PY | same |
| 200,000 + 15% extra pension (30,000 cap) | 40,833.35 / 114,186.65 | PY | same |
| 200,000 + 40,000 mortgage interest (cap) | 38,889.35 / 146,130.65 | PY | same |
| 100,000, no NSSF | 21,108.35 / 74,641.65 | PY | same |

PY = separate python3 computation (command pasted in the test file).

## Mismatches and fixes
None in the figures. The FAQ's zero-PAYE point was corrected to about KES 26,740 a month (24,000 / 0.8975).

## Not verified / limits
- KRA has no worked example in the 2026 brochure; the brochure text is partly garbled (the top threshold prints as "800,0000"), read as 800,000 since the band widths add up to it.
- The SHIF minimum and rate come from the 2024 Regulations copy hosted by Refworld, not from sha.go.ke directly.
- NSSF Year 5 (February 2027) limits had not been announced (KPMG: from Year 5 the LEL is gazetted each year by the Cabinet Secretary); the Year 4 limits are used for the whole of 2027. If NSSF raises the limits from February 2027, the engine must be updated.
- Employer cost includes employer NSSF and AHL only (not the NITA levy). Post-retirement medical fund, disability exemption and non-resident rules are not modelled.
