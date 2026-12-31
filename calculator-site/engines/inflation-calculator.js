// Inflation calculator: what an amount in one year is worth in another, using official annual average price indexes.
// Pure ES module. Data embedded below with sources; latest full year available on 2026-12-31 is 2025.
//
// US: CPI-U, U.S. city average, all items, 1982-84=100, annual averages (BLS series CUUR0000SA0).
//   1913-2020: BLS "Historical CPI-U" table https://www.bls.gov/cpi/tables/supplemental-files/historical-cpi-u-202101.pdf
//   2021-2025: averages of the monthly indexes in the BLS table https://www.bls.gov/regions/mid-atlantic/data/consumerpriceindexhistorical_us_table.htm
//   2025 is the average of 11 months: October 2025 was not collected because of the 2025 lapse in appropriations, and BLS
//   computes the 2025 annual average from the 11 published months (https://www.bls.gov/cpi/additional-resources/2025-federal-government-shutdown-impact-cpi-faq.htm).
//   BLS publishes one decimal before 2007 and three decimals from 2007.
const US_CPI = {
  1913: 9.9, 1914: 10.0, 1915: 10.1, 1916: 10.9, 1917: 12.8, 1918: 15.1, 1919: 17.3, 1920: 20.0, 1921: 17.9, 1922: 16.8,
  1923: 17.1, 1924: 17.1, 1925: 17.5, 1926: 17.7, 1927: 17.4, 1928: 17.1, 1929: 17.1, 1930: 16.7, 1931: 15.2, 1932: 13.7,
  1933: 13.0, 1934: 13.4, 1935: 13.7, 1936: 13.9, 1937: 14.4, 1938: 14.1, 1939: 13.9, 1940: 14.0, 1941: 14.7, 1942: 16.3,
  1943: 17.3, 1944: 17.6, 1945: 18.0, 1946: 19.5, 1947: 22.3, 1948: 24.1, 1949: 23.8, 1950: 24.1, 1951: 26.0, 1952: 26.5,
  1953: 26.7, 1954: 26.9, 1955: 26.8, 1956: 27.2, 1957: 28.1, 1958: 28.9, 1959: 29.1, 1960: 29.6, 1961: 29.9, 1962: 30.2,
  1963: 30.6, 1964: 31.0, 1965: 31.5, 1966: 32.4, 1967: 33.4, 1968: 34.8, 1969: 36.7, 1970: 38.8, 1971: 40.5, 1972: 41.8,
  1973: 44.4, 1974: 49.3, 1975: 53.8, 1976: 56.9, 1977: 60.6, 1978: 65.2, 1979: 72.6, 1980: 82.4, 1981: 90.9, 1982: 96.5,
  1983: 99.6, 1984: 103.9, 1985: 107.6, 1986: 109.6, 1987: 113.6, 1988: 118.3, 1989: 124.0, 1990: 130.7, 1991: 136.2, 1992: 140.3,
  1993: 144.5, 1994: 148.2, 1995: 152.4, 1996: 156.9, 1997: 160.5, 1998: 163.0, 1999: 166.6, 2000: 172.2, 2001: 177.1, 2002: 179.9,
  2003: 184.0, 2004: 188.9, 2005: 195.3, 2006: 201.6, 2007: 207.342, 2008: 215.303, 2009: 214.537, 2010: 218.056, 2011: 224.939,
  2012: 229.594, 2013: 232.957, 2014: 236.736, 2015: 237.017, 2016: 240.007, 2017: 245.120, 2018: 251.107, 2019: 255.657,
  2020: 258.811, 2021: 270.970, 2022: 292.655, 2023: 304.702, 2024: 313.689, 2025: 321.943,
};
// UK CPI: ONS series D7BT "CPI INDEX 00: ALL ITEMS 2015=100", annual averages (ONS release of 16 December 2026).
// https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7bt/mm23  (the CPI starts in 1988)
const UK_CPI = {
  1988: 49.6, 1989: 52.2, 1990: 55.9, 1991: 60.1, 1992: 62.6, 1993: 64.2, 1994: 65.5, 1995: 67.2, 1996: 68.8, 1997: 70.1,
  1998: 71.2, 1999: 72.1, 2000: 72.7, 2001: 73.6, 2002: 74.5, 2003: 75.5, 2004: 76.5, 2005: 78.1, 2006: 79.9, 2007: 81.8,
  2008: 84.7, 2009: 86.6, 2010: 89.4, 2011: 93.4, 2012: 96.1, 2013: 98.5, 2014: 100.0, 2015: 100.0, 2016: 100.7, 2017: 103.4,
  2018: 105.9, 2019: 107.8, 2020: 108.7, 2021: 111.6, 2022: 121.7, 2023: 130.5, 2024: 133.9, 2025: 138.4,
};
// UK RPI: ONS series CHAW "RPI All Items Index: Jan 1987=100", annual averages (ONS release of 16 December 2026).
// https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/chaw/mm23
const UK_RPI = {
  1987: 101.9, 1988: 106.9, 1989: 115.2, 1990: 126.1, 1991: 133.5, 1992: 138.5, 1993: 140.7, 1994: 144.1, 1995: 149.1, 1996: 152.7,
  1997: 157.5, 1998: 162.9, 1999: 165.4, 2000: 170.3, 2001: 173.3, 2002: 176.2, 2003: 181.3, 2004: 186.7, 2005: 192.0, 2006: 198.1,
  2007: 206.6, 2008: 214.8, 2009: 213.7, 2010: 223.6, 2011: 235.2, 2012: 242.7, 2013: 250.1, 2014: 256.0, 2015: 258.5, 2016: 263.1,
  2017: 272.5, 2018: 281.6, 2019: 288.8, 2020: 293.1, 2021: 305.0, 2022: 340.3, 2023: 373.3, 2024: 386.7, 2025: 402.7,
};
export const SERIES = {
  US: { data: US_CPI, name: 'US CPI-U (BLS)', currency: 'USD', locale: 'en-US' },
  'UK-CPI': { data: UK_CPI, name: 'UK CPI (ONS)', currency: 'GBP', locale: 'en-GB' },
  'UK-RPI': { data: UK_RPI, name: 'UK RPI (ONS)', currency: 'GBP', locale: 'en-GB' },
};
const range = (d) => { const ys = Object.keys(d).map(Number); return [Math.min(...ys), Math.max(...ys)]; };
const num = (x, d = 0) => { const n = Number(x); return Number.isFinite(n) ? n : d; };

