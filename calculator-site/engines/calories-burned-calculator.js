// Calories burned calculator: kcal = MET x body weight (kg) x time (hours), using MET values from the
// 2024 Adult Compendium of Physical Activities (1 MET is about 1.0 kcal per kg per hour). Pure ES module, no imports.

const LB = 0.45359237; // kg per pound (NIST)
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const f0 = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);
const f1 = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n);

// [value, code, MET, label] from pacompendium.com heading pages (opened 2026-12-31). est = marked as an estimated value.
export const ACTIVITIES = [
  ['walk-slow', '17152', 2.8, 'Walking, slow, 2.0-2.4 mph (3.2-3.9 km/h)'],
  ['walk-moderate', '17190', 3.8, 'Walking, moderate, 2.8-3.4 mph (4.5-5.5 km/h)'],
  ['walk-brisk', '17200', 4.8, 'Walking, brisk, 3.5-3.9 mph (5.6-6.3 km/h)'],
  ['walk-very-brisk', '17220', 5.5, 'Walking, very brisk, 4.0-4.4 mph (6.4-7.1 km/h)'],
  ['hiking', '17082', 5.3, 'Hiking, normal pace, no load'],
  ['stairs', '17131', 6.8, 'Stair climbing, general'],
  ['jogging', '12020', 7.5, 'Jogging, general'],
  ['run-5', '12030', 8.5, 'Running, 5 mph (12 min/mile, 8 km/h)'],
  ['run-6', '12050', 9.3, 'Running, 6 mph (10 min/mile, 9.7 km/h)'],
  ['run-7', '12070', 11.0, 'Running, 7 mph (8.5 min/mile, 11.3 km/h)'],
  ['run-8', '12090', 12.0, 'Running, 8 mph (7.5 min/mile, 12.9 km/h)'],
  ['run-10', '12120', 14.8, 'Running, 10 mph (6 min/mile, 16.1 km/h)'],
  ['cycle-leisure', '01010', 4.0, 'Cycling, leisure, under 10 mph (16 km/h)'],
  ['cycle-moderate', '01030', 8.0, 'Cycling, 12-13.9 mph (19-22 km/h), moderate'],
  ['cycle-fast', '01040', 10.0, 'Cycling, 14-15.9 mph (23-26 km/h), vigorous'],
  ['cycle-mountain', '01009', 8.5, 'Mountain biking, general', true],
  ['cycle-stationary', '01200', 6.8, 'Exercise bike, general'],
  ['aerobics', '02000', 7.3, 'Aerobics, general'],
  ['elliptical', '02048', 5.0, 'Elliptical trainer, moderate'],
  ['rowing', '02071', 5.0, 'Rowing machine, moderate (under 100 W)'],
  ['weights', '02054', 3.5, 'Weight training, 8-15 reps, several exercises'],
  ['weights-vigorous', '02050', 6.0, 'Weight lifting, power lifting or body building, vigorous'],
  ['circuit', '02040', 7.5, 'Circuit training, vigorous'],
  ['calisthenics', '02022', 3.8, 'Calisthenics (push-ups, sit-ups), moderate'],
  ['yoga', '02150', 2.3, 'Yoga, Hatha'],
  ['pilates', '02105', 2.8, 'Pilates, general'],
  ['rope', '02068', 11.0, 'Skipping rope, general'],
  ['swim-slow', '18240', 5.8, 'Swimming laps, freestyle, slow'],
  ['swim-fast', '18230', 9.8, 'Swimming laps, freestyle, fast'],
  ['swim-leisure', '18310', 6.0, 'Swimming, leisurely, not laps'],
  ['basketball', '15055', 7.5, 'Basketball, general'],
  ['soccer', '15610', 7.0, 'Soccer (football), casual'],
  ['tennis', '15675', 6.8, 'Tennis, general, moderate'],
  ['golf', '15265', 4.3, 'Golf, walking and carrying clubs'],
  ['volleyball', '15720', 3.0, 'Volleyball, non-competitive'],
  ['dance-ballroom', '03030', 5.5, 'Dancing, ballroom, fast'],
  ['dance-vigorous', '03031', 9.8, 'Dancing, nightclub or folk, vigorous'],
  ['cleaning', '05030', 3.3, 'House cleaning, general, moderate'],
  ['gardening', '08245', 3.8, 'Gardening, general, moderate'],
  ['mowing', '08120', 5.0, 'Mowing lawn, walking, power mower'],
  ['snow', '08195', 5.3, 'Shovelling snow by hand, moderate'],
];
const BY = Object.fromEntries(ACTIVITIES.map((a) => [a[0], a]));

