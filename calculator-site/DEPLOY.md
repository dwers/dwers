# Build, test and deploy the dwers.com calculator site

Build + test (no packages needed, Node 22):
    node tests/run-all.mjs        # runs build.mjs, then every tests/*.test.mjs

What gets uploaded:
- Worker script: src/worker.js (ES module, main module name "worker.js")
- Static assets: everything in public/ (built by build.mjs; do not edit by hand)
- Config: wrangler.jsonc (name dwers-calculators, assets binding ASSETS, html_handling drop-trailing-slash,
  not_found_handling 404-page, run_worker_first true, custom domains dwers.com, www.dwers.com, app.dwers.com)

With wrangler (if available): `npx wrangler deploy` from this folder.
With the Cloudflare API: create an assets upload session for script "dwers-calculators" with a manifest of every file in
public/ (path -> {hash, size}), upload the missing files, then PUT the script with metadata
{ main_module: "worker.js", compatibility_date: "2026-12-01", assets: { jwt, config: { html_handling: "drop-trailing-slash",
not_found_handling: "404-page", run_worker_first: true } }, bindings: [{ type: "assets", name: "ASSETS" }], observability: { enabled: true } }.
Then attach the three custom domains (this replaces the dwers.com A record and the www CNAME that point at Firebase; see restore/RESTORE.md).

Worker behaviour:
- www.dwers.com/* -> 301 https://dwers.com/*
- app.dwers.com/* -> reverse proxy to https://dwers-9e361.web.app (Dwers ledger app on Firebase), Location headers rewritten
- dwers.com /privacy, /privacy.html, /delete-account, /delete-account.html, /.well-known/assetlinks.json -> proxied from Firebase
  unchanged (Play listing + Android app links); local copies in public/ are used if Firebase fails or 404s
- dwers.com /app and /app/* -> 301 https://app.dwers.com/...
- POST /api/feedback -> stored in KV if a FEEDBACK KV binding exists, otherwise written to Worker logs; redirects to /thanks
- everything else -> static assets, with CSP and cache headers (HTML no-cache, ?v= assets immutable)

Owner steps after go-live: add app.dwers.com to Firebase Authentication > Settings > Authorized domains (Google sign-in),
submit https://dwers.com/sitemap.xml in Google Search Console.
