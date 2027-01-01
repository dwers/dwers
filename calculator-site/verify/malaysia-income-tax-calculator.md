# Verification: malaysia-income-tax-calculator

Checked 2026-12-31 / 2027-01-01. Test file: `tests/malaysia-income-tax-calculator.test.mjs` (20 cases, all PASS). Default year: YA 2027 (income earned in 2027); YA 2026 option.

## Sources opened (2026-12-31 / 2027-01-01)
- LHDN MTD computerised calculation specification 2027 https://www.hasil.gov.my/wp-content/uploads/Spesifikasi-Kaedah-Pengiraan-Berkomputer-PCB-2027.pdf : YA 2027 table (18% / 24% / 25% / 26% / 28% / 30% above RM1M), individual relief RM12,000, spouse RM4,000, child RM2,000, EPF RM4,000, life RM3,000 (RM7,000 combined), SOCSO/EIS RM350, RM400 rebate (RM800 category 2), non-resident 30%, worked example (RM5,500, EPF 605, P = 44,000.07, MTD RM95).
- LHDN tax rates https://www.hasil.gov.my/en/individu/kadar-cukai/ (YA 2023-2025 table, used for YA 2026 — KPMG lists it as the "current" table for Budget 2027).
- LHDN tax reliefs https://www.hasil.gov.my/en/individual/individual-life-cycle/income-declaration/tax-reliefs/ ; TP1 form 1/2026 https://www.hasil.gov.my/wp-content/uploads/bi-tp1-form-2026-1.pdf (EPF 4,000, life 3,000, PERKESO/EIS 350); rebates https://www.hasil.gov.my/en/individual/individual-life-cycle/income-declaration/rebates/ ; e-Newsletter 3/2026 https://www.hasil.gov.my/wp-content/uploads/e-Newsletter-HASiL-Edition-3_2026.pdf (YA 2026 self relief RM9,000).
- MOF Budget 2027 speech https://mof.gov.my/portal/images/2026/10/09/Budget-2027-Speech.pdf (RM12,000 relief, 18% and 24%, 30% above RM1 million).
- KPMG Budget 2027 alert https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2026/11/fa26-282.pdf.coredownload.pdf (YA 2027; 528,400 -> 547,600 at RM2M). The Star: Finance Bill 2026 tabled (16 Nov 2026, s46 changes from YA 2027) https://www.thestar.com.my/news/nation/2026/11/16/finance-bill-proposes-higher-personal-tax-relief-lower-rates-for-small-businesses and passed by the Dewan Rakyat (30 Nov 2026) https://www.thestar.com.my/business/business-news/2026/11/30/dewan-rakyat-passes-finance-bill-2026 .
- StashAway YA 2027 article https://www.stashaway.my/r/malaysia-income-tax-rates-brackets-ya2027 (RM120,000 -> RM13,900 vs RM14,400).
- KWSP mandatory contribution https://www.kwsp.gov.my/en/employer/responsibilities/mandatory-contribution (rates from 1 Oct 2025, rounding, >RM20,000 by percentage), non-Malaysian employees https://www.kwsp.gov.my/en/employer/responsibilities/non-malaysian-citizen-employees (2% each), Third Schedule https://www.kwsp.gov.my/documents/d/guest/jadual_ketiga_bi__new_2012-pdf?preview= (RM20 bands below RM5,000, RM100 bands to RM20,000).
- PERKESO contribution rate https://www.perkeso.gov.my/en/contribution-rate/ and employed workers https://perkeso.gov.my/en/our-services/protection/pekerja-bermajikan.html (0.5% Act 4, 0.2% Act 800, ceiling RM6,000 from 1 Oct 2024); LINDUNG 24 Jam page https://www.perkeso.gov.my/en/our-services/protection/lindung-24-jam.html and FAQ https://www.perkeso.gov.my/images/lindung/lindung-24-jam/130826-FAQ%20_LINDUNG24Jam_EN_version.pdf (0.75% employee, voluntary for locals from 8 July 2026, opt-out).
- HRStacks https://www.hrstacks.com/malaysia/epf-socso-eis/ (RM8,000 example: SOCSO 29.75 / 104.15, EIS 11.90, LINDUNG 44.65).
- MIDA statutory contributions https://www.mida.gov.my/setting-up-content/statutory-contributions (SOCSO 1.75% / 0.5%, 60+ employer 1.25%; its RM4,000 ceiling is out of date and was not used).

