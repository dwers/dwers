# Verification: inflation-calculator

Checked 2026-12-31. Test file: `tests/inflation-calculator.test.mjs` (10 cases, all PASS). Data embedded in `engines/inflation-calculator.js`.

## Sources opened (2026-12-31)
- BLS Historical CPI-U table https://www.bls.gov/cpi/tables/supplemental-files/historical-cpi-u-202101.pdf : annual averages 1913-2020 (one decimal to 2006, three decimals from 2007). All 108 values copied.
- BLS CPI-U monthly table https://www.bls.gov/regions/mid-atlantic/data/consumerpriceindexhistorical_us_table.htm : monthly indexes 2020-2026 (October 2025 marked unavailable). Annual averages computed from it: 2020 258.811 (equals the published BLS value, a check on the method), 2021 270.970, 2022 292.655, 2023 304.702, 2024 313.689, 2025 321.943 (11 months).
- BLS 2025 shutdown FAQ https://www.bls.gov/cpi/additional-resources/2025-federal-government-shutdown-impact-cpi-faq.htm : the 2025 annual average is the average of the 11 published months.
- BLS December 2025 CPI release https://www.bls.gov/news.release/archives/cpi_01132026.htm : Nov 2025 324.122, Dec 2025 324.054 (match the table).
- BLS CPI Inflation Calculator https://www.bls.gov/data/inflation_calculator.htm : uses CPI-U U.S. city average, not seasonally adjusted, month to month. The calculator itself (data.bls.gov/cgi-bin/cpicalc.pl) could not be read (robots disallowed), so no BLS calculator result is used.
- ONS D7BT (CPI index 2015=100) https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7bt/mm23 , yearly values 1988-2025, release 16 December 2026.
- ONS D7G7 (CPI annual rate) https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7g7/mm23 , used to cross-check D7BT.
- ONS CHAW (RPI Jan 1987=100) https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/chaw/mm23 , yearly values 1987-2025.
- Independent: in2013dollars.com US pages (CPI-U annual averages; results in page text), and its UK pages (see mismatches).
- Minneapolis Fed CPI table (compared; see mismatches).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| US $100, 2000 -> 2025 | $186.96, +86.96%, 2.53%/yr (in2013dollars, CPI 172.200 -> 321.943) | $186.959, 86.96%, 2.53% |
| US $1,000, 1970 -> 2025 | $8,297.50, +729.75% (in2013dollars) | $8,297.50 |
| US $100, 1920 -> 1933 | $65.00, -35% (in2013dollars, 20.0 -> 13.0) | $65.00 |
| US $100, 2000 -> 2020 / 2022 / 2023 / 2016 | $150.30 / $169.95 / $176.95 / $139.38 (in2013dollars) | same |
| US 2024 and 2025 averages | mean of BLS monthly values: 313.689, 321.943 | same |
| US backwards, 2025 -> 2000 | 100 x 172.2 / 321.943 = $53.49 (hand) | $53.49 |
| UK CPI £100, 2000 -> 2025 | 100 x 138.4 / 72.7 = £190.37 (hand from ONS D7BT) | £190.37 |
| UK CPI cross-check | chain of ONS D7G7 annual rates 2001-2025 = 1.9082 vs index ratio 1.9037 (0.24% apart, index rounding) | within 0.5% |
| UK RPI £1,000, 2010 -> 2025 | 1000 x 402.7 / 223.6 = £1,800.98; 2022 RPI inflation 340.3/305.0 = 11.6% (hand from CHAW) | same |

## Mismatches and notes
- Minneapolis Fed's table differs from BLS in a few early years (e.g. 1918 15.0 vs BLS 15.1, 1933 12.9 vs 13.0, 1948 24.0 vs 24.1) and only shows one decimal; the engine uses the BLS values. in2013dollars uses 13.000 for 1933, agreeing with BLS.
- in2013dollars' UK pages do not use the ONS CPI index: £100 from 2000 shows £188.03 in 2025 and £148.34 in 2020, against £190.37 and £149.52 from ONS D7BT. That site uses a "composite price index" and a Bank of England forecast for the current year, so it is not a like-for-like check; the ONS D7BT figures (checked against ONS D7G7) are used.
- The 2025 US value is the 11-month average because October 2025 was never collected.

## Not verified
- No BLS calculator result could be read (robots disallowed) and it compares months, not annual averages.
- No independent UK calculator using ONS CPI or RPI annual averages could be read; UK figures are checked against the ONS indexes and annual rates by hand.
- UK data start in 1988 (CPI) and 1987 (RPI); earlier UK years are not offered.
