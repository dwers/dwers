// Tests for engines/bandwidth-calculator.js. Run: node tests/bandwidth-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NIST] https://physics.nist.gov/cuu/Units/binary.html : 1 MB = 10^6 B, 1 MiB = 2^20 B, 1 GiB = 1,073,741,824 B, 1 byte = 8 bits.
//  [OMNI] https://www.omnicalculator.com/other/bandwidth : 10 Mbps = 1.25 MB/s; 100 Mbps = 12.5 MB/s.
//  [GIGA] https://www.gigacalculator.com/calculators/download-time-calculator.php : table (binary sizes): 200 GB @100 Mbps 4 h 46 min,
//         1 TB @1 Gbps 2 h 27 min, 2 GB @50 Mbps 6 min (rounded).
//  [PY]   python3 one-liners, commands in comments.
// Tolerance: 1e-9 relative for python; GIGA rows within their rounding (1 minute).
import assert from 'node:assert/strict';
import { calculate } from '../engines/bandwidth-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, 1e-9 * Math.max(1, Math.abs(b)), msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { mode: 'time', size: '', sizeUnit: 'GB', speed: '', speedUnit: 'Mbps', hours: '', minutes: '', seconds: '', views: '', pageSize: '', pageUnit: 'MB', factor: 1 };
const calc = (o) => calculate({ ...base, ...o });

// python3 -c "print(1e9*8/1e8, 2**30*8/1e8)" -> 80.0 85.89934592
t('PY 1 GB at 100 Mbps -> 80 s; 1 GiB -> 85.899 s', () => { rel(calc({ size: 1, speed: 100 }).headline.amount, 80, 'GB'); rel(calc({ size: 1, sizeUnit: 'GiB', speed: 100 }).headline.amount, 85.89934592, 'GiB'); assert.equal(calc({ size: 1, speed: 100 }).headline.display.text, '1 min 20 s'); });
t('OMNI 100 Mbps = 12.5 MB/s; 10 Mbps = 1.25 MB/s', () => { rel(line(calc({ size: 1, speed: 100 }), 'bytes_per_s'), 12.5, '100'); rel(line(calc({ size: 1, speed: 10 }), 'bytes_per_s'), 1.25, '10'); });
t('GIGA 200 GiB @ 100 Mbps -> 4 h 46 min (286.33 min)', () => { const r = calc({ size: 200, sizeUnit: 'GiB', speed: 100 }); near(line(r, 'minutes'), 286, 1, 'min'); rel(line(r, 'minutes'), 286.3311530666667, 'py'); });
t('GIGA 1 TiB @ 1 Gbps -> 2 h 27 min (146.6 min)', () => near(line(calc({ size: 1, sizeUnit: 'TiB', speed: 1, speedUnit: 'Gbps' }), 'minutes'), 147, 1, 'min'));
t('GIGA 2 GiB @ 50 Mbps -> 6 min (5.73 min)', () => near(line(calc({ size: 2, sizeUnit: 'GiB', speed: 50 }), 'minutes'), 6, 1, 'min'));
// python3 -c "print(700e6/10e6)" -> 70.0 (speed in MB/s unit)
t('PY 700 MB at 10 MB/s -> 70 s', () => rel(calc({ size: 700, sizeUnit: 'MB', speed: 10, speedUnit: 'MBps' }).headline.amount, 70, 's'));
// python3 -c "print(4.7e9*8/600/1e6, 50e9*8/7200/1e6)" -> 62.666666666666664 55.55555555555555
t('PY speed needed: 4.7 GB in 10 min -> 62.667 Mbps; 50 GB in 2 h -> 55.556 Mbps', () => {
  rel(calc({ mode: 'speed', size: 4.7, minutes: 10 }).headline.amount, 62.666666666666664, '4.7'); rel(calc({ mode: 'speed', size: 50, hours: 2 }).headline.amount, 55.55555555555555, '50');
});
// python3 -c "print(100000*2e6/1e9, 100000*2e6*8/(30*86400)/1e6)" -> 200.0 0.6172839506172839
t('PY website 100,000 views x 2 MB -> 200 GB/month, 0.6173 Mbps average', () => { const r = calc({ mode: 'website', views: 100000, pageSize: 2 }); rel(r.headline.amount, 200, 'GB'); rel(line(r, 'avg_mbps'), 0.6172839506172839, 'Mbps'); });
// python3 -c "print(5e6*500e3*1.5/1e9, 5e6*500e3*1.5*8/(30*86400)/1e6)" -> 3750.0 11.574074074074074
t('PY website 5M views x 500 KB x 1.5 -> 3,750 GB, 11.574 Mbps', () => { const r = calc({ mode: 'website', views: 5e6, pageSize: 500, pageUnit: 'KB', factor: 1.5 }); rel(r.headline.amount, 3750, 'GB'); rel(line(r, 'avg_mbps'), 11.574074074074074, 'Mbps'); });
// python3 -c "print(1e15*8/1e4)" -> 800000000000.0 s (very large: 1 PB as 1000 TB at 10 kbps)
t('PY very large 1,000 TB at 10 kbps -> 8e11 s, shown in days', () => { const r = calc({ size: 1000, sizeUnit: 'TB', speed: 10, speedUnit: 'kbps' }); rel(r.headline.amount, 8e11, 's'); assert.match(r.headline.display.text, /days/); });
t('Zero size -> 0 s; blank, zero speed and negative inputs give a message', () => {
  assert.equal(calc({ size: 0, speed: 100 }).headline.amount, 0);
  for (const o of [{}, { size: 1 }, { size: 1, speed: 0 }, { size: -1, speed: 10 }, { mode: 'speed', size: 1 }, { mode: 'website', views: 10 }, { mode: 'website', views: -1, pageSize: 1 }]) { const r = calc(o); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 5); }
});

console.log(`${pass} passed`);