## Independent computation (python3, /tmp/my.py)
```
import math
R27=[(1000000,247600,.30),(600000,135600,.28),(400000,83600,.26),(150000,21100,.25),(100000,9100,.24),(70000,3700,.18),(50000,1500,.11),(35000,600,.06),(20000,150,.03),(5000,0,.01)]
R26=[(2000000,528400,.30),(600000,136400,.28),(400000,84400,.26),(100000,9400,.25),(70000,3700,.19),(50000,1500,.11),(35000,600,.06),(20000,150,.03),(5000,0,.01)]
def tt(ci,R):
    for lo,b,r in R:
        if ci>lo: return b+r*(ci-lo)
    return 0
def epfm(w,r):
    if w>20000: return r*w
    top=math.ceil(w/20)*20 if w<=5000 else math.ceil(w/100)*100
    return math.ceil(round(r*top,6))
def s5(x): return math.ceil(round(x*20,6))/20
def calc(S,ya=2027,status='citizen',senior=False,spouse=False,kids=0,kh=0,life=0,perk=True,lind=True,epfrate=None):
    w=S/12; local=status in('citizen','pr')
    stat=0.02 if not local else ((0.055 if status=='pr' else 0) if senior else 0.11)
    if epfrate is None: e=12*(epfm(w,stat) if local else math.ceil(round(stat*w,6)))
    else: e=12*math.ceil(round(epfrate*w,6))
    aw=min(6000,math.ceil(w/100)*100)-50
    so=12*s5(.005*aw) if perk and local and not senior else 0
    ei=12*s5(.002*aw) if perk and local and not senior else 0
    li=12*s5(.0075*aw) if lind else 0
    soc=so+ei+li
    if status=='nonres': t=.3*S; ci=S
    else:
        el=min(e,4000); ll=min(life,3000,7000-el)
        rel=(12000 if ya==2027 else 9000)+(4000 if spouse else 0)+kids*2000+kh*8000+el+ll+min(soc,350)
        ci=max(0,S-rel); t=tt(ci,R27 if ya==2027 else R26)
        if ci<=35000: t-=min(t,400+(400 if spouse else 0))
    return dict(tax=round(t,4),epf=e,socso=round(so,4),eis=round(ei,4),lind=round(li,4),ci=round(ci,4),net=round(S-t-e-soc,4))
cases=[(72000,),(72000,2026),(36000,),(44000,),(66000,2027,'citizen',False,False,3,0,0,False,False),(120000,),(120000,2026),(240000,2027,'citizen',False,True,2,1,3000),(600000,),(1500000,),(1500000,2026),(96000,2027,'nonres'),(96000,2027,'foreign'),(84000,2027,'citizen',True),(60000,2027,'pr',True),(300000,2027,'citizen',False,False,0,0,0,True,True,0.15)]
for c in cases: print(c,calc(*c))
lo,hi=20000,80000
for _ in range(50):
    m=(lo+hi)/2
    if calc(m)['tax']>0: hi=m
    else: lo=m
print('breakeven',lo)
```

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| Rate tables | 2027: 9,100 @100k, 21,100 @150k, 83,600 @400k, 247,600 @1M, 547,600 @2M; 2026: 9,400 @100k, 136,400 @600k, 528,400 @2M; 120k: 13,900 / 14,400 (PCB27, LHDN, KPMG, StashAway) | same |
| KWSP rows | 220 / 333 / 550 / 561 / 1,100 / 2,200; employer 612 / 650 (Third Schedule) | same |
| RM8,000 a month PERKESO | 29.75 / 11.90 / 44.65; employer SOCSO 104.15 (HRStacks) | same |
| LHDN PCB example annualised (RM66,000, 3 children, no SOCSO relief) | chargeable 44,000; tax 1,140 (= RM95 x 12) | same |
| RM72,000 YA 2027 / YA 2026 | tax 2,121.50 / 2,451.50; net 60,922.90 / 60,592.90 (PY) | same |
| RM36,000 / RM44,000 | tax 0 (rebate) (PY) | same |
| RM120,000 YA 2027 / 2026 | tax 9,976 / 11,062.50 (PY) | same |
| RM240,000 with spouse, 2 + 1 children, life 3,000 | tax 34,762.50 (PY) | same |
| RM600,000 | tax 131,349 (PY) | same |
| RM1,500,000 YA 2027 / 2026 | tax 392,695 / 384,662 (PY) | same |
| Non-resident RM96,000 | tax 28,800; EPF 1,920 (PY) | same |
| Foreign resident RM96,000 | tax 5,811.40; EPF 1,920 (PY) | same |
| Citizen 60+ RM84,000 | tax 3,997; EPF 0 (PY) | same |
| PR 60+ RM60,000 | EPF 3,300 (5.5%); tax 1,161 (PY) | same |
| EPF 15% chosen, RM300,000 | EPF 45,000; tax 54,512.50 (PY) | same |
| Blank / bad inputs | friendly message | same |

## Mismatches and fixes
- The chosen-EPF-rate case failed first (engine capped the percent at 1 before dividing by 100); fixed, now passes.
- First FAQ draft said tax-free up to about RM48,000; python shows the break-even is RM44,683, so the FAQ now says about RM44,700.

## Not verified / limits
- Finance Bill 2026 was passed by the Dewan Rakyat on 30 Nov 2026; I did not find the gazetted Finance Act text. The YA 2027 figures are those LHDN has built into its 2027 PCB specification (updated 1 Jan 2027).
- LHDN has no separate YA 2026 rate page; YA 2026 uses the YA 2023-2025 table, which Budget 2027 documents call the current table.
- The RM150 extra relief in the PCB 2027 spec is for self-employed LINDUNG KENDIRI / LINDUNG 24 (Act 789); it is not applied. Employee LINDUNG 24 Jam contributions are counted inside the RM350 SOCSO relief (assumption).
- SOCSO/EIS/LINDUNG use the RM100-band midpoint rule checked only at the ceiling (RM5,950) and RM8,000 example; very low wages (under RM300) may differ slightly from PERKESO's first table rows.
- EPF above RM20,000 a month is the exact 11%; KWSP rounds the employer + employee total up to the next ringgit, which can add up to RM1 a month.
- Whether LINDUNG 24 Jam applies to employees aged 60 or over was not confirmed; the engine applies it whenever ticked.
- No LHDN online calculator could be read; most expected values are python computations of the official tables.