export const META = {
  id: 'inflation-calculator',
  category: 'savings-and-investing',
  title: 'Inflation Calculator: US CPI (1913-2025) and UK CPI and RPI',
  short: 'Inflation',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2025',
  periods: [],
  description: 'See what money from one year is worth in another using official US CPI-U data from 1913 and UK CPI (from 1988) or RPI (from 1987), up to 2025.',
  checked: '2026-12-31',
  sources: [
    { label: 'BLS: Historical CPI-U, U.S. city average, annual averages 1913-2020', url: 'https://www.bls.gov/cpi/tables/supplemental-files/historical-cpi-u-202101.pdf' },
    { label: 'BLS: CPI-U monthly indexes, U.S. city average (used for 2021-2025 annual averages)', url: 'https://www.bls.gov/regions/mid-atlantic/data/consumerpriceindexhistorical_us_table.htm' },
    { label: 'BLS: 2025 federal government shutdown impact on the CPI (2025 annual average from 11 months)', url: 'https://www.bls.gov/cpi/additional-resources/2025-federal-government-shutdown-impact-cpi-faq.htm' },
    { label: 'ONS: CPI index 00, all items, 2015=100 (D7BT)', url: 'https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7bt/mm23' },
    { label: 'ONS: CPI annual rate 00, all items (D7G7), used as a cross-check', url: 'https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7g7/mm23' },
    { label: 'ONS: RPI all items index, Jan 1987=100 (CHAW)', url: 'https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/chaw/mm23' },
  ],
  assumptions: [
    'Each year is represented by its annual average index, so the result compares typical prices across the whole of each year, not a particular month.',
    'The latest full year is 2025. The 2026 annual averages need the December 2026 figures, which BLS and the ONS publish in January 2027, so 2026 is not included yet.',
    'The US 2025 average is the average of 11 months, because BLS did not collect October 2025 prices during the 2025 lapse in appropriations.',
    'UK figures use the official CPI (the headline measure since 2003, available from 1988) or the RPI (available here from 1987), as you choose. The ONS no longer treats the RPI as a national statistic, but it is still used in some contracts and index-linked products.',
    'The inflation shown for each year in the table is worked out from the published rounded indexes, so it can differ by 0.1 point from the official annual rate.',
  ],
  method: [
    'Equivalent value = amount x (index in the target year / index in the starting year).',
    'Cumulative inflation = target index / starting index - 1.',
    'Average yearly inflation = (target index / starting index)^(1 / number of years) - 1.',
  ],
  faq: [
    { q: 'How much is $100 from 2000 worth in 2025?', a: 'About $186.96. The CPI-U annual average rose from 172.2 in 2000 to 321.943 in 2025, so prices were 87% higher, about 2.5% a year.' },
    { q: 'Why does this differ slightly from the BLS calculator?', a: 'The BLS CPI Inflation Calculator compares one month with another. This page compares annual averages, which smooths out seasonal swings and is the usual way to compare years.' },
    { q: 'Should I use CPI or RPI for UK figures?', a: 'Use CPI for most purposes; it is the official headline measure and the Bank of England target. RPI usually runs higher and is mainly used for older index-linked contracts, rail fares and student loan interest.' },
    { q: 'Why is there no 2026 figure?', a: 'Annual averages need all twelve months. The December 2026 price figures are released in January 2027 in both the US and the UK.' },
  ],
  guide: 'Inflation means prices rise over time, so a sum of money buys less than it used to. This calculator shows what an amount from one year would need to be in another year to buy the same basket of goods and services, using official price indexes.\n\nFor the United States it uses the Consumer Price Index for All Urban Consumers (CPI-U) published by the Bureau of Labor Statistics, which goes back to 1913. For the UK you can choose the Consumer Prices Index (CPI), the official headline measure published by the Office for National Statistics from 1988, or the older Retail Prices Index (RPI) from 1987. The RPI includes mortgage interest and uses a different formula, and it usually shows higher inflation.\n\nThe result is an average for the whole country and a typical basket. Your own costs may have risen faster or slower, depending on what you spend money on and where you live. Wages, house prices and the cost of particular items such as tuition or health care have moved very differently from the overall index.\n\nYou can also work backwards: put the later year first and the earlier year second to see what today\'s amount would have been worth in the past.',
};

