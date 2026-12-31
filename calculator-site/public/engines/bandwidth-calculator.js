// Bandwidth calculator: download or upload time from file size and speed, the speed needed to move a file in a given time,
// and monthly website bandwidth from page views and page size. Decimal (SI) units by default, binary (IEC) sizes on request.
// Pure ES module, no imports.

const SIZE = { B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 2 ** 10, MiB: 2 ** 20, GiB: 2 ** 30, TiB: 2 ** 40, Mbit: 1e6 / 8, Gbit: 1e9 / 8 }; // bytes
const SIZE_LABEL = { B: 'Bytes (B)', KB: 'Kilobytes (KB, 1,000 B)', MB: 'Megabytes (MB, 10^6 B)', GB: 'Gigabytes (GB, 10^9 B)', TB: 'Terabytes (TB, 10^12 B)', KiB: 'Kibibytes (KiB, 1,024 B)', MiB: 'Mebibytes (MiB, 2^20 B)', GiB: 'Gibibytes (GiB, 2^30 B)', TiB: 'Tebibytes (TiB, 2^40 B)', Mbit: 'Megabits (Mb)', Gbit: 'Gigabits (Gb)' };
const SPEED = { bps: 1, kbps: 1e3, Mbps: 1e6, Gbps: 1e9, Bps: 8, kBps: 8e3, MBps: 8e6, GBps: 8e9 }; // bits per second
const SPEED_LABEL = { bps: 'bit/s', kbps: 'kbit/s (kbps)', Mbps: 'Mbit/s (Mbps)', Gbps: 'Gbit/s (Gbps)', Bps: 'byte/s (B/s)', kBps: 'kilobyte/s (kB/s)', MBps: 'megabyte/s (MB/s)', GBps: 'gigabyte/s (GB/s)' };
const DAYS_PER_MONTH = 30;

const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const nz = (x) => (Number.isFinite(num(x)) ? num(x) : 0);
const fm = (n, d = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);
export function duration(sec) {
  if (!Number.isFinite(sec)) return '–';
  if (sec < 1) return `${fm(sec, 3)} seconds`;
  let t = Math.round(sec);
  const d = Math.floor(t / 86400); t -= d * 86400;
  const h = Math.floor(t / 3600); t -= h * 3600;
  const m = Math.floor(t / 60); const s = t - m * 60;
  const parts = [];
  if (d) parts.push(`${d} ${d === 1 ? 'day' : 'days'}`);
  if (h) parts.push(`${h} h`);
  if (m) parts.push(`${m} min`);
  if (s || !parts.length) parts.push(`${s} s`);
  return parts.join(' ');
}
const bestBytes = (b) => { const u = [['TB', 1e12], ['GB', 1e9], ['MB', 1e6], ['KB', 1e3]].find(([, x]) => b >= x) || ['B', 1]; return `${fm(b / u[1], 2)} ${u[0]}`; };
const bestBits = (bps) => { const u = [['Gbps', 1e9], ['Mbps', 1e6], ['kbps', 1e3]].find(([, x]) => bps >= x) || ['bit/s', 1]; return `${fm(bps / u[1], 2)} ${u[0]}`; };

