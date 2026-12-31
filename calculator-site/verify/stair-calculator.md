# Verification: stair-calculator

Checked 2026-12-31. Test file: `tests/stair-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- City of Boise, Treads and risers handout #437 (02/2022) https://www.cityofboise.org/media/14405/437-treads-risers_march-2022.pdf : quotes IRC R311.7.5.1 "riser height shall be not more than 7 3/4 inches (196 mm)", R311.7.5.2 "tread depth shall be not less than 10 inches (254 mm)", 3/8 in variation limit, R311.7.5.3 nosing 3/4 to 1 1/4 in unless tread is at least 11 in (279 mm).
- Carpentry Refresher (open textbook) https://pressbooks.pub/carpentryrefresher/?p=2017 : risers = total rise / proposed rise; treads = risers - 1; unit run = total run / treads; stringer by Pythagoras (total rise and run, or step diagonal x units of rise); worked metric figures.
- The Home Depot, How to measure stair stringers https://www.homedepot.com/c/ah/how-to-measure-stair-stringers/9ba683603be9fa5395fab90122fef874 : 50 3/4 in / 7 3/4 in = 6.55, rounded up to 7 risers of 7 1/4 in; 11 in treads.
- NIST Handbook 44 (2027) Appendix C https://www.nist.gov/document/2027-hb-44-appendix-c : 1 in = 2.54 cm exactly.
- The official ICC code text (codes.iccsafe.org) was not opened; the IRC figures come from the City of Boise handout quoting it, cross-checked by South Carolina's adoption of R311.7.5.1 on Cornell LII (https://www.law.cornell.edu/regulations/south-carolina/R-8-1210, 7 3/4 in).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 50.75 in rise, 66 in run | 7 risers of 7 1/4 in; 6 treads of 11 in | Home Depot, textbook | same, no warnings |
| same | stringer 92.2201849 in, straight 83.2560058 in, 33.3885136° | python | same |
| 2800 mm, 180 mm max | 16 risers of 175 mm, 15 treads | textbook | same |
| 2573 mm, 3415 mm run | 14 risers ~183.8 mm, 13 treads ~262.7 mm | textbook | 183.79, 262.69 |
| 2805 / 3822 mm | 15 risers, stringer 4963.6 mm; straight 4740.8553 mm | textbook; python | 4963.57; same |
| 2473 / 3588 mm | straight 4357.7 mm | textbook | 4357.69 |
| 100 / 100 in | 13 risers, treads 8.3333 in, tread warning | IRC + python | same |
| 48 in, 8 in max | 6 risers of 8 in, riser warning | IRC | same |
| 1960 mm, 9 x 260 / 9 x 253 mm | passes with nosing note / tread warning | IRC (metric figures) | same |
| 1000 / 1290 in | 130 risers, 10 in treads, stringer 1640.1219467 in | python | same |
| 6 in rise | 1 riser, no treads | rule | same |
| blanks, zero, huge, text | messages | rule | messages |

## Mismatches and fixes
- The textbook rounds 14.29 risers to the nearest whole number (14) at a 180 mm target; this calculator always rounds up against the allowed maximum (as Home Depot does), so that case is tested at the IRC 196 mm maximum, which also gives 14.
- Imperial results showed "11 in (11 in)"; the fraction is now shown only when it differs.

## Not verified / judgement calls
- "Stringer length" follows the textbook's step-diagonal x risers method; the straight bottom-to-top line is shown as well. Neither includes cutting allowance.
- Headroom, width, handrails and the 3/8 in variation rule are not checked (all risers here are equal).
- The waste % and price options asked for the home-and-building category were left out: a stair layout has no quantity to buy that waste or a price applies to in a meaningful way.
