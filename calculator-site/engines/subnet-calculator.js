// IPv4 subnet calculator: from an address with a CIDR prefix or a subnet mask (e.g. 192.168.1.10/24 or
// 10.0.0.5 255.255.255.0), find the network, broadcast, first and last host, usable hosts, wildcard mask, binary,
// address class (RFC 791), and whether it is private (RFC 1918) or another special-use block (RFC 6890).
// /31 follows RFC 3021 (two usable host addresses, no broadcast); /32 is a single host. Pure ES module, no imports.

const SPECIAL = [ // RFC 6890 section 2.2.2, plus multicast (RFC 5771); most specific first
  ['192.0.0.0', 29, 'DS-Lite (RFC 6333)'],
  ['255.255.255.255', 32, 'Limited broadcast (RFC 919)'],
  ['10.0.0.0', 8, 'Private (RFC 1918)'],
  ['172.16.0.0', 12, 'Private (RFC 1918)'],
  ['192.168.0.0', 16, 'Private (RFC 1918)'],
  ['100.64.0.0', 10, 'Shared address space, carrier-grade NAT (RFC 6598)'],
  ['127.0.0.0', 8, 'Loopback (RFC 1122)'],
  ['169.254.0.0', 16, 'Link-local (RFC 3927)'],
  ['0.0.0.0', 8, '"This network" (RFC 1122)'],
  ['192.0.0.0', 24, 'IETF protocol assignments (RFC 6890)'],
  ['192.0.2.0', 24, 'Documentation, TEST-NET-1 (RFC 5737)'],
  ['198.51.100.0', 24, 'Documentation, TEST-NET-2 (RFC 5737)'],
  ['203.0.113.0', 24, 'Documentation, TEST-NET-3 (RFC 5737)'],
  ['192.88.99.0', 24, '6to4 relay anycast (RFC 3068)'],
  ['198.18.0.0', 15, 'Benchmarking (RFC 2544)'],
  ['224.0.0.0', 4, 'Multicast (RFC 5771)'],
  ['240.0.0.0', 4, 'Reserved (RFC 1112)'],
];

const maskOf = (p) => (p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0);
export const toDotted = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
const toBinary = (n) => [24, 16, 8, 0].map((s) => ((n >>> s) & 255).toString(2).padStart(8, '0')).join('.');
export function parseIp(s) {
  const parts = String(s).trim().split('.');
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p) || (p.length > 1 && p[0] === '0')) return null;
    const x = Number(p); if (x > 255) return null;
    n = n * 256 + x;
  }
  return n >>> 0;
}
const prefixOfMask = (m) => { const inv = (~m) >>> 0; if ((inv & (inv + 1)) !== 0) return -1; let p = 0; for (let i = 31; i >= 0; i--) { if ((m >>> i) & 1) p++; else break; } return p; };
const SPECIAL_N = SPECIAL.map(([a, p, name]) => ({ net: parseIp(a), p, name }));
const kindOf = (ip) => (SPECIAL_N.find((b) => ((ip & maskOf(b.p)) >>> 0) === b.net) || { name: 'Public (globally routable)' }).name;
function classOf(ip) {
  const o = ip >>> 24;
  if (o < 128) return 'A'; if (o < 192) return 'B'; if (o < 224) return 'C'; if (o < 240) return 'D (multicast)'; return 'E (reserved)';
}
const fmtInt = (n) => new Intl.NumberFormat('en-US').format(n);

