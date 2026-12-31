// Wind chill calculator: the 2001 NWS / Environment Canada wind chill index in °F with mph and in °C with km/h (or m/s),
// with the valid range and frostbite guidance. Pure ES module, no imports.

const MPH_KMH = 1.609344; // NIST: 1 mph = 1.609344 km/h exactly
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const f1 = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n);
const r0 = (n) => Math.round(n) + 0; // avoid -0

// NWS (°F, mph) and Environment Canada (°C, km/h) forms of the same 2001 index.
export const wcF = (T, V) => 35.74 + 0.6215 * T - 35.75 * V ** 0.16 + 0.4275 * T * V ** 0.16;
export const wcC = (T, V) => 13.12 + 0.6215 * T - 11.37 * V ** 0.16 + 0.3965 * T * V ** 0.16;
const fToC = (F) => (F - 32) / 1.8;
const cToF = (C) => C * 1.8 + 32;

// Environment Canada frostbite risk bands, by wind chill in °C (rounded).
function risk(wcCelsius) {
  const w = Math.round(wcCelsius);
  if (w <= -55) return { level: 'Extreme', time: 'Exposed skin can freeze in less than 2 minutes.' };
  if (w <= -48) return { level: 'Severe', time: 'Exposed skin can freeze in 2 to 5 minutes.' };
  if (w <= -40) return { level: 'Very high', time: 'Exposed skin can freeze in 5 to 10 minutes.' };
  if (w <= -28) return { level: 'High', time: 'Exposed skin can freeze in 10 to 30 minutes.' };
  if (w <= -10) return { level: 'Moderate', time: 'Frostbite risk rises with long exposure; it rises quickly below -27 °C (-17 °F).' };
  return { level: 'Low', time: 'Low risk of frostbite for most people.' };
}

export const META = {
  id: 'wind-chill-calculator',
  category: 'science-and-tech',
  title: 'Wind Chill Calculator (°F/mph and °C/km/h, NWS 2001 Formula)',
  short: 'Wind chill',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out the wind chill from air temperature and wind speed with the 2001 NWS and Environment Canada formula, with frostbite risk and time.',
  checked: '2026-12-31',
  sources: [
    { label: 'NWS: Wind chill chart (formula, valid range at or below 50 °F and above 3 mph, 0 °F at 15 mph = -19 °F)', url: 'https://www.weather.gov/safety/cold-wind-chill-chart' },
    { label: 'NWS: Cold weather FAQs (frostbite needs air below freezing)', url: 'https://www.weather.gov/safety/cold-faqs' },
    { label: 'NWS wind chill chart, effective 11/01/01 (full °F table, copy)', url: 'https://www.ttuhsc.edu/emergency/documents/NWSWindChillChart.pdf' },
    { label: 'Environment Canada wind chill formula in °C and km/h (13.12 + 0.6215T - 11.37V^0.16 + 0.3965TV^0.16)', url: 'https://jhanley.biostat.mcgill.ca/c609/material/CanadaWindChill.pdf' },
    { label: 'Environment and Climate Change Canada: Wind chill fact sheet (°C chart and frostbite risk bands)', url: 'https://www.canada.ca/content/dam/eccc/migration/main/meteo-weather/80b0f2af-9697-4bee-ab17-d401ebba5b4b/windchill_factsheet_en.pdf' },
    { label: 'NOAA JetStream: Wind chill (frostbite time depends on wind as well as wind chill)', url: 'https://noaa.gov/jetstream/global/wind-chill' },
  ],
  assumptions: [
    'Wind speed is the standard 10 m (33 ft) anemometer reading, as in weather reports; the formula adjusts it to face height.',
    'The index is defined only for air temperatures at or below 50 °F (10 °C) and winds above 3 mph (4.8 km/h); outside that range no wind chill is given.',
    'The °F/mph and °C/km/h formulas are the same index in different units and can differ by a few hundredths of a degree after conversion.',
    'Frostbite times follow the Environment Canada risk bands by wind chill; NWS chart shading also depends on wind speed, and strong winds (over 50 km/h, 31 mph) shorten the time. Bright sunshine can make it feel 10 to 18 °F warmer.',
  ],
  method: [
    '°F and mph (NWS): wind chill = 35.74 + 0.6215T - 35.75V^0.16 + 0.4275TV^0.16.',
    '°C and km/h (Environment Canada): wind chill = 13.12 + 0.6215T - 11.37V^0.16 + 0.3965TV^0.16. Wind in m/s is multiplied by 3.6 first.',
    'The frostbite band is read from the wind chill in °C: -28 to -39 high (10 to 30 minutes), -40 to -47 very high (5 to 10), -48 to -54 severe (2 to 5), -55 or colder extreme (under 2).',
  ],
  faq: [
    { q: 'What is the wind chill at 0 °F with a 15 mph wind?', a: 'About -19 °F, as on the NWS chart. The NWS says exposed skin can freeze in about 30 minutes in those conditions.' },
    { q: 'Can I get frostbite when the wind chill is below freezing but the air is above it?', a: 'No. The NWS notes the air temperature itself has to be below freezing for exposed skin to freeze. Wind chill shows how fast you lose heat, not a temperature objects can reach.' },
    { q: 'Why is there no wind chill above 50 °F or in light winds?', a: 'The 2001 formula was fitted to cold, windy conditions. NWS defines it only at or below 50 °F (10 °C) with wind above 3 mph (about 5 km/h).' },
  ],
  guide: 'Wind chill describes how cold it feels on exposed skin when wind carries body heat away faster than still air would. It is not the temperature of the air or of objects: a car or a water pipe will not cool below the actual air temperature, however strong the wind.\n\nThis calculator uses the wind chill index that the US National Weather Service and Environment Canada introduced in 2001. It was developed from human trials in a chilled wind tunnel and assumes a wind measured at the standard 10 m (33 ft) height, converted to face height, and no sunshine. In °F and mph the formula is 35.74 + 0.6215T - 35.75V^0.16 + 0.4275TV^0.16. Environment Canada publishes the same index in °C and km/h: 13.12 + 0.6215T - 11.37V^0.16 + 0.3965TV^0.16.\n\nThe index is only defined for air temperatures at or below 50 °F (10 °C) and winds above 3 mph (about 5 km/h), and you will see a note instead of a number outside that range. At 0 °F with a 15 mph wind it feels like -19 °F, and at -20 °C with a 20 km/h wind it feels like -30 °C.\n\nThe frostbite guidance uses Environment Canada risk bands. Below a wind chill of about -27 °C (-17 °F) the risk rises quickly; from -28 to -39 °C exposed skin can freeze in 10 to 30 minutes, and at -55 °C or colder in under two minutes. Strong winds make frostbite come sooner than the bands suggest. Cover exposed skin, and treat this as general information, not medical advice.',
};

