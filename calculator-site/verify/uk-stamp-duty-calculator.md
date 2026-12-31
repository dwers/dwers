# Verification: uk-stamp-duty-calculator (SDLT, LBTT, LTT)

Checked 2026-12-31. Test file: `tests/uk-stamp-duty-calculator.test.mjs` (14 cases, 40+ individual figures, all PASS).

## Sources opened (2026-12-31)
- GOV.UK SDLT residential rates: 0% to £125k, 2% to £250k, 5% to £925k, 10% to £1.5m, 12% above; FTB 0% to £300k, 5% to £500k, no relief above £500k; +5% additional; 2% non-resident. Examples £295,000 -> £4,750; FTB £500,000 -> £10,000. https://www.gov.uk/stamp-duty-land-tax/residential-property-rates
- GOV.UK higher rates (from 1 April 2025 table 5/7/10/15/17%; £40,000 or more; example £300,000 -> £20,000; 36-month replacement rule): https://www.gov.uk/guidance/stamp-duty-land-tax-buying-an-additional-residential-property
- HMRC SDLTM09870 (2% surcharge on every band incl. FTB and higher rates; example Gia FTB £200,000 -> £4,000): https://gov.uk/hmrc-internal-manuals/stamp-duty-land-tax-manual/sdltm09870
- Autumn Budget 2026 summaries (CMS, Propertymark): no change to SDLT rates, bands, FTB relief or surcharges. https://cms.law/en/gbr/legal-updates/autumn-budget-2026-what-it-means-for-real-estate , https://www.propertymark.co.uk/resource/budget-2026-raises-landlord-taxes-as-new-support-targets-first-time-buyers.html
- Revenue Scotland LBTT4010 (bands and worked examples): https://www.revenue.scot/node/1148/revisions/4531/view
- Revenue Scotland ADS 8% for contracts from 5 December 2024: https://www.revenue.scot/news-publications/news/scottish-budget-2025-2026-changes-land-buildings ; ADS overview (8%, £40,000 or more): https://revenue.scot/node/1139/revisions/4431/view
- Revenue Scotland FTB relief worked examples: https://revenue.scot/node/947/revisions/3940/view
- Scottish Government: Budget 2027-28 keeps all LBTT rates and bands incl. ADS (https://gov.scot/policies/taxes/land-and-buildings-transaction-tax); ready reckoner table with bands, FTB nil band £175,000, ADS 8% (https://www.gov.scot/publications/scottish-budget-2027-2028-scottish-tax-ready-reckoners/pages/4/)
- gov.wales LTT rates and bands (main from 10 Oct 2022; higher from 11 Dec 2024; examples £280,000 -> £3,300, £260,000 second home -> £15,950): https://www.gov.wales/land-transaction-tax-rates-and-bands
- gov.wales higher rates overview (£40,000 threshold): https://www.gov.wales/higher-rates-land-transaction-tax-overview
- Independent: Rightmove https://www.rightmove.co.uk/guides/?p=6882 ; MoneySuperMarket https://www.moneysupermarket.com/mortgages/stamp-duty/ ; Which? https://www.which.co.uk/money/mortgages-and-property/home-movers/stamp-duty/lbtt-stamp-duty-in-scotland-a03c59y60hgs ; Redrow https://www.redrow.co.uk/help-and-support/guides-and-faqs/buying/guide-to-land-transaction-tax-wales/

## Cases (expected vs engine, all exact)
| Region / buyer / price | Expected (source) | Engine |
| --- | --- | --- |
| Eng mover £295,000 | 4,750 (GOV, RM) | 4,750 |
| Eng FTB £500,000 | 10,000 (GOV) | 10,000 |
| Eng additional £300,000 | 20,000 (GOVH) | 20,000 |
| Eng FTB non-resident £200,000 | 4,000 (SDLTM) | 4,000 |
| Eng mover non-res £700,000; additional non-res £300,000 | 39,000; 26,000 (rules + hand) | same |
| Eng FTB £350,000 / mover £126,000 / £124,000 | 2,500 / 20 / 0 (RM) | same |
| Eng FTB £280k / £325k / £550k / £499k / £501k; mover £200k / £500k | 0 / 1,250 / 17,500 / 9,950 / 15,050; 1,500 / 15,000 (MSM) | same |
| Eng mover £350,000; FTB £400,000; FTB £300,000 | 7,500; 5,000; 0 (Which?) | same |
| Eng £2,000,000 mover / additional | 153,750 / 253,750 (bands by hand) | same |
| Scot mover £1,200,000 | 102,350 (RS) | 102,350 |
| Scot additional £197,000 | 1,040 + ADS 15,760 = 16,800 (RS) | 16,800 |
| Scot £315,000 mover / additional | 5,350 / 30,550 (RS) | same |
| Scot FTB £175k / £150k / £250k; mover £250k | 0 / 0 / 1,500; 2,100 (RSF) | same |
| Scot additional £900,000 | 138,350 from Which?'s combined ADS band table | 138,350 |
| Wales main £280,000; higher £260,000 | 3,300; 15,950 (WRA) | same |
| Wales £300,000 / £500,000 (and FTB £300,000) | 4,500 / 18,000 (Redrow) | same |
| Wales higher £2,000,000 | 271,200 (bands by hand) | same |
| Additional under £40,000 (all regions) | no higher rates / ADS | 0 |

## Mismatches and fixes
- None. Revenue Scotland's FTB examples date from 2018 but use bands below £250,000 that are unchanged today (0% to £145,000, 2% to £250,000), so they still apply.
- In Revenue Scotland's multiple-dwellings example the page shows a subtotal of £185,150 where its own items add to £210,350; only the per-dwelling figures (£5,350 LBTT, £25,200 ADS) were used.

## Not verified
- No official calculator could be read (GOV.UK, Revenue Scotland and WRA calculators need JavaScript); official worked examples and independent publishers' examples were used instead.
- Whether the 2% non-resident surcharge has a £40,000 floor was not confirmed; the engine applies it at any price.
- Reliefs (multiple dwellings, shared ownership, linked transactions), company purchases (15% rate), and leases' rent element are not modelled.
