// Cloudflare Worker for dwers.com (calculators), www.dwers.com (redirect) and app.dwers.com (Dwers money app).
const APP_ORIGIN = 'https://dwers-9e361.web.app'; // Firebase Hosting site of the Dwers ledger app
const APEX = 'dwers.com';
// Paths on dwers.com that the Dwers app's Google Play listing and Android app link depend on.
const APP_PATHS = new Set(['/privacy', '/privacy.html', '/delete-account', '/delete-account.html', '/.well-known/assetlinks.json']);
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'";

async function proxy(request, url, publicHost) {
  const target = new URL(url.pathname + url.search, APP_ORIGIN);
  const headers = new Headers(request.headers);
  headers.delete('host');
  const init = { method: request.method, headers, redirect: 'manual' };
  if (!['GET', 'HEAD'].includes(request.method)) init.body = request.body;
  const res = await fetch(target, init);
  const out = new Response(res.body, res);
  const loc = out.headers.get('location');
  if (loc && loc.startsWith(APP_ORIGIN)) out.headers.set('location', `https://${publicHost}${loc.slice(APP_ORIGIN.length)}`);
  return out;
}

// A versioned asset (?v=<first 10 hex of sha1>) is only cached for a year when the bytes really match the version,
// so a request that lands on a server still holding the previous file right after a deploy is never cached for long.
async function versionMatches(res, v) {
  try { const buf = await res.clone().arrayBuffer(); const d = new Uint8Array(await crypto.subtle.digest('SHA-1', buf)); return [...d].map(b => b.toString(16).padStart(2, '0')).join('').startsWith(v); } catch { return false; }
}
async function withHeaders(res, url) {
  const p0 = url.pathname; const v = url.searchParams.get('v');
  const fresh = v && res.ok && (p0.startsWith('/assets/') || p0.startsWith('/engines/')) ? await versionMatches(res, v) : false;
  const out = new Response(res.body, res);
  const h = out.headers;
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  const type = h.get('content-type') || '';
  if (type.includes('text/html')) { h.set('Content-Security-Policy', CSP); h.set('X-Frame-Options', 'DENY'); }
  const p = url.pathname;
  if (url.searchParams.has('v') && (p.startsWith('/assets/') || p.startsWith('/engines/'))) h.set('Cache-Control', fresh ? 'public, max-age=31536000, immutable' : 'no-store');
  else if (p === '/sw.js' || type.includes('text/html')) h.set('Cache-Control', 'no-cache');
  else if (p.startsWith('/assets/') || p.startsWith('/engines/')) h.set('Cache-Control', 'public, max-age=0, must-revalidate');
  else if (p.startsWith('/icons/')) h.set('Cache-Control', 'public, max-age=86400');
  if (p === '/.well-known/assetlinks.json') h.set('Content-Type', 'application/json');
  if (p === '/manifest.webmanifest') h.set('Content-Type', 'application/manifest+json');
  return out;
}

async function feedback(request, env) {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
  const ct = request.headers.get('content-type') || '';
  if (!ct.includes('application/x-www-form-urlencoded') && !ct.includes('multipart/form-data')) return new Response('Bad request', { status: 400 });
  const form = await request.formData();
  const message = String(form.get('message') || '').trim().slice(0, 2000);
  const page = String(form.get('page') || '').trim().slice(0, 200);
  if (!message) return new Response('Please describe the problem.', { status: 400 });
  const entry = { at: new Date().toISOString(), page, message, country: request.cf?.country || '' };
  if (env.FEEDBACK) await env.FEEDBACK.put(`fb:${entry.at}:${crypto.randomUUID().slice(0, 8)}`, JSON.stringify(entry), { expirationTtl: 60 * 60 * 24 * 180 });
  else console.log('feedback', JSON.stringify(entry));
  return Response.redirect(`https://${APEX}/thanks`, 303);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    if (host === `www.${APEX}`) { url.hostname = APEX; return Response.redirect(url.toString(), 301); }
    if (host === `app.${APEX}`) return proxy(request, url, host);
    if (APP_PATHS.has(url.pathname)) {
      try {
        const res = await proxy(request, url, APEX);
        if (res.status < 400) return res;
      } catch (e) { /* fall back to the copy shipped with the site */ }
      const local = url.pathname === '/privacy' ? '/privacy.html' : url.pathname === '/delete-account' ? '/delete-account.html' : url.pathname;
      return withHeaders(await env.ASSETS.fetch(new Request(new URL(local, url.origin), request)), url);
    }
    if (url.pathname === '/app' || url.pathname.startsWith('/app/')) {
      return Response.redirect(`https://app.${APEX}${url.pathname.slice(4) || '/'}${url.search}`, 301);
    }
    if (url.pathname === '/api/feedback') return feedback(request, env);
    return withHeaders(await env.ASSETS.fetch(request), url);
  },
};
