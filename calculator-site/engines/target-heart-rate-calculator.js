// Target heart rate calculator: maximum heart rate by 220 - age (CDC/AHA) or Tanaka 208 - 0.7 x age, moderate
// (50-70%) and vigorous (70-85%) zones, and the Karvonen heart-rate-reserve version when resting heart rate is given.
// Pure ES module, no imports.

const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const bpm = (x) => Math.round(x);

export const META = {
  id: 'target-heart-rate-calculator',
  category: 'health-and-fitness',
  title: 'Target Heart Rate Calculator: Moderate and Vigorous Zones',
  short: 'Target heart rate',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find your maximum heart rate (220 - age or Tanaka) and target zones for moderate (50-70%) and vigorous (70-85%) exercise, plus Karvonen.',
  checked: '2026-12-31',
  sources: [
    { label: 'CDC: Target Heart Rate and Estimated Maximum Heart Rate (public-domain text as reproduced by SUNY/Lumen; the cdc.gov page no longer loads)', url: 'https://courses.lumenlearning.com/suny-monroecc-hed110/chapter/aerobic-muscle-strengthening-and-bone-strengthening-activity/' },
    { label: 'American Heart Association: Target Heart Rates Chart', url: 'https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates' },
    { label: 'Tanaka H, Monahan KD, Seals DR. Age-predicted maximal heart rate revisited. J Am Coll Cardiol 2001;37:153-156', url: 'https://webs.um.es/jlyuste/documts/tanaka.pdf' },
    { label: 'BC Medical Journal: Martti Karvonen and the heart rate reserve formula (Karvonen et al. 1957)', url: 'https://bcmj.org/node/747' },
    { label: 'CDC: How to measure physical activity intensity (talk test, 0-10 effort scale)', url: 'https://www.cdc.gov/physical-activity-basics/measuring/index.html' },
  ],
  assumptions: [
    'Both maximum heart rate formulas are population averages; your true maximum can be 10 or more beats a minute higher or lower.',
    'Zones are rounded to whole beats per minute, as in the AHA chart.',
    'The Karvonen version applies the same 50-70% and 70-85% bands to your heart rate reserve (maximum minus resting). Some guidance uses slightly lower reserve bands, such as 40-60% for moderate.',
    'Medicines such as beta blockers lower heart rate, so these zones may not apply; ask your doctor.',
  ],
  method: [
    'Maximum heart rate = 220 - age (CDC and AHA), or 208 - 0.7 x age (Tanaka et al. 2001).',
    'Moderate zone = 50% to 70% of maximum; vigorous zone = 70% to 85% of maximum.',
    'Karvonen: target = resting HR + (maximum - resting) x intensity, using the same percentages.',
  ],
  faq: [
    { q: 'Which maximum heart rate formula should I use?', a: '220 - age is the one the CDC and American Heart Association use and is easy to remember. Tanaka\'s 208 - 0.7 x age came from a 2001 study of healthy adults and gives a higher maximum than 220 - age for anyone over 40. Neither is exact for one person.' },
    { q: 'Do I need my resting heart rate?', a: 'No, but adding it gives the Karvonen zones, which allow for fitness: fitter people with a low resting heart rate get a wider working range. Measure it in the morning before you get up, counting your pulse for a full minute.' },
    { q: 'What if I cannot check my pulse during exercise?', a: 'The CDC suggests the talk test: during moderate activity you can talk, but not sing. It also rates effort on a 0 to 10 scale, where moderate is 5 or 6 and vigorous starts at 7 or 8.' },
    { q: 'Is it safe to exercise at my maximum heart rate?', a: 'The maximum is a ceiling, not a target. Most training sits in the moderate and vigorous zones. If you have heart disease, take heart medicines or have chest pain or dizziness, speak to a doctor first.' },
  ],
  guide: 'Your target heart rate is the range of beats per minute that shows you are working hard enough to benefit without overdoing it. It is worked out from your maximum heart rate. The CDC and the American Heart Association estimate the maximum as 220 minus your age, so a 50-year-old has an estimated maximum of 170 beats per minute (bpm). A 2001 study by Tanaka and colleagues found 208 minus 0.7 times age fits healthy adults better; it gives a higher maximum than 220 minus age for anyone over 40.\n\nModerate-intensity exercise, such as brisk walking, is about 50 to 70% of your maximum. For that 50-year-old, 170 x 0.50 = 85 bpm and 170 x 0.70 = 119 bpm. Vigorous exercise, such as running, is about 70 to 85%, or 119 to 145 bpm.\n\nIf you enter your resting heart rate, the calculator also uses the Karvonen method from 1957. It takes your heart rate reserve, the gap between your maximum and resting rates, and adds a share of it to your resting rate. This makes the zones more personal: two people of the same age but different fitness get different targets.\n\nAll of these are estimates for healthy adults. Medicines such as beta blockers and heart conditions change heart rate, and your real maximum may differ from the formula. This is general information, not medical advice.',
};

