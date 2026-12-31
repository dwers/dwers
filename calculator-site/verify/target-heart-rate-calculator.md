# Verification: target-heart-rate-calculator

Checked 2026-12-31. Test file: `tests/target-heart-rate-calculator.test.mjs` (13 cases, all PASS).

## Sources opened (2026-12-31)
- CDC "Target Heart Rate and Estimated Maximum Heart Rate": the cdc.gov page (cdc.gov/physicalactivity/basics/measuring/heartrate.htm) failed to load and the UNT web-archive copies were empty frames. Its public-domain text, credited to CDC, was read at https://courses.lumenlearning.com/suny-monroecc-hed110/chapter/aerobic-muscle-strengthening-and-bone-strengthening-activity/ : max = 220 - age; moderate 50-70%; vigorous 70-85%; age 50 -> 170, 85 and 119 bpm; age 35 -> 185, vigorous 130 and 157 bpm.
- AHA Target Heart Rates Chart https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates : moderate about 50-70%, vigorous about 70-85%, max about 220 - age; chart rows for ages 20-70.
- Tanaka, Monahan, Seals, JACC 2001;37:153-156 https://webs.um.es/jlyuste/documts/tanaka.pdf : HRmax = 208 - 0.7 x age.
- BCMJ on Karvonen https://bcmj.org/node/747 : target HR = resting HR + (peak HR - resting HR) x K; Karvonen, Kentala, Mustala 1957; it lists reserve bands light 30-40%, moderate 40-60%, vigorous 60-90%.
- CDC measuring intensity https://www.cdc.gov/physical-activity-basics/measuring/index.html : talk test; effort 5-6 moderate, 7-8 vigorous.

## Cases
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| Age 50, 220 - age | max 170; moderate 85-119 | CDC example | same |
| Age 35 vigorous | 130-157 | CDC example | same |
| Ages 20, 30, 45, 50, 70 | 100-170, 95-162, 88-149, 85-145, 75-128; max 200/190/175/170/150 | AHA chart | same |
| Age 60 Tanaka | 166; 83-116; 116-141; other max 160 | python | same |
| Age 40, resting 60 | reserve 120; 120-144; 144-162 | python (Karvonen) | same |
| Age 30 Tanaka, resting 50 | 187; 119-146; 146-166 | python | same |
| Resting 130 at age 100 (max 120) | Karvonen left out with note | rule | same |
| Age 0 / blank / 150 | friendly message | rule | same |

## Mismatches and fixes
Description shortened to pass the 160-character check. Four unverified phrases in the text were reworded or removed (study size, vigorous talk-test wording, weekly activity minutes, caffeine/heat).

## Not verified / judgement calls
- The live cdc.gov heart-rate page could not be opened; CDC's figures come from a credited public-domain copy and agree with the AHA page.
- Karvonen zones use the brief's 50-70% and 70-85% bands on heart rate reserve; BCMJ cites 40-60% and 60-90% reserve bands, which the assumptions mention.
