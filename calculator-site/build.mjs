// Build the dwers.com calculator site into ./public.  Run: node build.mjs
import { readdir, readFile, writeFile, mkdir, rm, cp, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderResult, renderInputs, defaults, esc, money, pickPeriod, divisor, STR, promptHtml, hintFor } from './site/render.js';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'public');
const SITE = 'https://dwers.com';
const LEGACY = '/mnt/project-files/dwers/cloudflare-site/public'; // Dwers app files kept on dwers.com
const BUILT = new Date().toISOString().slice(0, 10);
// Release schedule: releases.json maps id -> 'YYYY-MM-DD'. An engine dated after BUILD_DATE is left out of the site entirely.
const BUILD_DATE = process.env.BUILD_DATE || BUILT;
const RELEASES = await readFile(join(dirname(fileURLToPath(import.meta.url)), 'releases.json'), 'utf8').then(JSON.parse).catch(() => ({}));

const ORDER = ['uk-take-home-pay-calculator', 'australia-pay-calculator', 'us-paycheck-calculator', 'brutto-netto-rechner',
  'us-income-tax-calculator', 'canada-income-tax-calculator', 'australia-income-tax-calculator', 'hourly-to-salary-calculator',
  'us-overtime-pay-calculator', 'us-bonus-tax-calculator', 'uk-pension-salary-sacrifice-calculator', 'uk-student-loan-repayment-calculator',
  'us-self-employment-tax-calculator', 'sales-tax-vat-calculator', 'us-capital-gains-tax-calculator', 'uk-capital-gains-tax-calculator'];
const CATS = {
  'pay-and-salary': { en: 'Pay and salary', de: 'Gehalt und Lohn', blurb: 'Take-home pay, paychecks, hourly wages, overtime and bonuses.' },
  'income-tax': { en: 'Income tax', de: 'Einkommensteuer', blurb: 'Income tax, self-employment tax and capital gains tax.' },
  'pensions-and-loans': { en: 'Pensions and student loans', de: 'Rente und Studienkredite', blurb: 'Pension contributions, salary sacrifice and student loan repayments.' },
  'everyday': { en: 'Everyday', de: 'Alltag', blurb: 'Tips, discounts, grades, fuel, bills, budgets, sales tax and other everyday sums.' },
  'mortgages-and-loans': { en: 'Mortgages and loans', de: 'Kredite und Baufinanzierung', blurb: 'Mortgage payments, loans, refinancing, credit cards and paying off debt.' },
  'savings-and-investing': { en: 'Savings and investing', de: 'Sparen und Anlegen', blurb: 'Compound interest, savings goals, retirement, investment returns and inflation.' },
  'health-and-fitness': { en: 'Health and fitness', de: 'Gesundheit und Fitness', blurb: 'BMI, calories, body fat, pregnancy and other health calculators.' },
  'math': { en: 'Math', de: 'Mathematik', blurb: 'Percentages, fractions, statistics, geometry and everyday maths.' },
  'dates-and-time': { en: 'Dates and time', de: 'Datum und Zeit', blurb: 'Age, days between dates, hours worked and time zones.' },
  'home-and-building': { en: 'Home and building', de: 'Haus und Bau', blurb: 'Concrete, square footage, paint, tiles, roofing and energy use.' },
  'conversions': { en: 'Conversions', de: 'Umrechnung', blurb: 'Length, weight, volume, temperature, cooking and more.' },
  'science-and-tech': { en: 'Science and tech', de: 'Wissenschaft und Technik', blurb: "Ohm's law, wind chill, heat index, subnets, download times and other science sums." },
  'business': { en: 'Business', de: 'Business', blurb: 'Profit margin, markup, commission, depreciation and break-even.' },
};
const COUNTRY = { ALL: 'All countries', US: 'United States', UK: 'United Kingdom', CA: 'Canada', AU: 'Australia', DE: 'Germany' };
const ICON = { UK: ['£', ''], US: ['$', 'r'], CA: ['C$', ''], AU: ['A$', 'r'], DE: ['€', ''], ALL: ['%', 'r'] };
function category(m) {
  if (m.category && CATS[m.category]) return m.category;
  const id = m.id;
  if (/student-loan|pension|sacrifice/.test(id)) return 'pensions-and-loans';
  if (/income-tax|self-employment|capital-gains/.test(id)) return 'income-tax';
  if (/sales-tax|vat/.test(id)) return 'everyday';
  return 'pay-and-salary';
}