export const INPUTS = [
  { id: 'index', label: 'Country and index', type: 'select', default: 'US', options: [
    { value: 'US', label: 'United States: CPI-U (1913 to 2025)' }, { value: 'UK-CPI', label: 'United Kingdom: CPI (1988 to 2025)' },
    { value: 'UK-RPI', label: 'United Kingdom: RPI (1987 to 2025)' }] },
  { id: 'amount', label: 'Amount', type: 'money', default: 100, min: 0, step: 10, main: true },
  { id: 'fromYear', label: 'From year', type: 'number', default: 2000, min: 1913, max: 2025, step: 1 },
  { id: 'toYear', label: 'To year', type: 'number', default: 2025, min: 1913, max: 2025, step: 1 },
];

export function inflate({ index = 'US', amount = 0, fromYear, toYear }) {
  const s = SERIES[index] || SERIES.US;
  const [lo, hi] = range(s.data);
  const clamp = (y) => Math.max(lo, Math.min(hi, Math.round(num(y, hi))));
  const from = clamp(fromYear); const to = clamp(toYear);
  const ratio = s.data[to] / s.data[from];
  const yrs = Math.abs(to - from);
  const avg = yrs > 0 ? Math.pow(to > from ? ratio : 1 / ratio, 1 / yrs) - 1 : 0;
  return { s, from, to, lo, hi, value: amount * ratio, cumulative: ratio - 1, avg, clamped: from !== Math.round(num(fromYear)) || to !== Math.round(num(toYear)) };
}

export function calculate(v) {
  const amount = Math.max(0, num(v.amount));
  const r = inflate({ index: SERIES[v.index] ? v.index : 'US', amount, fromYear: v.fromYear, toYear: v.toYear });
  const { s } = r;
  const fmt = (x, d) => new Intl.NumberFormat(s.locale, { style: 'currency', currency: s.currency, minimumFractionDigits: d ?? 2, maximumFractionDigits: d ?? 2 }).format(x);
  const lines = [
    { id: 'cumulative', label: r.to >= r.from ? 'Cumulative price change' : 'Price change from the later year back', amount: +(r.cumulative * 100).toFixed(2), unit: '%', kind: 'info' },
    { id: 'average', label: 'Average inflation per year', amount: +(r.avg * 100).toFixed(2), unit: '% a year', kind: 'info' },
    { id: 'index_from', label: `${s.name} index, ${r.from}`, amount: s.data[r.from], unit: 'index points', kind: 'info' },
    { id: 'index_to', label: `${s.name} index, ${r.to}`, amount: s.data[r.to], unit: 'index points', kind: 'info' },
  ];
  const notes = [];
  if (r.clamped) notes.push(`${s.name} annual data on this page run from ${r.lo} to ${r.hi}, so the years were moved into that range.`);
  // table: value of the amount in each year between the two years
  const yrs = []; const dir = r.to >= r.from ? 1 : -1;
  for (let y = r.from; dir > 0 ? y <= r.to : y >= r.to; y += dir) yrs.push(y);
  const step = Math.max(1, Math.ceil(yrs.length / 60));
  const rows = yrs.filter((y, i) => i % step === 0 || i === yrs.length - 1).map((y) => {
    const prev = s.data[y - 1];
    return [String(y), String(s.data[y]), prev ? `${((s.data[y] / prev - 1) * 100).toFixed(1)}%` : '', fmt(amount * s.data[y] / s.data[r.from])];
  });
  const up = r.to >= r.from;
  return {
    headline: { label: `Value in ${r.to}`, amount: r.value },
    currency: s.currency, gross: null, lines, notes,
    summary: `${fmt(amount)} in ${r.from} has the same buying power as ${fmt(r.value)} in ${r.to} (${s.name}); ${up ? `prices ${r.cumulative >= 0 ? 'rose' : 'fell'} ${Math.abs(r.cumulative * 100).toFixed(1)}%, about ${(r.avg * 100).toFixed(2)}% a year` : `prices in ${r.to} were ${Math.abs(r.cumulative * 100).toFixed(1)}% ${r.cumulative <= 0 ? 'lower' : 'higher'} than in ${r.from}`}.`,
    table: yrs.length > 1 ? { title: `Value of ${fmt(amount)} from ${r.from}, year by year`, columns: ['Year', 'Index', 'Inflation that year', 'Equivalent value'], rows } : undefined,
  };
}
