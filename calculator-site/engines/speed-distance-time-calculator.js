// Speed, distance and time calculator: find any one from the other two (speed = distance / time), with km/h, mph, m/s
// and knots, distances in km, miles, metres or feet, and time in hours, minutes and seconds. Unit factors from NIST
// SP 811 Appendix B.8. Pure ES module, no imports.

const DIST = { km: 1000, mi: 1609.344, m: 1, ft: 0.3048, nmi: 1852 }; // metres
const DIST_L = { km: 'km', mi: 'miles', m: 'metres', ft: 'feet', nmi: 'nautical miles' };
const DIST_S = { km: 'km', mi: 'mi', m: 'm', ft: 'ft', nmi: 'nmi' };
const SPEED = { kmh: 1000 / 3600, mph: 0.44704, ms: 1, kn: 1852 / 3600, fts: 0.3048 }; // m/s
const SPEED_L = { kmh: 'km/h', mph: 'mph', ms: 'm/s', kn: 'knots', fts: 'ft/s' };

const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const nz = (x) => (Number.isFinite(num(x)) ? num(x) : 0);
const sig = (n) => {
  if (!Number.isFinite(n)) return '–';
  const a = Math.abs(n);
  if (a !== 0 && (a >= 1e9 || a < 1e-4)) return n.toExponential(4).replace(/\.?0+e/, 'e');
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: 6 }).format(n);
};
const digitsFor = (x) => { const a = Math.abs(x); if (!(a > 0) || a >= 100) return 2; if (a >= 1) return 3; return Math.min(12, 3 - Math.floor(Math.log10(a))); };
export function hms(sec) {
  if (!Number.isFinite(sec)) return '–';
  if (sec > 0 && sec < 1) return `${sig(sec)} s`;
  let t = Math.round(sec);
  const d = Math.floor(t / 86400); t -= d * 86400;
  const h = Math.floor(t / 3600); t -= h * 3600;
  const m = Math.floor(t / 60); const s = t - m * 60;
  const pad = (x) => String(x).padStart(2, '0');
  return `${d ? `${d} d ` : ''}${h}:${pad(m)}:${pad(s)}`;
}

export const META = {
  id: 'speed-distance-time-calculator',
  category: 'science-and-tech',
  title: 'Speed, Distance and Time Calculator (km/h, mph, m/s)',
  short: 'Speed distance time',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find speed, distance or time from the other two, in km/h, mph, m/s or knots, with distances in km, miles, metres or feet and time in h, min and s.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST Guide to the SI (SP 811), Appendix B.8: mile = 1.609344 km, mph = 0.44704 m/s, km/h = 0.2777778 m/s, knot = 0.5144444 m/s, ft = 0.3048 m', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
  ],
  assumptions: [
    'Speed is the average speed over the whole distance, as if it were steady.',
    'Exact unit definitions: 1 mile = 1,609.344 m, 1 foot = 0.3048 m, 1 nautical mile = 1,852 m, so 1 mph = 0.44704 m/s and 1 knot = 1,852 m per hour.',
    'Times are shown as hours:minutes:seconds, rounded to the nearest second.',
  ],
  method: [
    'Speed = distance / time.',
    'Distance = speed x time.',
    'Time = distance / speed. Everything is worked in metres and seconds, then converted to the units shown.',
  ],
  faq: [
    { q: 'How long does 150 km take at 100 km/h?', a: 'Time = distance / speed = 150 / 100 = 1.5 hours, which is 1 hour 30 minutes.' },
    { q: 'How do I convert km/h to m/s?', a: 'Divide by 3.6, because 1 km/h is 1,000 m in 3,600 s. So 90 km/h is 25 m/s. To turn mph into km/h multiply by 1.609344.' },
    { q: 'What is my average speed if I drive 120 miles in 2 hours 15 minutes?', a: '120 / 2.25 = 53.3 mph, or about 85.8 km/h.' },
  ],
  guide: 'Speed, distance and time are tied together by one simple rule: speed is distance divided by time. Rearrange it and distance is speed times time, and time is distance divided by speed. If you know any two, you can find the third.\n\nChoose what you want to find, then fill in the other two. Distances can be in kilometres, miles, metres, feet or nautical miles. Speeds can be in kilometres per hour, miles per hour, metres per second, feet per second or knots. Times go in separate boxes for hours, minutes and seconds; leave a box empty if it is zero, and you can use decimals, so 1.5 hours works as well as 1 hour 30 minutes.\n\nThe answer is shown in the unit you picked and converted into the others. Unit conversions use the exact definitions NIST publishes: a mile is exactly 1.609344 km and a mile per hour exactly 0.44704 m/s, while dividing km/h by 3.6 gives m/s.\n\nThe result is an average. A car trip of 200 km in 2 hours 30 minutes is an average of 80 km/h even if you drove faster on the motorway and slower in town. For journey planning, add time for stops, traffic and speed limits.',
};

