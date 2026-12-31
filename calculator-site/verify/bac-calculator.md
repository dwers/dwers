# Verification: bac-calculator

Checked 2026-12-31. Test file: `tests/bac-calculator.test.mjs` (14 cases, all PASS). New engine.

## Sources opened (2026-12-31)
- Washington State Patrol, Widmark's Equation https://wsp.wa.gov/breathtest/docs/webdms/Studies_Articles/Widmarks%20Equation%2003-07-2002.pdf : Widmark equation, r = 0.68 L/kg (male example), 0.55 (female example), ethanol 0.8 oz per fl oz; Example 1 (male, 180 lb in the working, BAC 0.15, β 0.015, 5 h → 11.5 drinks of 0.48 fl oz alcohol); Example 2 (female 125 lb, β 0.017, 4 h, 7 × 0.40 fl oz → 0.136 g/100 ml).
- Indiana University BAC calculator https://alcohol.indianapolis.iu.edu/calculators/bac.html : "(Dose in grams/(Body weight in grams x Distribution ratio "r"))x100", r(male) .68, r(female) .55 (it uses 0.016/h; this calculator uses the 0.015/h the brief asked for, editable under More options).
- NIAAA What is a standard drink https://niaaa.nih.gov/alcohols-effects-health/what-standard-drink : US standard drink about 14 g pure alcohol.
- NHS https://www.nhs.uk/live-well/alcohol-advice/calculating-alcohol-units/ : "One unit equals 10ml or 8g of pure alcohol."
- health.gov.au https://www.health.gov.au/topics/alcohol/about-alcohol/standard-drinks-guide : standard drink "always equal to 10 g of pure alcohol".
- Health Canada https://www.canada.ca/en/health-canada/services/substance-use/alcohol/low-risk-alcohol-drinking-guidelines.htm : standard drink 13.45 g.
- NHTSA Drunk driving https://www.nhtsa.gov/risky-driving/drunk-driving : .08 illegal in all states (Utah .05); effects from .02; "If you drink, do not drive for any reason."
- NIAAA alcohol overdose https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/understanding-dangers-of-alcohol-overdose : signs of overdose; BAC can keep rising after drinking stops.

## Cases
| Case | Expected | From | Engine |
| --- | --- | --- | --- |
| Woman 125 lb, 7 × 9.0718 g, 4 h, β 0.017 | 0.136 | WSP example 2 (python: 0.135636) | 0.135636 |
| Man 180 lb, 11.5 × 10.886 g, 5 h | about 0.15 | WSP example 1 backwards (python 0.150490) | 0.150490 |
| Man 80 kg, 4 US drinks, 2 h | peak 0.102941, now 0.072941 | python | match |
| Man 70 kg, 3 drinks, 1 h | 0.088235 / 0.073235 | python | match |
| Woman 60 kg, 3 drinks, 1 h | 0.127273 / 0.112273 | python | match |
| Man 160 lb, 5 drinks, 3 h | 0.141842 / 0.096842 | python | match |
| Woman 65 kg, 6 UK units, 2 h | 0.134266 / 0.104266 | python | match |
| Man 90 kg, 5 Australian drinks, blank hours | 0.081699 (peak) | python | match |
| Woman 55 kg, 2 Canadian drinks, 10 h | peak 0.088926, now 0 | python | match |
| 0 drinks | 0 | python | match |
| Man 70 kg, 20 drinks, 0 h | 0.588235 + life-threatening note | python | match |
| Time to zero, man 80 kg, 4 drinks, 2 h | 4.8627 h → 4 h 52 min | python | match |
Also: the summary and notes say it is only an estimate and must never be used to decide whether to drive; blank/0 weight, blank or negative drinks give a message; 500 drinks and 1000 hours are capped with notes.

## Mismatches and fixes
None.

## Not verified / notes
- r and β are population averages; WSP and IU use the same r values, IU uses 0.016/h. Real elimination commonly varies.
- The 0.30% help warning is this calculator's own threshold, not from a source (stated in META.assumptions).
- BAC is reported as g/100 ml; the per mille line is simply ten times that.
