// US state income tax for paycheck and income tax calculators (all 50 states + DC), tax years 2026 and 2027.
// Interface (do not change names or shapes):
//   STATES: [{ code: 'TX', name: 'Texas' }, ...] all 50 states + DC, alphabetical by name
//   STATES_META: { checked: 'YYYY-MM-DD', sources: [{ label, url }] }
//   stateTax({ state, year, filing, wages, pretax }) ->
//     { year,            // tax year of the data actually used (e.g. 2026 if 2027 not yet published)
//       incomeTax,       // annual state income tax (number, >= 0)
//       lines: [{ id, label, amount, kind }],  // extra employee payroll items: state disability, paid family leave, etc. (annual)
//       notes: [string], // plain sentences, e.g. 'Local income taxes (such as NYC) are not included.'
//       sources: [{ label, url }] }
//   filing: 'single' | 'married' (married filing jointly) | 'hoh' (head of household)
//   wages: annual gross wages; pretax: annual pre-tax deductions (401k, HSA, section 125 health)
// Extra exports: SUPPLEMENTAL_RATES and supplementalRate({ state, year }) (flat state bonus withholding rates).
//
// Method: a full-year resident wage earner with no dependents and no other income. State AGI = wages - pretax
// (Pennsylvania taxes 401(k) deferrals, so pretax is not subtracted there). The standard deduction, personal
// exemptions and personal credits for the filing status are applied, then the state's rate schedule for the year.
// Figures were read from state revenue department pages on 2026-12-31; see sources per state and verify/us-states.md.
import { scheduleTax as fedScheduleTax, standardDeduction as fedStd } from './us-federal.js';

const NO_WAGE_TAX = new Set(['AK', 'FL', 'NV', 'NH', 'SD', 'TN', 'TX', 'WA', 'WY']);
export const STATES = [
  ['AL','Alabama'],['AK','Alaska'],['AZ','Arizona'],['AR','Arkansas'],['CA','California'],['CO','Colorado'],['CT','Connecticut'],['DE','Delaware'],['DC','District of Columbia'],['FL','Florida'],['GA','Georgia'],['HI','Hawaii'],['ID','Idaho'],['IL','Illinois'],['IN','Indiana'],['IA','Iowa'],['KS','Kansas'],['KY','Kentucky'],['LA','Louisiana'],['ME','Maine'],['MD','Maryland'],['MA','Massachusetts'],['MI','Michigan'],['MN','Minnesota'],['MS','Mississippi'],['MO','Missouri'],['MT','Montana'],['NE','Nebraska'],['NV','Nevada'],['NH','New Hampshire'],['NJ','New Jersey'],['NM','New Mexico'],['NY','New York'],['NC','North Carolina'],['ND','North Dakota'],['OH','Ohio'],['OK','Oklahoma'],['OR','Oregon'],['PA','Pennsylvania'],['RI','Rhode Island'],['SC','South Carolina'],['SD','South Dakota'],['TN','Tennessee'],['TX','Texas'],['UT','Utah'],['VT','Vermont'],['VA','Virginia'],['WA','Washington'],['WV','West Virginia'],['WI','Wisconsin'],['WY','Wyoming']
].map(([code, name]) => ({ code, name }));