const opt = (o) => Object.entries(o).map(([value, label]) => ({ value, label }));
export const INPUTS = [
  { id: 'mode', label: 'Find', type: 'select', default: 'time', main: true, options: [{ value: 'speed', label: 'Speed (from distance and time)' }, { value: 'distance', label: 'Distance (from speed and time)' }, { value: 'time', label: 'Time (from distance and speed)' }] },
  { id: 'distance', label: 'Distance', type: 'number', default: 100, min: 0, step: 0.1, blank: true },
  { id: 'distUnit', label: 'Distance unit', type: 'select', default: 'km', options: opt(DIST_L) },
  { id: 'speed', label: 'Speed', type: 'number', default: 80, min: 0, step: 0.1, blank: true },
  { id: 'speedUnit', label: 'Speed unit', type: 'select', default: 'kmh', options: opt(SPEED_L) },
  { id: 'hours', label: 'Time: hours', type: 'number', default: 1, min: 0, step: 1, blank: true },
  { id: 'minutes', label: 'Time: minutes', type: 'number', default: 0, min: 0, step: 1, blank: true },
  { id: 'seconds', label: 'Time: seconds', type: 'number', default: 0, min: 0, step: 1, blank: true },
];

const empty = (summary, label) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const mode = ['speed', 'distance', 'time'].includes(v.mode) ? v.mode : 'time';
  const du = DIST[v.distUnit] ? v.distUnit : 'km', su = SPEED[v.speedUnit] ? v.speedUnit : 'kmh';
  const label = mode[0].toUpperCase() + mode.slice(1);
  let m, s, t; // metres, m/s, seconds
  const needDist = mode !== 'distance', needSpeed = mode !== 'speed', needTime = mode !== 'time';
  if (needDist) {
    const d = num(v.distance);
    if (!Number.isFinite(d)) return empty('Enter the distance.', label);
    if (d < 0) return empty('Distance cannot be negative.', label);
    if (d > 1e13) return empty('That distance is too large. Check the number.', label);
    m = d * DIST[du];
  }
  if (needSpeed) {
    const sp = num(v.speed);
    if (!Number.isFinite(sp)) return empty('Enter the speed.', label);
    if (sp < 0) return empty('Speed cannot be negative.', label);
    if (sp > 3e8 / SPEED[su]) return empty('That is faster than light. Check the number and unit.', label);
    if (mode === 'time' && sp === 0) return empty('Speed must be more than 0 to work out a time.', label);
    s = sp * SPEED[su];
  }
  if (needTime) {
    const h = nz(v.hours), mi = nz(v.minutes), se = nz(v.seconds);
    if (h < 0 || mi < 0 || se < 0) return empty('Times cannot be negative.', label);
    t = h * 3600 + mi * 60 + se;
    if (!(t > 0)) return empty('Enter the time (hours, minutes and/or seconds).', label);
    if (t > 1e12) return empty('That time is too long. Check the numbers.', label);
  }
  if (mode === 'speed') s = m / t;
  else if (mode === 'distance') m = s * t;
  else t = m / s;
  const notes = [];
  if (mode === 'speed' && s > 3e8) notes.push('That is faster than light, which is not possible. Check the numbers.');
  const lines = [
    { id: 'kmh', label: 'Speed', amount: s * 3.6, kind: 'info', unit: 'km/h' },
    { id: 'mph', label: 'Speed', amount: s / SPEED.mph, kind: 'info', unit: 'mph' },
    { id: 'ms', label: 'Speed', amount: s, kind: 'info', unit: 'm/s' },
    { id: 'kn', label: 'Speed', amount: s / SPEED.kn, kind: 'info', unit: 'knots' },
    { id: 'km', label: 'Distance', amount: m / 1000, kind: 'info', unit: 'km' },
    { id: 'mi', label: 'Distance', amount: m / DIST.mi, kind: 'info', unit: 'miles' },
    { id: 'time', label: 'Time', amount: 0, kind: 'info', text: hms(t) },
    { id: 'hours', label: 'Time in hours', amount: t / 3600, kind: 'info', unit: 'h' },
    { id: 'minutes', label: 'Time in minutes', amount: t / 60, kind: 'info', unit: 'min' },
    { id: 'seconds', label: 'Time in seconds', amount: t, kind: 'info', unit: 's' },
  ];
  const dShown = m / DIST[du], sShown = s / SPEED[su];
  const dTxt = `${sig(dShown)} ${DIST_L[du]}`, sTxt = `${sig(sShown)} ${SPEED_L[su]}`, tTxt = hms(t);
  let headline;
  if (mode === 'speed') headline = { label, amount: sShown, display: { amount: sShown, unit: SPEED_L[su], digits: digitsFor(sShown) } };
  else if (mode === 'distance') headline = { label, amount: dShown, display: { amount: dShown, unit: DIST_S[du], digits: digitsFor(dShown) } };
  else headline = { label, amount: t, display: { text: tTxt } };
  return {
    headline,
    gross: null,
    lines,
    summary: mode === 'speed' ? `${dTxt} in ${tTxt} is an average speed of ${sTxt}.`
      : mode === 'distance' ? `At ${sTxt} for ${tTxt} you cover ${dTxt}.`
        : `${dTxt} at ${sTxt} takes ${tTxt} (h:mm:ss).`,
    notes,
  };
}
