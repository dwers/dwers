// Tests for engines/data-storage-converter.js. Run: node tests/data-storage-converter.test.mjs
// Sources (opened 2026-12-31):
//  [NISTB] NIST Prefixes for binary multiples https://www.physics.nist.gov/cgi-bin/cuu/Info/Units/binary.html :
//          1 B = 8 bit; 1 Kibit = 1024 bit; 1 kbit = 1000 bit; 1 MiB = 1 048 576 B; 1 MB = 1 000 000 B;
//          1 GiB = 1 073 741 824 B; 1 GB = 1 000 000 000 B.
//  [SP811] NIST SP 811 Ch. 4 https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes :
//          kilo 10^3, mega 10^6, giga 10^9, tera 10^12, peta 10^15; kilo may not mean 1024.
//  [SG]    Seagate support https://www.seagate.com/support/kb/lacie/why-does-my-hard-drive-report-less-capacity-than-indicated-on-the-drives-label-172191en/ :
//          Windows shows a 1,000 GB (1 TB) drive as 931 GB, a 500 GB drive as 465 GB, a 5 TB drive as 4.54 TB (binary units, truncated).
//  [PY]    python3, one-line command in the comment.
// Tolerance: relative 1e-12 on the numeric amount; display text compared exactly.
import assert from 'node:assert/strict';
import { calculate } from '../engines/data-storage-converter.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const calc = (o) => calculate({ value: 1, from: 'TB', to: 'GiB', sig: '8', ...o });
const rel = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const c = (name, o, amount, text) => t(name, () => { const r = calc(o); rel(r.headline.amount, amount, 'amount'); if (text) assert.equal(r.headline.display.text, text); });

// [PY] python3 -c "print(10**12/2**30)" -> 931.3225746154785
c('SG/PY 1 TB = 931.32257 GiB (Windows shows 931 GB)', {}, 931.3225746154785, '931.32257 GiB');
// [PY] python3 -c "print(10**12/2**40)" -> 0.9094947017729282
c('PY 1 TB = 0.9094947 TiB', { to: 'TiB' }, 0.9094947017729282, '0.9094947 TiB');
c('NISTB 1 GiB = 1,073,741,824 bytes', { from: 'GiB', to: 'B', sig: '10' }, 1073741824, '1,073,741,824 bytes');
c('NISTB 1 GB = 1,000,000,000 bytes', { from: 'GB', to: 'B' }, 1e9, '1,000,000,000 bytes');
c('NISTB 1 MiB = 1,048,576 bytes', { from: 'MiB', to: 'B' }, 1048576, '1,048,576 bytes');
c('NISTB 1 byte = 8 bits', { from: 'B', to: 'bit' }, 8, '8 bits');
c('NISTB 1024 bits = 0.128 KB (kibibit vs kilobit)', { value: 1024, from: 'bit', to: 'KB' }, 0.128, '0.128 KB');
c('SP811 1 PB = 1,000 TB', { from: 'PB', to: 'TB' }, 1000, '1,000 TB');
c('SP811 1 GB = 1,000 MB', { from: 'GB', to: 'MB' }, 1000, '1,000 MB');
// [PY] python3 -c "print(100e6/8/1e6)" -> 12.5  (100 Mbit = 12.5 MB)
c('PY 100,000,000 bits = 12.5 MB', { value: 1e8, from: 'bit', to: 'MB' }, 12.5, '12.5 MB');
// [PY] python3 -c "print(8*10**15)" -> 8000000000000000 (shown in powers of ten)
c('PY very large: 1 PB = 8 × 10^15 bits', { from: 'PB', to: 'bit' }, 8e15, '8 × 10^15 bits');
// [PY] python3 -c "print(5e20/2**40)" -> 454747350.8864641
c('PY very large: 5 × 10^20 bytes = 454,747,350 TiB', { value: 5e20, from: 'B', to: 'TiB' }, 454747350.8864641, '454,747,350 TiB');
// [SG] 465 GB shown; [PY] python3 -c "print(500e9/2**30)" -> 465.66128730773926
c('SG/PY 500 GB = 465.66129 GiB (Windows shows 465 GB)', { value: 500, from: 'GB' }, 465.66128730773926, '465.66129 GiB');
// [SG] 4.54 TB shown; [PY] python3 -c "print(5e12/2**40)" -> 4.547473508864641
c('SG/PY 5 TB = 4.5474735 TiB (Windows shows 4.54 TB)', { value: 5, to: 'TiB' }, 4.547473508864641, '4.5474735 TiB');
c('zero converts to 0', { value: 0 }, 0, '0 GiB');
t('931 explanation shown when mixing decimal and binary units', () => assert.match(calc({}).notes.join(' '), /931/));
t('no 931 note for GB to MB', () => assert.ok(!/931/.test(calc({ from: 'GB', to: 'MB' }).notes.join(' '))));
t('blank input gives a friendly message', () => { const r = calc({ value: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the amount of data/); });
t('all 10 other units listed', () => assert.equal(calc({}).lines.length, 10));

console.log(`${pass} passed`);