// ---------------------------------------------------------------------------------------------------------
// Sources (official pages opened 2026-12-31 unless labelled as a cross-check)
// ---------------------------------------------------------------------------------------------------------
const S = {
  ssa: { label: 'SSA: Contribution and benefit base (2026 $184,500; 2027 $192,300)', url: 'https://www.ssa.gov/oact/cola/cbbdet.html' },
  irs26: { label: 'IRS: Tax year 2026 inflation adjustments (federal standard deduction)', url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill' },
  irs27: { label: 'IRS: Tax year 2027 inflation adjustments (federal standard deduction)', url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts' },
  tf: { label: 'Tax Foundation: State individual income tax rates and brackets, 2026 (cross-check)', url: 'https://taxfoundation.org/data/all/state/state-income-tax-rates-2026/' },
  ey27: { label: 'EY Tax News: 2027 state supplemental and highest withholding rates (Dec. 17, 2026; cross-check)', url: 'https://taxnews.ey.com/news/2026-2741-2027-state-supplemental-flat-tax-and-highest-income-tax-withholding-rates-preliminary-as-of-december-17-2026' },
  al40: { label: 'Alabama DOR: 2025 Form 40 booklet (exemptions, standard deduction chart, federal tax deduction)', url: 'https://www.revenue.alabama.gov/wp-content/uploads/2026/01/25f40abk.pdf' },
  alwh: { label: 'Alabama DOR: Withholding tax tables and instructions (rates, standard deduction, 5% supplemental)', url: 'https://revenue.alabama.gov/wp-content/uploads/2025/01/whbooklet_0125.pdf' },
  az140ez: { label: 'Arizona DOR: 2026 Form 140EZ (standard deduction $16,100 / $32,200, 2.5%)', url: 'https://azdor.gov/sites/default/files/document/FORMS_INDIVIDUAL_2026_140EZ_f.pdf' },
  azhl: { label: 'Arizona DOR: Individual income tax highlights', url: 'https://azdor.gov/forms/individual-income-tax-highlights' },
  arwh: { label: 'Arkansas DFA: 2026 withholding formula (standard deduction $2,470, $29 credit)', url: 'https://www.dfa.arkansas.gov/wp-content/uploads/whformula_2026.pdf' },
  arnfc: { label: 'USDA NFC bulletin restating Arkansas revised 2026 formula (3.7% top rate, H.B. 1001)', url: 'https://help.nfc.usda.gov/bulletins/2026/1781190112.htm' },
  catn: { label: 'California FTB: Tax News October 2026 (2026 rate schedules, standard deduction, exemption credits)', url: 'https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html' },
  catt: { label: 'California FTB: 2026 Form 540 tax table', url: 'https://www.ftb.ca.gov/forms/2026/2026-540-taxtable.pdf' },
  ca540: { label: 'California FTB: 2025 Form 540 booklet (exemption credit phase-out, Behavioral Health Services Tax)', url: 'https://www.ftb.ca.gov/forms/2025/2025-540-booklet.pdf' },
  caedd: { label: 'California EDD: Rates and withholding (SDI 1.3% 2026, 1.4% 2027)', url: 'https://edd.ca.gov/en/Payroll_taxes/Rates_and_withholding' },
  coguide: { label: 'Colorado DOR: Individual Income Tax Guide (federal taxable income, high-income deduction limit)', url: 'https://tax.colorado.gov/sites/tax/files/documents/Individual_Income_Tax_Guide_January_2026.pdf' },
  co1098: { label: 'Colorado DOR: DR 1098 2027 withholding worksheet (graduated rates, Amendment 87)', url: 'https://tax.colorado.gov/sites/default/files/2026-11/DR_1098_2027.pdf' },
  coey: { label: 'EY Tax News: Colorado voters approve graduated income tax; 4.4% through 2026 (Nov. 19, 2026)', url: 'https://taxnews.ey.com/news/2026-2482' },
  cofamli: { label: 'Colorado CDLE: FAMLI 2027 premium rate 0.86% (0.88% in 2026)', url: 'https://content.govdelivery.com/accounts/CODLE/bulletins/4331c0f' },
  cofamli2: { label: 'Colorado FAMLI: premium split 50/50 employer and employee', url: 'https://famli.colorado.gov/individuals-and-families/how-famli-works/premium-and-benefits-calculator' },
  cttcs: { label: 'Connecticut DRS: 2026 Form CT-1040 TCS tax calculation schedule (Tables A-E)', url: 'https://portal.ct.gov/-/media/drs/forms/2026/income/ct-1040-tcs_1226.pdf' },
  ctpl: { label: 'CT Paid Leave Authority: contributions (0.5%, kept for 2027)', url: 'https://portal.ct.gov/ctpl/home/how-ct-paid-leave-works/contributions' },
  derates: { label: 'Delaware Division of Revenue: personal income tax rate table', url: 'https://revenue.delaware.gov/software-developer/tax-rate-changes/' },
  depl: { label: 'Delaware Department of Labor: Delaware Paid Leave', url: 'https://labor.delaware.gov/delaware-paid-leave' },
  destat: { label: '19 Del. C. 3705 (Paid Leave contribution rates)', url: 'https://law.justia.com/codes/delaware/title-19/chapter-37/section-3705/' },
  dcrates: { label: 'DC OTR: Individual income tax rates', url: 'https://otr.cfo.dc.gov/page/dc-individual-and-fiduciary-income-tax-rates' },
  dcsd: { label: 'DC OTR: Notice of Oct. 1, 2026 tax changes (2026 DC standard deduction)', url: 'https://otr.cfo.dc.gov/release/notice-oct-1-2026-tax-changes' },
  gaup: { label: 'Georgia DOR: Important tax updates (4.99%, standard deduction $15,000 / $30,000)', url: 'https://dor.georgia.gov/taxes/important-tax-updates' },
  gawh: { label: 'Georgia DOR: 2026 Employer\'s Tax Guide (updated June 2026)', url: 'https://dor.georgia.gov/document/document/2026-employers-tax-guide-updated-june-2026/download' },
  hi2403: { label: 'Hawaii DOTAX: Announcement 2024-03 (Act 46 brackets and standard deduction 2025-2028)', url: 'https://files.hawaii.gov/tax/news/announce/ann24-03.pdf' },
  hi2606: { label: 'Hawaii DOTAX: Announcement 2026-06 (Act 24: 2.5% and 5% brackets, new 13% top bracket from 2027)', url: 'https://files.hawaii.gov/tax/news/announce/ann26-06.pdf' },
  idwh: { label: 'Idaho State Tax Commission: 2026 wage bracket withholding tables (5.3%)', url: 'https://tax.idaho.gov/wp-content/uploads/pubs/EPB00745/EPB00745_07-23-2026.pdf' },
  il700: { label: 'Illinois DOR: 2026 IL-700-T (4.95%, exemption $2,925)', url: 'https://tax.illinois.gov/forms/withholding/currentyear/il-700-t-withholding-guide-tables.html' },
  il27: { label: 'Illinois Comptroller: 2027 state income tax exemption ($3,025)', url: 'https://illinoiscomptroller.gov/state-agencies/bulletins-forms/payroll-bulletins/illinois-state-income-tax-exemptions-2027' },
  inrates: { label: 'Indiana DOR: Income tax rates (2.95% 2026, 2.90% 2027)', url: 'https://www.in.gov/dor/resources/tax-rates-and-reports/rates-fees-and-penalties/' },
  indn1: { label: 'Indiana DOR: Departmental Notice #1 (county rates, effective Jan. 2027)', url: 'https://www.in.gov/dor/files/reference/dn01.pdf' },
  iarate: { label: 'Iowa DOR: 2026 individual income tax rate (flat 3.8%, SF 2442)', url: 'https://revenue.iowa.gov/press-release/2025-10-21/idr-announces-2026-individual-income-tax-and-interest-rates' },
  iawh: { label: 'Iowa DOR: 2026 withholding formula ($40 per allowance)', url: 'https://revenue.iowa.gov/media/53/download' },
  ksbook: { label: 'Kansas DOR: income tax booklet (standard deduction and exemption allowance)', url: 'https://www.ksrevenue.gov/pdf/ip26.pdf' },
  ks2611: { label: 'Kansas DOR: Notice 26-11 (no rate reduction for tax year 2027)', url: 'https://www.ksrevenue.gov/taxnotices/notice26-11.pdf' },
  kywh: { label: 'Kentucky DOR: Employer payroll withholding (3.5% for 2027)', url: 'https://revenue.ky.gov/Business/Pages/Employer-Payroll-Withholding.aspx' },
  kysd26: { label: 'Kentucky DOR: 2026 standard deduction $3,360', url: 'https://revenue.ky.gov/News/Pages/Kentucky-DOR-Announces-2026-Standard-Deduction.aspx' },
  kysd27: { label: 'Kentucky DOR: 2027 standard deduction $3,470', url: 'https://revenue.ky.gov/News/Pages/Kentucky-DOR-Announces-2027-Standard-Deduction.aspx' },
  larib: { label: 'Louisiana LDR: RIB 26-005 updated withholding tables (2026 standard deduction)', url: 'https://dam.ldr.la.gov/lawspolicies/RIB%2026-005-Updated%20Withholding%20Tables.pdf' },
  lafaq: { label: 'Louisiana LDR: standard deduction FAQ (income tax reform)', url: 'https://revenue.la.gov/tax-education-and-faqs/faqs/income-tax-reform/are-there-any-changes-to-the-combined-personal-exemption-standard-deduction' },
  me26: { label: 'Maine Revenue Services: 2026 individual income tax rate schedules (revised May 20, 2026)', url: 'https://www.maine.gov/revenue/sites/maine.gov.revenue/files/2026-05/ind_tax_rate_sched_2026_rev.pdf' },
  me5124: { label: '36 M.R.S. 5124-C (standard deduction phase-out)', url: 'https://www.legislature.maine.gov/statutes/36/title36sec5124-C.html' },
  mepfml: { label: 'Maine Paid Family and Medical Leave: employer FAQ (1%, employee up to 0.5%)', url: 'https://www.maine.gov/paidleave/docs/2026/employers/faq/employerFAQenglish.pdf' },
  mdmemo: { label: 'Maryland Comptroller: 2026 state and local withholding information (brackets, county rates)', url: 'https://www.marylandcomptroller.gov/content/dam/mdcomp/md/state-payroll/memos/2026/2026-maryland-state-and-local-withholding-information.pdf' },
  mdguide: { label: 'Maryland Comptroller: 2026 Withholding Guide (standard deduction $3,400, exemption $3,200)', url: 'https://www.marylandcomptroller.gov/content/dam/mdcomp/tax/instructions/withholding/2026/withholding-guide.pdf' },
  md507: { label: 'Maryland Comptroller: 2026 Form MW507 instructions (exemption phase-out)', url: 'https://www.marylandcomptroller.gov/content/dam/mdcomp/md/state-payroll/forms/withholding/2026-instructions-mw507.pdf' },
  mdalert: { label: 'Maryland Comptroller: Tax alert on 2025 legislative changes (standard deduction, new brackets)', url: 'https://www.marylandcomptroller.gov/content/dam/mdcomp/tax/legal-publications/alerts/tax-alert-changes-to-standard-and-itemized-deductions-and-to-state-and-local-income-tax-rates-from-the-2025-legislative-session.pdf' },
  mdfamli: { label: 'Maryland Paid Leave (FAMLI): contributions start January 2027, 0.9%', url: 'https://paidleave.maryland.gov/employers/make-contributions/' },
  marates: { label: 'Mass DOR: Massachusetts tax rates (5%, 4% surtax thresholds)', url: 'https://www.mass.gov/info-details/massachusetts-tax-rates' },
  maex: { label: 'Mass DOR: Personal income tax exemptions', url: 'https://www.mass.gov/info-details/view-massachusetts-personal-income-tax-exemptions' },
  macircm: { label: 'Mass DOR: Draft Circular M effective Jan. 1, 2027 (surtax threshold $1,143,700)', url: 'https://www.mass.gov/doc/draft-massachusetts-circular-m-income-tax-withholding-tables-at-50-effective-january-1-2027/download' },
  mapfml: { label: 'Mass PFML: contribution rates 2026 and 2027', url: 'https://www.mass.gov/info-details/calculate-employer-paid-family-and-medical-leave-contributions' },
  mical: { label: 'Michigan Treasury: Calendar year withholding information (4.25%, exemptions)', url: 'https://www.michigan.gov/taxes/business-taxes/withholding/calendar-year-tax-information' },
  mn26: { label: 'Minnesota DOR: Inflation adjusted amounts for 2026', url: 'https://www.revenue.state.mn.us/sites/default/files/2025-12/inflation-adjusted-amounts-2026.pdf' },
  mn27: { label: 'Minnesota DOR: 2027 income tax brackets and standard deduction (Dec. 15, 2026)', url: 'https://www.revenue.state.mn.us/press-release/2026-12-15/minnesota-income-tax-brackets-standard-deduction-and-dependent-exemption' },
  mnpl: { label: 'Minnesota DEED: Paid Leave premium rate unchanged for 2027 (0.88%, employee up to 0.44%)', url: 'https://content.govdelivery.com/accounts/MNDEED/bulletins/422fdf7' },
  msgen: { label: 'Mississippi DOR: General information (rates by year, exemptions, standard deduction)', url: 'https://www.dor.ms.gov/general-information' },
  mo26: { label: 'Missouri DOR: Form 4282 2026 withholding tables', url: 'https://dor.mo.gov/forms/4282_2026.pdf' },
  mo27: { label: 'Missouri DOR: 2027 withholding formula', url: 'https://dor.mo.gov/forms/Withholding%20Formula_2027.pdf' },
  mthb337: { label: 'Montana DOR: HB 337 rate and bracket changes for 2026 and 2027', url: 'https://revenue.mt.gov/news/recent-news/HB-337' },
  ne26: { label: 'Nebraska DOR: 2026 tax calculation schedule (draft Aug. 17, 2026)', url: 'https://revenue.nebraska.gov/sites/default/files/doc/tax-forms/drafts/2026_tax_calculation_schedule.pdf' },
  ne1040n: { label: 'Nebraska DOR: 2026 Form 1040N (draft; standard deduction, $176 exemption credit)', url: 'https://revenue.nebraska.gov/sites/default/files/doc/tax-forms/drafts/f_1040n.pdf' },
  ne27: { label: 'Nebraska DOR: 2027 Form 1040N-ES (draft Sep. 25, 2026; 2027 schedules)', url: 'https://revenue.nebraska.gov/sites/default/files/doc/tax-forms/drafts/f_1040n-es.pdf' },
  njsch: { label: 'NJ Division of Taxation: Tax rate schedules (2020 and after)', url: 'https://www.nj.gov/treasury/taxation/pdf/current/njtaxratesch.pdf' },
  njex: { label: 'NJ Division of Taxation: Exemptions ($1,000 each)', url: 'https://www.nj.gov/treasury/taxation/njit13.shtml' },
  njdol: { label: 'NJ Department of Labor: Rate information (UI, TDI, FLI worker rates and wage bases)', url: 'https://www.nj.gov/labor/ea/employer-services/rate-info/index.shtml' },
  nmrates: { label: 'NM Taxation and Revenue: PIT rates 2005-2025 (rates for 2025 and later; NBER copy of the official PDF)', url: 'https://taxsim.nber.org/historical_state_tax_forms/NM/2025/PIT%20rates_2005_2025.pdf' },
  nylaw: { label: 'NY Tax Law 601 (rate schedules 2026 and 2027-2032, supplemental tax)', url: 'https://www.nysenate.gov/legislation/laws/TAX/601' },
  nyinst: { label: 'NY DTF: 2026 Form IT-201 instructions (standard deduction table)', url: 'https://www.tax.ny.gov/forms/html-instructions/2026/it/it201i-2026.htm' },
  nywh: { label: 'NY DTF: Withholding tax rate changes for 2027', url: 'https://www.tax.ny.gov/bus/wt/rate.htm' },
  nywh27: { label: 'NY DTF: NYS-50-T-NYS (1/27) withholding tables (11.70% supplemental)', url: 'https://www.tax.ny.gov/forms/publications/2027/wt/nys50-t-nys-127.htm' },
  nypfl26: { label: 'NY DFS: 2026 Paid Family Leave rate decision (0.432%, max $411.91)', url: 'https://www.dfs.ny.gov/apps-and-licensing/health-insurers/pfl-rate-decision-2026-page' },
  nypfl27: { label: 'NY DFS: 2027 Paid Family Leave rate decision (0.452%, max $451.81)', url: 'https://www.dfs.ny.gov/apps-and-licensing/health-insurers/pfl-rate-decision-2027-page' },
  nydbl: { label: 'NY WCB: Disability benefits employee contribution (0.5%, max 60 cents a week)', url: 'https://www.wcb.ny.gov/content/main/DisabilityBenefits/employer-disability-benefits.jsp' },
  ncrates: { label: 'NCDOR: Tax rate schedules (3.99% for 2026)', url: 'https://www.ncdor.gov/taxes-forms/tax-rate-schedules' },
  nc30: { label: 'NCDOR: 2027 NC-30 withholding tables (3.49% rate, standard deductions, 3.59% supplemental)', url: 'https://www.ncdor.gov/income-tax-withholding-tables-and-instructions-employers/open' },
  ncey: { label: 'EY Tax News: North Carolina S.B. 257 rate schedule (3.49% 2027-2029)', url: 'https://taxnews.ey.com/news/2026-1630-north-carolina-law-progressively-lowers-personal-income-tax-rate-over-several-years' },
  nd25: { label: 'ND Tax Commissioner: 2025 tax tables and rate schedules', url: 'https://www.tax.nd.gov/sites/www/files/documents/forms/individual/2025-iit/tax-tables-2025.pdf' },
  ohorc: { label: 'Ohio Revised Code 5747.02 (2.75% over $26,050 from 2026)', url: 'https://codes.ohio.gov/ohio-revised-code/section-5747.02' },
  ohbook: { label: 'Ohio DOT: 2026 IT 1040 booklet draft (exemption amounts by MAGI)', url: 'https://dam.assets.ohio.gov/image/upload/tax.ohio.gov/forms/DRAFTS/2026/it1040-booklet-draft.pdf' },
  ok511: { label: 'Oklahoma Tax Commission: 2026 Form 511 packet (standard deduction, exemptions, tax table)', url: 'https://oklahoma.gov/content/dam/ok/en/tax/documents/forms/software-developers/Dev511-Pkt-26.pdf' },
  orwh: { label: 'Oregon DOR: 2027 withholding tax tables (federal tax subtraction $8,500, 8% supplemental)', url: 'https://www.oregon.gov/dor/forms/FormsPubs/withholding-tax-tables_206-430_2027.pdf' },
  ortransit: { label: 'Oregon DOR: Statewide transit tax (0.1%)', url: 'https://www.oregon.gov/dor/programs/businesses/Pages/Statewide-transit-tax.aspx' },
  orpl: { label: 'Oregon Employment Department: 2027 rates (Paid Leave Oregon 1%, employees 60%, wage cap)', url: 'https://www.oregon.gov/employ/NewsAndMedia/Documents/2026-11-16-Press-Release-UI-tax-rates-decreasing-in-2027.pdf' },
  pawh: { label: 'PA DOR: Employer withholding (3.07% flat)', url: 'https://www.pa.gov/en/agencies/revenue/resources/tax-types-and-information/employer-withholding.html' },
  pauc: { label: 'PA L&I: Employee UC withholding (0.07%, no wage limit)', url: 'https://www.pa.gov/agencies/dli/resources/for-employers-and-educators/how-to-file/uc-tax/employee-withholding.html' },
  ri26: { label: 'RI Division of Taxation: Advisory 2025-22 (2026 inflation adjustments)', url: 'https://tax.ri.gov/sites/g/files/xkgbur541/files/2025-11/ADV_2025_22_Inflation_Adjustments.pdf' },
  riwh: { label: 'RI Division of Taxation: 2026 withholding booklet (5.99% supplemental)', url: 'https://tax.ri.gov/sites/g/files/xkgbur541/files/2025-12/2026%20Withholding%20Tax%20Booklet.pdf' },
  rileg: { label: 'RI Division of Taxation: 2026 summary of legislative changes (1% surtax over $1 million from 2027)', url: 'https://tax.ri.gov/sites/g/files/xkgbur541/files/2026-07/2026_summary_of_legislative_changes.pdf' },
  ritdi26: { label: 'RI DLT: 2026 TDI rate 1.1%, wage base $100,000', url: 'https://dlt.ri.gov/press-releases/2026-tax-rates-unemployment-insurance-and-temporary-disability-insurance' },
  ritdi27: { label: 'RI DLT: Employer tax unit (2027 TDI 1.2%, wage base $100,000)', url: 'https://dlt.ri.gov/employers/employer-tax-unit' },
  scil: { label: 'SCDOR: Information Letter 26-20 (2026 brackets, SCIAD and phase-out)', url: 'https://dor.sc.gov/sites/dor/files/policies/IL26-20.pdf' },
  sch4216: { label: 'SCDOR: Information about H.4216', url: 'https://www.dor.sc.gov/news/information-about-h-4216' },
  utcode: { label: 'Utah Code 59-10-104 (4.45% from 2026)', url: 'https://le.utah.gov/xcode/Title59/Chapter10/C59-10-S104_2026050620260506.pdf' },
  utnfc: { label: 'USDA NFC bulletin restating Utah 2026 withholding formula (taxpayer credit phase-out 1.3%)', url: 'https://help.nfc.usda.gov/bulletins/2026/1782763921.htm' },
  vtnfc: { label: 'USDA NFC bulletin restating Vermont 2026 withholding formula', url: 'https://help.nfc.usda.gov/bulletins/2026/1780320782.htm' },
  vtccc: { label: 'Vermont Tax Department: Child Care Contribution (0.44%, employee up to 0.11%)', url: 'https://tax.vermont.gov/business/child-care-contribution' },
  vawh: { label: 'Virginia Tax: Employer withholding instructions (brackets, $930 exemption, 5.75% supplemental)', url: 'https://www.tax.virginia.gov/sites/default/files/vatax-pdf/employer-withholding-instructions.pdf' },
  vanew: { label: 'Virginia Tax: New Virginia tax laws (2026 standard deduction unchanged)', url: 'https://tax.virginia.gov/news/new-virginia-tax-laws' },
  valeg: { label: 'Virginia Tax: 2026 legislative summary (2027 standard deduction $9,200 / $18,400)', url: 'https://www.tax.virginia.gov/sites/default/files/inline-files/2026-legislative-summary.pdf' },
  wapfml26: { label: 'WA ESD: PFML premium 1.13% for 2026 (employees 71.43%)', url: 'https://esd.wa.gov/about-us/news-release/2025/paid-family-medical-leave-premium-rate-increases-113-2026' },
  wapfml27: { label: 'WA ESD: PFML premium 1.2% for 2027 (employees 70.7%)', url: 'https://esd.wa.gov/node/3525' },
  wacares: { label: 'WA Cares Fund: employer information (0.58%, no cap)', url: 'https://wacaresfund.wa.gov/employers' },
  wvcode: { label: 'WV Code 11-21-4J (rates for 2026 and later)', url: 'https://code.wvlegislature.gov/11-21-4J/' },
  wirates: { label: 'Wisconsin DOR: Individual income tax rates (2026 brackets)', url: 'https://www.revenue.wi.gov/Pages/FAQS/pcs-taxrates.aspx' },
  wisd: { label: 'Wisconsin DOR: Calculation of tax tables (sliding-scale standard deduction formula)', url: 'https://revenue.wi.gov/Pages/TaxPro/calctbls.aspx' },
  wi1: { label: 'Wisconsin DOR: 2025 Form 1 instructions ($700 exemption)', url: 'https://www.revenue.wi.gov/TaxForms2025/2025-Form1-Inst.pdf' },
};

export const STATES_META = { checked: '2026-12-31', sources: Object.values(S) };

// ---------------------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------------------
const SS_BASE = { 2026: 184500, 2027: 192300 }; // SSA contribution and benefit base (paid-leave wage caps)
const fs = (f) => (f === 'married' || f === 'hoh' ? f : 'single');
const nEx = (f) => (f === 'married' ? 2 : 1); // personal exemptions (taxpayer, spouse); no dependents
const pos = (x) => (x > 0 ? x : 0);
const r2 = (x) => Math.round((x + Number.EPSILON) * 100) / 100;
// Marginal schedule: [[from, rate], ...] ascending.
function sched(ti, b) {
  let t = 0;
  for (let i = 0; i < b.length; i++) {
    const lo = b[i][0], hi = i + 1 < b.length ? b[i + 1][0] : Infinity;
    if (ti > lo) t += (Math.min(ti, hi) - lo) * b[i][1];
  }
  return t;
}
const by = (obj, f) => obj[fs(f)] ?? obj.single;
const fedSD = (year, f) => fedStd(year, fs(f));
// Federal income tax estimate (only for Alabama's deduction and Oregon's subtraction): wages - pretax - standard deduction, no credits.
const fedTax = (year, f, agi) => fedScheduleTax(pos(agi - fedSD(year, f)), year, fs(f));
const NOT_PUB = '2027 figures not yet published; 2026 rates used.';
const capped = (wages, cap) => Math.min(wages, cap);
const ssCap = (year) => SS_BASE[year >= 2027 ? 2027 : 2026];
const line = (id, label, amount, kind = 'social') => ({ id, label, amount: r2(amount), kind });

// ---------------------------------------------------------------------------------------------------------
// State definitions. Each: { years: [tax years with data], calc(y, f, agi, wages, reqYear) -> { tax, county?, notes? },
//   lines?(payYear, f, wages), notes, sources }. `y` is the data year actually used.
// ---------------------------------------------------------------------------------------------------------
const D = {};

D.AL = { // not indexed; federal income tax is deductible
  years: [2026, 2027], sources: [S.al40, S.alwh],
  notes: ['Alabama lets you deduct federal income tax; it is estimated here from your wages and the federal standard deduction.', 'Some Alabama cities and counties (such as Birmingham) charge an occupational tax that is not included.'],
  calc(y, f, agi) {
    const p = { single: [3000, 25, 2500], married: [8500, 175, 5000], hoh: [5200, 135, 2500] }[fs(f)];
    const steps = agi >= 26000 ? Math.floor((agi - 26000) / 500) + 1 : 0;
    const sd = Math.max(p[2], p[0] - p[1] * steps);
    const ex = fs(f) === 'single' ? 1500 : 3000;
    const ti = pos(agi - sd - ex - fedTax(y, f, agi));
    const b = fs(f) === 'married' ? [[0, 0.02], [1000, 0.04], [6000, 0.05]] : [[0, 0.02], [500, 0.04], [3000, 0.05]];
    return { tax: sched(ti, b) };
  },
};

D.AZ = {
  years: [2026], sources: [S.az140ez, S.azhl],
  notes: ['The Arizona head-of-household deduction uses $24,150, the 2026 federal amount that Arizona follows.'],
  calc(y, f, agi) { return { tax: 0.025 * pos(agi - by({ single: 16100, married: 32200, hoh: 24150 }, f)) }; },
};

D.AR = {
  years: [2026], sources: [S.arnfc, S.arwh],
  notes: ['Arkansas tax uses the state\'s 2026 withholding formula (3.7% top rate after H.B. 1001); the return\'s low-income tables can give slightly less tax.'],
  calc(y, f, agi) {
    const nti = pos(agi - (fs(f) === 'married' ? 4940 : 2470));
    let t;
    if (nti < 5600) t = 0;
    else if (nti < 11200) t = 0.02 * nti - 111.98;
    else if (nti < 16000) t = 0.03 * nti - 223.97;
    else if (nti < 26400) t = 0.034 * nti - 287.97;
    else if (nti <= 94700) t = 0.037 * nti - 367.16;
    else t = 0.037 * nti - Math.max(79.90, 369.90 - 10 * Math.floor((nti - 94701) / 100));
    return { tax: pos(pos(t) - 29 * nEx(f)) };
  },
};

const CA26 = {
  single: [[0, .01], [11456, .02], [27157, .04], [42861, .06], [59498, .08], [75197, .093], [384109, .103], [460927, .113], [768213, .123]],
  married: [[0, .01], [22912, .02], [54314, .04], [85722, .06], [118996, .08], [150394, .093], [768218, .103], [921854, .113], [1536426, .123]],
  hoh: [[0, .01], [22927, .02], [54316, .04], [70018, .06], [86654, .08], [102356, .093], [522385, .103], [626864, .113], [1044771, .123]],
  sd: { single: 5900, married: 11800, hoh: 11800 }, credit: 158,
  // 2026 phase-out thresholds not yet published: 2025 thresholds ($252,203 / $504,411 / $378,310) x 1.034 (2026 CCPI).
  phase: { single: 260778, married: 521561, hoh: 391173 },
};
D.CA = {
  years: [2026], sources: [S.catn, S.catt, S.ca540, S.caedd],
  notes: ['Includes the 1% Behavioral Health Services Tax on taxable income over $1 million.'],
  calc(y, f, agi) {
    const ti = pos(agi - by(CA26.sd, f));
    const n = nEx(f);
    let credit = CA26.credit * n;
    const excess = agi - by(CA26.phase, f);
    if (excess > 0) credit = pos(credit - 6 * n * Math.ceil(excess / 2500));
    return { tax: pos(sched(ti, by(CA26, f)) - credit) + 0.01 * pos(ti - 1000000) };
  },
  lines(year, f, wages) { return [line('sdi', `California SDI (${year >= 2027 ? '1.4' : '1.3'}%, no wage cap)`, wages * (year >= 2027 ? 0.014 : 0.013))]; },
};

D.CO = { // starts from federal taxable income
  years: [2026, 2027], sources: [S.coguide, S.coey, S.co1098, S.cofamli, S.cofamli2],
  notes: ['Denver and a few other Colorado cities charge a small monthly occupational privilege tax that is not included.'],
  calc(y, f, agi) {
    let sd = fedSD(y, f);
    if (agi > 300000) sd = Math.min(sd, fs(f) === 'married' ? 2000 : 1000);
    const ti = pos(agi - sd);
    if (y === 2026) return { tax: 0.044 * ti };
    return { tax: sched(ti, [[0, .037], [25000, .042], [100000, .044], [500000, .074], [750000, .079], [1000000, .084]]) };
  },
  lines(year, f, wages) {
    const rate = year >= 2027 ? 0.0043 : 0.0044;
    return [line('famli', `Colorado FAMLI premium (employee share ${(rate * 100).toFixed(2)}%)`, rate * capped(wages, ssCap(year)))];
  },
};

function ctCreditDec(f, agi) { // Table E
  const [A, B, C, E] = { single: [18800, 25000, 31300, 60000], married: [30000, 40000, 50000, 96000], hoh: [24000, 34000, 44000, 74000] }[fs(f)];
  if (agi <= A) return 0.75;
  if (agi <= A + 3500) return 0.75 - 0.05 * Math.ceil((agi - A) / 500);
  if (agi <= B) return 0.35;
  if (agi <= B + 1500) return 0.35 - 0.05 * Math.ceil((agi - B) / 500);
  if (agi <= C) return 0.15;
  if (agi <= C + 2000) return 0.15 - 0.01 * Math.ceil((agi - C) / 500);
  if (agi <= E) return 0.10;
  if (agi <= E + 4500) return 0.10 - 0.01 * Math.ceil((agi - E) / 500);
  return 0;
}
const ctStep = (agi, start, step, inc, cap, prev = 0) => (agi > start ? Math.min(cap, prev + inc * Math.ceil((agi - start) / step)) : null);
D.CT = { // not indexed; same law for 2027
  years: [2026, 2027], sources: [S.cttcs, S.ctpl],
  notes: [],
  calc(y, f, agi) {
    const k = fs(f);
    const ex = { single: [15000, 30000], married: [24000, 48000], hoh: [19000, 38000] }[k];
    const exemption = pos(ex[0] - (agi > ex[1] ? 1000 * Math.ceil((agi - ex[1]) / 1000) : 0));
    const ti = pos(agi - exemption);
    const B = {
      single: [[0, .02], [10000, .045], [50000, .055], [100000, .06], [200000, .065], [250000, .069], [500000, .0699]],
      married: [[0, .02], [20000, .045], [100000, .055], [200000, .06], [400000, .065], [500000, .069], [1000000, .0699]],
      hoh: [[0, .02], [16000, .045], [80000, .055], [160000, .06], [320000, .065], [400000, .069], [800000, .0699]],
    }[k];
    const l4 = sched(ti, B);
    const C = { single: [56500, 5000, 25, 250], married: [100500, 5000, 50, 500], hoh: [78500, 4000, 40, 400] }[k];
    const l5 = ctStep(agi, ...C) ?? 0;
    const Dp = {
      single: [[105000, 5000, 25, 250], [200000, 5000, 90, 2950], [500000, 5000, 50, 3400]],
      married: [[210000, 10000, 50, 500], [400000, 10000, 180, 5900], [1000000, 10000, 100, 6800]],
      hoh: [[168000, 8000, 40, 400], [320000, 8000, 140, 4600], [800000, 8000, 80, 5320]],
    }[k];
    let l6 = 0, prev = 0;
    for (const [st, step, inc, cap] of Dp) { const v = ctStep(agi, st, step, inc, cap, prev); if (v !== null) l6 = v; prev = cap; }
    const l7 = l4 + l5 + l6;
    return { tax: l7 * (1 - ctCreditDec(f, agi)) };
  },
  lines(year, f, wages) { return [line('paid_leave', 'CT Paid Leave (0.5%)', 0.005 * capped(wages, ssCap(year)))]; },
};

D.DE = { // not indexed
  years: [2026, 2027], sources: [S.derates, S.depl, S.destat, S.tf],
  notes: ['Wilmington\'s 1.25% city wage tax is not included.', 'Delaware Paid Leave is shown at the maximum employee share of 0.4% (half of 0.8%, employers with 25 or more employees).'],
  calc(y, f, agi) {
    const ti = pos(agi - (fs(f) === 'married' ? 6500 : 3250));
    const t = sched(ti, [[0, 0], [2000, .022], [5000, .039], [10000, .048], [20000, .052], [25000, .0555], [60000, .066]]);
    return { tax: pos(t - 110 * nEx(f)) };
  },
  lines(year, f, wages) { return [line('paid_leave', 'Delaware Paid Leave (employee share up to 0.4%)', 0.004 * capped(wages, ssCap(year)))]; },
};

D.DC = {
  years: [2026], sources: [S.dcrates, S.dcsd],
  notes: [],
  calc(y, f, agi) {
    const ti = pos(agi - by({ single: 15000, married: 30000, hoh: 22500 }, f));
    return { tax: sched(ti, [[0, .04], [10000, .06], [40000, .065], [60000, .085], [250000, .0925], [500000, .0975], [1000000, .1075]]) };
  },
};

D.GA = {
  years: [2026], sources: [S.gaup, S.gawh],
  notes: ['Georgia\'s further rate cuts after 2026 depend on revenue triggers.'],
  calc(y, f, agi) { return { tax: 0.0499 * pos(agi - (fs(f) === 'married' ? 30000 : 15000)) }; },
};

const HI_S26 = [[0, .014], [9600, .032], [14400, .055], [19200, .064], [24000, .068], [36000, .072], [48000, .076], [125000, .079], [175000, .0825], [225000, .09], [275000, .10], [325000, .11]];
const HI_S27 = [[0, .014], [14400, .025], [19200, .05], [24000, .064], [36000, .068], [48000, .072], [125000, .076], [175000, .079], [225000, .0825], [275000, .09], [325000, .10], [400000, .11], [500000, .13]];
const hiScale = (b, m, topAt) => b.map(([t, r]) => [t === 500000 ? topAt : t * m, r]);
D.HI = {
  years: [2026, 2027], sources: [S.hi2403, S.hi2606, S.tf],
  notes: ['Hawaii employers may deduct up to 0.5% of weekly wages (up to a weekly maximum) for Temporary Disability Insurance; it is not included because many employers pay it in full.'],
  calc(y, f, agi) {
    const k = fs(f);
    const ti = pos(agi - by({ single: 8000, married: 16000, hoh: 12000 }, f) - 1144 * nEx(f));
    let b;
    if (y === 2026) b = k === 'married' ? hiScale(HI_S26, 2) : k === 'hoh' ? hiScale(HI_S26, 1.5) : HI_S26;
    else b = k === 'married' ? hiScale(HI_S27, 2, 1000000) : k === 'hoh' ? hiScale(HI_S27, 1.5, 750000) : HI_S27;
    return { tax: sched(ti, b) };
  },
};

D.ID = {
  years: [2026], sources: [S.idwh, S.tf],
  notes: ['Idaho\'s 0% band ($4,811 single, $9,622 joint and head of household) is the 2025 amount; the 2026 indexed amount was not yet published.'],
  calc(y, f, agi) { return { tax: 0.053 * pos(pos(agi - fedSD(y, f)) - (fs(f) === 'single' ? 4811 : 9622)) }; },
};

D.IL = {
  years: [2026, 2027], sources: [S.il700, S.il27, S.tf],
  notes: [],
  calc(y, f, agi) {
    const ex = agi > (fs(f) === 'married' ? 500000 : 250000) ? 0 : (y === 2027 ? 3025 : 2925) * nEx(f);
    return { tax: 0.0495 * pos(agi - ex) };
  },
};

D.IN = {
  years: [2026, 2027], sources: [S.inrates, S.indn1],
  notes: ['Indiana county income tax is shown as a separate line at the Marion County (Indianapolis) rate of 2.02% as an example; county rates run from 0.5% to 3.0%, so check your county.'],
  calc(y, f, agi) { const base = pos(agi - 1000 * nEx(f)); return { tax: (y === 2027 ? 0.029 : 0.0295) * base, county: 0.0202 * base }; },
};

D.IA = {
  years: [2026, 2027], sources: [S.iarate, S.iawh, S.tf],
  notes: ['Some Iowa school districts add an income surtax that is not included.'],
  calc(y, f, agi) { return { tax: pos(0.038 * pos(agi - fedSD(y, f)) - 40 * nEx(f)) }; },
};

D.KS = {
  years: [2026, 2027], sources: [S.ksbook, S.ks2611, S.tf],
  notes: ['Kansas heads of household use the single rate schedule here.'],
  calc(y, f, agi) {
    const ti = pos(agi - by({ single: 3605, married: 8240, hoh: 6180 }, f) - (fs(f) === 'married' ? 18320 : 9160));
    return { tax: sched(ti, fs(f) === 'married' ? [[0, .052], [46000, .0558]] : [[0, .052], [23000, .0558]]) };
  },
};

D.KY = {
  years: [2026, 2027], sources: [S.kywh, S.kysd26, S.kysd27, S.tf],
  notes: ['Kentucky cities and counties charge occupational license taxes on wages that are not included.'],
  calc(y, f, agi) { return { tax: 0.035 * pos(agi - (y === 2027 ? 3470 : 3360)) }; },
};

D.LA = {
  years: [2026], sources: [S.larib, S.lafaq],
  notes: ['Louisiana\'s 2026 standard deduction ($12,875 / $25,750) is the amount used in the 2026 withholding tables; the final 2026 figure may differ slightly.'],
  calc(y, f, agi) { return { tax: 0.03 * pos(agi - (fs(f) === 'single' ? 12875 : 25750)) }; },
};

D.ME = {
  years: [2026], sources: [S.me26, S.me5124, S.mepfml],
  notes: ['The Maine personal exemption phase-out for very high incomes is not modeled.'],
  calc(y, f, agi) {
    const k = fs(f);
    const sdMax = { single: 15700, married: 31400, hoh: 23550 }[k];
    // 36 M.R.S. 5124-C thresholds ($80,000 / $160,000 / $120,000) indexed by Maine's 2026 factor 1.279, rounded down to $50 (derived).
    const [T, R] = { single: [102300, 75000], married: [204600, 150000], hoh: [153450, 112500] }[k];
    const sd = sdMax * (1 - Math.min(1, pos(agi - T) / R));
    const ti = pos(agi - sd - 5300 * nEx(f));
    const b = { single: [[0, .058], [27400, .0675], [64850, .0715]], married: [[0, .058], [54850, .0675], [129750, .0715]], hoh: [[0, .058], [41100, .0675], [97300, .0715]] }[k];
    return { tax: sched(ti, b) + 0.02 * pos(ti - (k === 'single' ? 1000000 : 1500000)) };
  },
  lines(year, f, wages) { return [line('pfml', 'Maine Paid Family and Medical Leave (employee share up to 0.5%)', 0.005 * capped(wages, ssCap(year)))]; },
};

D.MD = {
  years: [2026], sources: [S.mdmemo, S.mdguide, S.md507, S.mdalert, S.mdfamli],
  notes: ['Maryland county income tax is shown as a separate line at 3.20%, the rate used by most counties (including Montgomery, Prince George\'s, Baltimore City and Baltimore County); county rates run from 2.25% to 3.30%.'],
  calc(y, f, agi) {
    const joint = fs(f) !== 'single';
    let per;
    if (!joint) per = agi <= 100000 ? 3200 : agi <= 125000 ? 1600 : agi <= 150000 ? 800 : 0;
    else per = agi <= 150000 ? 3200 : agi <= 175000 ? 1600 : agi <= 200000 ? 800 : 0;
    const ti = pos(agi - (joint ? 6800 : 3400) - per * nEx(f));
    const b = joint
      ? [[0, .02], [1000, .03], [2000, .04], [3000, .0475], [150000, .05], [175000, .0525], [225000, .055], [300000, .0575], [600000, .0625], [1200000, .065]]
      : [[0, .02], [1000, .03], [2000, .04], [3000, .0475], [100000, .05], [125000, .0525], [150000, .055], [250000, .0575], [500000, .0625], [1000000, .065]];
    return { tax: sched(ti, b), county: 0.032 * ti };
  },
  lines(year, f, wages) { return year >= 2027 ? [line('famli', 'Maryland FAMLI (employee share 0.45%, from 2027)', 0.0045 * capped(wages, ssCap(year)))] : []; },
};

D.MA = {
  years: [2026, 2027], sources: [S.marates, S.maex, S.macircm, S.mapfml],
  notes: ['Massachusetts lets you deduct up to $2,000 of Social Security and Medicare tax (one earner assumed).'],
  calc(y, f, agi, wages) {
    const ti = pos(agi - by({ single: 4400, married: 8800, hoh: 6800 }, f) - Math.min(2000, 0.0765 * wages));
    return { tax: 0.05 * ti + 0.04 * pos(ti - (y === 2027 ? 1143700 : 1107750)) };
  },
  lines(year, f, wages) { return [line('pfml', 'Massachusetts PFML (employee share 0.46%)', 0.0046 * capped(wages, ssCap(year)))]; },
};

D.MI = {
  years: [2026, 2027], sources: [S.mical],
  notes: ['Michigan city income taxes (such as Detroit\'s 2.4%) are not included.'],
  calc(y, f, agi) { return { tax: 0.0425 * pos(agi - (y === 2027 ? 6100 : 5900) * nEx(f)) }; },
};

const MN = {
  2026: { single: [33310, 109430, 203150], married: [48700, 193480, 337930], hoh: [41010, 164800, 270060], sd: { single: 15300, married: 30600, hoh: 23000 } },
  2027: { single: [34390, 112980, 209740], married: [50280, 199750, 348890], hoh: [42340, 170140, 278810], sd: { single: 15800, married: 31600, hoh: 23750 } },
};
D.MN = {
  years: [2026, 2027], sources: [S.mn26, S.mn27, S.mnpl],
  notes: [],
  calc(y, f, agi) {
    const d = MN[y], sdMax = by(d.sd, f);
    // Reduced by the lesser of 3% of AGI over $244,400 (2026 threshold, also used for 2027) or 80% of the deduction.
    const sd = sdMax - Math.min(0.03 * pos(agi - 244400), 0.8 * sdMax);
    const t = by(d, f);
    return { tax: sched(pos(agi - sd), [[0, .0535], [t[0], .068], [t[1], .0785], [t[2], .0985]]) };
  },
  lines(year, f, wages) { return [line('paid_leave', 'Minnesota Paid Leave (employee share up to 0.44%)', 0.0044 * capped(wages, ssCap(year)))]; },
};

D.MS = {
  years: [2026, 2027], sources: [S.msgen],
  notes: [],
  calc(y, f, agi) {
    const k = fs(f);
    const ti = pos(agi - { single: 2300, married: 4600, hoh: 3400 }[k] - { single: 6000, married: 12000, hoh: 8000 }[k]);
    return { tax: (y === 2027 ? 0.0375 : 0.04) * pos(ti - 10000) };
  },
};

D.MO = {
  years: [2026, 2027], sources: [S.mo26, S.mo27],
  notes: ['Missouri\'s deduction for part of your federal income tax is not included, matching the state withholding formula.', 'Kansas City and St. Louis charge a 1% earnings tax that is not included.'],
  calc(y, f, agi) {
    const w = y === 2027 ? 1392 : 1348;
    return { tax: sched(pos(agi - fedSD(y, f)), [[0, 0], [w, .02], [2 * w, .025], [3 * w, .03], [4 * w, .035], [5 * w, .04], [6 * w, .045], [7 * w, .047]]) };
  },
};

D.MT = {
  years: [2026, 2027], sources: [S.mthb337],
  notes: [],
  calc(y, f, agi) {
    const t = by(y === 2027 ? { single: 65000, married: 130000, hoh: 97500 } : { single: 47500, married: 95000, hoh: 71250 }, f);
    return { tax: sched(pos(agi - fedSD(y, f)), [[0, .047], [t, y === 2027 ? .054 : .0565]]) };
  },
};

const NE = {
  2026: { single: [4130, 24760], married: [8250, 49530], hoh: [7700, 39620], top: .0455, sd: { single: 8850, married: 17700, hoh: 12950 }, credit: 176 },
  2027: { single: [4270, 25570], married: [8520, 51150], hoh: [7960, 40910], top: .0399, sd: { single: 9100, married: 18200, hoh: 13400 }, credit: 181 },
};
D.NE = {
  years: [2026, 2027], sources: [S.ne26, S.ne1040n, S.ne27],
  notes: ['Nebraska figures come from the Department of Revenue\'s draft 2026 forms and draft 2027 estimated-tax schedules.'],
  calc(y, f, agi) {
    const d = NE[y], t = by(d, f);
    return { tax: pos(sched(pos(agi - by(d.sd, f)), [[0, .0246], [t[0], .0351], [t[1], d.top]]) - d.credit * nEx(f)) };
  },
};

D.NJ = { // not indexed
  years: [2026, 2027], sources: [S.njsch, S.njex, S.njdol],
  notes: ['New Jersey uses the joint-return rate schedule for heads of household.'],
  calc(y, f, agi) {
    const b = fs(f) === 'single'
      ? [[0, .014], [20000, .0175], [35000, .035], [40000, .05525], [75000, .0637], [500000, .0897], [1000000, .1075]]
      : [[0, .014], [20000, .0175], [50000, .0245], [70000, .035], [80000, .05525], [150000, .0637], [500000, .0897], [1000000, .1075]];
    return { tax: sched(pos(agi - 1000 * nEx(f)), b) };
  },
  lines(year, f, wages) {
    const y27 = year >= 2027;
    const uiBase = y27 ? 46400 : 44800, diBase = y27 ? 177100 : 171100, tdi = y27 ? 0.0024 : 0.0019, fli = y27 ? 0.0024 : 0.0023;
    return [
      line('ui', 'NJ unemployment and workforce funds (0.425%)', 0.00425 * capped(wages, uiBase)),
      line('tdi', `NJ disability insurance (${(tdi * 100).toFixed(2)}%)`, tdi * capped(wages, diBase)),
      line('fli', `NJ family leave insurance (${(fli * 100).toFixed(2)}%)`, fli * capped(wages, diBase)),
    ];
  },
};

D.NM = { // rates for 2025 and later, not indexed; federal standard deduction
  years: [2026, 2027], sources: [S.nmrates, S.tf],
  notes: ['New Mexico\'s low- and middle-income exemption is not included.'],
  calc(y, f, agi) {
    const b = fs(f) === 'single'
      ? [[0, .015], [5500, .032], [16500, .043], [33500, .047], [66500, .049], [210000, .059]]
      : [[0, .015], [8000, .032], [25000, .043], [50000, .047], [100000, .049], [315000, .059]];
    return { tax: sched(pos(agi - fedSD(y, f)), b) };
  },
};

// New York: Tax Law 601 schedules plus the supplemental tax (benefit recapture) when NYAGI is over $107,650.
const NY = {
  thr: { married: [0, 17150, 23600, 27900, 161550, 323200, 2155350, 5e6, 25e6], hoh: [0, 12800, 17650, 20900, 107650, 269300, 1616450, 5e6, 25e6], single: [0, 8500, 11700, 13900, 80650, 215400, 1077550, 5e6, 25e6] },
  rate: { 2026: [.039, .044, .0515, .054, .059, .0685, .0965, .103, .109], 2027: [.038, .043, .0505, .053, .058, .0685, .0965, .103, .109] },
  base: {
    2026: { married: [0, 669, 953, 1174, 8391, 17928, 143430, 417939, 2477939], hoh: [0, 499, 712, 879, 5564, 15101, 107381, 433894, 2493894], single: [0, 332, 473, 586, 4191, 12141, 71198, 449714, 2509714] },
    2027: { married: [0, 652, 929, 1146, 8229, 17605, 143107, 417616, 2477616], hoh: [0, 486, 695, 859, 5457, 14833, 107113, 433626, 2493626], single: [0, 323, 461, 572, 4110, 11926, 70983, 449499, 2509499] },
  },
  j0: { married: 3, hoh: 4, single: 4 }, // first recapture band
  sd: { single: 8000, married: 16050, hoh: 11200 },
};
function nyTax(y, f, ti, agi) {
  const k = fs(f), T = NY.thr[k], R = NY.rate[y], B = NY.base[y][k];
  const idx = (x) => { let i = 0; while (i + 1 < T.length && x > T[i + 1]) i++; return i; };
  const sch = (x) => { const i = idx(x); return B[i] + R[i] * (x - T[i]); };
  const s = sch(ti);
  if (agi <= 107650) return s;
  if (agi > 25e6) return ti * R[R.length - 1];
  const frac = (a) => Math.round(Math.min(1, pos(a) / 50000) * 10000) / 10000;
  const j0 = NY.j0[k], kk = idx(ti);
  if (kk < j0) return s + (ti * R[j0] - s) * frac(agi - 107650);
  let base = 0, inc = 0;
  for (let j = j0; j <= kk; j++) {
    inc = Math.round(T[j] * R[j] - B[j] - base); // whole-dollar recapture base / incremental benefit (reproduces the statute's figures)
    if (j < kk) base += inc;
  }
  return s + base + inc * frac(agi - (kk === j0 ? 107650 : T[kk]));
}
D.NY = {
  years: [2026, 2027], sources: [S.nylaw, S.nyinst, S.nywh, S.nywh27, S.nypfl26, S.nypfl27, S.nydbl],
  notes: ['New York City and Yonkers income taxes are not included.'],
  calc(y, f, agi) { return { tax: nyTax(y, f, pos(agi - by(NY.sd, f)), agi) }; },
  lines(year, f, wages) {
    const y27 = year >= 2027;
    return [
      line('sdi', 'NY disability benefits (0.5%, max $31.20 a year)', Math.min(0.005 * wages, 31.20)),
      line('pfl', `NY Paid Family Leave (${y27 ? '0.452' : '0.432'}%)`, Math.min((y27 ? 0.00452 : 0.00432) * wages, y27 ? 451.81 : 411.91)),
    ];
  },
};

D.NC = {
  years: [2026, 2027], sources: [S.ncrates, S.nc30, S.ncey, S.tf],
  notes: [],
  calc(y, f, agi) { return { tax: (y === 2027 ? 0.0349 : 0.0399) * pos(agi - by({ single: 12750, married: 25500, hoh: 19125 }, f)) }; },
};

D.ND = {
  years: [2026], sources: [S.nd25],
  notes: ['North Dakota\'s 2026 indexed brackets were not yet published; the 2025 brackets are used.'],
  calc(y, f, agi) {
    const t = by({ single: [48475, 244825], married: [80975, 298075], hoh: [64950, 271450] }, f);
    return { tax: sched(pos(agi - fedSD(y, f)), [[0, 0], [t[0], .0195], [t[1], .025]]) };
  },
};

D.OH = {
  years: [2026], sources: [S.ohorc, S.ohbook],
  notes: ['Ohio city and school district income taxes are not included.', 'Ohio\'s $20 exemption credit and joint filing credit are not included.'],
  calc(y, f, agi) {
    const per = agi <= 40000 ? 2400 : agi <= 80000 ? 2150 : agi < 500000 ? 1900 : 0;
    const ti = pos(agi - per * nEx(f));
    return { tax: ti <= 26050 ? 0 : 332 + 0.0275 * (ti - 26050) };
  },
};

D.OK = {
  years: [2026], sources: [S.ok511, S.tf],
  notes: ['Oklahoma\'s further rate cuts depend on revenue triggers.'],
  calc(y, f, agi) {
    const ti = pos(agi - by({ single: 6350, married: 12700, hoh: 9350 }, f) - 1000 * nEx(f));
    const b = fs(f) === 'single' ? [[0, 0], [3750, .025], [4900, .035], [7200, .045]] : [[0, 0], [7500, .025], [9800, .035], [14400, .045]];
    return { tax: sched(ti, b) };
  },
};

D.OR = {
  years: [2026], sources: [S.orwh, S.ortransit, S.orpl, S.tf],
  notes: ['Oregon lets you subtract federal income tax (up to $8,500); it is estimated here. Oregon reduces that subtraction and the exemption credit at higher incomes, which is not modeled, so tax may be understated above roughly $100,000 single or $200,000 joint.', 'Portland-area Metro and Multnomah County income taxes are not included.'],
  calc(y, f, agi) {
    const k = fs(f);
    const ti = pos(agi - Math.min(8500, fedTax(y, f, agi)) - { single: 2910, married: 5820, hoh: 4685 }[k]);
    const b = k === 'single' ? [[0, .0475], [4550, .0675], [11400, .0875], [125000, .099]] : [[0, .0475], [9100, .0675], [22800, .0875], [250000, .099]];
    return { tax: pos(sched(ti, b) - 256 * nEx(f)) };
  },
  lines(year, f, wages) {
    return [
      line('transit', 'Oregon statewide transit tax (0.1%)', 0.001 * wages, 'tax'),
      line('paid_leave', 'Paid Leave Oregon (employee 0.6%)', 0.006 * capped(wages, ssCap(year))),
    ];
  },
};

D.PA = {
  years: [2026, 2027], sources: [S.pawh, S.pauc],
  notes: ['Pennsylvania taxes 401(k) contributions, so pre-tax deductions are not subtracted here (pre-tax health premiums are exempt in Pennsylvania, so tax may be slightly overstated if you have them).', 'Local earned income tax (often 1% or more, 3.75% in Philadelphia) and the local services tax are not included.'],
  calc(y, f, agi, wages) { return { tax: 0.0307 * wages }; },
  lines(year, f, wages) { return [line('uc', 'PA unemployment compensation (0.07%)', 0.0007 * wages)]; },
};

D.RI = {
  years: [2026], sources: [S.ri26, S.riwh, S.rileg, S.ritdi26, S.ritdi27],
  notes: [],
  calc(y, f, agi, wages, reqYear) {
    const ded = ({ single: 11200, married: 22400, hoh: 16800 }[fs(f)] + 5250 * nEx(f)) * (1 - Math.min(1, pos(agi - 261000) / 29800));
    const ti = pos(agi - ded);
    let tax = sched(ti, [[0, .0375], [82050, .0475], [186450, .0599]]);
    const notes = [];
    if (reqYear >= 2027 && ti > 1000000) { tax += 0.01 * (ti - 1000000); notes.push('The new 1% Rhode Island surtax on income over $1 million (2027) is applied at the base $1 million threshold.'); }
    return { tax, notes };
  },
  lines(year, f, wages) { const y27 = year >= 2027; return [line('tdi', `Rhode Island TDI (${y27 ? '1.2' : '1.1'}%, wages up to $100,000)`, (y27 ? 0.012 : 0.011) * capped(wages, 100000))]; },
};

D.SC = {
  years: [2026], sources: [S.scil, S.sch4216],
  notes: [],
  calc(y, f, agi) {
    const [max, T, R] = { single: [15000, 40000, 55000], married: [30000, 80000, 110000], hoh: [22500, 60000, 82500] }[fs(f)];
    const red = Math.floor(Math.min(max, max * pos(agi - T) / R) / 10) * 10;
    const ti = pos(agi - (max - red));
    return { tax: ti < 30000 ? 0.0199 * ti : 0.0521 * ti - 966 };
  },
};

D.UT = {
  years: [2026], sources: [S.utcode, S.utnfc, S.tf],
  notes: ['Utah\'s taxpayer credit phase-out starts at an income level derived from the 2026 withholding formula; the return threshold was not yet published.'],
  calc(y, f, agi) {
    const credit = pos(0.06 * fedSD(y, f) - 0.013 * pos(agi - by({ single: 18696, married: 37392, hoh: 28044 }, f)));
    return { tax: pos(0.0445 * agi - credit) };
  },
};

D.VT = {
  years: [2026], sources: [S.vtnfc, S.vtccc, S.tf],
  notes: ['Vermont brackets are derived from the 2026 withholding formula and the standard deduction is the 2025 amount; heads of household are taxed on the single brackets here, which can overstate their tax.'],
  calc(y, f, agi) {
    const ti = pos(agi - by({ single: 7650, married: 15300, hoh: 11475 }, f) - 5400 * nEx(f));
    const b = fs(f) === 'married' ? [[0, .0335], [84700, .066], [204750, .076], [312050, .0875]] : [[0, .0335], [50750, .066], [122850, .076], [256300, .0875]];
    return { tax: sched(ti, b) };
  },
  lines(year, f, wages) { return [line('child_care', 'Vermont Child Care Contribution (employee share up to 0.11%)', 0.0011 * wages)]; },
};

D.VA = {
  years: [2026, 2027], sources: [S.vawh, S.vanew, S.valeg],
  notes: [],
  calc(y, f, agi) {
    const sd = fs(f) === 'married' ? (y === 2027 ? 18400 : 17500) : (y === 2027 ? 9200 : 8750);
    return { tax: sched(pos(agi - sd - 930 * nEx(f)), [[0, .02], [3000, .03], [5000, .05], [17000, .0575]]) };
  },
};

D.WV = {
  years: [2026], sources: [S.wvcode, S.tf],
  notes: [],
  calc(y, f, agi) { return { tax: sched(pos(agi - 2000 * nEx(f)), [[0, .0211], [10000, .0281], [25000, .0316], [40000, .0422], [60000, .0458]]) }; },
};

D.WI = {
  years: [2026], sources: [S.wirates, S.wisd, S.wi1, S.tf],
  notes: ['Wisconsin\'s sliding-scale standard deduction uses the state formula with 2026 maximums; its start points are derived by indexing the published formula.'],
  calc(y, f, agi) {
    const k = fs(f);
    const single = pos(13960 - 0.12 * pos(agi - 20120));
    const sd = k === 'married' ? pos(25840 - 0.19778 * pos(agi - 29030)) : k === 'hoh' ? Math.max(pos(18020 - 0.22515 * pos(agi - 20120)), single) : single;
    const b = k === 'married' ? [[0, .035], [20150, .044], [69260, .053], [443630, .0765]] : [[0, .035], [15110, .044], [51950, .053], [332720, .0765]];
    return { tax: sched(pos(agi - sd - 700 * nEx(f)), b) };
  },
};

// No wage income tax, but employee payroll items apply.
const PAYROLL_ONLY = {
  WA: {
    sources: [S.wapfml26, S.wapfml27, S.wacares],
    notes: ['Washington has no income tax on wages; Paid Family and Medical Leave and WA Cares premiums still apply. People with an approved WA Cares exemption do not pay that premium.'],
    lines(year, f, wages) {
      const y27 = year >= 2027;
      const pf = y27 ? 0.012 * 0.707 : 0.0113 * 0.7143;
      return [
        line('pfml', `Washington Paid Family and Medical Leave (${(pf * 100).toFixed(3)}%)`, pf * capped(wages, ssCap(year))),
        line('wa_cares', 'WA Cares long-term care (0.58%, no cap)', 0.0058 * wages),
      ];
    },
  },
};

// ---------------------------------------------------------------------------------------------------------
// Supplemental (bonus) flat withholding rates, where the state publishes one
// ---------------------------------------------------------------------------------------------------------
export const SUPPLEMENTAL_RATES = {
  AL: { rate: { 2026: 0.05, 2027: 0.05 }, source: S.alwh },
  AR: { rate: { 2026: 0.039, 2027: 0.037 }, source: S.ey27, note: 'EY lists 3.9% for 2026 and 3.7% for 2027.' },
  CA: { rate: { 2026: 0.066, 2027: 0.066 }, bonusRate: 0.1023, source: S.ey27, note: 'Bonuses and stock options 10.23%; other supplemental wages 6.6%.' },
  DE: { rate: { 2026: 0.05, 2027: 0.05 }, source: S.ey27, note: 'Recommended minimum.' },
  GA: { rate: { 2026: 0.0499, 2027: 0.0499 }, source: S.gawh, note: 'The income tax rate in effect when paid.' },
  ID: { rate: { 2026: 0.053, 2027: 0.053 }, source: S.ey27 },
  IL: { rate: { 2026: 0.0495, 2027: 0.0495 }, source: S.il700 },
  IN: { rate: { 2026: 0.0295, 2027: 0.029 }, source: S.inrates, note: 'Plus the county rate.' },
  IA: { rate: { 2026: 0.038, 2027: 0.038 }, source: S.ey27 },
  KS: { rate: { 2026: 0.05, 2027: 0.05 }, source: S.ey27 },
  KY: { rate: { 2026: 0.035, 2027: 0.035 }, source: S.ey27 },
  ME: { rate: { 2026: 0.05, 2027: 0.05 }, source: S.ey27 },
  MD: { rate: { 2026: 0.065, 2027: 0.065 }, source: S.mdguide, note: 'Plus the county rate (lump-sum bonus method).' },
  MA: { rate: { 2026: 0.05, 2027: 0.05 }, source: S.macircm, note: '9% on supplemental wages above the surtax threshold.' },
  MI: { rate: { 2026: 0.0425, 2027: 0.0425 }, source: S.mical },
  MN: { rate: { 2026: 0.0625, 2027: 0.0625 }, source: S.ey27 },
  MS: { rate: { 2026: 0.04, 2027: 0.0375 }, source: S.ey27 },
  MO: { rate: { 2026: 0.047, 2027: 0.047 }, source: S.mo27 },
  MT: { rate: { 2026: 0.05, 2027: 0.05 }, source: S.ey27 },
  NE: { rate: { 2026: 0.035, 2027: 0.035 }, source: S.ey27 },
  NM: { rate: { 2026: 0.059, 2027: 0.059 }, source: S.ey27 },
  NY: { rate: { 2026: 0.117, 2027: 0.117 }, source: S.nywh27 },
  NC: { rate: { 2027: 0.0359 }, source: S.nc30, note: '2027 rate (3.49% income tax rate plus 0.1%).' },
  ND: { rate: { 2026: 0.015, 2027: 0.015 }, source: S.ey27 },
  OH: { rate: { 2026: 0.0275, 2027: 0.0275 }, source: S.ey27 },
  OK: { rate: { 2026: 0.045, 2027: 0.045 }, source: S.ey27 },
  OR: { rate: { 2026: 0.08, 2027: 0.08 }, source: S.orwh },
  PA: { rate: { 2026: 0.0307, 2027: 0.0307 }, source: S.pawh },
  RI: { rate: { 2026: 0.0599, 2027: 0.0699 }, source: S.riwh, note: '2026 from the RI 2026 booklet; 2027 from EY (includes the new 1% surtax).' },
  UT: { rate: { 2026: 0.0445, 2027: 0.0445 }, source: S.ey27 },
  VA: { rate: { 2026: 0.0575, 2027: 0.0575 }, source: S.vawh },
};
export function supplementalRate({ state, year } = {}) {
  const s = SUPPLEMENTAL_RATES[String(state || '').toUpperCase()];
  if (!s) return null;
  const y = Number(year) >= 2027 ? 2027 : 2026;
  const r = s.rate[y] ?? s.rate[2027] ?? s.rate[2026];
  return typeof r === 'number' ? r : null;
}

// ---------------------------------------------------------------------------------------------------------
// Main entry
// ---------------------------------------------------------------------------------------------------------
export function stateTax({ state, year, filing, wages, pretax } = {}) {
  const code = String(state || '').toUpperCase();
  const reqYear = Number(year) || 2026;
  const f = fs(filing);
  const w = pos(Number(wages) || 0);
  const pre = Math.min(w, pos(Number(pretax) || 0));
  const payYear = reqYear >= 2027 ? 2027 : 2026;
  const early = reqYear < 2026 ? ['Only 2026 and 2027 figures are available; 2026 rates used.'] : [];
  if (!D[code]) {
    if (!NO_WAGE_TAX.has(code)) return { year: payYear, incomeTax: 0, lines: [], notes: ['Unknown state code.'], sources: [] };
    const p = PAYROLL_ONLY[code];
    if (p) return { year: payYear, incomeTax: 0, lines: p.lines(payYear, f, w).filter((l) => l.amount > 0), notes: [...early, ...p.notes], sources: p.sources };
    return { year: payYear, incomeTax: 0, lines: [], notes: [...early, 'This state has no income tax on wages.'], sources: [] };
  }
  const def = D[code];
  const dataYear = def.years.includes(payYear) ? payYear : Math.max(...def.years.filter((y) => y <= payYear));
  const agi = code === 'PA' ? w : w - pre;
  const res = def.calc(dataYear, f, agi, w, reqYear);
  const notes = [...early];
  if (reqYear >= 2027 && dataYear < 2027) notes.push(NOT_PUB);
  notes.push(...def.notes, ...(res.notes || []));
  const lines = [];
  if (res.county) lines.push(line('county', code === 'MD' ? 'Maryland county income tax (typical 3.20%)' : 'Indiana county income tax (Marion County 2.02% example)', res.county, 'tax'));
  if (def.lines) {
    lines.push(...def.lines(payYear, f, w));
    if (dataYear < payYear) notes.push(`Payroll items use ${payYear} rates.`);
  }
  return { year: dataYear, incomeTax: r2(pos(res.tax)), lines: lines.filter((l) => l.amount > 0), notes, sources: def.sources };
}
