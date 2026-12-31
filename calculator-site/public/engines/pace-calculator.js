// Pace calculator: running pace from distance and time, or finish time from distance and pace, in km or miles,
// with a split table. Race distances: 5K, 10K, half marathon, marathon (42.195 km, World Athletics), 1 mile.
// Pure ES module, no imports.

const MI = 1.609344; // km per international mile (NIST: 1760 yd x 0.9144 m)
const RACES = {
  '5k': { km: 5, label: '5K (5 km)' },
  '10k': { km: 10, label: '10K (10 km)' },
  half: { km: 42.195 / 2, label: 'Half marathon (21.0975 km)' },
  marathon: { km: 42.195, label: 'Marathon (42.195 km)' },
  mile: { km: MI, label: '1 mile' },
  custom: { km: null, label: 'Custom distance' },
};
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const nz = (x) => (Number.isFinite(num(x)) ? num(x) : 0);
const f2 = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(n);

export function clock(sec) {
  let t = Math.round(sec);
  const h = Math.floor(t / 3600); t -= h * 3600;
  const m = Math.floor(t / 60); const s = t - m * 60;
  const pad = (x) => String(x).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

export const META = {
  id: 'pace-calculator',
  category: 'health-and-fitness',
  title: 'Running Pace Calculator: Pace, Finish Time and Splits',
  short: 'Pace',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out your running pace per km or mile from distance and time, or your finish time from a pace, for a 5K, 10K, half or full marathon, with splits.',
  checked: '2026-12-31',
  sources: [
    { label: 'World Athletics: the marathon is 26 miles 385 yards (42.195 km)', url: 'https://worldathletics.org/disciplines/road/marathon' },
    { label: 'NIST Handbook 44 Appendix B: 1 international mile = 1,760 yards; 1 yard = 0.9144 m', url: 'https://nist.gov/document/appendb-09-hb44-finalpdf' },
  ],
  assumptions: [
    'The half marathon is half of 42.195 km, 21.0975 km.',
    'One mile is exactly 1.609344 km.',
    'Pace is assumed even all the way; the split table shows the time at each km or mile at that pace.',
    'Times are shown to the nearest second.',
    'This calculator is not medical advice; it only works out times and paces.',
  ],
  method: [
    'Time in seconds = hours x 3,600 + minutes x 60 + seconds.',
    'Pace = time / distance (per km or per mile; 1 mile = 1.609344 km).',
    'Finish time = pace x distance. Speed = distance / time in hours.',
  ],
  faq: [
    { q: 'What pace do I need for a sub-2-hour half marathon?', a: 'Two hours over 21.0975 km is about 5:41 per km or 9:09 per mile. Choose half marathon, find time from pace, and try paces around that.' },
    { q: 'What pace is a 25-minute 5K?', a: 'Running 5K in 25 minutes needs a pace of 5:00 per km, or 8:03 per mile, which is 12 km/h.' },
    { q: 'How long is a marathon exactly?', a: 'World Athletics gives the marathon as 26 miles 385 yards, which is 42.195 km. A half marathon is half of that, 21.0975 km or about 13.1 miles.' },
    { q: 'How do I enter a time like 1:45:30?', a: 'Put 1 in hours, 45 in minutes and 30 in seconds. Leave any box empty that is zero.' },
  ],
  guide: 'Pace is how long you take to cover one kilometre or one mile. To find it, divide your total time by the distance. A 10K run in 50 minutes is 50 / 10 = 5 minutes per km, which is 8:03 per mile, because one mile is exactly 1.609344 km. Going the other way, multiply your pace by the distance to get a finish time: 5:00 per km for a marathon of 42.195 km is 3 hours 30 minutes 59 seconds.\n\nChoose a race distance (5K, 10K, half marathon, marathon or one mile) or enter a custom distance in km or miles. Then pick whether you want to find your pace from a time, or a time from your pace. Enter hours, minutes and seconds in separate boxes; empty boxes count as zero.\n\nThe split table shows when you should pass each kilometre or mile if you run an even pace, which is how most coaches suggest racing. The speed in km/h and mph is shown too, which helps if you train on a treadmill.\n\nThe calculator does maths only; it does not predict what you can run. Race results depend on training, course, weather and the day. This is general information, not medical advice.',
};

export const INPUTS = [
  { id: 'race', label: 'Distance', type: 'select', default: '5k', main: true, options: Object.entries(RACES).map(([value, r]) => ({ value, label: r.label })) },
  { id: 'distance', label: 'Custom distance (if chosen)', type: 'number', default: 8, min: 0, step: 0.1, blank: true },
  { id: 'distUnit', label: 'Custom distance is in', type: 'select', default: 'km', options: [{ value: 'km', label: 'Kilometres' }, { value: 'mi', label: 'Miles' }] },
  { id: 'mode', label: 'Find', type: 'select', default: 'pace', options: [{ value: 'pace', label: 'My pace (from time)' }, { value: 'time', label: 'My finish time (from pace)' }] },
  { id: 'hours', label: 'Time: hours', type: 'number', default: 0, min: 0, step: 1, blank: true },
  { id: 'minutes', label: 'Time: minutes', type: 'number', default: 25, min: 0, max: 59, step: 1, blank: true },
  { id: 'seconds', label: 'Time: seconds', type: 'number', default: 0, min: 0, max: 59, step: 1, blank: true },
  { id: 'paceMin', label: 'Pace: minutes (for finish time)', type: 'number', default: 5, min: 0, step: 1, blank: true },
  { id: 'paceSec', label: 'Pace: seconds', type: 'number', default: 0, min: 0, max: 59, step: 1, blank: true },
  { id: 'paceUnit', label: 'Pace and splits per', type: 'select', default: 'km', options: [{ value: 'km', label: 'Kilometre' }, { value: 'mi', label: 'Mile' }] },
];

const empty = (summary, label = 'Pace') => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const race = RACES[v.race] ? v.race : '5k';
  const findTime = v.mode === 'time';
  const perMi = v.paceUnit === 'mi';
  let km;
  if (race === 'custom') {
    const d = num(v.distance);
    if (!(d > 0)) return empty('Enter your custom distance.', findTime ? 'Finish time' : 'Pace');
    km = v.distUnit === 'mi' ? d * MI : d;
  } else km = RACES[race].km;
  if (km > 10000) return empty('That distance is over 10,000 km. Check the number.');
  const notes = [];
  let total, paceKm; // seconds
  if (findTime) {
    const p = nz(v.paceMin) * 60 + nz(v.paceSec);
    if (!(p > 0) || nz(v.paceMin) < 0 || nz(v.paceSec) < 0) return empty('Enter your pace (minutes and seconds) to see your finish time.', 'Finish time');
    if (p > 24 * 3600) return empty('That pace is over 24 hours per km or mile. Check the numbers.', 'Finish time');
    paceKm = perMi ? p / MI : p;
    total = paceKm * km;
  } else {
    const h = nz(v.hours), m = nz(v.minutes), s = nz(v.seconds);
    if (h < 0 || m < 0 || s < 0) return empty('Times cannot be negative.');
    total = h * 3600 + m * 60 + s;
    if (!(total > 0)) return empty('Enter your time (hours, minutes, seconds) to see your pace.');
    if (total > 1000 * 3600) return empty('That time is over 1,000 hours. Check the numbers.');
    paceKm = total / km;
  }
  const paceMi = paceKm * MI;
  const kmh = km / (total / 3600), mph = kmh / MI;
  const unitKm = perMi ? MI : 1, unitName = perMi ? 'mile' : 'km';
  const units = km / unitKm;
  const whole = Math.floor(units + 1e-9);
  let step = 1;
  if (whole > 59) { step = Math.ceil(whole / 50); notes.push(`Splits shown every ${step} ${unitName}s to keep the table short.`); }
  const rows = [];
  for (let i = step; i <= whole; i += step) rows.push([`${i} ${unitName}`, clock(paceKm * unitKm * i)]);
  if (units - whole > 1e-6 || whole % step !== 0) rows.push([`${f2(units)} ${unitName} (finish)`, clock(total)]);
  const distTxt = race === 'custom' ? `${f2(v.distUnit === 'mi' ? km / MI : km)} ${v.distUnit === 'mi' ? 'miles' : 'km'}` : RACES[race].label.replace(/ \(.*\)$/, '');
  const lines = [
    { id: 'pace_km', label: 'Pace per km', amount: 0, kind: 'info', text: `${clock(paceKm)} /km` },
    { id: 'pace_mi', label: 'Pace per mile', amount: 0, kind: 'info', text: `${clock(paceMi)} /mile` },
    { id: 'time', label: 'Finish time', amount: 0, kind: 'info', text: clock(total) },
    { id: 'kmh', label: 'Speed', amount: kmh, kind: 'info', unit: 'km/h' },
    { id: 'mph', label: 'Speed', amount: mph, kind: 'info', unit: 'mph' },
    { id: 'distance_km', label: 'Distance', amount: km, kind: 'info', unit: 'km' },
    { id: 'distance_mi', label: 'Distance', amount: km / MI, kind: 'info', unit: 'miles' },
  ];
  const paceTxt = perMi ? `${clock(paceMi)} per mile` : `${clock(paceKm)} per km`;
  return {
    headline: findTime
      ? { label: 'Finish time', amount: total, display: { text: clock(total) } }
      : { label: `Pace per ${unitName}`, amount: perMi ? paceMi : paceKm, display: { text: `${perMi ? clock(paceMi) : clock(paceKm)} /${unitName === 'km' ? 'km' : 'mile'}` } },
    gross: null,
    lines,
    summary: findTime
      ? `At ${paceTxt}, you would finish the ${distTxt} in ${clock(total)} (${f2(kmh)} km/h).`
      : `${distTxt} in ${clock(total)} is a pace of ${paceTxt} (${clock(perMi ? paceKm : paceMi)} per ${perMi ? 'km' : 'mile'}, ${f2(kmh)} km/h).`,
    notes,
    table: { title: `Even-pace splits per ${unitName}`, columns: [unitName === 'km' ? 'Distance' : 'Distance', 'Time'], rows },
  };
}