export const INPUTS = [
  { id: 'age', label: 'Age (years)', type: 'number', default: 40, min: 1, max: 120, step: 1, main: true },
  { id: 'formula', label: 'Maximum heart rate formula', type: 'select', default: 'cdc', options: [{ value: 'cdc', label: '220 - age (CDC, AHA)' }, { value: 'tanaka', label: '208 - 0.7 x age (Tanaka)' }] },
  { id: 'resting', label: 'Resting heart rate (bpm, optional)', type: 'number', default: 70, min: 25, max: 150, step: 1, blank: true, help: 'Adds the Karvonen zones.' },
];

const NOTE = 'General information, not medical advice. Maximum heart rate from 220 - age (CDC/AHA) or 208 - 0.7 x age (Tanaka); Karvonen uses heart rate reserve.';
const empty = (summary) => ({ headline: { label: 'Moderate zone', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });
const zone = (max, rest, lo, hi) => [bpm(rest + (max - rest) * lo), bpm(rest + (max - rest) * hi)];

export function calculate(v) {
  const age = num(v.age);
  if (!(age > 0)) return empty('Enter your age to see your target heart rate zones.');
  if (age > 120) return empty('Enter an age of 120 or less.');
  const tanaka = v.formula === 'tanaka';
  const cdcMax = 220 - age, tanMax = 208 - 0.7 * age;
  const max = tanaka ? tanMax : cdcMax;
  const notes = [NOTE];
  if (age < 18) notes.push('These formulas were developed for adults; children and teenagers have higher maximum heart rates that vary widely.');
  const mod = zone(max, 0, 0.5, 0.7), vig = zone(max, 0, 0.7, 0.85);
  const lines = [
    { id: 'max', label: `Maximum heart rate (${tanaka ? 'Tanaka' : '220 - age'})`, amount: bpm(max), kind: 'info', unit: 'bpm' },
    { id: 'moderate', label: 'Moderate zone (50-70%)', amount: 0, kind: 'info', text: `${mod[0]}–${mod[1]} bpm` },
    { id: 'vigorous', label: 'Vigorous zone (70-85%)', amount: 0, kind: 'info', text: `${vig[0]}–${vig[1]} bpm` },
    { id: 'other_max', label: `Maximum by ${tanaka ? '220 - age' : 'Tanaka (208 - 0.7 x age)'}`, amount: bpm(tanaka ? cdcMax : tanMax), kind: 'info', unit: 'bpm' },
  ];
  const rest = num(v.resting);
  let kar = null;
  if (rest > 0) {
    if (rest < 25 || rest >= max) notes.push('Your resting heart rate must be between 25 bpm and your maximum to use the Karvonen method, so it was left out.');
    else {
      kar = { mod: zone(max, rest, 0.5, 0.7), vig: zone(max, rest, 0.7, 0.85) };
      lines.push(
        { id: 'reserve', label: 'Heart rate reserve (max - resting)', amount: bpm(max - rest), kind: 'info', unit: 'bpm' },
        { id: 'k_moderate', label: 'Karvonen moderate (50-70% of reserve)', amount: 0, kind: 'info', text: `${kar.mod[0]}–${kar.mod[1]} bpm` },
        { id: 'k_vigorous', label: 'Karvonen vigorous (70-85% of reserve)', amount: 0, kind: 'info', text: `${kar.vig[0]}–${kar.vig[1]} bpm` },
      );
    }
  }
  const pcts = [50, 55, 60, 65, 70, 75, 80, 85];
  const columns = kar ? ['Intensity', '% of maximum', 'Karvonen'] : ['Intensity', '% of maximum'];
  const rows = pcts.map((p) => { const r = [`${p}%`, `${bpm(max * p / 100)} bpm`]; if (kar) r.push(`${bpm(rest + (max - rest) * p / 100)} bpm`); return r; });
  return {
    headline: { label: 'Moderate zone (50-70%)', amount: (mod[0] + mod[1]) / 2, display: { text: `${mod[0]}–${mod[1]} bpm` } },
    gross: null,
    lines,
    summary: `At ${age}, your estimated maximum heart rate is ${bpm(max)} bpm: aim for ${mod[0]}–${mod[1]} bpm for moderate exercise and ${vig[0]}–${vig[1]} bpm for vigorous exercise${kar ? ` (Karvonen: ${kar.mod[0]}–${kar.mod[1]} and ${kar.vig[0]}–${kar.vig[1]} bpm)` : ''}.`,
    notes,
    table: { title: 'Heart rate by intensity', columns, rows },
  };
}