const hash = s => createHash('sha1').update(s).digest('hex').slice(0, 10);
async function write(rel, content) { const p = join(OUT, rel); await mkdir(dirname(p), { recursive: true }); await writeFile(p, content); }
const exists = async p => { try { await stat(p); return true; } catch { return false; } };

// ---------- load engines ----------
const engines = [];
const skipped = [];
const held = [];
const shared = [];
for (const f of (await readdir(join(ROOT, 'engines'))).filter(f => f.endsWith('.js')).sort()) {
  try {
    const mod = await import(pathToFileURL(join(ROOT, 'engines', f)).href + `?t=${Date.now()}`);
    if (!mod.META || !mod.INPUTS || typeof mod.calculate !== 'function') { shared.push(f); continue; } // shared module
    const m = mod.META;
    if (RELEASES[m.id] && RELEASES[m.id] > BUILD_DATE) { held.push(`${m.id} (${RELEASES[m.id]})`); continue; }
    if (m.id !== f.replace(/\.js$/, '')) throw new Error(`META.id ${m.id} does not match file name`);
    const dv = defaults(mod.INPUTS);
    const r = mod.calculate(dv);
    if (!r || !r.headline || !Array.isArray(r.lines)) throw new Error('calculate(defaults) returned no headline/lines');
    for (const i of mod.INPUTS) if (i.type === 'select' && !i.options.some(o => o.value === i.default)) throw new Error(`default of ${i.id} not in options`);
    engines.push({ file: f, mod, meta: m, inputs: mod.INPUTS, def: dv, res: r, cat: category(m) });
  } catch (e) { skipped.push(`${f}: ${e.message}`); }
}
engines.sort((a, b) => ((ORDER.indexOf(a.meta.id) + 1 || 99) - (ORDER.indexOf(b.meta.id) + 1 || 99)) || a.meta.id.localeCompare(b.meta.id));

const USED = Object.keys(CATS).filter(c => engines.some(e => e.cat === c));
// ---------- assets ----------
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const css = await readFile(join(ROOT, 'site/site.css'), 'utf8');
const renderSrc = await readFile(join(ROOT, 'site/render.js'), 'utf8');
const vRender = hash(renderSrc);
const receiptSrc = await readFile(join(ROOT, 'site/receipt.js'), 'utf8');
const vReceipt = hash(receiptSrc);
const calcSrc = (await readFile(join(ROOT, 'site/calc.js'), 'utf8')).replace("'./render.js'", `'./render.js?v=${vRender}'`).replace("'./receipt.js'", `'./receipt.js?v=${vReceipt}'`);
const homeSrc = (await readFile(join(ROOT, 'site/home.js'), 'utf8')).replace("'./render.js'", `'./render.js?v=${vRender}'`);
const V = { css: hash(css), calc: hash(calcSrc), home: hash(homeSrc) };
await write('assets/site.css', css);
await write('assets/render.js', renderSrc);
await write('assets/receipt.js', receiptSrc);
await write('assets/calc.js', calcSrc);
await write('assets/home.js', homeSrc);
await write('assets/request.js', await readFile(join(ROOT, 'site/request.js'), 'utf8'));
const engHash = {};
for (const f of [...shared, ...engines.map(e => e.file)]) {
  const src = await readFile(join(ROOT, 'engines', f), 'utf8');
  engHash[f] = hash(src);
  await write(`engines/${f}`, src);
}
await cp(join(LEGACY, 'icons'), join(OUT, 'icons'), { recursive: true });
// Files the Dwers app's Google Play listing depends on (served by the Worker from Firebase; these are fallbacks)
for (const f of ['privacy.html', 'delete-account.html', '.well-known/assetlinks.json']) {
  if (await exists(join(LEGACY, f))) { await mkdir(dirname(join(OUT, f)), { recursive: true }); await cp(join(LEGACY, f), join(OUT, f)); }
}