export const META = {
  id: 'calories-burned-calculator',
  category: 'health-and-fitness',
  title: 'Calories Burned Calculator (MET Values, 2024 Compendium)',
  short: 'Calories burned',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Estimate calories burned walking, running, cycling, swimming, lifting and 35 other activities from your weight and time, using 2024 Compendium MET values.',
  checked: '2026-12-31',
  sources: [
    { label: '2024 Adult Compendium of Physical Activities: walking (heading 17)', url: 'https://pacompendium.com/walking/' },
    { label: '2024 Adult Compendium: running (12)', url: 'https://pacompendium.com/running/' },
    { label: '2024 Adult Compendium: bicycling (01)', url: 'https://pacompendium.com/bicycling' },
    { label: '2024 Adult Compendium: conditioning exercise (02)', url: 'https://pacompendium.com/conditioning-exercise' },
    { label: '2024 Adult Compendium: water activities (18)', url: 'https://pacompendium.com/water-activities' },
    { label: '2024 Adult Compendium: sports (15)', url: 'https://pacompendium.com/sports' },
    { label: '2024 Adult Compendium: dancing (03), home activities (05), lawn and garden (08)', url: 'https://pacompendium.com/adult-compendium/' },
    { label: 'Herrmann SD et al. 2024 Adult Compendium of Physical Activities, J Sport Health Sci (PMC10818145): 1 MET = 3.5 mL/kg/min, about 1.0 kcal/kg/h', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10818145/' },
    { label: 'Compendium: corrected METs (why individual results vary)', url: 'https://pacompendium.com/corrected-mets/' },
    { label: 'NIST Handbook 44 Appendix B: 1 lb = 0.45359237 kg', url: 'https://nist.gov/document/appendb-09-hb44-finalpdf' },
  ],
  assumptions: [
    'Uses standard Compendium METs, where 1 MET is a resting rate of 3.5 mL of oxygen per kg per minute, about 1.0 kcal per kg per hour.',
    'The result is gross calories, including what you would burn at rest anyway; the net figure (MET - 1) is shown too.',
    'Standard METs do not adjust for age, fitness or body composition. The Compendium notes they are a starting point, not a precise individual value; older adults have their own compendium.',
    'Mountain biking (code 01009) is marked by the Compendium as an estimated value.',
    'Time is capped at 24 hours.',
  ],
  method: [
    'Look up the MET value for the activity in the 2024 Adult Compendium (e.g., running at 6 mph = 9.3 METs).',
    'Calories = MET x weight in kg x time in hours.',
    'Net calories above rest = (MET - 1) x weight in kg x time in hours.',
  ],
  faq: [
    { q: 'What is a MET?', a: 'A MET (metabolic equivalent) compares an activity with sitting at rest. Resting is 1 MET; an activity of 6 METs uses about six times as much energy as resting. The Compendium lists values for hundreds of activities.' },
    { q: 'Why does my watch say something different?', a: 'Watches and machines use heart rate, speed and their own formulas, and both they and MET estimates can be off by 10-20% or more. Use either as a rough guide and compare like with like over time.' },
    { q: 'Do heavier people burn more calories?', a: 'Yes. For the same activity and time, calories rise in proportion to body weight, because moving a heavier body takes more energy.' },
    { q: 'Should I eat back the calories I burned?', a: 'Many people overestimate exercise calories. If you are trying to lose weight, count the net figure, not the gross one, and judge by your weight trend over a few weeks.' },
  ],
  guide: 'Every activity in the Compendium of Physical Activities has a MET value, short for metabolic equivalent of task. One MET is the energy you use sitting quietly, set at 3.5 millilitres of oxygen per kilogram per minute, which works out to roughly 1 calorie (kcal) per kilogram of body weight per hour. An activity rated 8 METs uses about eight times that.\n\nSo the calorie estimate is simple: MET x weight in kilograms x hours. A 70 kg person running at 6 mph (9.3 METs) for 30 minutes burns about 9.3 x 70 x 0.5 = 326 kcal. The same person walking briskly at 3.5 to 3.9 mph (4.8 METs) for an hour burns about 336 kcal.\n\nThis calculator uses the 2024 Adult Compendium, the third update of the list first published in 1993. The values are averages for adults. Your own figure depends on fitness, age, body composition and technique, so treat the result as an estimate. The Compendium team suggests "corrected METs" based on your own resting rate for individual exercise plans; the standard values are used here.\n\nThe result includes the calories you would have burned at rest anyway. The net line takes those out, which is the better figure if you are adding up exercise against a calorie goal. This is general information, not medical advice. If you have a heart condition or have not exercised for a long time, check with your doctor before starting vigorous activity.',
};

export const INPUTS = [
  { id: 'weight', label: 'Body weight (kg, or lb if imperial)', type: 'number', default: 70, min: 0, step: 0.1, main: true },
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (kg)' }, { value: 'imperial', label: 'Imperial (lb)' }] },
  { id: 'activity', label: 'Activity', type: 'select', default: 'walk-brisk', options: ACTIVITIES.map(([value, code, met, label]) => ({ value, label: `${label} (${met} METs)` })) },
  { id: 'minutes', label: 'Time (minutes)', type: 'number', default: 30, min: 0, step: 5, required: true },
];

const NOTE = 'General information, not medical advice. Calories = MET x weight in kg x hours, with MET values from the 2024 Adult Compendium of Physical Activities.';
const empty = (summary) => ({ headline: { label: 'Calories burned', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export function calculate(v) {
  const w = num(v.weight), mins0 = num(v.minutes);
  if (!(w > 0)) return empty('Enter your body weight to estimate calories burned.');
  if (!(mins0 > 0)) return empty('Enter how many minutes you were active.');
  const kg = v.units === 'imperial' ? w * LB : w;
  if (kg > 650) return empty('That weight looks too large. Check the number and the units.');
  const notes = [NOTE];
  let mins = mins0;
  if (mins > 1440) { mins = 1440; notes.push('Time is capped at 24 hours (1,440 minutes).'); }
  const a = BY[v.activity] || BY['walk-brisk'];
  const [, code, met, label, est] = a;
  const h = mins / 60;
  const kcal = met * kg * h, net = (met - 1) * kg * h, perMin = met * kg / 60;
  if (est) notes.push(`The Compendium marks code ${code} as an estimated MET value.`);
  const rows = [15, 30, 45, 60, 90, 120].map((m) => [`${m} min`, `${f0(met * kg * m / 60)} kcal`, `${f0((met - 1) * kg * m / 60)} kcal`]);
  return {
    headline: { label: 'Calories burned', amount: kcal, display: { amount: kcal, unit: 'kcal', digits: 0 } },
    gross: null,
    lines: [
      { id: 'met', label: `MET value (Compendium code ${code})`, amount: met, kind: 'info', unit: 'METs' },
      { id: 'net', label: 'Net, above resting (MET - 1)', amount: net, kind: 'info', unit: 'kcal' },
      { id: 'per_min', label: 'Per minute', amount: perMin, kind: 'info', unit: 'kcal' },
      { id: 'per_hour', label: 'Per hour', amount: perMin * 60, kind: 'info', unit: 'kcal' },
      { id: 'kg', label: 'Weight used', amount: kg, kind: 'info', unit: 'kg' },
    ],
    summary: `${label} for ${f1(mins)} minutes at ${f1(kg)} kg burns about ${f0(kcal)} kcal (${met} METs), or ${f0(net)} kcal above resting.`,
    notes,
    table: { title: `${label}: calories by time`, columns: ['Time', 'Calories', 'Net of resting'], rows },
  };
}
