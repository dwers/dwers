// Tests for engines/subnet-calculator.js. Run: node tests/subnet-calculator.test.mjs
// Expected values: python3 standard-library ipaddress module, e.g.
//   python3 -c "import ipaddress as I;n=I.ip_interface('192.168.1.10/24').network;h=list(n.hosts());print(n,n.broadcast_address,n.netmask,n.hostmask,n.num_addresses,h[0],h[-1],len(h))"
//   -> 192.168.1.0/24 192.168.1.255 255.255.255.0 0.0.0.255 256 192.168.1.1 192.168.1.254 254
//   (hosts() follows RFC 3021 for /31 and returns the single address for /32.)
// Private/special type: RFC 1918 https://www.rfc-editor.org/rfc/rfc1918 and RFC 6890 https://www.rfc-editor.org/rfc/rfc6890 tables;
// class bits: RFC 791 https://www.rfc-editor.org/rfc/rfc791 .
import assert from 'node:assert/strict';
import { calculate } from '../engines/subnet-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => { const l = r.lines.find((x) => x.id === id); return l ? (l.text ?? l.amount) : undefined; };
const calc = (address, prefix = '24') => calculate({ address, prefix });
const c = (name, input, e, prefix) => t(name, () => {
  const r = calc(input, prefix);
  for (const [k, x] of Object.entries(e)) assert.equal(L(r, k), x, `${k} for ${input}`);
});

c('PY 192.168.1.10/24', '192.168.1.10/24', { network: '192.168.1.0/24', broadcast: '192.168.1.255', first: '192.168.1.1', last: '192.168.1.254', usable: 254, total: 256, mask: '255.255.255.0', wildcard: '0.0.0.255', bin_ip: '11000000.10101000.00000001.00001010', class: 'C', type: 'Private (RFC 1918)' });
// python: 10.20.30.40/255.255.252.0 -> 10.20.28.0/22 10.20.31.255 0.0.3.255 1024, hosts 10.20.28.1 .. 10.20.31.254 (1022)
c('PY mask form 10.20.30.40 255.255.252.0 -> /22', '10.20.30.40 255.255.252.0', { network: '10.20.28.0/22', broadcast: '10.20.31.255', first: '10.20.28.1', last: '10.20.31.254', usable: 1022, wildcard: '0.0.3.255', class: 'A', type: 'Private (RFC 1918)' });
c('PY slash-mask form 10.20.30.40/255.255.252.0', '10.20.30.40/255.255.252.0', { network: '10.20.28.0/22', usable: 1022 });
// python: 172.16.5.4/12 -> 172.16.0.0/12 172.31.255.255 255.240.0.0 0.15.255.255 1048576
c('PY 172.16.5.4/12', '172.16.5.4/12', { network: '172.16.0.0/12', broadcast: '172.31.255.255', mask: '255.240.0.0', wildcard: '0.15.255.255', total: 1048576, usable: 1048574, class: 'B', type: 'Private (RFC 1918)' });
// python: 203.0.113.7/31 -> 203.0.113.6/31, hosts 203.0.113.6 and 203.0.113.7 (2), RFC 3021
c('PY /31 (RFC 3021) 203.0.113.7/31 -> two hosts, no broadcast', '203.0.113.7/31', { network: '203.0.113.6/31', first: '203.0.113.6', last: '203.0.113.7', usable: 2, broadcast: 'None (/31 and /32)', type: 'Documentation, TEST-NET-3 (RFC 5737)' });
// python: 8.8.8.8/32 -> 1 address, hosts [8.8.8.8]
c('PY /32 8.8.8.8 -> one host, public', '8.8.8.8/32', { network: '8.8.8.8/32', first: '8.8.8.8', last: '8.8.8.8', usable: 1, mask: '255.255.255.255', wildcard: '0.0.0.0', type: 'Public (globally routable)' });
// python: 1.2.3.4/30 -> 1.2.3.4/30 1.2.3.7, hosts 1.2.3.5 .. 1.2.3.6 (2)
c('PY /30 1.2.3.4 -> 2 hosts', '1.2.3.4/30', { network: '1.2.3.4/30', broadcast: '1.2.3.7', first: '1.2.3.5', last: '1.2.3.6', usable: 2 });
// python: 0.0.0.0/0 -> 4294967296 addresses, broadcast 255.255.255.255 (very large)
c('PY /0 whole IPv4 space', '0.0.0.0/0', { network: '0.0.0.0/0', broadcast: '255.255.255.255', total: 4294967296, usable: 4294967294, mask: '0.0.0.0', wildcard: '255.255.255.255' });
// python: 224.0.0.5/4 -> 224.0.0.0/4 239.255.255.255 ; RFC 5771 multicast
c('PY 224.0.0.5/4 multicast, class D', '224.0.0.5/4', { network: '224.0.0.0/4', broadcast: '239.255.255.255', class: 'D (multicast)', type: 'Multicast (RFC 5771)' });
// RFC 1918 edge: 172.32.0.1 is outside 172.16/12 (python: I.ip_address('172.32.0.1') in I.ip_network('172.16.0.0/12') -> False)
c('RFC1918 edge 172.32.0.1/16 is outside 172.16/12, so public', '172.32.0.1/16', { network: '172.32.0.0/16', type: 'Public (globally routable)' });
c('RFC 6598 100.64.1.1/10', '100.64.1.1/10', { network: '100.64.0.0/10', broadcast: '100.127.255.255', type: 'Shared address space, carrier-grade NAT (RFC 6598)' });
c('RFC 6890 link-local 169.254.10.20/16', '169.254.10.20/16', { network: '169.254.0.0/16', broadcast: '169.254.255.255', type: 'Link-local (RFC 3927)' });
c('Prefix select used when none typed: 192.168.1.10 with /26', '192.168.1.10', { network: '192.168.1.0/26', broadcast: '192.168.1.63', usable: 62 }, '26');
t('Network address itself flagged; bad input gives a message, no throw', () => {
  assert.ok(calc('192.168.1.0/24').notes.some((n) => /network address itself/.test(n)));
  for (const s of ['', '256.1.1.1/24', '192.168.1/24', '192.168.1.10/33', '192.168.1.10 255.0.255.0', '010.1.1.1/8', 'hello', '1.2.3.4/24/5']) { const r = calc(s); assert.equal(r.headline.display.text, '–', s); assert.ok(r.summary.length > 5); }
});

console.log(`${pass} passed`);
