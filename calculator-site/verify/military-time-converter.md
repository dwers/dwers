# Verification: military-time-converter

Checked 2026-12-31. Test file: `tests/military-time-converter.test.mjs` (25 cases, all PASS). `node tests/check-engine.mjs military-time-converter`: ok.

## Sources opened (2026-12-31)
- Today's Military (US DoD) https://www.todaysmilitary.com/life-in-the-military/customs-practices/alphabet-time : "always written as four digits (hours and minutes) without a colon"; 9:00 a.m. = 0900; 3:12 p.m. = 1512; "hours" said at the end; leading zero always spoken (0930 "zero nine thirty hours"); 0709 "zero seven zero nine hours"; whole hours use "hundred" (1100 "eleven hundred hours"); 12:00 A.M. = 0000 "Zero-Hundred Hours"; 1200 "Twelve-Hundred Hours"; 1330 "Thirteen-Thirty Hours".
- timeanddate.com https://www.timeanddate.com/time/military-time.html : no separator; 1:00 am = 0100; 0530 "zero five thirty hours"; never "thousand" for 1000; 0000 "zero hundred hours" and 2400 "twenty-four hundred hours" both = 12:00 am midnight; 1200 = noon; pm hours add 12.

## Cases (expected vs engine)
All 19 conversion cases in the test file reproduce the source examples exactly (9:00 am, 3:12 pm, 0930, 0709, 1100, 12:00 am, 1200, 1330, 1 am, 0530, 1000, 11 pm, 2400), plus the brief's 7:45 pm ↔ 1945, noon, midnight, "7:45 p.m.", "745pm" and 11:59 PM. 12-hour spoken forms ("seven forty-five p.m.", "seven oh nine a.m."), the 24-hour reading of "7:45" with a note, blank input, nine bad inputs (no throw, friendly message) and a numeric 1945 are also tested.

## Mismatches and fixes
- First version said 0000 as "zero zero hundred hours"; Today's Military gives "Zero-Hundred Hours", so a whole-hour midnight is now "zero hundred hours".

## Not verified / notes
- Times in the first hour with minutes (e.g. 0005) are said "zero zero zero five hours"; neither source gives such an example.
- The 12-hour spoken style ("oh five", "o'clock", "twelve noon", "twelve midnight") is ordinary English usage, not taken from a source.
- Text without am/pm is always read as 24-hour time (stated in assumptions and in a note when ambiguous, e.g. "7:45").