export const INPUTS = [
  { id: 'temp', label: 'Air temperature', type: 'number', default: -10, step: 1, main: true, allowZero: true },
  { id: 'wind', label: 'Wind speed', type: 'number', default: 20, min: 0, step: 1, required: true },
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: '°C and km/h' }, { value: 'metric_ms', label: '°C and m/s' }, { value: 'imperial', label: '°F and mph' }] },
];

const empty = (summary) => ({ headline: { label: 'Wind chill', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const units = ['metric', 'metric_ms', 'imperial'].includes(v.units) ? v.units : 'metric';
  const T = num(v.temp), W = num(v.wind);
  if (!Number.isFinite(T)) return empty('Enter the air temperature.');
  if (!Number.isFinite(W)) return empty('Enter the wind speed.');
  if (W < 0) return empty('Wind speed cannot be negative.');
  const imp = units === 'imperial';
  if (imp ? T < -130 : T < -90) return empty('That temperature is colder than any recorded on Earth. Check the number.');
  if (W > (units === 'metric_ms' ? 150 : imp ? 330 : 540)) return empty('That wind speed is faster than any recorded at the surface. Check the number.');
  const tF = imp ? T : cToF(T), tC = imp ? fToC(T) : T;
  const kmh = imp ? W * MPH_KMH : units === 'metric_ms' ? W * 3.6 : W;
  const mph = kmh / MPH_KMH;
  const tU = imp ? '°F' : '°C', wU = imp ? 'mph' : units === 'metric_ms' ? 'm/s' : 'km/h';
  const notes = [];
  if (tF > 50 + 1e-9 || mph <= 3 + 1e-9) {
    const why = tF > 50 + 1e-9 ? `the air is warmer than 50 °F (10 °C)` : 'the wind is 3 mph (4.8 km/h) or less';
    return {
      headline: { label: 'Wind chill', amount: T, display: { text: 'Not defined' } },
      gross: null,
      lines: [{ id: 'air', label: 'Air temperature', amount: T, kind: 'info', unit: tU }],
      summary: `No wind chill is given because ${why}. The NWS formula only applies at or below 50 °F with winds above 3 mph; it feels about as cold as the air, ${f1(T)} ${tU}.`,
      notes: [],
    };
  }
  const wc = imp ? wcF(T, W) : wcC(T, kmh);
  const wcInC = imp ? fToC(wc) : wc, wcInF = imp ? wc : cToF(wc);
  const rk = risk(wcInC);
  if (tC >= 0) notes.push('The air is at or above freezing, so exposed skin will not freeze (NWS); the wind still speeds up heat loss.');
  else notes.push(`Frostbite risk: ${rk.level}. ${rk.time}`);
  if (tC < 0 && kmh > 50) notes.push('With sustained winds over 50 km/h (31 mph), frostbite can happen faster than the band suggests.');
  notes.push('Bright sunshine can make it feel 10 to 18 °F (6 to 10 °C) warmer than the wind chill.');
  const lines = [
    { id: 'wc', label: 'Wind chill', amount: wc, kind: 'info', unit: tU },
    { id: 'wc_other', label: 'Wind chill', amount: imp ? wcInC : wcInF, kind: 'info', unit: imp ? '°C' : '°F' },
    { id: 'air', label: 'Air temperature', amount: T, kind: 'info', unit: tU },
    { id: 'feels', label: 'Feels colder by', amount: T - wc, kind: 'info', unit: imp ? '°F' : '°C' },
    { id: 'wind_kmh', label: 'Wind speed', amount: kmh, kind: 'info', unit: 'km/h' },
    { id: 'wind_mph', label: 'Wind speed', amount: mph, kind: 'info', unit: 'mph' },
    { id: 'risk', label: 'Frostbite risk', amount: 0, kind: 'info', text: tC >= 0 ? 'None (air above freezing)' : rk.level },
  ];
  return {
    headline: { label: 'Wind chill', amount: wc, display: { amount: wc, unit: tU, digits: 1 } },
    gross: null,
    lines,
    summary: `At ${f1(T)} ${tU} with a ${f1(W)} ${wU} wind it feels like ${r0(wc)} ${tU} (${r0(imp ? wcInC : wcInF)} ${imp ? '°C' : '°F'}).${tC < 0 ? ` Frostbite risk: ${rk.level.toLowerCase()}.` : ''}`,
    notes,
  };
}
