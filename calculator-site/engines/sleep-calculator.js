// Sleep calculator: bedtimes for a wake-up time, or wake-up times for a bedtime, counting whole sleep cycles of
// about 90 minutes plus the time it takes to fall asleep (default 15 minutes). Pure ES module, no imports.

const CYCLE = 90; // minutes; NHLBI gives 80-100 minutes per cycle
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));

export function parseTime(s) {
  const m = /^\s*(\d{1,2}):(\d{2})\s*$/.exec(String(s ?? ''));
  if (!m) return NaN;
  const h = Number(m[1]), mi = Number(m[2]);
  if (h > 23 || mi > 59) return NaN;
  return h * 60 + mi;
}
export function fmt(min) {
  const t = ((Math.round(min) % 1440) + 1440) % 1440;
  const h = Math.floor(t / 60), m = t % 60, mm = String(m).padStart(2, '0');
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h).padStart(2, '0')}:${mm} (${h12}:${mm} ${h < 12 ? 'am' : 'pm'})`;
}
const dur = (min) => { const h = Math.floor(min / 60), m = min % 60; return m ? `${h} h ${m} min` : `${h} h`; };

export const META = {
  id: 'sleep-calculator',
  category: 'health-and-fitness',
  title: 'Sleep Calculator: Best Bedtime or Wake-Up Time',
  short: 'Sleep',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find when to go to bed for your wake-up time, or when to wake up for your bedtime, using 90-minute sleep cycles and about 15 minutes to fall asleep.',
  checked: '2026-12-31',
  sources: [
    { label: 'CDC: About Sleep (adults 18-60 need 7 or more hours; 61-64 7-9 hours; 65+ 7-8 hours)', url: 'https://www.cdc.gov/sleep/about/index.html' },
    { label: 'Watson NF et al. Recommended Amount of Sleep for a Healthy Adult, AASM/SRS consensus, Sleep 2015 (PMC4434546)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4434546/' },
    { label: 'NHLBI (NIH): How Sleep Works, a cycle starts over every 80 to 100 minutes, four to six cycles a night', url: 'https://www.nhlbi.nih.gov/health/sleep/stages-of-sleep' },
    { label: 'NINDS (NIH): Brain Basics, Understanding Sleep (REM first occurs about 90 minutes after falling asleep)', url: 'https://www.ninds.nih.gov/Disorders/Patient-Caregiver-Education/Understanding-Sleep' },
    { label: 'Cleveland Clinic: most people need about 10 to 20 minutes to fall asleep', url: 'https://health.clevelandclinic.org/how-long-does-it-take-to-fall-asleep' },
  ],
  assumptions: [
    'Each sleep cycle is taken as 90 minutes, the middle of the 80-100 minutes NHLBI gives; real cycles vary from person to person and through the night.',
    'Falling asleep is taken to take 15 minutes unless you change it, the middle of the usual 10-20 minutes.',
    'Times are shown in 24-hour and 12-hour form and wrap past midnight.',
    'Waking at the end of a cycle may help you feel less groggy, but there is little firm evidence for exact timing; getting enough total sleep matters most.',
  ],
  method: [
    'Bedtime = wake-up time - time to fall asleep - number of cycles x 90 minutes.',
    'Wake-up time = bedtime + time to fall asleep + number of cycles x 90 minutes.',
    'Five cycles (7.5 hours) is the fewest that meets the 7 or more hours adults need; six cycles is 9 hours.',
  ],
  faq: [
    { q: 'How much sleep do adults need?', a: 'The CDC and the American Academy of Sleep Medicine say adults aged 18 to 60 need 7 or more hours a night. The CDC gives 7 to 9 hours for ages 61 to 64 and 7 to 8 hours from 65.' },
    { q: 'Why 90-minute cycles?', a: 'During the night you move through light, deep and REM sleep in cycles. NHLBI says each cycle lasts about 80 to 100 minutes and there are usually four to six a night, so 90 minutes is a common middle value.' },
    { q: 'What if I take longer to fall asleep?', a: 'Change the time to fall asleep box. If it often takes you more than about 30 minutes, or you wake tired despite enough time in bed, talk to a doctor; it can be a sign of insomnia or another sleep problem.' },
    { q: 'Is 6 hours of sleep enough?', a: 'For most adults, no. Four cycles is 6 hours, below the 7 hours the CDC and sleep experts recommend. Regularly sleeping less is linked with poorer health.' },
  ],
  guide: 'Sleep comes in cycles. Through the night you pass from light sleep into deep sleep and then REM (dreaming) sleep, and then start again. The National Heart, Lung, and Blood Institute says each cycle lasts about 80 to 100 minutes and most people have four to six a night. This calculator uses 90 minutes per cycle, plus 15 minutes to fall asleep, which you can change.\n\nIf you know when you need to get up, choose wake-up time and enter it. The calculator counts back whole cycles to give bedtimes. For a 7:00 am alarm, going to bed at 11:15 pm gives five cycles (7.5 hours of sleep) and 9:45 pm gives six (9 hours). If you know when you are going to bed, choose bedtime and it counts forward to wake-up times instead.\n\nThe total matters more than the exact minute. The CDC and the American Academy of Sleep Medicine say adults need at least 7 hours a night; that means five or six cycles. Three or four cycles (4.5 or 6 hours) fall short and are shown only as a fallback for an unusually short night.\n\nKeeping the same bedtime and wake-up time every day, including weekends, helps your body clock. This is general information, not medical advice. If you snore loudly, often wake unrefreshed or struggle to sleep, speak to a doctor.',
};

export const INPUTS = [
  { id: 'time', label: 'Time', type: 'time', default: '07:00', main: true },
  { id: 'mode', label: 'This time is my', type: 'select', default: 'wake', options: [{ value: 'wake', label: 'Wake-up time (show bedtimes)' }, { value: 'bed', label: 'Bedtime (show wake-up times)' }] },
  { id: 'latency', label: 'Minutes to fall asleep', type: 'number', default: 15, min: 0, max: 120, step: 1, help: 'Most people take about 10 to 20 minutes.' },
];

const NOTE = 'General information, not medical advice. Uses 90-minute sleep cycles plus the time to fall asleep; adults need 7 or more hours (CDC, AASM).';
const empty = (summary) => ({ headline: { label: 'Best bedtime', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export function calculate(v) {
  const t = parseTime(v.time);
  const bed = v.mode === 'bed';
  if (!Number.isFinite(t)) return empty(bed ? 'Enter the time you go to bed.' : 'Enter the time you want to wake up.');
  let lat = num(v.latency);
  const notes = [NOTE];
  if (!Number.isFinite(lat) || lat < 0) lat = 15;
  if (lat > 120) { lat = 120; notes.push('Time to fall asleep is capped at 120 minutes.'); }
  const at = (n) => (bed ? t + lat + n * CYCLE : t - lat - n * CYCLE);
  const cyc = [6, 5, 4, 3];
  const lines = cyc.map((n) => ({ id: `c${n}`, label: `${n} cycles (${dur(n * CYCLE)} sleep)${n < 5 ? ', under 7 hours' : ''}`, amount: 0, kind: 'info', text: fmt(at(n)) }));
  const rows = [1, 2, 3, 4, 5, 6].map((n) => [String(n), dur(n * CYCLE), fmt(at(n)), n >= 5 ? 'Yes' : 'No']);
  const best = fmt(at(5)), alt = fmt(at(6));
  const when = fmt(t);
  return {
    headline: bed ? { label: 'Wake up at (5 cycles, 7.5 h)', amount: 0, display: { text: best } } : { label: 'Go to bed at (5 cycles, 7.5 h)', amount: 0, display: { text: best } },
    gross: null,
    lines: [...lines, { id: 'latency', label: 'Time to fall asleep used', amount: lat, kind: 'info', unit: 'min' }],
    summary: bed
      ? `Going to bed at ${when}, wake up at ${best} for five full cycles (7.5 hours) or ${alt} for six (9 hours), allowing ${lat} minutes to fall asleep.`
      : `To wake up at ${when}, go to bed at ${best} for five full cycles (7.5 hours) or ${alt} for six (9 hours), allowing ${lat} minutes to fall asleep.`,
    notes,
    table: { title: bed ? 'Wake-up times by number of cycles' : 'Bedtimes by number of cycles', columns: ['Cycles', 'Sleep', bed ? 'Wake up at' : 'Go to bed at', '7+ hours?'], rows },
  };
}
