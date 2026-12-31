// Heat index calculator: the NWS method from the Weather Prediction Center "Heat Index Equation" page: Steadman's simple
// formula, and the Rothfusz regression with the low- and high-humidity adjustments when that gives 80 °F or more.
// °F or °C, with the NWS caution levels. Pure ES module, no imports.

const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const f1 = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n);
const fToC = (F) => (F - 32) / 1.8;
const cToF = (C) => C * 1.8 + 32;

export const simpleHI = (T, RH) => 0.5 * (T + 61.0 + (T - 68.0) * 1.2 + RH * 0.094);
export const rothfusz = (T, RH) => -42.379 + 2.04901523 * T + 10.14333127 * RH - 0.22475541 * T * RH - 0.00683783 * T * T
  - 0.05481717 * RH * RH + 0.00122874 * T * T * RH + 0.00085282 * T * RH * RH - 0.00000199 * T * T * RH * RH;

// Returns heat index in °F and which branch was used.
export function heatIndexF(T, RH) {
  const s = simpleHI(T, RH);
  if (s < 80) return { hi: s, method: 'simple', adj: 0 };
  let hi = rothfusz(T, RH), adj = 0, method = 'rothfusz';
  if (RH < 13 && T >= 80 && T <= 112) { adj = -((13 - RH) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17); method = 'rothfusz-dry'; }
  else if (RH > 85 && T >= 80 && T <= 87) { adj = ((RH - 85) / 10) * ((87 - T) / 5); method = 'rothfusz-humid'; }
  return { hi: hi + adj, method, adj };
}

// NWS classification (weather.gov), by heat index in °F rounded to a whole degree.
function level(hiF) {
  const h = Math.round(hiF);
  if (h >= 125) return { name: 'Extreme danger', effect: 'Heat stroke highly likely.' };
  if (h >= 103) return { name: 'Danger', effect: 'Heat cramps or heat exhaustion likely, and heat stroke possible with prolonged exposure or physical activity.' };
  if (h >= 90) return { name: 'Extreme caution', effect: 'Heat stroke, heat cramps or heat exhaustion possible with prolonged exposure or physical activity.' };
  if (h >= 80) return { name: 'Caution', effect: 'Fatigue possible with prolonged exposure or physical activity.' };
  return { name: 'Below caution level', effect: 'Below the 80 °F (27 °C) level where NWS heat cautions start.' };
}

export const META = {
  id: 'heat-index-calculator',
  category: 'science-and-tech',
  title: 'Heat Index Calculator (NWS Rothfusz Equation, °F and °C)',
  short: 'Heat index',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find the heat index (feels-like temperature) from temperature and humidity with the NWS Rothfusz equation, in °F or °C, with the NWS risk level.',
  checked: '2026-12-31',
  sources: [
    { label: 'NOAA NWS Weather Prediction Center: The Heat Index Equation (simple formula, Rothfusz regression, adjustments)', url: 'https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml' },
    { label: 'NWS Amarillo: Heat index classification (Caution 80-90 °F, Extreme Caution 90-103, Danger 103-124, Extreme Danger 125+)', url: 'https://www.weather.gov/ama/heatindex' },
    { label: 'NWS Tulsa: Heat index chart (°F by relative humidity)', url: 'https://www.weather.gov/tsa/heatindex' },
  ],
  assumptions: [
    'Temperatures in °C are converted to °F for the NWS equations and the answer is converted back (°F = °C x 1.8 + 32).',
    'The simple formula HI = 0.5 x {T + 61 + (T - 68) x 1.2 + RH x 0.094} already averages Steadman\'s estimate with the temperature; when it gives 80 °F or more the full Rothfusz regression is used instead.',
    'The heat index assumes shade and a light wind; full sunshine can add up to 15 °F (about 8 °C). The regression has an error of about ±1.3 °F against Steadman\'s table, and it is not valid for extreme combinations beyond that table.',
    'Risk levels follow the current NWS classification by heat index; some older NWS charts use slightly different cut-offs (105 and 130 °F).',
  ],
  method: [
    'Convert to °F. Work out the simple formula 0.5 x {T + 61 + (T - 68) x 1.2 + RH x 0.094}; if it is under 80 °F, that is the heat index.',
    'Otherwise use the Rothfusz regression: -42.379 + 2.04901523T + 10.14333127RH - 0.22475541T·RH - 0.00683783T² - 0.05481717RH² + 0.00122874T²RH + 0.00085282T·RH² - 0.00000199T²RH².',
    'If RH is under 13% and T is 80 to 112 °F, subtract [(13 - RH)/4] x √{[17 - |T - 95|]/17}. If RH is over 85% and T is 80 to 87 °F, add [(RH - 85)/10] x [(87 - T)/5].',
  ],
  faq: [
    { q: 'What is the heat index at 100 °F and 55% humidity?', a: 'About 124 °F on the NWS chart (the equation gives 123.6 °F), which is in the Danger level.' },
    { q: 'Why can the heat index be lower than the air temperature?', a: 'In very dry air sweat evaporates quickly and cools you well, so it can feel cooler than the thermometer: 100 °F with 15% humidity has a heat index of about 96 °F.' },
    { q: 'What heat index is dangerous?', a: 'The NWS lists 80-90 °F as Caution, 90-103 °F as Extreme Caution, 103-124 °F as Danger and 125 °F or higher as Extreme Danger. Heat illness can happen at lower values in direct sun or during hard work.' },
  ],
  guide: 'The heat index, sometimes called the apparent temperature or feels-like temperature, combines air temperature and relative humidity to describe how hot it feels to the human body. Humid air slows the evaporation of sweat, so the body cools less well and the same temperature feels hotter.\n\nThis calculator follows the method on the NOAA Weather Prediction Center page. It first works out a simple formula, 0.5 x {T + 61 + (T - 68) x 1.2 + RH x 0.094}, with T in °F and RH in percent. If that is below 80 °F, it is the heat index. Otherwise it uses the multiple regression published by Lans Rothfusz in 1990, fitted to Robert Steadman\'s original tables, and then applies one of two small corrections: one for very dry air (below 13% humidity between 80 and 112 °F) and one for very humid air (above 85% between 80 and 87 °F).\n\nYou can enter the temperature in °F or °C; Celsius values are converted, worked out in °F and converted back. At 90 °F and 50% humidity the heat index is about 95 °F, and at 35 °C and 60% it is about 45 °C.\n\nThe result also shows the NWS risk level: Caution from 80 °F, Extreme Caution from 90 °F, Danger from 103 °F and Extreme Danger from 125 °F. The values are for shade; full sun can add up to 15 °F. Stay hydrated, rest in the shade and check on others in hot weather. This is general information, not medical advice.',
};