export const META = {
  id: 'bandwidth-calculator',
  category: 'science-and-tech',
  title: 'Bandwidth Calculator: Download Time, Speed Needed, Website Bandwidth',
  short: 'Bandwidth',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out download or upload time from file size and speed, the speed you need for a deadline, or monthly website bandwidth from page views.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST: Prefixes for binary multiples (1 MB = 1,000,000 bytes; 1 MiB = 1,048,576 bytes; 1 byte = 8 bits)', url: 'https://physics.nist.gov/cuu/Units/binary.html' },
    { label: 'Omni Calculator: Bandwidth (10 Mbps = 1.25 MB/s; 100 Mbps = 12.5 MB/s)', url: 'https://www.omnicalculator.com/other/bandwidth' },
    { label: 'GIGACalculator: Download time calculator (table of download times, binary sizes)', url: 'https://www.gigacalculator.com/calculators/download-time-calculator.php' },
  ],
  assumptions: [
    'Speeds are in bits per second with decimal prefixes (1 Mbps = 1,000,000 bit/s); 1 byte = 8 bits.',
    'File sizes use decimal units (1 GB = 1,000,000,000 bytes) unless you pick a binary unit such as GiB (1,073,741,824 bytes), which Windows often labels GB.',
    'Times assume the full speed is used all the time. Real transfers are usually slower because of protocol overhead, Wi-Fi, server limits and other traffic.',
    'Website bandwidth assumes a 30-day month and spreads the traffic evenly; the safety factor allows for peaks.',
  ],
  method: [
    'Time in seconds = file size in bytes x 8 / speed in bits per second.',
    'Speed needed = file size in bytes x 8 / time in seconds.',
    'Monthly website data = page views per month x average page size x safety factor; average bandwidth = monthly data x 8 / (30 x 86,400 seconds).',
  ],
  faq: [
    { q: 'How long does a 1 GB file take at 100 Mbps?', a: 'One gigabyte is 8,000 megabits, so 8,000 / 100 = 80 seconds at full speed. If the file is 1 GiB (as Windows shows sizes) it is about 85.9 seconds.' },
    { q: 'What is the difference between Mbps and MB/s?', a: 'Mbps is megabits per second; MB/s is megabytes per second. A byte is 8 bits, so 100 Mbps is 12.5 MB/s.' },
    { q: 'Why does my download take longer than the calculator says?', a: 'Advertised speeds are the most your connection can carry. Protocol overhead, Wi-Fi, a busy server or other devices on the network all reduce what you actually get, often by 10% or more.' },
  ],
  guide: 'Internet speeds are almost always quoted in bits per second, while file sizes are shown in bytes. A byte is 8 bits, so a 100 Mbps connection moves at most 12.5 megabytes each second. To find how long a download or upload takes, turn the file size into bits and divide by the speed: a 1 GB file is 8,000 megabits, which takes 80 seconds at 100 Mbps.\n\nWatch the prefixes. Network speeds and most storage makers use decimal prefixes, where a kilo is 1,000, a mega 1,000,000 and a giga 1,000,000,000. Some operating systems show file sizes in binary units, where a "GB" is really a gibibyte of 1,073,741,824 bytes, about 7% more. Pick KiB, MiB, GiB or TiB if your size came from such a system.\n\nThe calculator can also work backwards: enter a file size and the time you have, and it shows the speed you need. For a website, enter your monthly page views and the average page size to estimate how much data you serve each month and the average bandwidth that takes. Add a safety factor of 1.5 to 2 to allow for busy hours, bots and larger pages.\n\nThe answers are best-case figures at the full stated speed. Real downloads are usually somewhat slower because of protocol overhead, Wi-Fi conditions and other traffic on the line.',
};

export const INPUTS = [
  { id: 'mode', label: 'Work out', type: 'select', default: 'time', main: true, options: [{ value: 'time', label: 'Download or upload time' }, { value: 'speed', label: 'Speed needed for a size and time' }, { value: 'website', label: 'Monthly website bandwidth' }] },
  { id: 'size', label: 'File size', type: 'number', default: 2, min: 0, step: 0.1, blank: true },
  { id: 'sizeUnit', label: 'File size unit', type: 'select', default: 'GB', options: Object.entries(SIZE_LABEL).map(([value, label]) => ({ value, label })) },
  { id: 'speed', label: 'Connection speed (for time)', type: 'number', default: 100, min: 0, step: 1, blank: true },
  { id: 'speedUnit', label: 'Speed unit', type: 'select', default: 'Mbps', options: Object.entries(SPEED_LABEL).map(([value, label]) => ({ value, label })) },
  { id: 'hours', label: 'Time available: hours (for speed)', type: 'number', default: 0, min: 0, step: 1, blank: true },
  { id: 'minutes', label: 'Time available: minutes', type: 'number', default: 10, min: 0, step: 1, blank: true },
  { id: 'seconds', label: 'Time available: seconds', type: 'number', default: 0, min: 0, step: 1, blank: true },
  { id: 'views', label: 'Page views per month (for website)', type: 'number', default: 100000, min: 0, step: 1000, blank: true },
  { id: 'pageSize', label: 'Average page size (for website)', type: 'number', default: 2, min: 0, step: 0.1, blank: true },
  { id: 'pageUnit', label: 'Page size unit', type: 'select', default: 'MB', options: [{ value: 'KB', label: 'KB' }, { value: 'MB', label: 'MB' }] },
  { id: 'factor', label: 'Safety factor (website)', type: 'number', default: 1, min: 1, max: 10, step: 0.1, advanced: true, help: '1 = no allowance; 1.5 to 2 allows for peaks.' },
];

