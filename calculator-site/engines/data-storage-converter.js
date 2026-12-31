// Data storage converter: bits, bytes, SI decimal units (KB, MB, GB, TB, PB = powers of 1000) and IEC binary units
// (KiB, MiB, GiB, TiB = powers of 1024), with why a 1 TB drive shows as about 931 "GB" (GiB). NIST prefixes for binary
// multiples. Pure ES module, no imports.

// ---- shared helpers (copied into each converter; engines may not import each other's private code) ----
const SIGS = ['4', '6', '8', '10', '12', '15'];
const SIG_OPTS = SIGS.map((s) => ({ value: s, label: `${s} significant figures` }));
const sigOf = (s) => (SIGS.includes(String(s)) ? Number(s) : 8);
// Read a number box: '' / null / non-numbers give NaN (so "missing" can be told apart from 0).
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s]/g, '');
  return s ? Number(s) : NaN;
};
// Format to `sig` significant figures with no float noise; very large or tiny values in "× 10^n" form.
function fmt(x, sig = 8) {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-6) {
    const [m, e] = x.toExponential(sig - 1).split('e');
    const mm = m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m;
    return `${mm} × 10^${Number(e)}`;
  }
  const r = Number(x.toPrecision(sig));
  const dec = Math.max(0, sig - 1 - Math.floor(Math.log10(Math.abs(r))));
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: Math.min(dec, 20) }).format(r);
}
const missing = (label, summary) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const cap0 = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Bytes per unit. 1 byte = 8 bits. SI: k = 10^3, M = 10^6, G = 10^9, T = 10^12, P = 10^15.
// IEC binary: Ki = 2^10, Mi = 2^20, Gi = 2^30, Ti = 2^40. All exact.
const UNITS0 = [
  { value: 'bit', name: 'bits', sym: 'bits', f: 1 / 8, si: null },
  { value: 'B', name: 'bytes', sym: 'bytes', f: 1, si: null },
  { value: 'KB', name: 'kilobytes', sym: 'KB', f: 1e3, si: true },
  { value: 'MB', name: 'megabytes', sym: 'MB', f: 1e6, si: true },
  { value: 'GB', name: 'gigabytes', sym: 'GB', f: 1e9, si: true },
  { value: 'TB', name: 'terabytes', sym: 'TB', f: 1e12, si: true },
  { value: 'PB', name: 'petabytes', sym: 'PB', f: 1e15, si: true },
  { value: 'KiB', name: 'kibibytes', sym: 'KiB', f: 1024, si: false },
  { value: 'MiB', name: 'mebibytes', sym: 'MiB', f: 1048576, si: false },
  { value: 'GiB', name: 'gibibytes', sym: 'GiB', f: 1073741824, si: false },
  { value: 'TiB', name: 'tebibytes', sym: 'TiB', f: 1099511627776, si: false },
];
const DEF_FROM = 'TB', DEF_TO = 'GiB', KIND = 'amount of data', ALLOW_NEG = false;
const extraNotes = (from, to, x, y, sig) => {
  const out = [];
  if ((from.si === true && to.si === false) || (from.si === false && to.si === true)) {
    out.push(`Drive makers use decimal units (1 TB = 1,000,000,000,000 bytes), while Windows and some other software divide by 1,024 at each step and still write "GB". So a 1 TB drive shows as about 931 "GB", which is really 931 GiB: no space is missing.`);
  }
  if (from.value === 'bit' || to.value === 'bit') out.push('A byte is 8 bits. Internet speeds are quoted in bits per second (Mbit/s), file sizes in bytes, so a 100 Mbit/s line moves at most 12.5 MB a second.');
  return out;
};

