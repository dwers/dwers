// Dew point calculator: dew point from air temperature and relative humidity, or relative humidity from temperature and
// dew point, with the Magnus formula and the Alduchov & Eskridge (1996) coefficients A = 17.625, B = 243.04 °C
// (as given by Lawrence 2005, BAMS). Pure ES module, no imports.

const A = 17.625, B = 243.04, C_HPA = 6.1094; // Magnus coefficients (Alduchov & Eskridge 1996); C1 = 610.94 Pa
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const f1 = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n);
const fToC = (F) => (F - 32) / 1.8;
const cToF = (C) => C * 1.8 + 32;

export const gamma = (t, rh) => Math.log(rh / 100) + A * t / (B + t);
export const dewPointC = (t, rh) => { const g = gamma(t, rh); return B * g / (A - g); };
export const rhFrom = (t, td) => 100 * Math.exp(A * td / (B + td)) / Math.exp(A * t / (B + t));
export const satVapHpa = (t) => C_HPA * Math.exp(A * t / (B + t));

export const META = {
  id: 'dew-point-calculator',
  category: 'science-and-tech',
  title: 'Dew Point Calculator (and Relative Humidity from Dew Point)',
  short: 'Dew point',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find the dew point from temperature and relative humidity, or the humidity from temperature and dew point, with the Magnus formula, in °C or °F.',
  checked: '2026-12-31',
  sources: [
    { label: 'Lawrence (2005), BAMS: The relationship between relative humidity and the dewpoint temperature in moist air (Magnus coefficients from Alduchov & Eskridge 1996, Table 1)', url: 'https://inspectapedia.com/Environment/Dew-Point-Calculation-Lawrence.pdf' },
    { label: 'Alduchov & Eskridge: Improved Magnus form approximation of saturation vapor pressure (NOAA NCDC report, OSTI 548871)', url: 'https://www.osti.gov/biblio/548871' },
    { label: 'Brian McNoldy, University of Miami: Calculate temperature, dewpoint or relative humidity (same equations and constants)', url: 'https://bmcnoldy.earth.miami.edu/Humidity.html' },
  ],
  assumptions: [
    'Saturation vapour pressure uses the Magnus form e = 6.1094 x exp(17.625t / (243.04 + t)) hPa with t in °C, the coefficients recommended by Alduchov and Eskridge (1996); its relative error is under 0.4% from -40 °C to 50 °C.',
    'Relative humidity is taken with respect to liquid water, as weather services report it, even below 0 °C (the dew point, not the frost point).',
    'Temperatures in °F are converted to °C for the formula and back for the answer.',
  ],
  method: [
    'Dew point: let g = ln(RH/100) + 17.625t / (243.04 + t); then dew point = 243.04g / (17.625 - g), in °C.',
    'Relative humidity: RH = 100 x exp(17.625Td / (243.04 + Td)) / exp(17.625t / (243.04 + t)).',
    'A quick check for humid air (RH above 50%): the dew point falls about 1 °C for every 5% drop in RH below 100%.',
  ],
  faq: [
    { q: 'What is the dew point at 15 °C and 60% humidity?', a: 'About 7.3 °C (45 °F). At 80% humidity it is about 11.6 °C, and at 50% about 4.7 °C.' },
    { q: 'Is there a quick way to estimate the dew point?', a: 'For fairly humid air (above 50% RH), subtract (100 - RH) / 5 from the temperature in °C. Lawrence (2005) found this is usually within 1 °C between 0 and 30 °C. At 15 °C and 60% it gives 7 °C against 7.3 °C from the full formula.' },
    { q: 'Can the dew point be higher than the temperature?', a: 'No. When the air cools to its dew point it is saturated (100% humidity) and water condenses as dew, fog or cloud. A dew point above the temperature would mean more than 100% humidity.' },
  ],
  guide: 'The dew point is the temperature to which air must be cooled, at constant pressure and moisture content, for it to become saturated. Cool a cold drink below the dew point of the room and water condenses on the glass; let the ground cool below it overnight and dew forms on the grass.\n\nRelative humidity tells you how close the air is to saturation at its current temperature, so it changes as the day warms and cools even when the moisture stays the same. The dew point stays put, which is why forecasters use it to judge mugginess, fog and frost risk.\n\nThis calculator uses the Magnus approximation for the saturation vapour pressure of water with the coefficients recommended by Alduchov and Eskridge (1996): 17.625 and 243.04 °C. From temperature t and relative humidity RH it works out g = ln(RH/100) + 17.625t / (243.04 + t), and the dew point is 243.04g / (17.625 - g). It can also go the other way, finding relative humidity from the temperature and dew point. The formula is accurate to within 0.4% in vapour pressure between -40 °C and 50 °C; outside that range you will see a note.\n\nAt 15 °C and 60% humidity the dew point is 7.3 °C. A handy rule for humid air is that the dew point drops about 1 °C for each 5% below 100% humidity. You can work in °C or °F.',
};