export const META = {
  id: 'subnet-calculator',
  category: 'science-and-tech',
  title: 'IPv4 Subnet Calculator (CIDR, Mask, Hosts, Wildcard, Binary)',
  short: 'Subnet',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Enter an IPv4 address with a CIDR prefix or mask to get the network, broadcast, host range, usable hosts, wildcard, binary, class and private or public.',
  checked: '2026-12-31',
  sources: [
    { label: 'RFC 1918: Address Allocation for Private Internets (10/8, 172.16/12, 192.168/16)', url: 'https://www.rfc-editor.org/rfc/rfc1918' },
    { label: 'RFC 3021: Using 31-Bit Prefixes on IPv4 Point-to-Point Links', url: 'https://www.rfc-editor.org/rfc/rfc3021' },
    { label: 'RFC 6890: Special-Purpose IP Address Registries (IPv4 special blocks)', url: 'https://www.rfc-editor.org/rfc/rfc6890' },
    { label: 'RFC 791: Internet Protocol (class A, B, C address formats)', url: 'https://www.rfc-editor.org/rfc/rfc791' },
    { label: 'RFC 5771: IANA Guidelines for IPv4 Multicast Address Assignments (224.0.0.0 to 239.255.255.255)', url: 'https://www.rfc-editor.org/rfc/rfc5771.html' },
  ],
  assumptions: [
    'Usable hosts = 2^(32 - prefix) - 2 for prefixes up to /30, because the first address names the network and the last is the broadcast address.',
    'A /31 has two usable host addresses and no broadcast address (RFC 3021, point-to-point links); a /32 is a single host.',
    'Address classes (A, B, C, D, E) are shown for reference only; routing has been classless (CIDR) since 1993.',
    'Octets with leading zeros (such as 010) are refused because some systems read them as octal.',
  ],
  method: [
    'Subnet mask = prefix length ones followed by zeros (e.g. /24 = 255.255.255.0); wildcard = the mask with every bit flipped.',
    'Network address = address AND mask; broadcast = network OR wildcard.',
    'First host = network + 1 and last host = broadcast - 1 (for /31 and /32 the range is the whole block).',
    'The address is checked against RFC 1918 private ranges and the other special-purpose blocks in RFC 6890.',
  ],
  faq: [
    { q: 'How many hosts are in a /24?', a: 'A /24 has 256 addresses. Two are taken by the network and broadcast addresses, leaving 254 usable hosts, for example 192.168.1.1 to 192.168.1.254.' },
    { q: 'What are the private IP ranges?', a: 'RFC 1918 sets aside 10.0.0.0/8, 172.16.0.0/12 (172.16.0.0 to 172.31.255.255) and 192.168.0.0/16 for private networks. They are not routed on the public internet.' },
    { q: 'Can I use a /31 subnet?', a: 'Yes, on point-to-point links. RFC 3021 lets both addresses of a /31 be used as hosts, with no network or broadcast address, which saves addresses on router links.' },
    { q: 'What is a wildcard mask?', a: 'It is the subnet mask inverted: 255.255.255.0 becomes 0.0.0.255. Access lists and routing protocols such as OSPF use it to say which bits must match.' },
  ],
  guide: 'An IPv4 address is 32 bits long, written as four numbers from 0 to 255. A subnet splits it in two: the network part, which is the same for every device on the subnet, and the host part, which identifies each device. The prefix length in CIDR notation, such as /24, says how many bits belong to the network. The same thing can be written as a subnet mask, 255.255.255.0.\n\nType an address with its prefix, like 192.168.1.10/24, or with a mask, like 10.20.30.40 255.255.252.0. If you leave the prefix off, the prefix chosen in the list is used. The calculator works out the network address (the address with all host bits set to 0), the broadcast address (all host bits set to 1), the first and last usable host, the number of usable hosts, the wildcard mask and the binary form of the address and mask.\n\nIt also tells you whether the address is private. RFC 1918 reserves 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16 for private networks; other special blocks from RFC 6890 are named too, such as loopback 127.0.0.0/8, link-local 169.254.0.0/16 and the 100.64.0.0/10 carrier-grade NAT range. Anything else is shown as public.\n\nTwo small prefixes are special. RFC 3021 allows a /31 on point-to-point links, where both addresses are hosts and there is no broadcast. A /32 is a single host address, often used for loopback interfaces and host routes. The old class (A to E) is shown for reference, though networks have been classless since CIDR.',
};

const PREFIX_OPTS = Array.from({ length: 33 }, (_, p) => ({ value: String(p), label: `/${p} (${toDotted(maskOf(p))})` }));

export const INPUTS = [
  { id: 'address', label: 'IP address with /prefix or mask', type: 'text', default: '192.168.1.10/24', placeholder: 'e.g. 192.168.1.10/24', main: true },
  { id: 'prefix', label: 'Prefix if none typed', type: 'select', default: '24', options: PREFIX_OPTS },
];