export const META = {
  id: 'data-storage-converter',
  category: 'conversions',
  title: 'Data Storage Converter (Bytes, KB, MB, GB, TB, KiB, MiB, GiB)',
  short: 'Data storage converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert bits, bytes, KB, MB, GB, TB, PB and KiB, MiB, GiB, TiB, and see why a 1 TB drive shows as 931 GB on a computer.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST: Prefixes for binary multiples (kibi, mebi, gibi, tebi, pebi; 1 byte = 8 bits; 1 GB = 10^9 B vs 1 GiB = 2^30 B)', url: 'https://www.physics.nist.gov/cgi-bin/cuu/Info/Units/binary.html' },
    { label: 'NIST SP 811 Chapter 4: The SI prefixes (kilo 10^3, mega 10^6, giga 10^9, tera 10^12, peta 10^15)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes' },
    { label: 'Seagate support: why a drive reports less capacity than its label (1 TB shows as 931 GB, 500 GB as 465 GB in Windows)', url: 'https://www.seagate.com/support/kb/lacie/why-does-my-hard-drive-report-less-capacity-than-indicated-on-the-drives-label-172191en/' },
  ],
  assumptions: [
    'KB, MB, GB, TB and PB are decimal (SI) units: each step is 1,000 times the last, as drive and memory-card makers use them.',
    'KiB, MiB, GiB and TiB are binary (IEC) units: each step is 1,024 times the last.',
    'A byte is 8 bits.',
    'Results are rounded to the significant figures you choose (8 by default); the factors themselves are exact.',
  ],
  method: [
    'Your value is turned into bytes by multiplying by the bytes in one "from" unit (for example 10^12 for TB or 2^30 for GiB).',
    'The bytes are then divided by the bytes in one "to" unit.',
    'Bits are bytes times 8.',
  ],
  faq: [
    { q: 'Why does my 1 TB drive show only 931 GB?', a: 'The drive holds 1,000,000,000,000 bytes. Windows divides that by 1,073,741,824 (2^30) and labels the answer GB, giving 931. It is the same space measured in gibibytes.' },
    { q: 'Is a kilobyte 1,000 or 1,024 bytes?', a: 'Officially 1,000 bytes. 1,024 bytes is a kibibyte (KiB). Older software and some operating systems still use KB to mean 1,024 bytes.' },
    { q: 'How many bits are in a byte?', a: '8 bits. Network speeds are in bits, so divide by 8 to get bytes per second.' },
    { q: 'How many MB are in a GB?', a: '1,000 MB in a GB (decimal), or 1,024 MiB in a GiB (binary).' },
  ],
  guide: 'Type an amount of data, choose the unit it is in and the unit you want. The answer is at the top and the same amount is listed in bits, bytes and every decimal and binary unit below.\n\nThere are two families of units. The decimal ones, kilobyte (KB), megabyte (MB), gigabyte (GB), terabyte (TB) and petabyte (PB), use the ordinary metric prefixes, so each is 1,000 times the one before. Storage makers label hard drives, SSDs, USB sticks and memory cards this way. The binary ones, kibibyte (KiB), mebibyte (MiB), gibibyte (GiB) and tebibyte (TiB), were defined by the International Electrotechnical Commission in 1998 and step up by 1,024, which suits how computer memory is addressed.\n\nThe mix-up between them explains the most common storage question. A 1 TB drive holds exactly 1,000,000,000,000 bytes. Windows measures in binary steps but still writes GB, so it divides by 1,073,741,824 and shows about 931 GB. Nothing is lost; it is the same space in a different unit, 931 GiB. The gap grows with size: about 2.3% at the kilobyte level, 7% at the gigabyte level and 9% at the terabyte level. Formatting and system files then use a little more space on top.\n\nA byte is 8 bits. Internet and network speeds are given in bits per second, so a 100 Mbit/s connection moves at most 12.5 megabytes each second.',
};

export const INPUTS = [
  { id: 'value', label: 'Amount of data', type: 'number', default: 1, step: 'any', min: 0, main: true, allowZero: true },
  { id: 'from', label: 'From', type: 'select', default: DEF_FROM, options: UNITS0.map((u) => ({ value: u.value, label: u.sym === u.name ? cap0(u.name) : `${cap0(u.name)} (${u.sym})` })) },
  { id: 'to', label: 'To', type: 'select', default: DEF_TO, options: UNITS0.map((u) => ({ value: u.value, label: u.sym === u.name ? cap0(u.name) : `${cap0(u.name)} (${u.sym})` })) },
  { id: 'sig', label: 'Precision', type: 'select', default: '8', options: SIG_OPTS, advanced: true },
];

// ---- linear conversion: value in base unit = value x f ----
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export function calculate(v) {
  const UNITS = typeof unitsFor === 'function' ? unitsFor(v) : UNITS0;
  const BY = Object.fromEntries(UNITS.map((u) => [u.value, u]));
  const sig = sigOf(v.sig);
  const from = BY[v.from] || BY[DEF_FROM];
  const to = BY[v.to] || BY[DEF_TO];
  const head = `${cap(from.name)} to ${to.name}`;
  const x = readNum(v.value);
  if (!Number.isFinite(x)) return missing(head, `Enter the ${KIND} to convert from ${from.name} to ${to.name}.`);
  if (x < 0 && !ALLOW_NEG) return missing(head, `Enter a ${KIND} of 0 or more; a negative ${KIND} has no meaning here.`);
  const base = x * from.f;
  const conv = (u) => (u === from ? x : base / u.f);
  const tidy = (n) => (Number.isFinite(n) ? Number(n.toPrecision(15)) : 0);
  const y = conv(to);
  if (!Number.isFinite(base) || !Number.isFinite(y)) return missing(head, 'That number is too large to convert. Try a smaller value or a bigger unit.');
  const show = (n, u) => (Number.isFinite(n) ? `${fmt(n, sig)} ${u.sym}` : 'too large to show');
  const lines = UNITS.filter((u) => u !== from).map((u) => { const n = conv(u); return { id: u.value, label: cap(u.name), amount: tidy(n), kind: 'info', text: show(n, u) }; });
  const notes = [];
  if (from !== to) notes.push(`1 ${from.sym} = ${fmt(from.f / to.f, 12)} ${to.sym}, and 1 ${to.sym} = ${fmt(to.f / from.f, 12)} ${from.sym}.`);
  for (const u of from === to ? [from] : [from, to]) if (u.note) notes.push(u.note);
  if (typeof extraNotes === 'function') notes.push(...extraNotes(from, to, x, y, sig));
  return {
    headline: { label: head, amount: tidy(y), display: { text: show(y, to) } },
    gross: null,
    lines,
    summary: `${fmt(x, sig)} ${from.sym} = ${show(y, to)}.`,
    notes,
  };
}
