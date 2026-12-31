# Verification: army-body-fat-calculator

Checked 2026-12-31. Test file: `tests/army-body-fat-calculator.test.mjs` (12 cases, all PASS).

## Important: the requested method is no longer the Army standard
The brief asked for the one-site abdominal tape method (Army Directive 2023-11) as the current standard. While checking official sources I found that **Army Directive 2026-13, Army Body Composition Program and Standards (announced on army.mil on 7 July 2026), rescinded AD 2023-11 and the tape test** and made the **waist-to-height ratio (WHtR) the sole Army body composition standard**: waist at the navel / height, under 0.55 to pass, no fitness-test exemption. The DoD's HPRC page also says the military moved to WHtR from 1 January 2026.
So the engine leads with the WHtR check (headline), and shows the 2023 one-site body fat estimate against the former AR 600-9 maximums as "reference only". The id is kept as requested.

## Sources opened (2026-12-31)
- Army Directive 2026-13 PDF https://home.army.mil/carson/8117/8345/8209/ARMY_DIR_2026-13_ABCP.pdf : WHtR "less than and not equal to 0.55"; rescinds AD 2023-11, AD 2023-08, AD 2025-17; height/weight tables discontinued; no AFT score exempts.
- Army.mil, 7 July 2026 https://www.army.mil/article/293753/army_modifies_body_composition_program_adopts_waist_to_height_ratio : waist at the navel divided by height; tape test replaced.
- Army.mil, 18 Sept 2026 https://www.army.mil/article/295487/the_full_measure_the_armys_new_whtr_standard : under 0.55 meets.
- Army ABCP FAQ https://www.army.mil/e2/downloads/rv7/tyf/ABCP_FAQ.pdf : result to three decimals, later digits dropped; ".549 is a passing score; .550 is a failing score". (It names the directive as 2026-06 in one place; the PDF and news say 2026-13.)
- HPRC (DoD) https://www.hprc-online.org/physical-fitness/training-performance/how-military-measures-body-composition : DoD uses WHtR from 1 Jan 2026 (DoD measures waist midway between rib and hip bone; the Army measures at the navel).
- DA Form 5500, June 2023 (copy at csu.edu, link in META) : men -26.97 - 0.12 x weight (lb) + 1.99 x abdomen (in); abdomen round down to 0.5 in; weight to nearest pound.
- AR 600-9 (2019, rev. 27 Feb 2025), tricare.mil copy : Table B-2 maximum body fat; final result to nearest whole percent.
- Army.mil June 2023 article on AD 2023-11 (one-site tape introduced).
- Legion Athletics and guyru.github.io calculators : women -9.15 - 0.015 x weight + 1.27 x abdomen; worked examples.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| LA man 35 in, 210 lb | 17.48% -> 17% (page) | 17.48 -> 17 |
| LA woman 30 in, 165 lb | 26.475% -> 26% (page) | 26.475 -> 26 |
| 70 in, waist 38.4 / 38.49 / 38.5 | 0.548 meets / 0.549 meets / 0.550 fails (FAQ rule) | same; largest passing waist 38.49 in |
| 5'9", waist 34 | 0.492 (truncated, Python) | 0.492 |
| Metric 90 / 180 cm | 0.500 meets | same |
| Abdomen 34.7 in, 180.6 lb | 34.5 in, 181 lb -> 19.965% -> 20% (DA rounding, Python) | same |
| Max body fat at ages 17, 20, 21, 27, 28, 39, 40, 60 (men) and 19, 25, 35, 45 (women) | AR Table B-2 | same |
| Woman 28, 33.2 in, 140 lb | 33 in -> 30.66% -> 31%, within 34% | same |
| Man 25, 50 in, 300 lb | 36.53% -> 37%, 15 points over 22% | same |
| Metric equivalents of 34 in / 180 lb | 19.09%, same WHtR | same |
| Blank / zero | dash + message | same |

## Mismatches and fixes
- The first guide text said the largest passing waist at 70 in was 38.48 in; with three-decimal truncation 38.49 in also passes (0.549), so the text now says "under 38.5 inches".

## Not verified
- The official text of the women's one-site equation (DA Form 5501 June 2023 or ALARACT 032/2025) could not be opened (armypubs.army.mil blocks automated fetches; the female forms found were the 2013 edition). The coefficients come from two independent calculators that agree; the engine and notes say so.
- Army Directive 2026-13's own measuring and rounding details are in an enclosure that was not in the fetched text; the three-decimal truncation comes from the Army ABCP FAQ.
- The USARIEM paper (Taylor et al. 2024, Obesity Science & Practice) gives slightly different research coefficients (men -27.05 + 2.06 x abdomen - 0.12 x weight); the engine uses the Army form's adopted equation.