const empty = (summary, label) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const mode = ['time', 'speed', 'website'].includes(v.mode) ? v.mode : 'time';
  const notes = [];
  if (mode === 'website') {
    const views = num(v.views), ps = num(v.pageSize);
    const factor = Number.isFinite(num(v.factor)) && num(v.factor) >= 1 ? Math.min(10, num(v.factor)) : 1;
    if (!Number.isFinite(views)) return empty('Enter your page views per month.', 'Monthly data');
    if (!Number.isFinite(ps)) return empty('Enter the average page size.', 'Monthly data');
    if (views < 0 || ps < 0) return empty('Page views and page size cannot be negative.', 'Monthly data');
    if (views > 1e13 || ps > 1e6) return empty('Those numbers are too large. Check them.', 'Monthly data');
    const bytes = views * ps * (v.pageUnit === 'KB' ? 1e3 : 1e6) * factor;
    const avgBps = bytes * 8 / (DAYS_PER_MONTH * 86400);
    const gb = bytes / 1e9;
    return {
      headline: { label: 'Monthly data', amount: gb, display: { amount: gb, unit: 'GB', digits: 2 } },
      gross: null,
      lines: [
        { id: 'month_gb', label: 'Data per month', amount: gb, kind: 'info', unit: 'GB' },
        { id: 'month_tb', label: 'Data per month', amount: bytes / 1e12, kind: 'info', unit: 'TB' },
        { id: 'day_gb', label: 'Data per day', amount: gb / DAYS_PER_MONTH, kind: 'info', unit: 'GB' },
        { id: 'avg_mbps', label: 'Average bandwidth', amount: avgBps / 1e6, kind: 'info', unit: 'Mbps' },
        { id: 'factor', label: 'Safety factor used', amount: factor, kind: 'info', unit: 'x' },
      ],
      summary: `${fm(views, 0)} page views a month at ${fm(ps, 2)} ${v.pageUnit === 'KB' ? 'KB' : 'MB'}${factor !== 1 ? ` with a ${fm(factor, 2)}x safety factor` : ''} is about ${bestBytes(bytes)} a month, an average of ${bestBits(avgBps)}.`,
      notes: ['Traffic is rarely even: busy hours can need several times the average bandwidth.'],
    };
  }
  const size = num(v.size);
  const unit = SIZE[v.sizeUnit] ? v.sizeUnit : 'GB';
  const label = mode === 'time' ? 'Transfer time' : 'Speed needed';
  if (!Number.isFinite(size)) return empty('Enter the file size.', label);
  if (size < 0) return empty('File size cannot be negative.', label);
  if (size > 1e18) return empty('That file size is too large. Check the number.', label);
  const bytes = size * SIZE[unit], bits = bytes * 8;
  if (mode === 'time') {
    const sp = num(v.speed); const sUnit = SPEED[v.speedUnit] ? v.speedUnit : 'Mbps';
    if (!Number.isFinite(sp) || sp <= 0) return empty('Enter the connection speed (more than 0).', label);
    if (sp > 1e15) return empty('That speed is too large. Check the number.', label);
    const bps = sp * SPEED[sUnit];
    const sec = bits / bps;
    const rows = [10, 25, 50, 100, 300, 1000].map((m) => [`${fm(m, 0)} Mbps`, duration(bits / (m * 1e6))]);
    if (unit.endsWith('iB')) notes.push(`${fm(size, 3)} ${unit} is ${fm(bytes, 0)} bytes (binary units).`);
    return {
      headline: { label, amount: sec, display: { text: duration(sec) } },
      gross: null,
      lines: [
        { id: 'seconds', label: 'Time in seconds', amount: sec, kind: 'info', unit: 's' },
        { id: 'minutes', label: 'Time in minutes', amount: sec / 60, kind: 'info', unit: 'min' },
        { id: 'hours', label: 'Time in hours', amount: sec / 3600, kind: 'info', unit: 'h' },
        { id: 'bytes_per_s', label: 'Speed in megabytes per second', amount: bps / 8e6, kind: 'info', unit: 'MB/s' },
        { id: 'bits', label: 'File size in megabits', amount: bits / 1e6, kind: 'info', unit: 'Mb' },
      ],
      summary: `${fm(size, 3)} ${unit} at ${fm(sp, 3)} ${SPEED_LABEL[sUnit].replace(/ \(.*\)$/, '')} takes ${duration(sec)} at full speed.`,
      notes: [...notes, 'Real transfers are usually somewhat slower than the full line speed.'],
      table: { title: `Time for ${fm(size, 3)} ${unit} at common speeds`, columns: ['Speed', 'Time'], rows },
    };
  }
  const sec = nz(v.hours) * 3600 + nz(v.minutes) * 60 + nz(v.seconds);
  if (nz(v.hours) < 0 || nz(v.minutes) < 0 || nz(v.seconds) < 0) return empty('Times cannot be negative.', label);
  if (!(sec > 0)) return empty('Enter the time available (hours, minutes, seconds).', label);
  const bps = bits / sec;
  return {
    headline: { label, amount: bps / 1e6, display: { amount: bps / 1e6, unit: 'Mbps', digits: 2 } },
    gross: null,
    lines: [
      { id: 'mbps', label: 'Speed needed', amount: bps / 1e6, kind: 'info', unit: 'Mbps' },
      { id: 'gbps', label: 'Speed needed', amount: bps / 1e9, kind: 'info', unit: 'Gbps' },
      { id: 'mBps', label: 'Speed needed', amount: bps / 8e6, kind: 'info', unit: 'MB/s' },
      { id: 'seconds', label: 'Time available', amount: sec, kind: 'info', unit: 's' },
    ],
    summary: `To move ${fm(size, 3)} ${unit} in ${duration(sec)} you need at least ${bestBits(bps)} (${fm(bps / 8e6, 2)} MB/s).`,
    notes: ['Allow some margin: real connections rarely run at their full rated speed.'],
  };
}
