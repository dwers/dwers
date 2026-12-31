# Verification: subnet-calculator

Checked 2026-12-31. Test file: `tests/subnet-calculator.test.mjs` (14 cases, all PASS).

## Sources opened (2026-12-31)
- RFC 1918 https://www.rfc-editor.org/rfc/rfc1918 : private blocks 10/8, 172.16/12, 192.168/16.
- RFC 3021 https://www.rfc-editor.org/rfc/rfc3021 : on a /31 point-to-point link "the two addresses ... MUST be interpreted as host addresses"; no directed broadcast.
- RFC 6890 https://www.rfc-editor.org/rfc/rfc6890 : IPv4 special-purpose blocks (0/8, 100.64/10, 127/8, 169.254/16, 192.0.0/24, 192.0.0/29, TEST-NETs, 192.88.99/24, 198.18/15, 240/4, 255.255.255.255/32).
- RFC 791 https://www.rfc-editor.org/rfc/rfc791 : class A/B/C leading bits.
- RFC 5771 https://www.rfc-editor.org/rfc/rfc5771.html : multicast blocks from 224.0.0.0 to 239.255.255.255.

## Cases (expected vs engine)
All expected network, broadcast, mask, wildcard, address count and host range values come from python3's ipaddress module (command pattern in the test file); types come from the RFC tables.
| Case | Expected | Engine |
| --- | --- | --- |
| 192.168.1.10/24 | 192.168.1.0/24, .255, .1-.254, 254 hosts, class C, private | same |
| 10.20.30.40 255.255.252.0 (and /mask form) | 10.20.28.0/22, 10.20.31.255, 1022 hosts | same |
| 172.16.5.4/12 | 172.16.0.0/12, 172.31.255.255, 255.240.0.0, 1,048,574 hosts | same |
| 203.0.113.7/31 | .6-.7, 2 hosts, no broadcast, TEST-NET-3 | same |
| 8.8.8.8/32 | 1 host, public | same |
| 1.2.3.4/30 | .5-.6, broadcast .7 | same |
| 0.0.0.0/0 | 4,294,967,296 addresses | same |
| 224.0.0.5/4 | 224.0.0.0/4, 239.255.255.255, class D, multicast | same |
| 172.32.0.1/16 | public (outside 172.16/12) | same |
| 100.64.1.1/10 | shared address space | same |
| 169.254.10.20/16 | link-local | same |
| 192.168.1.10 with /26 selected | 192.168.1.0/26, 62 hosts | same |
| network address itself; 8 bad inputs | note; message | same |

## Mismatches and fixes
None in the engine; one test name corrected.

## Not verified
- IPv6 is not supported. Python's is_private flag is broader than RFC 1918 (it includes documentation and other blocks), so the type labels were checked against the RFC tables rather than that flag.
