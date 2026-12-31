# Verification: sleep-calculator

Checked 2026-12-31. Test file: `tests/sleep-calculator.test.mjs` (13 cases, all PASS). Engine started by an earlier helper; reviewed and finished.

## Sources opened (2026-12-31)
- CDC About Sleep https://www.cdc.gov/sleep/about/index.html : adults 18–60 "7 or more hours", 61–64 "7–9 hours", 65+ "7–8 hours".
- Watson et al., AASM/SRS consensus, Sleep 2015 https://pmc.ncbi.nlm.nih.gov/articles/PMC4434546/ : "Adults should sleep 7 or more hours per night on a regular basis to promote optimal health."
- NHLBI Sleep stages https://www.nhlbi.nih.gov/health/sleep/stages-of-sleep : "The cycle starts over every 80 to 100 minutes"; "Usually there are four to six cycles per night."
- NINDS Understanding Sleep https://www.ninds.nih.gov/Disorders/Patient-Caregiver-Education/Understanding-Sleep : "REM sleep first occurs about 90 minutes after falling asleep."
- Cleveland Clinic https://health.clevelandclinic.org/how-long-does-it-take-to-fall-asleep : "Most people need about 10 to 20 minutes to fall asleep."
- Calculator.net Sleep Calculator https://www.calculator.net/sleep-calculator.html was opened as a cross-check but shows no worked times in its text (only "90 minutes on average").

## Cases (expected from python3 datetime; 6 / 5 / 4 / 3 cycles)
| Case | Expected | Engine |
| --- | --- | --- |
| Wake 07:00, 15 min | 21:45 / 23:15 / 00:45 / 02:15 | same |
| Wake 06:30, 15 min | 21:15 / 22:45 / 00:15 / 01:45 | same |
| Bed 23:00, 15 min | 08:15 / 06:45 / 05:15 / 03:45 | same |
| Bed 00:00, 0 min | 09:00 / 07:30 / 06:00 / 04:30 | same |
| Wake 00:00, 0 min | 15:00 / 16:30 / 18:00 / 19:30 | same |
| Bed 22:45, 30 min | 08:15 / 06:45 / 05:15 / 03:45 | same |
| Wake 05:15, 120 min, and 500 min (capped to 120) | 18:15 / 19:45 / 21:15 / 22:45 | same |
| Wake 12:00, blank latency (15 used) | 02:45 / 04:15 / 05:45 / 07:15 | same |
Also: 12-hour form "23:15 (11:15 pm)"; notes name 7+ hours (CDC, AASM) and "not medical advice"; only 5 and 6 cycles flagged as 7+ hours; blank, 25:00, 7am, 12:60 give "Enter the time …".

## Mismatches and fixes
None in the times. Fixed two source URLs (CDC page address; removed a stray "?format=jpg" from the Cleveland Clinic link).

## Not verified
- There is little firm evidence that waking at the end of a cycle matters; the engine says so in its assumptions. The 90-minute cycle and 15-minute sleep onset are averages.