export const INPUTS = [
  { id: 'temp', label: 'Air temperature', type: 'number', default: 32, step: 0.5, main: true, allowZero: true },
  { id: 'rh', label: 'Relative humidity (%)', type: 'percent', default: 50, min: 0, max: 100, step: 1, required: true },
  { id: 'units', label: 'Temperature unit', type: 'select', default: 'C', options: [{ value: 'C', label: '°C' }, { value: 'F', label: '°F' }] },
];

const empty = (summary) => ({ headline: { label: 'Heat index', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const isF = v.units === 'F';
  const T0 = num(v.temp), RH = num(v.rh);
  if (!Number.isFinite(T0)) return empty('Enter the air temperature.');
  if (!Number.isFinite(RH)) return empty('Enter the relative humidity (0 to 100%).');
  if (RH < 0 || RH > 100) return empty('Relative humidity must be between 0 and 100%.');
  const T = isF ? T0 : cToF(T0);
  if (T < -100 || T > 160) return empty('That temperature is outside any real weather. Check the number and the unit.');
  const r = heatIndexF(T, RH);
  const hiU = isF ? r.hi : fToC(r.hi), u = isF ? '°F' : '°C';
  const lv = level(r.hi);
  const notes = [];
  if (T < 80) notes.push('The heat index is meant for warm weather; below about 80 °F (27 °C) it stays close to the air temperature.');
  if (T > 110 || r.hi > 137) notes.push('This is beyond the NWS heat index chart; the equation is not valid for such extreme conditions, so treat the number as a rough guide only.');
  if (r.method === 'rothfusz-dry') notes.push(`Dry-air adjustment applied: ${f1(r.adj)} °F.`);
  if (r.method === 'rothfusz-humid') notes.push(`Humid-air adjustment applied: +${f1(r.adj)} °F.`);
  notes.push('Values are for shade with a light wind; full sunshine can add up to 15 °F (about 8 °C). General information, not medical advice.');
  const lines = [
    { id: 'hi', label: 'Heat index', amount: hiU, kind: 'info', unit: u },
    { id: 'hi_other', label: 'Heat index', amount: isF ? fToC(r.hi) : r.hi, kind: 'info', unit: isF ? '°C' : '°F' },
    { id: 'air', label: 'Air temperature', amount: T0, kind: 'info', unit: u },
    { id: 'rh', label: 'Relative humidity', amount: RH, kind: 'info', unit: '%' },
    { id: 'level', label: 'NWS level', amount: 0, kind: 'info', text: lv.name },
    { id: 'method', label: 'Formula used', amount: 0, kind: 'info', text: r.method === 'simple' ? 'Simple formula (under 80 °F)' : r.method === 'rothfusz' ? 'Rothfusz regression' : 'Rothfusz regression with adjustment' },
  ];
  return {
    headline: { label: 'Heat index', amount: hiU, display: { amount: hiU, unit: u, digits: 1 } },
    gross: null,
    lines,
    summary: `At ${f1(T0)} ${u} and ${f1(RH)}% humidity it feels like ${Math.round(hiU)} ${u}${lv.name.startsWith('Below') ? '.' : `: NWS ${lv.name.toLowerCase()}. ${lv.effect}`}`,
    notes,
  };
}
