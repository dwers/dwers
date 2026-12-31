// Tests for engines/distance-calculator.js. Run: node tests/distance-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NGS] NOAA NGS INVERSE documentation, Example 1 (Jones to Smith), GRS80/WGS84 ellipsoid
//        https://geodesy.noaa.gov/PC_PROD/Inv_Fwd/readme.htm :
//        Jones 34°00'12.12345"N 111°00'12.12345"W, Smith 33°22'11.54321"N 112°55'44.33333"W
//        -> S = 191872.1190 m, FAZ = 249°03'16.4237", BAZ = 67°59'11.1619".
//  [GDA] ICSM GDA Technical Manual v2.4, Vincenty inverse sample https://icsm.gov.au/sites/default/files/2017-09/gda-v_2.4_0.pdf :
//        Flinders Peak -37°57'03.72030" 144°25'29.52440", Buninyong -37°39'10.15610" 143°55'35.38390" (GRS80)
//        -> s = 54,972.271 m, forward azimuth 306°52'05.37".
//        GRS80 and WGS-84 differ only in 1/f (298.257222101 vs 298.257223563); effect on these lines is micrometres.
//  [PY]  Separate python3 haversine (R = 6371.0088) and math.dist, commands in comments.
// Tolerances: Vincenty 1 mm against the published distances (they are printed to 0.1 mm / 1 mm); azimuth 0.0001";
// haversine 1e-9 relative to Python.
import assert from 'node:assert/strict';
import { calculate, vincenty, haversineKm, parsePoint } from '../engines/distance-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const calc = (o) => calculate({ mode: 'geo', ...o });
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;
const dmsv = (d, m, s) => d + m / 60 + s / 3600;

t('NGS Example 1 Jones to Smith: 191872.1190 m, azimuths', () => {
  const r = vincenty(dmsv(34, 0, 12.12345), -dmsv(111, 0, 12.12345), dmsv(33, 22, 11.54321), -dmsv(112, 55, 44.33333));
  assert.ok(r.ok); near(r.m, 191872.1190, 0.001, 'distance');
  near(r.az1, dmsv(249, 3, 16.4237), 0.0001 / 3600, 'forward azimuth');
  near((r.az2 + 180) % 360, dmsv(67, 59, 11.1619), 0.0001 / 3600, 'back azimuth');
});
t('NGS Example 1 typed in degrees-minutes-seconds with letters', () => {
  const r = calc({ p1: '34°00\'12.12345" N, 111°00\'12.12345" W', p2: '33 22 11.54321 N, 112 55 44.33333 W' });
  assert.equal(txt(r, 'vincenty_m'), '191,872.119 m');
});
t('GDA Flinders Peak to Buninyong: 54,972.271 m, 306°52\'05.37"', () => {
  const r = vincenty(-dmsv(37, 57, 3.7203), dmsv(144, 25, 29.5244), -dmsv(37, 39, 10.1561), dmsv(143, 55, 35.3839));
  near(r.m, 54972.271, 0.001, 'distance'); near(r.az1, dmsv(306, 52, 5.37), 0.005 / 3600, 'azimuth');
});
// [PY] python3 -c "import math;p1,p2=math.radians(51.5074),math.radians(40.7128);h=math.sin((p2-p1)/2)**2+math.cos(p1)*math.cos(p2)*math.sin(math.radians(-74.0060+0.1278)/2)**2;print(2*6371.0088*math.asin(math.sqrt(h)))"
//      -> 5570.229873656523
t('haversine London to New York = 5570.229873656523 km', () => near(haversineKm(51.5074, -0.1278, 40.7128, -74.006), 5570.229873656523, 1e-8, 'km'));
t('London to New York page: km and miles', () => {
  const r = calc({ p1: '51.5074, -0.1278', p2: '40.7128, -74.0060' });
  assert.equal(txt(r, 'haversine_km'), '5,570.23 km'); assert.equal(txt(r, 'haversine_mi'), `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(5570.229873656523 / 1.609344)} mi`);
  assert.match(r.headline.display.text, / km \(.* mi\)$/);
});
// [PY] quarter-turn checks: python3 -c "import math;print(2*math.pi*6371.0088/360, math.pi*6371.0088)" -> 111.1950802335329 20015.114442035923
t('haversine 1° along the equator and pole to pole', () => { near(haversineKm(0, 0, 0, 1), 111.1950802335329, 1e-9, '1 deg'); near(haversineKm(90, 0, -90, 0), 20015.114442035923, 1e-8, 'pole to pole'); });
// On the equator the ellipsoid geodesic is the equator itself: s = a × Δλ ; python3 -c "import math;print(6378137*math.radians(1))" -> 111319.49079327357
t('Vincenty 1° along the equator = a × π/180', () => near(vincenty(0, 0, 0, 1).m, 111319.49079327357, 1e-6, 'm'));
t('same point gives 0', () => { const r = calc({ p1: '10, 20', p2: '10, 20' }); assert.equal(txt(r, 'vincenty_km'), '0 km'); });
t('nearly opposite points: haversine only, with a note', () => { const r = calc({ p1: '0, 0', p2: '0.5, 179.7' }); assert.match(r.notes[0], /does not settle/); assert.equal(r.headline.label, 'Distance (haversine)'); });
// [PY] python3 -c "import math;print(math.dist((3,4),(7,1)), math.dist((1,2,3),(4,6,15)), math.dist((-1.5,2.25),(1e9,-3e9)))" -> 5.0 13.0 3162277662.7772584
t('2D 3,4 to 7,1 = 5', () => { const r = calc({ mode: '2d', p1: '3, 4', p2: '7, 1' }); assert.equal(r.headline.display.text, '5'); assert.equal(txt(r, 'midpoint'), '(5, 2.5)'); });
t('3D 1,2,3 to 4,6,15 = 13', () => assert.equal(calc({ mode: '3d', p1: '1 2 3', p2: '(4, 6, 15)' }).headline.amount, 13));
t('2D very large and negative coordinates', () => near(calc({ mode: '2d', p1: '-1.5, 2.25', p2: '1e9, -3e9' }).headline.amount, 3162277662.7772584, 1e-3, 'd'));
t('2D zero distance at the origin', () => assert.equal(calc({ mode: '2d', p1: '0, 0', p2: '0,0' }).headline.display.text, '0'));
t('parsing: south and west, minus signs', () => { assert.deepEqual(parsePoint('33.8688 S, 151.2093 E', 'geo').v, [-33.8688, 151.2093]); assert.deepEqual(parsePoint('-33.8688, 151.2093', 'geo').v, [-33.8688, 151.2093]); });
t('friendly errors', () => {
  assert.match(calc({ p1: '', p2: '' }).summary, /Enter both points/);
  assert.match(calc({ p1: '95, 0', p2: '0, 0' }).summary, /latitude must be between/);
  assert.match(calc({ p1: '0, 200', p2: '0, 0' }).summary, /longitude must be between/);
  assert.match(calc({ p1: '10 N, 20 N', p2: '0, 0' }).summary, /Longitude takes E or W/);
  assert.match(calc({ p1: '1, 2, 3', p2: '0, 0' }).summary, /type 2 numbers/);
  assert.match(calc({ mode: '2d', p1: 'a, b', p2: '0, 0' }).summary, /plain numbers/);
  assert.match(calc({ p1: '10 70 0 N, 5 E', p2: '0, 0' }).summary, /less than 60/);
  calc({ p1: null, p2: undefined, mode: 'zz' });
});

console.log(`${pass} passed`);
