# Verification: body-fat-calculator

Checked 2026-12-31. Test file: `tests/body-fat-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Foulis et al. 2023, Frontiers in Physiology https://pmc.ncbi.nlm.nih.gov/articles/PMC10282178 : men 86.010 log10(abdomen - neck) - 70.041 log10(height) + 36.76; women 163.205 log10(waist + hip - neck) - 97.684 log10(height) - 78.387 (inches), citing Hodgdon & Beckett 1984, Naval Health Research Center.
- LibreTexts Physiology Labs, U.S. Navy formula page (link in META) : same equations; worked example 31/17/70 in -> about 6.1%.
- Deurenberg, Weststrate & Seidell 1991, Br J Nutr 65:105-114 (FAO AGRIS abstract) https://agris.fao.org/search/ru/records/65de513b63b8185d9ca8338b : BF% = 1.20 BMI + 0.23 age - 10.8 sex - 5.4.
- ACE chart reproduced by TomTom https://download.tomtom.com/open/manuals/band/html/en-us/ACEBodyCompositionPercentageChart-Ibiza.htm and by Calculator.net https://www.calculator.net/body-fat-calculator.html (same bands). Calculator.net also gives the adult BMI method (men -16.2, women -5.4), which confirms sex = 1 for men.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| LT man 31/17/70 in | ~6.1% (page) | 6.106% |
| CN default (male 25, 152 lb, 5'10.5", neck 16, waist 34) | 15.3%, Fitness, 23.2 lb fat, 128.8 lb lean, BMI method 15.4% (page) | 15.28%, Fitness, 23.22, 128.78, 15.35% |
| Man 178 cm, neck 38, waist 85, 75 kg, 30 | 16.4907%; Deurenberg 19.1055% (Python) | same |
| Woman 165 cm, waist 75, hip 100, neck 33, 60 kg, 40 | 29.7394%, Average; fat 17.84 kg; Deurenberg 30.2463% (Python) | same |
| Woman 5'4", waist 30, hip 40, neck 13.5 in | 31.1212%, Average (Python) | same |
| Same lengths in cm vs inches | equal | equal |
| Man waist 50, neck 17, 70 in | 38.1349%, Obese (Python) | same |
| ACE band edges | per chart | same |
| Missing hip (women), neck >= waist, blank/zero | messages, dash | same |

## Mismatches and fixes
- One test first used an async function that the test runner did not await; changed to a plain import so a failure there cannot be missed.

## Not verified
- Calculator.net did not show its default inputs in the page text; the inputs used were chosen because they reproduce all four of its outputs.
- The DoD Instruction 1308.3 PDF (archived copy) came back empty; the equations come from the peer-reviewed 2023 article and LibreTexts, which agree.
- ACE's own website page with the chart was not found; the bands come from two reproductions that agree.
- Calculator.net's metric (density) form of the Navy equation is not used; for metric input we convert to inches and use the DoD inch form, so metric results can differ from Calculator.net's metric mode by a few tenths of a percent.
