# What dwers.com served before the calculator site (recorded 2026-12-31 04:15 UTC)

dwers.com was NOT on a Cloudflare Worker. It was the Dwers ledger web app on Firebase Hosting (site dwers-9e361),
reached through these Cloudflare DNS records in zone dwers.com (zone id d2f0b770c511c511c02ad3290b4ae33a):

| id | type | name | content | proxied |
| --- | --- | --- | --- | --- |
| 6a0c8cbf69c575e053af5a86719bab91 | A | dwers.com | 199.36.158.100 | true |
| 5c8173e163a79fdddb6d091b0ec1d921 | CNAME | www.dwers.com | dwers-9e361.web.app | true |
| 314644e5fc6208d97dd524001fa9a03c | TXT | dwers.com | "hosting-site=dwers-9e361" | false |

No Worker routes and no Worker custom domains existed on dwers.com.
Account Workers at that time: picmeto-ai, ratehike-watch, studyinswat (none on dwers.com).

## To put it back
1. Remove the Worker custom domains dwers.com and www.dwers.com (Workers > calculator Worker > Domains).
2. Re-create the three DNS records above exactly (A 199.36.158.100 proxied; CNAME www -> dwers-9e361.web.app proxied; TXT kept).
3. Firebase Hosting custom domain settings were never touched, so the app comes back as before.

## What changed (2026-12-31 ~05:10 UTC)
- Deleted the A dwers.com and CNAME www.dwers.com records above (TXT kept).
- New Worker `dwers-calculators` (static assets + src/worker.js), workers.dev disabled.
- Worker custom domains: dwers.com, www.dwers.com (301 to dwers.com), app.dwers.com (reverse proxy to dwers-9e361.web.app).
- dwers.com/privacy.html, /delete-account.html, /.well-known/assetlinks.json proxied from Firebase (checked live: same content).
- Source: github.com/dwers/dwers branch `calculator-site` (commit c4b6eec), folder calculator-site/. main untouched.
- Deploy method (no API token here): bundle.json pushed to that branch, a temporary queue-triggered loader Worker copied it into a
  temporary KV namespace, then the Cloudflare MCP uploaded assets + script from KV. Loader Worker, queue and KV namespace deleted afterwards.