// ---------- page shell ----------
function head({ title, desc, path, lang = 'en', jsonld = [], noindex = false }) {
  const url = SITE + path;
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website"><meta property="og:site_name" content="Dwers"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/icons/icon-512.png">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#e84430">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/icons/icon-192.png" type="image/png"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Nunito:wght@400;700;800&display=swap">
<link rel="stylesheet" href="/assets/site.css?v=${V.css}">
${jsonld.map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>`;
}
const NAV = [['/income-tax-calculator', 'Tax', 'Steuern'], ['/mortgages-and-loans', 'Loans', 'Kredite'], ['/health-and-fitness', 'Health', 'Gesundheit'], ['/math', 'Math', 'Mathe'], ['/#all', 'All', 'Alle']];
const POPULAR = ['income-tax-calculator', 'mortgage-calculator', 'bmi-calculator', 'percentage-calculator', 'age-calculator', 'loan-calculator', 'compound-interest-calculator', 'scientific-calculator', 'calorie-calculator', 'gpa-calculator'];
function top(lang = 'en') {
  const de = lang === 'de';
  return `<body><a class="skip" href="#main">${de ? 'Zum Inhalt' : 'Skip to content'}</a>
<header class="top"><div class="wrap"><nav aria-label="${de ? 'Hauptmenü' : 'Main'}"><a class="logo" href="/"><span class="cube" aria-hidden="true">D</span>Dwers</a>
<div class="navl">${NAV.map(([href, en, d]) => `<a href="${href}">${de ? d : en}</a>`).join('')}</div></nav></div></header>`;
}
function foot(lang = 'en') {
  const de = lang === 'de';
  return `<footer class="foot"><div class="wrap"><span>© ${BUILT.slice(0, 4)} Dwers · ${de ? 'Information, keine Finanzberatung' : 'Information only, not professional advice'}</span>
<span><a href="/about">${de ? 'Über uns' : 'About'}</a> · <a href="/about#how-we-check">${de ? 'So prüfen wir' : 'How we check'}</a> · <a href="/site-privacy">${de ? 'Datenschutz' : 'Privacy'}</a> · <a href="/request-a-calculator">${de ? 'Rechner anfragen' : 'Request a calculator'}</a> · <a href="https://app.dwers.com">${de ? 'Dwers-App' : 'Dwers app'}</a></span></div></footer>`;
}
const card = e => { const [s, c] = ICON[e.meta.country] || ICON.ALL; return `<a class="card" href="/${e.meta.id}" data-c="${esc(e.meta.country)}" data-search="${esc([e.meta.title, e.meta.short, COUNTRY[e.meta.country] || '', CATS[e.cat]?.en || ''].join(' ').toLowerCase())}"><span class="ic ${c}" aria-hidden="true">${esc(s)}</span><h3>${esc(e.meta.short)}</h3><p>${esc(COUNTRY[e.meta.country] || '')} · ${esc(e.meta.year)}</p></a>`; };
const org = { '@type': 'Organization', name: 'Dwers', url: SITE + '/', logo: SITE + '/icons/icon-512.png' };
const fmtDate = (d, lang) => { try { return new Date(d + 'T00:00:00Z').toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); } catch { return d; } };

// ---------- calculator pages ----------
for (const e of engines) {
  const m = e.meta, lang = m.lang === 'de' ? 'de' : 'en', S = STR[lang];
  const path = `/${m.id}`;
  const cur = e.res.currency || m.currency;
  const periodic = (m.periods || []).length > 0;
  const p = pickPeriod(m, e.res, null);
  const main = e.inputs.find(i => i.main) || e.inputs.find(i => i.type === 'money');
  const mainTxt = main ? (main.type === 'money' ? money(e.def[main.id], cur, lang, false) : String(e.def[main.id])) : '';
  const headTxt = money(periodic ? e.res.headline.amount / divisor(p, e.res) : e.res.headline.amount, cur, lang, periodic ? null : true);
  const cmpDefault = main ? Math.round((Number(e.def[main.id]) || 0) * 1.2 * 100) / 100 : 0;
  const related = [...engines.filter(x => x !== e && x.cat === e.cat), ...engines.filter(x => x !== e && x.cat !== e.cat && x.meta.country === m.country && m.country !== 'ALL')].slice(0, 6);
  const catName = CATS[e.cat][lang];
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: m.title, url: SITE + path, description: m.description, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', inLanguage: lang, dateModified: m.checked, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: m.currency }, publisher: org },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: S.home, item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: catName, item: `${SITE}/${e.cat}` }, { '@type': 'ListItem', position: 3, name: m.short, item: SITE + path }] },
  ];
  if (m.faq?.length) jsonld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: m.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  const html = `${head({ title: `${m.title} | Dwers`, desc: m.description, path, lang, jsonld })}
${top(lang)}
<div class="mini" id="mini" hidden><span>${esc(e.res.headline.label)}</span><b></b></div>
<main id="main" class="wrap">
<nav class="crumbs" aria-label="${lang === 'de' ? 'Brotkrumen' : 'Breadcrumb'}"><a href="/">${esc(S.home)}</a> / <a href="/${e.cat}">${esc(catName)}</a> / <span>${esc(m.short)}</span></nav>
<div class="phead"><h1>${esc(m.title)}</h1><p>${esc(m.description)}</p>
<span class="badge">${['pay-and-salary','income-tax','pensions-and-loans','mortgages-and-loans','savings-and-investing','everyday','business'].includes(e.cat) ? `${esc(S.updated)} ${esc(m.year)} · ${esc(S.badgeChecked)}` : (lang === 'de' ? 'Geprüft am' : 'Checked')} ${esc(fmtDate(m.checked, lang))}</span></div>
<div class="calcgrid">
<section class="cbox" aria-labelledby="in-h"><h2 class="boxh" id="in-h">${esc(S.inputsTitle)}</h2>
<form id="calc" class="cform" novalidate aria-label="${esc(m.short)}">${renderInputs(e.inputs, e.def, lang, cur)}</form>
<div class="cbtns"><button type="button" class="btn ghost small" id="clear">${esc(S.clear)}</button></div></section>
<section class="rbox" aria-labelledby="out-h"><h2 class="boxh red" id="out-h">${esc(S.results)}</h2>
<div class="answer" id="answer" aria-live="polite">${promptHtml(e.inputs, lang)}</div>
<div class="ractions"><button type="button" class="btn red" id="add">${esc(S.add)}</button><button type="button" class="btn" id="pdf">${esc(S.pdf)}</button><button type="button" class="btn ghost small" id="share">${esc(S.share)}</button><button type="button" class="btn ghost small" id="print">${esc(S.print)}</button></div>
<p class="addmsg muted" id="addmsg" aria-live="polite"></p>
</section>
</div>
<div class="ad-slot" hidden data-slot="after-answer"></div>
<section class="sec list" aria-labelledby="ls-h" style="padding-bottom:0"><h2 id="ls-h" style="font-size:28px">${esc(S.listTitle)} <span id="listcount" class="muted"></span></h2><div id="calclist"><p class="muted">${esc(S.listNone)}</p></div>
<div class="actions" id="listactions" hidden><button type="button" class="btn red" id="pdf2">${esc(S.pdf)}</button><button type="button" class="btn ghost small" id="clearlist">${esc(S.clearList)}</button></div></section>
${main && ['money', 'number', 'percent'].includes(main.type) && m.compare !== false ? `<section class="sec cmp panel" aria-labelledby="cmp-h" style="margin-top:22px;padding:20px"><h2 id="cmp-h" style="font-size:28px">${esc(S.compare)}</h2>
<div class="field"><label for="cmpval">${esc(S.compareWith)}: ${esc(main.label)}</label><div class="inbox"><input type="number" inputmode="decimal" id="cmpval" value="" placeholder="${esc(lang === 'de' ? 'Anderen Betrag eingeben' : 'Type another amount')}" step="${main.step ?? 'any'}"></div></div><div id="cmpout" aria-live="polite"></div></section>` : ''}
<section class="sec method prose" aria-labelledby="m-h"><h2 id="m-h">${esc(S.method)}</h2>
<ol>${(m.method || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol>
${m.assumptions?.length ? `<h3>${esc(S.assumptions)}</h3><ul>${m.assumptions.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
<h3>${esc(S.sources)}</h3><ul>${(m.sources || []).map(s => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.label)}</a></li>`).join('')}</ul>
<p class="byline">${esc(S.checked)} ${esc(fmtDate(m.checked, lang))}. ${esc(S.builtBy)} <a href="/about#how-we-check">${esc(S.howWeCheck)}</a> · <a href="/about#contact">${esc(S.report)}</a></p></section>

<div class="ad-slot" hidden data-slot="in-content"></div>
${m.guide ? `<section class="sec prose" aria-labelledby="g-h"><h2 id="g-h">${esc(S.guide)}</h2>${m.guide.split(/\n\n+/).map(x => `<p>${esc(x)}</p>`).join('')}</section>` : ''}
${m.faq?.length ? `<section class="faq prose" aria-labelledby="faq-head"><h2 id="faq-head">${esc(S.faq)}</h2>${m.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</section>` : ''}
${related.length ? `<section class="sec related" aria-labelledby="r-h"><h2 id="r-h">${esc(S.related)}</h2><div class="grid">${related.map(card).join('')}</div></section>` : ''}
${m.lang === 'de' ? '' : `<p class="reqline">Missing something? <a class="btn ghost" href="/request-a-calculator?from=${esc(m.id)}">Request a calculator</a></p>`}
<p class="disclaimer">${esc(e.cat === 'health-and-fitness' ? 'General information, not medical advice. Results are estimates.' : ['pay-and-salary','income-tax','pensions-and-loans','mortgages-and-loans','savings-and-investing','everyday','business'].includes(e.cat) ? S.notAdvice : 'Results are for information. Check anything important before you rely on it.')}</p>
</main>
${foot(lang)}
<script type="module" src="/assets/calc.js?v=${V.calc}" data-engine="/engines/${e.file}?v=${engHash[e.file]}"></script>
</body></html>`;
  await write(`${m.id}/index.html`, html);
}

// ---------- home ----------
const heroE = engines.find(x => x.meta.id === 'uk-take-home-pay-calculator') || engines.find(x => (x.meta.periods || []).includes('month')) || engines[0];
let heroHtml = '';
if (heroE) {
  const mainI = heroE.inputs.find(i => i.main) || heroE.inputs[0];
  const cur = heroE.res.currency || heroE.meta.currency;
  const per = (heroE.meta.periods || []).includes('month') ? 12 : 1;
  const deds = heroE.res.lines.filter(l => l.kind !== 'info' && !l.unit && l.amount > 0).slice(0, 3);
  const max = Math.max(1, ...deds.map(l => l.amount));
  const smax = mainI.max ?? Math.max(10, Math.round((Number(mainI.default) || 10) * 4));
  heroHtml = `<div class="stage"><div class="tilt" id="hero-calc" data-engine="/engines/${heroE.file}?v=${engHash[heroE.file]}" data-main="${esc(mainI.id)}">
<small>dwers.com/${esc(heroE.meta.id)}</small>
<h2 style="font-size:24px;margin:4px 0 0">${esc(heroE.meta.short)}</h2>
<label for="hero-s">${esc(mainI.label)}</label>
<div class="inbox hero-in"><span class="pre">£</span><input type="number" inputmode="decimal" id="hero-s" min="0" step="${mainI.step ?? 1}" placeholder="${esc(hintFor(mainI, 'en'))}" autocomplete="off"></div>
<div class="res"><small style="color:var(--ink)">${esc(heroE.res.headline.label)}${per === 12 ? ' each month' : ''}</small><b>–</b></div>
<div class="rows"><p class="muted" style="margin:6px 0">Type a salary to see where your money goes.</p></div>
<small>${esc(heroE.meta.year)} rates · checked ${esc(fmtDate(heroE.meta.checked, 'en'))} · <a href="/${esc(heroE.meta.id)}">Open full calculator</a></small>
</div></div>`;
}
const countries = ['ALL', ...['US', 'UK', 'CA', 'AU', 'DE'].filter(c => engines.some(e => e.meta.country === c))];
const usedCats = USED;
const homeLd = [
  { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Dwers', alternateName: ['Dwers Calculators', 'dwers.com'], url: SITE + '/', description: 'Free online calculators for tax, pay, loans, health, math, dates and conversions.', inLanguage: 'en', publisher: org },
  { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: engines.map((e, k) => ({ '@type': 'ListItem', position: k + 1, url: `${SITE}/${e.meta.id}`, name: e.meta.title })) },
];
await write('index.html', `${head({ title: 'Dwers: Free Online Calculators for Tax, Loans, Health and Math', desc: `${engines.length} free calculators for pay, tax, mortgages, health, math, dates and conversions, checked against official sources, with answers as you type.`, path: '/', jsonld: homeLd })}
${top()}
<main id="main">
<section class="hero"><div class="wrap">
<div><h1>Free calculators you can trust</h1>
<p>${engines.length} calculators for pay, tax, mortgages, health, math, dates and more. Answers as you type, every one tested against official sources.</p>
<form class="search" role="search"><label for="q" class="skip">Search calculators</label><input id="q" type="search" placeholder="Search, like mortgage, BMI or percentage" autocomplete="off"><button class="btn">Find</button></form></div>
${heroHtml}
</div></section>
<section class="sec"><div class="wrap">
<h2>Popular calculators</h2>
<nav class="chips popular" aria-label="Popular calculators">${POPULAR.map(id => engines.find(e => e.meta.id === id)).filter(Boolean).map(e => `<a class="chip" href="/${e.meta.id}">${esc(e.meta.short)}</a>`).join('')}</nav>
<h2 id="all-h" style="margin-top:28px">All calculators</h2>
<div class="chips" role="group" aria-label="Filter by country">${countries.map(c => `<button type="button" class="chip" data-country="${c}" aria-pressed="${c === 'ALL'}">${esc(c === 'ALL' ? 'All' : COUNTRY[c])}</button>`).join('')}</div>
<div class="chips cats">${usedCats.map(c => `<a class="chip" href="/${c}">${esc(CATS[c].en)}</a>`).join('')}</div>
<p id="none" class="none" hidden>No calculator for that yet. <a class="btn" id="req-link" href="/request-a-calculator">Request it</a></p>
<div id="all">${usedCats.map(c => { const l = engines.filter(e => e.cat === c); return `<section class="catsec" data-cat="${c}"><h3><a href="/${c}">${esc(CATS[c].en)}</a> <span class="muted">${l.length}</span></h3><div class="grid">${l.map(card).join('')}</div></section>`; }).join('')}</div>
<div class="ad-slot" hidden data-slot="home"></div>
</div></section>
<section class="appband"><div class="wrap"><div><h2>Track your money with the Dwers app</h2><p style="margin:6px 0 0">Your money book for income, expenses and shared loans with friends and family.</p></div><a class="btn red" href="https://app.dwers.com">Open the app</a></div></section>
</main>
${foot()}
<script type="module" src="/assets/home.js?v=${V.home}"></script>
</body></html>`);

// ---------- category hubs ----------
for (const c of usedCats) {
  const list = engines.filter(e => e.cat === c);
  await write(`${c}/index.html`, `${head({ title: `${CATS[c].en} calculators | Dwers`, desc: `${CATS[c].blurb} Free calculators with current rates for the US, UK, Canada, Australia and Germany.`, path: `/${c}`, jsonld: [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: CATS[c].en, item: `${SITE}/${c}` }] }] })}