export const INPUTS = [
  { id: 'temp', label: 'Air temperature', type: 'number', default: 20, step: 0.1, main: true, allowZero: true },
  { id: 'mode', label: 'Find', type: 'select', default: 'dewpoint', options: [{ value: 'dewpoint', label: 'Dew point (from humidity)' }, { value: 'rh', label: 'Relative humidity (from dew point)' }] },
  { id: 'rh', label: 'Relative humidity (%) (for dew point)', type: 'percent', default: 60, min: 0, max: 100, step: 1, blank: true },
  { id: 'dewpoint', label: 'Dew point (for relative humidity)', type: 'number', default: 10, step: 0.1, blank: true },
  { id: 'units', label: 'Temperature unit', type: 'select', default: 'C', options: [{ value: 'C', label: '°C' }, { value: 'F', label: '°F' }] },
];

const empty = (summary, label = 'Dew point') => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const isF = v.units === 'F', u = isF ? '°F' : '°C';
  const findRH = v.mode === 'rh';
  const T0 = num(v.temp);
  if (!Number.isFinite(T0)) return empty('Enter the air temperature.', findRH ? 'Relative humidity' : 'Dew point');
  const t = isF ? fToC(T0) : T0;
  if (t < -90 || t > 70) return empty('That temperature is outside any real weather. Check the number and the unit.', findRH ? 'Relative humidity' : 'Dew point');
  const notes = [];
  let td, rh;
  if (findRH) {
    const D0 = num(v.dewpoint);
    if (!Number.isFinite(D0)) return empty('Enter the dew point.', 'Relative humidity');
    td = isF ? fToC(D0) : D0;
    if (td > t + 1e-9) return empty('The dew point cannot be higher than the air temperature (that would be over 100% humidity).', 'Relative humidity');
    if (td < -100) return empty('That dew point is too low. Check the number and the unit.', 'Relative humidity');
    rh = rhFrom(t, td);
  } else {
    rh = num(v.rh);
    if (!Number.isFinite(rh)) return empty('Enter the relative humidity (1 to 100%).');
    if (rh <= 0 || rh > 100) return empty('Relative humidity must be more than 0% and at most 100%.');
    td = dewPointC(t, rh);
  }
  if (t < -40 || t > 50 || td < -40) notes.push('Outside -40 °C to 50 °C the Magnus coefficients are less accurate.');
  if (t < 0) notes.push('Below freezing this is the dew point over water; frost forms at the slightly higher frost point.');
  if (!findRH && rh > 50 && t >= 0 && t <= 30) notes.push(`Rule-of-thumb check: about ${f1(isF ? cToF(t - (100 - rh) / 5) : t - (100 - rh) / 5)} ${u}.`);
  const tdU = isF ? cToF(td) : td;
  const e = satVapHpa(td), es = satVapHpa(t);
  const lines = [
    { id: 'dewpoint', label: 'Dew point', amount: tdU, kind: 'info', unit: u },
    { id: 'dewpoint_other', label: 'Dew point', amount: isF ? td : cToF(td), kind: 'info', unit: isF ? '°C' : '°F' },
    { id: 'rh', label: 'Relative humidity', amount: rh, kind: 'info', unit: '%' },
    { id: 'spread', label: 'Temperature minus dew point', amount: isF ? (t - td) * 1.8 : t - td, kind: 'info', unit: u },
    { id: 'vp', label: 'Vapour pressure', amount: e, kind: 'info', unit: 'hPa' },
    { id: 'svp', label: 'Saturation vapour pressure', amount: es, kind: 'info', unit: 'hPa' },
  ];
  return findRH
    ? { headline: { label: 'Relative humidity', amount: rh, display: { amount: rh, unit: '%', digits: 1 } }, gross: null, lines, notes,
      summary: `At ${f1(T0)} ${u} with a dew point of ${f1(tdU)} ${u}, the relative humidity is ${f1(rh)}%.` }
    : { headline: { label: 'Dew point', amount: tdU, display: { amount: tdU, unit: u, digits: 1 } }, gross: null, lines, notes,
      summary: `At ${f1(T0)} ${u} and ${f1(rh)}% relative humidity, the dew point is ${f1(tdU)} ${u}.` };
}
