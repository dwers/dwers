# Verification: philippines-income-tax-calculator

Checked 2026-12-31 / 2027-01-01. Test file: `tests/philippines-income-tax-calculator.test.mjs` (15 cases, all PASS). Tax year: calendar 2027.

## Sources opened (2026-12-31 / 2027-01-01)
- BIR RR No. 11-2018 (copy hosted by KPMG) https://assets.kpmg.com/content/dam/kpmg/ph/pdf/InTAX/2018/RR%20No.%2011-2018.pdf : Annex E table for 2023 onwards (0/15/20/25/30/35%), Sec. 2.78.1(B)(11) P90,000 cap on 13th month and other benefits, (B)(12) SSS/Medicare/Pag-IBIG contributions excluded, (B)(13) minimum wage earner exemption.
- BIR table "Effective January 1, 2023" reproduced in Supreme Court OCA Circular No. 35-2024 https://oca.judiciary.gov.ph/wp-content/uploads/2024/02/OCA-Circular-No.-35-2024.pdf : 22,500 / 102,500 / 402,500 / 2,202,500 base amounts.
- BIR press release via PIA https://mirror.pia.gov.ph/press-releases/2022/12/28/individual-taxpayers-to-have-lower-income-tax-rates-in-2023 (revised table from 1 Jan 2023, Annex E).
- DOF https://www.dof.gov.ph/?p=34056 (exempt below P250,000, 35% above P8 million).
- SSS https://www.sss.gov.ph/?p=2292 (15%: 10% employer, 5% employee; MSC to P35,000; MPF above P20,000; EC P10 / P30) and https://www.sss.gov.ph/?p=74788 (final tranche January 2025, MSC P5,000 to P35,000).
- KPMG summary of SSS Circular 2024-006 https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/01/fa25-026.pdf.coredownload.inline.pdf : below 5,250; 34,250-34,749.99 -> 1,725; 34,750 and over -> 1,750.
- Xero PH guide https://www.xero.com/ph/guides/sss-contribution-table-2026/ : no SSS change scheduled for 2026/2027.
- PhilHealth PC 2020-0005 https://www.philhealth.gov.ph/circulars/2020/TS_circ2020-0005.pdf (schedule to 2025, equal sharing, floor/ceiling rules) and PA2025-0002 https://www.philhealth.gov.ph/advisories/2025/PA2025-0002.pdf (5%, P10,000 floor, P100,000 ceiling). 2026 advisories list checked: https://www.philhealth.gov.ph/advisories/2026/archives.php (no rate change).
- Pag-IBIG Circular No. 460 (copy hosted by Grant Thornton) https://www.grantthornton.com.ph/contentassets/3696729c37164538add37945681d7d6f/circular-no.-460---guidelines-on-the-pag-ibig-funds-implementation-of-increase-in-the-mfs-effective-february-2024-1.pdf : 1%/2% employee, 2% employer, MFS P10,000 from February 2024; PIA https://pia.gov.ph/news/2024/02/25/pag-ibig-fund-contribution-rate-increase-effective-february-2024 .
- PwC Tax Summaries https://taxsummaries.pwc.com/philippines/individual/taxes-on-personal-income (same table, reviewed 2 July 2026).

## Independent computation (python3, /tmp/ph.py)
```
import math,sys
def tax(t):
    B=[(8000000,2202500,.35),(2000000,402500,.30),(800000,102500,.25),(400000,22500,.20),(250000,0,.15)]
    for lo,b,r in B:
        if t>lo: return b+r*(t-lo)
    return 0
def calc(S,has13=True,other=0,mwe=False):
    m=(S-other)/(13 if has13 else 12); th=m if has13 else 0
    bt=th+other; ex=min(90000,bt); tb=bt-ex
    msc=min(35000,max(5000,500*math.floor((m+250)/500)))
    sss=12*.05*msc; ph=12*.025*min(100000,max(10000,m)); pg=12*(0.01 if m<=1500 else .02)*min(10000,m)
    soc=sss+ph+pg
    ti=tb if mwe else max(0,S-ex-soc)
    t=tax(ti); return dict(tax=round(t,4),sss=sss,ph=round(ph,4),pg=round(pg,4),ti=round(ti,4),net=round(S-t-soc,4))
for a in [(520000,),(370000,),(260000,True,0,True),(650000,),(1300000,),(3900000,),(13000000,),(120000*12,False),(800000,True,100000),(400000,True,200000,True),(65000,)]:
    print(a,calc(*a))
```

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| Table points 250k / 400k / 800k / 2M / 8M / 10M | 0 / 22,500 / 102,500 / 402,500 / 2,202,500 / 2,902,500 (BIR) | same |
| SSS MSC 5,249.99 / 5,250 / 34,749.99 / 34,750 | 5,000 / 5,500 / 34,500 (P1,725) / 35,000 (P1,750) (SSS schedule) | same |
| P520,000 incl. 13th month | tax 31,420; SSS 21,000; PhilHealth 12,000; Pag-IBIG 2,400; net 453,180 (PY) | same |
| P370,000 | tax 9,525; net 332,436.54 (PY) | same |
| P65,000 (floors) | tax 0; SSS 3,000; PhilHealth 3,000; Pag-IBIG 1,200; net 57,800 (PY) | same |
| MWE P260,000 | tax 0; net 239,600 (PY) | same |
| MWE P400,000 with P200,000 bonuses | taxable 125,384.62; tax 0; net 383,684.62 (PY) | same |
| P650,000 | tax 54,820; net 556,780 (PY) | same |
| P1,300,000 | tax 191,650; net 1,054,950 (PY) | same |
| P3,900,000 | tax 929,480; net 2,917,120 (PY) | same |
| P13,000,000 | tax 3,902,310; net 9,044,290 (PY) | same |
| P1,440,000, no 13th month | tax 249,150; net 1,137,450 (PY) | same |
| P800,000 with P100,000 bonus | tax 76,589.23; net 683,856.92 (PY) | same |
| Blank / 0 / text / negative salary | friendly "Enter" message, amount 0 | same |
| Marginal / effective rate at P520,000 | 20%; (31,420+21,000+12,000+2,400)/520,000 | same |

## Mismatches and fixes
- The first FAQ draft said about P370,000 pays no tax; the python check shows tax starts at about P295,444 (with 13th month), so the FAQ now says about P295,000.

## Not verified / limits
- bir.gov.ph pages are script-driven and returned no text; the BIR table was read from RR 11-2018 and from the BIR table reproduced in the Supreme Court OCA circular, plus PwC.
- The full SSS Circular 2024-006 table was not opened on sss.gov.ph; the P500-step rule was confirmed by the first and last rows in the KPMG summary and SSS's own rate pages.
- PhilHealth has no 2026 or 2027 premium advisory; the 5% / P10,000 / P100,000 schedule from 2024-2025 (UHC Act's last step) is assumed to continue.
- No BIR or SSS online calculator could be read; all expected values are python computations of the official tables.
- SSS, PhilHealth and Pag-IBIG are computed on regular monthly pay only (not on the 13th month or bonuses). GSIS (government workers), de minimis benefits, and voluntary Pag-IBIG savings are not covered.