${top()}<main id="main" class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>${esc(CATS[c].en)}</span></nav>
<div class="phead"><h1>${esc(CATS[c].en)} calculators</h1><p>${esc(CATS[c].blurb)}</p></div>
<div class="grid" style="margin:22px 0 48px">${list.map(card).join('')}</div></main>${foot()}</body></html>`);
}

// ---------- about, privacy, 404 ----------
const simple = (path, title, desc, body, opts = {}) => write(path === '/404' ? '404.html' : `${path.slice(1)}/index.html`, `${head({ title: `${title} | Dwers`, desc, path, noindex: opts.noindex })}${top()}<main id="main" class="wrap prose" style="padding-bottom:48px">${body}</main>${foot()}</body></html>`);
await simple('/about', 'About Dwers calculators', 'Who builds the Dwers calculators, how every calculator is checked against official sources, and how to report a problem.', `
<h1 style="margin-top:24px">About Dwers calculators</h1>
<p>Dwers is a small independent project that also makes the Dwers money app. The calculators are free, need no account and work on any phone or computer.</p>
<h2 id="editorial">Editorial policy</h2>
<p>Every figure comes from an official source: tax authorities such as HMRC, the IRS and state revenue departments, the Canada Revenue Agency, the Australian Taxation Office and the German Federal Ministry of Finance. Each calculator page lists the exact pages used and the date the rates were last checked.</p>
<p>The calculators give estimates for information. They are not financial, tax or legal advice, and they do not replace a payslip, a tax return or a professional adviser.</p>
<h2 id="how-we-check">How we check calculators</h2>
<p>Before a calculator goes live, it is tested against worked examples and tables published by the tax authority, and against at least one trusted independent calculator, across low, middle, high and very high incomes. A calculator only goes live when the results match, allowing only for the rounding the official method uses.</p>
<p>When rates change, such as at the start of a new tax year, the tests are run again with the new figures before the page is updated, and the "checked on" date changes.</p>
<h2 id="contact">Report a problem</h2>
<p>If a result looks wrong, tell us which calculator, what you entered and what you expected. Please don't include your name, address or other personal details.</p>
<form class="fb" method="post" action="/api/feedback"><label for="fb-page">Calculator or page</label><input id="fb-page" name="page" maxlength="200">
<label for="fb-msg">What looks wrong?</label><textarea id="fb-msg" name="message" rows="5" maxlength="2000" required></textarea>
<p><button class="btn" type="submit">Send</button></p></form>`);
await simple('/site-privacy', 'Privacy on the Dwers calculators', 'How the Dwers calculator site handles your data: no account, results stay on your device.', `
<h1 style="margin-top:24px">Privacy on the Dwers calculators</h1>
<p>This page covers the calculators on dwers.com. The Dwers money app has its own <a href="/privacy.html">privacy policy</a>.</p>
<h2>What you type</h2><p>Calculations run in your browser. The numbers you enter are not sent to us. If you tap Save, the result is stored only on your device, in your browser's storage, and you can remove it at any time. A shared link contains the numbers you entered, so only share it with people you are happy to show them to.</p>
<h2>Hosting</h2><p>The site is hosted by Cloudflare, which processes basic technical data such as your IP address to deliver pages and protect the site. Fonts are loaded from Google Fonts.</p>
<h2>Searches, requests and problem reports</h2><p>When you search the calculator list, we store the search words, how many calculators matched, the day and your country (worked out by Cloudflare from your connection). When you send a calculator request or a problem report, we store what you wrote, the page, the day and your country. We never store your IP address, set cookies or link these to you, and we remove anything that looks like an email address, phone number or link. We use them only to decide which calculators to build or fix next.</p>
<h2>Advertising</h2><p>The site may show advertising in future to keep the calculators free. Before any advertising that uses cookies is turned on, this page will be updated and visitors in the UK, the European Economic Area and Switzerland will be asked for consent.</p>
<p class="muted">Last updated ${esc(fmtDate(BUILT, 'en'))}.</p>`);
await simple('/request-a-calculator', 'Request a calculator', 'Tell us which calculator you need. Requests are anonymous and checked every day.', `
<h1 style="margin-top:24px">Request a calculator</h1>
<p>Can't find the calculator you need, or want a feature added to one? Tell us below. We read every request each day and build the most wanted ones first.</p>
<form class="fb" id="reqform" method="post" action="/api/request">
<label for="rq-calc">Which calculator?</label><input id="rq-calc" name="calculator" maxlength="80" required placeholder="e.g. Pakistan income tax, solar panel size">
<label for="rq-det">What should it work out? (optional)</label><textarea id="rq-det" name="details" rows="4" maxlength="400" placeholder="e.g. monthly tax on my salary for 2026-27"></textarea>
<label for="rq-cty">For which country? (optional)</label><select id="rq-cty" name="market"><option value="">Any country</option>${[['US', 'United States'], ['UK', 'United Kingdom'], ['CA', 'Canada'], ['AU', 'Australia'], ['DE', 'Germany'], ['PK', 'Pakistan'], ['IN', 'India'], ['AE', 'United Arab Emirates'], ['SA', 'Saudi Arabia'], ['OTHER', 'Another country']].map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>
<input type="hidden" name="page" id="rq-page" value="">
<p><button class="btn red" type="submit">Send request</button></p></form>
<p class="muted">Requests are anonymous. We don't ask for your name or email and don't store your IP address. Please don't include personal details.</p>
<script type="module" src="/assets/request.js?v=${hash(await readFile(join(ROOT, 'site/request.js'), 'utf8'))}"></script>`);
await simple('/thanks-request', 'Thanks for your request', 'Thanks for your request.', `<h1 style="margin-top:24px">Thanks, we got your request</h1><p>We check requests every day and build the most wanted calculators first. <a href="/">Back to the calculators</a>.</p>`, { noindex: true });
await simple('/404', 'Page not found', 'This page does not exist.', `<h1 style="margin-top:24px">Page not found</h1><p>That page doesn't exist. Try the <a href="/">calculator list</a>.</p>`, { noindex: true });
await simple('/thanks', 'Thanks for your report', 'Thanks for your report.', `<h1 style="margin-top:24px">Thanks</h1><p>Your report was received. <a href="/">Back to the calculators</a>.</p>`, { noindex: true });

// ---------- sitemap, robots, manifest, sw ----------
const urls = [['/', BUILT], ...usedCats.map(c => [`/${c}`, BUILT]), ...engines.map(e => [`/${e.meta.id}`, e.meta.checked]), ['/about', BUILT], ['/site-privacy', BUILT], ['/request-a-calculator', BUILT]];
await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${SITE}${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
await write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
await write('manifest.webmanifest', JSON.stringify({ id: '/', name: 'Dwers calculators', short_name: 'Dwers', description: 'Free take-home pay and tax calculators with current rates.', start_url: '/', scope: '/', display: 'standalone', background_color: '#e84430', theme_color: '#e84430', lang: 'en', categories: ['finance', 'utilities'], icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' }, { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 2));
const swVersion = 'dwers-calc-' + hash(JSON.stringify(V) + JSON.stringify(engHash));
await write('sw.js', `// Service worker for the dwers.com calculators. Replaces the old Dwers app worker at this scope.
const VERSION = '${swVersion}';
const PRECACHE = ['/', '/assets/site.css?v=${V.css}', '/assets/render.js?v=${vRender}', '/assets/calc.js?v=${V.calc}', '/assets/home.js?v=${V.home}'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(PRECACHE)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; })
      .catch(() => caches.match(req).then(h => h || caches.match('/'))));
    return;
  }
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/engines/') || url.pathname.startsWith('/icons/')) {
    e.respondWith(caches.match(req).then(hit => { const net = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; }).catch(() => hit); return hit || net; }));
  }
});
`);

// Rates list for the daily check: every calculator that depends on official rates, with its tax year, sources and check date.
const RATE_CATS = ['pay-and-salary', 'income-tax', 'pensions-and-loans', 'mortgages-and-loans', 'savings-and-investing', 'everyday', 'health-and-fitness'];
await writeFile(join(ROOT, 'rates-manifest.json'), JSON.stringify(engines.filter(e => e.meta.country !== 'ALL' || /tax|vat|stamp/.test(e.meta.id)).filter(e => RATE_CATS.includes(e.cat)).map(e => ({ id: e.meta.id, country: e.meta.country, taxYear: e.meta.year, checked: e.meta.checked, sources: (e.meta.sources || []).map(x => x.url) })), null, 1) + '\n');
console.log(`Built ${engines.length} calculators: ${engines.map(e => e.meta.id).join(', ')}`);
if (held.length) console.log(`Held for later release (${held.length}): ${held.join(', ')}`);
if (skipped.length) console.log(`Skipped:\n  ${skipped.join('\n  ')}`);