const empty = (summary) => ({ headline: { label: 'Network', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const raw = String(v.address ?? '').trim();
  if (!raw) return empty('Type an IPv4 address, for example 192.168.1.10/24.');
  if (raw.length > 60) return empty('That is too long for an IPv4 address. Check what you typed.');
  const m = raw.match(/^([^\s/]+)\s*(?:(?:\/|\s)\s*(\S+))?$/);
  if (!m) return empty('Type the address like 192.168.1.10/24 or 192.168.1.10 255.255.255.0.');
  const ip = parseIp(m[1]);
  if (ip === null) return empty(`"${m[1]}" is not a valid IPv4 address. Use four numbers from 0 to 255 without leading zeros, like 192.168.1.10.`);
  let p;
  if (m[2] === undefined) {
    p = Number(v.prefix); if (!(Number.isInteger(p) && p >= 0 && p <= 32)) p = 24;
  } else if (/^\d{1,2}$/.test(m[2])) {
    p = Number(m[2]); if (p > 32) return empty('The prefix length must be between /0 and /32.');
  } else {
    const mk = parseIp(m[2]);
    if (mk === null) return empty(`"${m[2]}" is not a valid prefix or subnet mask.`);
    p = prefixOfMask(mk);
    if (p < 0) return empty(`${m[2]} is not a valid subnet mask: its 1 bits must all come first (like 255.255.252.0).`);
  }
  const mask = maskOf(p), wild = (~mask) >>> 0;
  const net = (ip & mask) >>> 0, bc = (net | wild) >>> 0;
  const total = 2 ** (32 - p);
  let first, last, usable;
  if (p === 32) { first = net; last = net; usable = 1; }
  else if (p === 31) { first = net; last = bc; usable = 2; }
  else { first = net + 1; last = bc - 1; usable = total - 2; }
  const kind = kindOf(ip);
  const notes = [];
  if (p === 31) notes.push('A /31 has no network or broadcast address: both addresses are hosts on a point-to-point link (RFC 3021).');
  if (p === 32) notes.push('A /32 is a single host address, as used for loopback interfaces and host routes.');
  if (p < 31 && ip === net) notes.push('This is the network address itself, not a host address.');
  if (p < 31 && ip === bc) notes.push('This is the broadcast address of the subnet, not a host address.');
  const lines = [
    { id: 'network', label: 'Network address', amount: 0, kind: 'info', text: `${toDotted(net)}/${p}` },
    { id: 'broadcast', label: 'Broadcast address', amount: 0, kind: 'info', text: p >= 31 ? 'None (/31 and /32)' : toDotted(bc) },
    { id: 'first', label: 'First usable host', amount: 0, kind: 'info', text: toDotted(first) },
    { id: 'last', label: 'Last usable host', amount: 0, kind: 'info', text: toDotted(last) },
    { id: 'usable', label: 'Usable hosts', amount: usable, kind: 'info', unit: usable === 1 ? 'host' : 'hosts' },
    { id: 'total', label: 'Total addresses', amount: total, kind: 'info', unit: 'addresses' },
    { id: 'mask', label: 'Subnet mask', amount: 0, kind: 'info', text: toDotted(mask) },
    { id: 'wildcard', label: 'Wildcard mask', amount: 0, kind: 'info', text: toDotted(wild) },
    { id: 'cidr', label: 'CIDR notation', amount: 0, kind: 'info', text: `${toDotted(ip)}/${p}` },
    { id: 'bin_ip', label: 'Address in binary', amount: 0, kind: 'info', text: toBinary(ip) },
    { id: 'bin_mask', label: 'Mask in binary', amount: 0, kind: 'info', text: toBinary(mask) },
    { id: 'class', label: 'Class (historic)', amount: 0, kind: 'info', text: classOf(ip) },
    { id: 'type', label: 'Address type', amount: 0, kind: 'info', text: kind },
  ];
  return {
    headline: { label: 'Network', amount: net, display: { text: `${toDotted(net)}/${p}` } },
    gross: null,
    lines,
    summary: `${toDotted(ip)}/${p} is in network ${toDotted(net)} with ${fmtInt(usable)} usable ${usable === 1 ? 'host' : 'hosts'} (${toDotted(first)} to ${toDotted(last)})${p < 31 ? `, broadcast ${toDotted(bc)}` : ''}. Type: ${kind}.`,
    notes,
  };
}
