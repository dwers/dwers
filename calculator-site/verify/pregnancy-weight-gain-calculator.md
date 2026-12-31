# Verification: pregnancy-weight-gain-calculator

Checked 2026-12-31. Test file: `tests/pregnancy-weight-gain-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- IOM/NRC (2009) Weight Gain During Pregnancy: Reexamining the Guidelines, Summary, Table S-1 https://www.nationalacademies.org/read/12584/chapter/2 : totals (12.5-18, 11.5-16, 7-11.5, 5-9 kg; 28-40, 25-35, 15-25, 11-20 lb), weekly 2nd/3rd trimester rates mean (range): 0.51 (0.44-0.58), 0.42 (0.35-0.50), 0.28 (0.23-0.33), 0.22 (0.17-0.27) kg; 1 (1-1.3), 1 (0.8-1), 0.6 (0.5-0.7), 0.5 (0.4-0.6) lb; first trimester assumed 0.5-2 kg (1.1-4.4 lb); twins provisional 17-25 kg (37-54 lb), 14-23 (31-50), 11-19 (25-42), none for underweight.
- NCBI Bookshelf summary https://www.ncbi.nlm.nih.gov/books/NBK32799/ : same twin figures.
- CDC https://www.cdc.gov/maternal-infant-health/pregnancy-weight : single and twin lb tables; twins underweight 50-62 lb from Luke et al. 2003.
- MSD Manual Professional table https://www.msdmanuals.com/professional/multimedia/table/guidelines-for-weight-gain-during-pregnancy : cross-check (IOM 2009 and ACOG CO 548). It lists overweight as 6.8-11.3 kg (the lb range converted); the engine uses the IOM's own 7-11.5 kg.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 60 kg, 165 cm | BMI 22.04 (Python); 11.5-16 kg (25-35 lb), 0.42 (0.35-0.5) kg/wk (IOM) | same |
| 180 lb, 5 ft 4 in | BMI 30.90 (Python); 11-20 lb, 0.5 (0.4-0.6) lb/wk (IOM/CDC) | same |
| 200 cm at 74 / 100 / 120 kg | BMI 18.5 / 25.0 / 30.0 -> healthy / overweight / obesity (IOM) | same |
| 73.7 kg at 200 cm | BMI 18.4 -> underweight 12.5-18 kg | same |
| 45 kg, 160 cm | BMI 17.58; 12.5-18 kg, 0.51 kg/wk | same |
| Twins: 130 lb 5'6" (BMI 20.98), 75 kg 165 cm (27.55), 200 lb 5'4" (34.33) | 37-54 lb; 14-23 kg; 25-42 lb (IOM) | same |
| Twins underweight 45 kg 160 cm | 50-62 lb = 22.7-28.1 kg (CDC; Python conversion) and note | same |
| Week 20, healthy, metric, gained 4 kg | 2.95-5.5 kg (shown 3-5.5), within (Python) | same |
| Week 20, healthy, imperial, gained 15 lb | 6.7-11.4 lb, above (Python) | same |
| Week 10 | 0-2 kg | same |
| Blank / zero weight or height | dash with a message | same |
| 600 kg, 1e9 kg, 16.5 cm | "looks unlikely" message | same |

## Mismatches and fixes
- The week-20 lower bound 0.5 + 0.35 x 7 is 2.9499999 in floating point and first showed as 2.9; display rounding now rounds half up (shows 3).

## Not verified / judgement calls
- The "rough range by week" is my straight-line guide from the IOM first-trimester assumption plus the weekly ranges; it is labelled as a rough guide, not an official chart.
- BMI is grouped on its one-decimal value, matching how the IOM/CDC ranges are written (18.5-24.9 etc.).
- Twins: no weekly rate is shown because the IOM gave none.
