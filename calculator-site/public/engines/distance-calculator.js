// Distance calculator: between two 2D points, two 3D points, or two latitude/longitude points
// (haversine on a sphere of mean radius 6,371.0088 km, and Vincenty's inverse formula on the WGS-84 ellipsoid).
// Pure ES module, no imports.

const R_MEAN_KM = 6371.0088;            // IUGG mean radius R1 = (2a + b)/3 = 6,371,008.7714 m (Moritz, GRS 80)
const WGS84_A = 6378137.0;              // metres
const WGS84_F = 1 / 298.257223563;
const WGS84_B = WGS84_A * (1 - WGS84_F);
const MI_KM = 1.609344;                 // international mile, exact (NIST HB44 App. C)
const NMI_KM = 1.852;                   // international nautical mile, exact
const MAX_ITER = 200;
const D2R = Math.PI / 180;

const nf = (d) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d });
const fmt = (x, d = 6) => {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-6) return Number(x.toPrecision(6)).toExponential().replace('e+', ' × 10^').replace('e-', ' × 10^-');
  if (a < 1) return String(Number(x.toPrecision(6)));
  return nf(d).format(Number(x.toPrecision(12)));
};

export const META = {
  id: 'distance-calculator',
  category: 'math',
  title: 'Distance Calculator (2D, 3D and Latitude/Longitude)',
  short: 'Distance calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Distance between two points on a plane, in 3D space, or on Earth from latitude and longitude, with haversine and Vincenty (WGS-84) in km and miles.',
  checked: '2026-12-31',
  sources: [
    { label: 'Vincenty (1975), Direct and inverse solutions of geodesics on the ellipsoid, hosted by NOAA National Geodetic Survey', url: 'https://www.ngs.noaa.gov/PUBS_LIB/inverse.pdf' },
    { label: 'NOAA NGS: INVERSE program documentation and sample output (Jones to Smith)', url: 'https://geodesy.noaa.gov/PC_PROD/Inv_Fwd/readme.htm' },
    { label: 'World Geodetic System 1984 defining parameters (a = 6378137 m, 1/f = 298.257223563)', url: 'https://www.unoosa.org/pdf/icg/2012/template/WGS_84.pdf' },
    { label: 'IAG Geodesist\'s Handbook: Geodetic Reference System 1980 (mean radius R1 = 6,371,008.7714 m)', url: 'https://iag.dgfi.tum.de/media/archives/HB2000/part4/grs80_corr.htm' },
    { label: 'GIS FAQ: the haversine formula (Sinnott, Sky and Telescope, 1984)', url: 'https://cs.nyu.edu/visual/home/proj/tiger/gisfaq.html' },
    { label: 'ICSM Geocentric Datum of Australia Technical Manual v2.4: Vincenty worked example (Flinders Peak to Buninyong)', url: 'https://icsm.gov.au/sites/default/files/2017-09/gda-v_2.4_0.pdf' },
    { label: 'NIST Handbook 44 (2026) Appendix C: mile 1,609.344 m and nautical mile 1,852 m', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
  ],
  assumptions: [
    'Latitude and longitude are in decimal degrees (or degrees, minutes and seconds), north and east positive; S and W letters or a minus sign mean south and west.',
    'Haversine treats the Earth as a sphere of mean radius 6,371.0088 km, so it can be off by up to about 0.5%. Vincenty uses the WGS-84 ellipsoid and is accurate to well under a millimetre for ordinary distances.',
    'Both are distances along the surface at sea level, ignoring height, hills and roads.',
    `Vincenty's method can fail to settle for points almost opposite each other on the globe; after ${MAX_ITER} rounds the calculator shows the haversine distance only and says so.`,
    '2D and 3D distances are straight lines in whatever unit the coordinates use.',
  ],
  method: [
    '2D: d = √((x₂ − x₁)² + (y₂ − y₁)²). 3D: d = √((x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²).',
    'Haversine: a = sin²(Δφ/2) + cos φ₁ cos φ₂ sin²(Δλ/2), c = 2 asin(√a), d = 6,371.0088 km × c.',
    'Vincenty: on the WGS-84 ellipsoid (a = 6,378,137 m, f = 1/298.257223563), the longitude difference on the auxiliary sphere is iterated until it changes by less than 10^-12 radians, then s = bA(σ − Δσ).',
    'Kilometres are turned into miles by dividing by 1.609344 and into nautical miles by dividing by 1.852.',
  ],
  faq: [
    { q: 'Which is more accurate, haversine or Vincenty?', a: 'Vincenty. The Earth is slightly flattened at the poles, and Vincenty works on that ellipsoid shape. Haversine assumes a perfect sphere and can differ by up to about 0.5%, which is around 20 km on a long flight.' },
    { q: 'How do I enter south or west?', a: 'Use a minus sign (-33.8688, 151.2093 for Sydney) or a letter (33.8688 S, 151.2093 E). Degrees, minutes and seconds also work, for example 40°42\'46" N, 74°0\'22" W.' },
    { q: 'Is this the driving distance?', a: 'No. It is the shortest distance over the Earth\'s surface, as the crow flies. Roads are usually longer.' },
  ],
  guide: 'Choose the kind of points. For two points on a flat grid, type each as x, y, for example 3, 4 and 7, 1. For 3D space, type x, y, z. The answer is the straight-line distance, worked out with the Pythagorean theorem extended to two or three directions.\n\nFor places on Earth, type each point as latitude, longitude in degrees, for example 51.5074, -0.1278 for London and 40.7128, -74.0060 for New York. North and east are positive, south and west negative, or you can add the letters N, S, E and W. Degrees, minutes and seconds such as 40°42\'46" N, 74°0\'22" W are fine too.\n\nTwo answers are given. The haversine formula treats the Earth as a ball with the mean radius of 6,371.0088 km. It is simple and close, but the real Earth bulges at the equator, so it can be off by a few tenths of a percent. Vincenty\'s formula, published in 1975 and used by survey agencies, works on the WGS-84 ellipsoid that GPS uses and is accurate to a fraction of a millimetre. For points on nearly opposite sides of the world it can fail to settle, and then only the haversine answer is shown.\n\nThe starting compass bearing from the first point is shown too. On a long route the bearing changes along the way, because the shortest path over a globe is a curve on a flat map.',
};

export const INPUTS = [
  { id: 'p1', label: 'Point 1', type: 'text', default: '51.5074, -0.1278', placeholder: 'e.g. 51.5074, -0.1278 or 3, 4', main: true },
  { id: 'p2', label: 'Point 2', type: 'text', default: '40.7128, -74.0060', placeholder: 'e.g. 40.7128, -74.0060 or 7, 1', required: true },
  { id: 'mode', label: 'Points are', type: 'select', default: 'geo', options: [{ value: 'geo', label: 'Latitude, longitude (on Earth)' }, { value: '2d', label: 'x, y (2D)' }, { value: '3d', label: 'x, y, z (3D)' }] },
];

// ---------- parsing ----------
function parseCoord(s, kind) {
  const t = s.trim().replace(/[−–]/g, '-');
  const m = /^([+-]?\d+(?:\.\d+)?)\s*(?:°|d|deg)?\s*(?:(\d+(?:\.\d+)?)\s*['′m]?\s*(?:(\d+(?:\.\d+)?)\s*(?:["″]|'')?)?)?\s*([NSEW])?$/i.exec(t);
  if (!m) return null;
  let v = Math.abs(Number(m[1])) + (m[2] ? Number(m[2]) / 60 : 0) + (m[3] ? Number(m[3]) / 3600 : 0);
  if ((m[2] && Number(m[2]) >= 60) || (m[3] && Number(m[3]) >= 60)) return { error: 'Minutes and seconds must be less than 60.' };
  const neg = m[1].startsWith('-');
  const hemi = (m[4] || '').toUpperCase();
  if (hemi) {
    if (neg) return { error: 'Use either a minus sign or a letter (S or W), not both.' };
    if (kind === 'lat' && !'NS'.includes(hemi)) return { error: 'Latitude takes N or S.' };
    if (kind === 'lon' && !'EW'.includes(hemi)) return { error: 'Longitude takes E or W.' };
    if (hemi === 'S' || hemi === 'W') v = -v;
  } else if (neg) v = -v;
  return { v };
}

export function parsePoint(src, mode) {
  const s = String(src ?? '').trim().replace(/^\(|\)$/g, '');
  if (!s) return { error: 'empty' };
  const want = mode === '3d' ? 3 : 2;
  let parts = s.split(/\s*[,;]\s*/).filter((x) => x !== '');
  if (parts.length === 1) parts = s.split(/\s+/);
  if (parts.length !== want) return { error: `type ${want} numbers separated by commas (${mode === 'geo' ? 'latitude, longitude' : mode === '3d' ? 'x, y, z' : 'x, y'})` };
  if (mode === 'geo') {
    const lat = parseCoord(parts[0], 'lat'), lon = parseCoord(parts[1], 'lon');
    if (!lat || !lon) return { error: 'could not read the latitude and longitude' };
    if (lat.error || lon.error) return { error: (lat.error || lon.error).replace(/\.$/, '') };
    if (Math.abs(lat.v) > 90) return { error: 'latitude must be between -90 and 90' };
    if (Math.abs(lon.v) > 180) return { error: 'longitude must be between -180 and 180' };
    return { v: [lat.v, lon.v] };
  }
  const v = parts.map((p) => (/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(p.replace(/[−–]/g, '-')) ? Number(p.replace(/[−–]/g, '-')) : NaN));
  if (v.some((x) => !Number.isFinite(x))) return { error: 'use plain numbers such as 3, -4.5' };
  return { v };
}

// ---------- geodesy ----------
export function haversineKm(lat1, lon1, lat2, lon2) {
  const p1 = lat1 * D2R, p2 = lat2 * D2R, dp = (lat2 - lat1) * D2R, dl = (lon2 - lon1) * D2R;
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R_MEAN_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function vincenty(lat1, lon1, lat2, lon2) {
  const a = WGS84_A, b = WGS84_B, f = WGS84_F;
  let L = (lon2 - lon1) * D2R;
  L = Math.atan2(Math.sin(L), Math.cos(L)); // wrap to (-π, π]
  const U1 = Math.atan((1 - f) * Math.tan(lat1 * D2R)), U2 = Math.atan((1 - f) * Math.tan(lat2 * D2R));
  const sU1 = Math.sin(U1), cU1 = Math.cos(U1), sU2 = Math.sin(U2), cU2 = Math.cos(U2);
  let lam = L, sinS = 0, cosS = 0, sig = 0, cos2a = 0, cos2sm = 0, sinLam = 0, cosLam = 0, iter = 0, prev;
  do {
    sinLam = Math.sin(lam); cosLam = Math.cos(lam);
    sinS = Math.sqrt((cU2 * sinLam) ** 2 + (cU1 * sU2 - sU1 * cU2 * cosLam) ** 2);
    if (sinS === 0) return { ok: true, m: 0, az1: 0, az2: 0, iter };
    cosS = sU1 * sU2 + cU1 * cU2 * cosLam;
    sig = Math.atan2(sinS, cosS);
    const sinA = cU1 * cU2 * sinLam / sinS;
    cos2a = 1 - sinA * sinA;
    cos2sm = cos2a !== 0 ? cosS - 2 * sU1 * sU2 / cos2a : 0; // on the equator
    const C = f / 16 * cos2a * (4 + f * (4 - 3 * cos2a));
    prev = lam;
    lam = L + (1 - C) * f * sinA * (sig + C * sinS * (cos2sm + C * cosS * (-1 + 2 * cos2sm * cos2sm)));
    if (Math.abs(lam) > Math.PI) return { ok: false, iter };
  } while (Math.abs(lam - prev) > 1e-12 && ++iter < MAX_ITER);
  if (iter >= MAX_ITER) return { ok: false, iter };
  const u2 = cos2a * (a * a - b * b) / (b * b);
  const A = 1 + u2 / 16384 * (4096 + u2 * (-768 + u2 * (320 - 175 * u2)));
  const B = u2 / 1024 * (256 + u2 * (-128 + u2 * (74 - 47 * u2)));
  const dSig = B * sinS * (cos2sm + B / 4 * (cosS * (-1 + 2 * cos2sm * cos2sm) - B / 6 * cos2sm * (-3 + 4 * sinS * sinS) * (-3 + 4 * cos2sm * cos2sm)));
  const s = b * A * (sig - dSig);
  const az1 = Math.atan2(cU2 * sinLam, cU1 * sU2 - sU1 * cU2 * cosLam) / D2R;
  const az2 = Math.atan2(cU1 * sinLam, -sU1 * cU2 + cU1 * sU2 * cosLam) / D2R;
  return { ok: true, m: s, az1: (az1 + 360) % 360, az2: (az2 + 360) % 360, iter: iter + 1 };
}

const COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const compass = (deg) => COMPASS[Math.round(deg / 22.5) % 16];
const dms = (deg) => { let d = Math.floor(deg), mm = Math.floor((deg - d) * 60), ss = ((deg - d) * 60 - mm) * 60; if (ss >= 59.995) { ss = 0; mm++; } if (mm >= 60) { mm = 0; d++; } return `${d}° ${mm}′ ${ss.toFixed(2)}″`; };

export function calculate(v) {
  const mode = ['geo', '2d', '3d'].includes(v.mode) ? v.mode : 'geo';
  const none = (summary) => ({ headline: { label: 'Distance', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
  const a = parsePoint(v.p1, mode), b = parsePoint(v.p2, mode);
  if (a.error === 'empty' || b.error === 'empty') return none(`Enter both points as ${mode === 'geo' ? 'latitude, longitude (for example 51.5074, -0.1278)' : mode === '3d' ? 'x, y, z (for example 1, 2, 3)' : 'x, y (for example 3, 4)'}.`);
  if (a.error) return none(`Point 1: ${a.error}.`);
  if (b.error) return none(`Point 2: ${b.error}.`);
  const L = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text });

  if (mode !== 'geo') {
    const d = a.v.map((x, i) => b.v[i] - x);
    const sq = d.reduce((s, x) => s + x * x, 0);
    const dist = Math.sqrt(sq);
    const names = ['x', 'y', 'z'];
    const mid = a.v.map((x, i) => (x + b.v[i]) / 2);
    const lines = [L('distance', 'Distance', fmt(dist)), ...d.map((x, i) => L(`d${names[i]}`, `Change in ${names[i]} (Δ${names[i]})`, fmt(x))), L('midpoint', 'Midpoint', `(${mid.map((x) => fmt(x)).join(', ')})`)];
    const steps = [
      `Δ = (${d.map((x, i) => `${fmt(b.v[i])} − ${fmt(a.v[i])}`).join(', ')}) = (${d.map((x) => fmt(x)).join(', ')})`,
      `d = √(${d.map((x) => `${fmt(x)}²`).join(' + ')}) = √${fmt(sq)} = ${fmt(dist)}`,
    ];
    return {
      headline: { label: 'Distance', amount: dist, display: { text: fmt(dist) } },
      gross: null, lines,
      summary: `The distance from (${a.v.map((x) => fmt(x)).join(', ')}) to (${b.v.map((x) => fmt(x)).join(', ')}) is ${fmt(dist)}.`,
      notes: [],
      table: { title: 'Worked steps', columns: ['Step', 'Working'], rows: steps.map((x, i) => [String(i + 1), x]) },
    };
  }

  const [lat1, lon1] = a.v, [lat2, lon2] = b.v;
  const hk = haversineKm(lat1, lon1, lat2, lon2);
  const vin = vincenty(lat1, lon1, lat2, lon2);
  const notes = [];
  const lines = [];
  const p = (x) => `${fmt(x, 6)}°`;
  if (vin.ok) {
    const vk = vin.m / 1000;
    lines.push(L('vincenty_km', 'Vincenty (WGS-84 ellipsoid)', `${fmt(vk, 3)} km`), L('vincenty_mi', 'Vincenty in miles', `${fmt(vk / MI_KM, 3)} mi`), L('vincenty_nmi', 'Vincenty in nautical miles', `${fmt(vk / NMI_KM, 3)} nmi`), L('vincenty_m', 'Vincenty in metres', `${fmt(vin.m, 3)} m`));
  } else notes.push(`Vincenty's formula does not settle for points almost opposite each other on the globe (it is capped at ${MAX_ITER} rounds), so only the haversine distance is shown.`);
  lines.push(L('haversine_km', 'Haversine (sphere, R 6,371.0088 km)', `${fmt(hk, 3)} km`), L('haversine_mi', 'Haversine in miles', `${fmt(hk / MI_KM, 3)} mi`));
  if (vin.ok && vin.m > 0) {
    lines.push(L('difference', 'Haversine minus Vincenty', `${fmt(hk - vin.m / 1000, 3)} km (${fmt((hk * 1000 / vin.m - 1) * 100, 3)}%)`));
    lines.push(L('bearing', 'Starting bearing', `${fmt(vin.az1, 4)}° (${dms(vin.az1)}, ${compass(vin.az1)})`), L('final_bearing', 'Bearing on arrival', `${fmt(vin.az2, 4)}° (${compass(vin.az2)})`));
  }
  const dp = (lat2 - lat1) * D2R, dl = (lon2 - lon1) * D2R;
  const ha = Math.sin(dp / 2) ** 2 + Math.cos(lat1 * D2R) * Math.cos(lat2 * D2R) * Math.sin(dl / 2) ** 2;
  const steps = [
    `Point 1: ${p(lat1)}, ${p(lon1)}; point 2: ${p(lat2)}, ${p(lon2)}`,
    `Haversine: a = sin²(Δφ/2) + cos φ₁ cos φ₂ sin²(Δλ/2) = ${fmt(ha)}`,
    `c = 2 asin(√a) = ${fmt(2 * Math.asin(Math.min(1, Math.sqrt(ha))))} rad; d = 6,371.0088 × c = ${fmt(hk, 3)} km`,
  ];
  if (vin.ok) steps.push(`Vincenty on WGS-84 (a = 6,378,137 m, 1/f = 298.257223563): settled after ${vin.iter} round${vin.iter === 1 ? '' : 's'}, s = ${fmt(vin.m, 3)} m`);
  const head = vin.ok ? vin.m / 1000 : hk;
  return {
    headline: { label: vin.ok ? 'Distance (Vincenty)' : 'Distance (haversine)', amount: head, display: { text: `${fmt(head, 3)} km (${fmt(head / MI_KM, 3)} mi)` } },
    gross: null,
    lines,
    summary: vin.ok
      ? `The distance over the Earth's surface is ${fmt(head, 3)} km (${fmt(head / MI_KM, 3)} miles) by Vincenty on WGS-84, and ${fmt(hk, 3)} km by haversine on a sphere.`
      : `The haversine distance is ${fmt(hk, 3)} km (${fmt(hk / MI_KM, 3)} miles).`,
    notes,
    table: { title: 'Worked steps', columns: ['Step', 'Working'], rows: steps.map((x, i) => [String(i + 1), x]) },
  };
}
