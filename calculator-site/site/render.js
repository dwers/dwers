// Shared rendering for calculator results: used by build.mjs (Node, server-side render) and calc.js (browser).
export const STR = {
  en: {
    year: 'year', month: 'month', fortnight: 'fortnight', biweekly: 'two weeks', semimonthly: 'half-month', week: 'week', day: 'day', hour: 'hour',
    per: { year: 'a year', month: 'a month', fortnight: 'a fortnight', biweekly: 'every two weeks', semimonthly: 'twice a month', week: 'a week', day: 'a day', hour: 'an hour' },
    tab: { year: 'Year', month: 'Month', fortnight: 'Fortnight', biweekly: 'Biweekly', semimonthly: 'Semi-monthly', week: 'Week', day: 'Day', hour: 'Hour' },
    breakdown: 'Where the money goes', item: 'Item', amount: 'Amount', share: 'Share', ofGross: 'of gross', marginal: 'Marginal rate', effective: 'Overall rate',
    more: 'More options', compare: 'What if', compareWith: 'Compare with', difference: 'Difference', save: 'Save', saved: 'Saved', share: 'Share', copied: 'Link copied', print: 'Print',
    savedTitle: 'Your saved results', savedNone: 'Saved results stay on this device only. Nothing is sent to us.', remove: 'Remove',
    method: 'How this is worked out', sources: 'Sources', checked: 'Rates checked on', assumptions: 'Assumptions', guide: 'Guide', faq: 'Questions people ask',
    example: 'Worked example', related: 'Related calculators', builtBy: 'Built and checked by the Dwers team.', howWeCheck: 'How we check calculators', report: 'Spotted a problem? Tell us',
    notAdvice: 'Information, not financial or tax advice. Results are estimates.', home: 'Home', all: 'All calculators', updated: 'Rates for', results: 'Result', net: 'You keep', details: 'Details', value: 'Value', and: 'and',
    inputsTitle: 'Your details', clear: 'Clear', add: '+ Add to list', added: 'Added', pdf: 'Convert to PDF', listTitle: 'Your calculations', listNone: 'Press "Add to list" to keep a calculation here. You can add several, from any calculator, then turn them into one PDF. They stay on this device.', clearList: 'Clear list', needResult: 'Enter your numbers first, then add the result.',
    dlg: { title: 'Make a PDF receipt', docTitle: 'Title', docTitleDef: 'Calculation receipt', name: 'Your name', forName: 'Prepared for (optional)', date: 'Date', ref: 'Reference no. (optional)', note: 'Note (optional)', make: 'Create PDF', cancel: 'Cancel', ready: 'Your PDF is ready', tDownload: 'Download', tShare: 'Share', download: 'Download PDF', open: 'Open PDF', sharePdf: 'Share PDF', shareHint: 'Opens your phone\'s share menu, so you can send the PDF on WhatsApp, Telegram, email and more.', noFileShare: 'This browser cannot attach the file directly. Download the PDF first, then attach it in WhatsApp or email.', whatsapp: 'WhatsApp', email: 'Email', copy: 'Copy summary', copied: 'Copied', close: 'Close', items: n => `${n} calculation${n === 1 ? '' : 's'} in this PDF`, empty: 'Add a calculation to the list first.' },
    pdfL: { receipt: 'Calculation receipt', date: 'Date', name: 'Name', forName: 'Prepared for', ref: 'Reference', note: 'Note', inputs: 'Your inputs', breakdown: 'Breakdown', footer: 'Estimates for information only, not tax or financial advice. Rates as checked on dwers.com.', yes: 'Yes' },
    exampleText: main => `Example with ${main} and the other options left as they are:`, badgeChecked: 'checked', yearly: 'Per year',
  },
  de: {
    year: 'Jahr', month: 'Monat', fortnight: 'zwei Wochen', biweekly: 'zwei Wochen', semimonthly: 'halben Monat', week: 'Woche', day: 'Tag', hour: 'Stunde',
    per: { year: 'im Jahr', month: 'im Monat', fortnight: 'alle zwei Wochen', biweekly: 'alle zwei Wochen', semimonthly: 'zweimal im Monat', week: 'pro Woche', day: 'pro Tag', hour: 'pro Stunde' },
    tab: { year: 'Jahr', month: 'Monat', fortnight: '2 Wochen', biweekly: '2 Wochen', semimonthly: 'Halbmonat', week: 'Woche', day: 'Tag', hour: 'Stunde' },
    breakdown: 'Wohin das Geld geht', item: 'Posten', amount: 'Betrag', share: 'Anteil', ofGross: 'vom Brutto', marginal: 'Grenzsteuersatz', effective: 'Gesamtbelastung',
    more: 'Weitere Angaben', compare: 'Was wäre, wenn', compareWith: 'Vergleichen mit', difference: 'Unterschied', save: 'Speichern', saved: 'Gespeichert', share: 'Teilen', copied: 'Link kopiert', print: 'Drucken',
    savedTitle: 'Ihre gespeicherten Ergebnisse', savedNone: 'Gespeicherte Ergebnisse bleiben nur auf diesem Gerät. Nichts wird an uns gesendet.', remove: 'Entfernen',
    method: 'So wird gerechnet', sources: 'Quellen', checked: 'Werte geprüft am', assumptions: 'Annahmen', guide: 'Ratgeber', faq: 'Häufige Fragen',
    example: 'Rechenbeispiel', related: 'Passende Rechner', builtBy: 'Erstellt und geprüft vom Dwers-Team.', howWeCheck: 'So prüfen wir die Rechner', report: 'Fehler entdeckt? Sagen Sie es uns',
    notAdvice: 'Information, keine Steuer- oder Finanzberatung. Alle Ergebnisse sind Schätzungen.', home: 'Start', all: 'Alle Rechner', updated: 'Werte für', results: 'Ergebnis', net: 'Netto', details: 'Details', value: 'Wert', and: 'und',
    inputsTitle: 'Ihre Angaben', clear: 'Leeren', add: '+ Zur Liste', added: 'Hinzugefügt', pdf: 'Als PDF', listTitle: 'Ihre Berechnungen', listNone: 'Tippen Sie auf „Zur Liste“, um eine Berechnung hier zu sammeln. Sie können mehrere aus allen Rechnern sammeln und daraus ein PDF machen. Sie bleiben auf diesem Gerät.', clearList: 'Liste leeren', needResult: 'Geben Sie zuerst Ihre Zahlen ein, dann können Sie das Ergebnis hinzufügen.',
    dlg: { title: 'PDF-Beleg erstellen', docTitle: 'Titel', docTitleDef: 'Berechnungsbeleg', name: 'Ihr Name', forName: 'Erstellt für (optional)', date: 'Datum', ref: 'Referenznummer (optional)', note: 'Notiz (optional)', make: 'PDF erstellen', cancel: 'Abbrechen', ready: 'Ihr PDF ist fertig', tDownload: 'Herunterladen', tShare: 'Teilen', download: 'PDF herunterladen', open: 'PDF öffnen', sharePdf: 'PDF teilen', shareHint: 'Öffnet das Teilen-Menü Ihres Handys, zum Beispiel für WhatsApp, Telegram oder E-Mail.', noFileShare: 'Dieser Browser kann die Datei nicht direkt anhängen. Laden Sie das PDF herunter und hängen Sie es in WhatsApp oder der E-Mail an.', whatsapp: 'WhatsApp', email: 'E-Mail', copy: 'Zusammenfassung kopieren', copied: 'Kopiert', close: 'Schließen', items: n => `${n} Berechnung${n === 1 ? '' : 'en'} in diesem PDF`, empty: 'Fügen Sie zuerst eine Berechnung zur Liste hinzu.' },
    pdfL: { receipt: 'Berechnungsbeleg', date: 'Datum', name: 'Name', forName: 'Erstellt für', ref: 'Referenz', note: 'Notiz', inputs: 'Ihre Angaben', breakdown: 'Aufstellung', footer: 'Unverbindliche Schätzung, keine Steuer- oder Finanzberatung. Werte wie auf dwers.com geprüft.', yes: 'Ja' },
    exampleText: main => `Beispiel mit ${main}, alle anderen Angaben unverändert:`, badgeChecked: 'geprüft am', yearly: 'Pro Jahr',
  },
};
export const DIV = { year: 1, month: 12, fortnight: 26, biweekly: 26, semimonthly: 24, week: 52, day: 260, hour: 2080 };
const LOCALE = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function money(x, currency, lang = 'en', cents = null) {
  const v = Number.isFinite(x) ? x : 0;
  const loc = lang === 'de' ? 'de-DE' : (LOCALE[currency] || 'en-US');
  const d = cents === true ? 2 : cents === false ? 0 : (Math.abs(v) >= 1000 ? 0 : 2);
  try { return new Intl.NumberFormat(loc, { style: 'currency', currency, minimumFractionDigits: d, maximumFractionDigits: d }).format(v); }
  catch { return v.toFixed(d); }
}
export const pct = (x, lang = 'en') => new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-US', { style: 'percent', maximumFractionDigits: 1 }).format(Number.isFinite(x) ? x : 0);
export function pickPeriod(meta, result, wanted) {
  const ps = meta.periods || [];
  if (!ps.length) return null;
  if (wanted && ps.includes(wanted)) return wanted;
  const d = result?.defaultPeriod || meta.defaultPeriod;
  if (d && ps.includes(d)) return d;
  return ps.includes('month') ? 'month' : ps[0];
}
export function divisor(period, result) {
  if (!period) return 1;
  return (result?.divisors && result.divisors[period]) || DIV[period] || 1;
}
export function fmtLine(l, cur, lang, dv, periodic) {
  if (typeof l.text === 'string') return esc(l.text);
  if (l.unit) return `${new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 2 }).format(l.amount)} ${esc(l.unit)}`;
  const a = periodic && !l.fixed ? l.amount / dv : l.amount;
  return money(a, cur, lang, periodic ? null : true);
}

// Headline text: money by default; a result can show a rate or other unit with headline.display = { amount, unit }.
export function headText(meta, result, period, lang = 'en') {
  const d = result.headline.display;
  if (d && typeof d.text === 'string') return d.text;
  if (d && Number.isFinite(d.amount)) { const n = new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: d.digits ?? 2 }).format(d.amount); return d.unit === '%' ? `${n}%` : `${n}${d.unit ? ' ' + d.unit : ''}`; }
  const cur = result.currency || meta.currency; const periodic = (meta.periods || []).length > 0;
  const p = periodic ? pickPeriod(meta, result, period) : null;
  return money(periodic ? result.headline.amount / divisor(p, result) : result.headline.amount, cur, lang, periodic ? null : true);
}

// Answer card inner HTML.
export function renderResult(meta, result, period, lang = 'en') {
  const S = STR[lang] || STR.en;
  const cur = result.currency || meta.currency;
  const periodic = (meta.periods || []).length > 0;
  const p = periodic ? pickPeriod(meta, result, period) : null;
  const dv = divisor(p, result);
  const head = periodic ? result.headline.amount / dv : result.headline.amount;
  const tabs = periodic ? `<div class="periods" role="group" aria-label="${esc(S.results)}">${meta.periods.map(x => `<button type="button" data-period="${x}" aria-pressed="${x === p}">${esc(S.tab[x] || x)}</button>`).join('')}</div>` : '';
  const gross = result.gross;
  const deds = result.lines.filter(l => l.kind !== 'info' && !l.unit && typeof l.text !== 'string');
  const moneyish = result.lines.some(l => !l.unit && typeof l.text !== 'string');
  const showBars = gross && gross > 0 && deds.length;
  const bars = showBars ? `<div class="bars">${deds.map(l => { const w = Math.max(0, Math.min(100, l.amount / gross * 100)); return `<div class="barrow"><span class="bl">${esc(l.label)}</span><span class="bar"><i class="k-${esc(l.kind)}" style="width:${w.toFixed(1)}%"></i></span><span class="bv">${fmtLine(l, cur, lang, dv, periodic)}</span></div>`; }).join('')}</div>` : '';
  const rows = result.lines.map(l => `<tr class="k-${esc(l.kind)}"><th scope="row">${esc(l.label)}</th><td>${fmtLine(l, cur, lang, dv, periodic)}</td>${gross ? `<td>${l.unit || typeof l.text === 'string' ? '' : pct(l.amount / gross, lang)}</td>` : ''}</tr>`).join('');
  const rates = [result.marginalRate != null ? `<span>${esc(S.marginal)}: <b>${pct(result.marginalRate, lang)}</b></span>` : '', result.effectiveRate != null && gross ? `<span>${esc(S.effective)}: <b>${pct(result.effectiveRate, lang)}</b></span>` : ''].filter(Boolean).join('');
  const notes = (result.notes || []).map(n => `<p class="note">${esc(n)}</p>`).join('');
  return `<div class="ans-top"><span class="ans-label">${esc(result.headline.label)}${p ? ` <span class="per">${esc(S.per[p])}</span>` : ''}</span>
<output class="ans-big" aria-live="polite">${esc(headText(meta, result, p, lang))}</output></div>
${tabs}
<p class="summary">${esc(result.summary)}</p>
${rates ? `<p class="rates">${rates}</p>` : ''}
${bars}
${result.lines.length ? `<details class="tablebox"${showBars ? '' : ' open'}><summary>${esc(moneyish ? S.breakdown : S.details)}</summary><table><thead><tr><th scope="col">${esc(S.item)}</th><th scope="col">${esc(moneyish ? S.amount : S.value)}${p ? ` (${esc(S.per[p])})` : ''}</th>${gross ? `<th scope="col">${esc(S.share)}</th>` : ''}</tr></thead><tbody>${rows}</tbody></table></details>` : ''}
${result.table && result.table.rows?.length ? `<details class="tablebox"><summary>${esc(result.table.title || S.breakdown)}</summary><div class="tscroll"><table><thead><tr>${result.table.columns.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${result.table.rows.map(r => `<tr>${r.map((c, k) => k === 0 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>` : ''}
${notes}`;
}

// Inputs form inner HTML (server-side only; client reads the fields).
export function renderInputs(inputs, values, lang = 'en', currency = 'USD') {
  const S = STR[lang] || STR.en;
  const sym = (() => { try { return new Intl.NumberFormat(lang === 'de' ? 'de-DE' : (LOCALE[currency] || 'en-US'), { style: 'currency', currency }).formatToParts(0).find(p => p.type === 'currency')?.value || ''; } catch { return ''; } })();
  const field = i => {
    const id = `f-${i.id}`; const v = values[i.id];
    const help = i.help ? `<small id="${id}-h" class="help">${esc(i.help)}</small>` : '';
    const desc = i.help ? ` aria-describedby="${id}-h"` : '';
    if (i.type === 'select') {
      const groups = [];
      for (const o of i.options) { const g = o.group || ''; let grp = groups.find(x => x.g === g); if (!grp) groups.push(grp = { g, o: [] }); grp.o.push(o); }
      const opt = o => `<option value="${esc(o.value)}"${String(o.value) === String(v) ? ' selected' : ''}>${esc(o.label)}</option>`;
      const body = groups.map(g => g.g ? `<optgroup label="${esc(g.g)}">${g.o.map(opt).join('')}</optgroup>` : g.o.map(opt).join('')).join('');
      return `<div class="field"><label for="${id}">${esc(i.label)}</label><select id="${id}" name="${esc(i.id)}"${desc}>${body}</select>${help}</div>`;
    }
    if (STRING_TYPES.has(i.type)) {
      const blankS = isBlank(i);
      const ph = i.type === 'text' ? ` placeholder="${esc(hintFor(i, lang))}"` : '';
      const im = i.inputmode ? ` inputmode="${esc(i.inputmode)}"` : '';
      return `<div class="field${i.main ? ' main' : ''}"><label for="${id}">${esc(i.label)}</label><div class="inbox"><input type="${i.type}" id="${id}" name="${esc(i.id)}" value="${blankS || i.today ? '' : esc(v)}"${ph}${im}${i.today ? ' data-today="1"' : ''}${i.type === 'text' ? ' autocomplete="off" spellcheck="false"' : ''}${i.maxlength ? ` maxlength="${i.maxlength}"` : ''}${desc}></div>${help}</div>`;
    }
    if (i.type === 'checkbox') return `<div class="field check"><input type="checkbox" id="${id}" name="${esc(i.id)}"${v ? ' checked' : ''}${desc}><label for="${id}">${esc(i.label)}</label>${help}</div>`;
    const pre = i.type === 'money' ? `<span class="pre">${esc(sym)}</span>` : '';
    const suf = i.type === 'percent' ? '<span class="suf">%</span>' : '';
    const attrs = `${i.min != null ? ` min="${i.min}"` : ''}${i.max != null ? ` max="${i.max}"` : ''} step="${i.step ?? 'any'}"`;
    const blank = isBlank(i);
    const input = `<div class="inbox">${pre}<input type="number" inputmode="decimal" id="${id}" name="${esc(i.id)}" value="${blank ? '' : esc(v)}"${blank ? ` placeholder="${esc(hintFor(i, lang))}"` : ''}${attrs}${desc}>${suf}</div>`;
    const sliderMax = i.max ?? Math.max(10, Math.round((Number(i.default) || 10) * 4));
    const slider = i.main && NUMERIC.has(i.type) ? `<input type="range" class="slider" data-for="${esc(i.id)}" aria-label="${esc(i.label)}" min="${i.min ?? 0}" max="${sliderMax}" step="${i.step ?? 1}" value="${blank ? (i.min ?? 0) : esc(v)}">` : '';
    return `<div class="field${i.main ? ' main' : ''}"><label for="${id}">${esc(i.label)}</label>${input}${slider}${help}</div>`;
  };
  // showIf: { field, is: [values] } shows the field only while another input has one of those values.
  const wrap = i => { const h = field(i); if (!i.showIf) return h; const on = shown(i, k => values[k]); return h.replace('<div class="field', `<div data-show="${esc(i.showIf.field)}:${esc(i.showIf.is.join('|'))}"${on ? '' : ' hidden'} class="field`); };
  const basic = inputs.filter(i => !i.advanced).map(wrap).join('');
  const adv = inputs.filter(i => i.advanced);
  return basic + (adv.length ? `<details class="adv"><summary>${esc(S.more)}</summary>${adv.map(wrap).join('')}</details>` : '');
}


// Fields start empty so no sample result is shown: every money field, plus a few personal settings.
const BLANK_IDS = new Set(['pension', 'overtimeHours']);
export const STRING_TYPES = new Set(['date', 'time', 'text']);
export const NUMERIC = new Set(['money', 'number', 'percent']);
export const isBlank = i => !i.today && (!!i.main || !!i.required || i.blank === true || i.type === 'money' || STRING_TYPES.has(i.type) || BLANK_IDS.has(i.id));
// Does a raw box value count as filled in? Main numbers need > 0 unless allowZero (then any number, even negative).
export function filled(i, raw) {
  if (i.type === 'checkbox' || i.type === 'select') return true;
  const s = String(raw ?? '').trim();
  if (s === '') return false;
  if (STRING_TYPES.has(i.type)) return true;
  const n = Number(s.replace(/,/g, ''));
  if (!Number.isFinite(n)) return false;
  return i.main && !i.allowZero ? n > 0 : true;
}
// Inputs still needed before a result can show: the main input and every required one.
const PICK = new Set(['select', 'checkbox']);
export const shown = (i, valueOf) => !i.showIf || i.showIf.is.map(String).includes(String(valueOf(i.showIf.field) ?? ''));
export function missing(all, rawOf) {
  const inputs = all.filter(i => shown(i, k => rawOf(all.find(x => x.id === k) || { id: k })));
  const gate = i => (i.main && !PICK.has(i.type)) || i.required;
  const need = inputs.filter(i => gate(i) && !filled(i, rawOf(i)));
  if (inputs.some(gate)) return need;
  // The main input is a choice (e.g. a shape): wait until at least one box the visitor types into is filled.
  const boxes = inputs.filter(i => !PICK.has(i.type) && isBlank(i));
  return boxes.length && !boxes.some(i => filled({ ...i, main: false }, rawOf(i))) ? [boxes[0]] : [];
}
const numFmt = (n, lang) => new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 2 }).format(n);
export const hintFor = (i, lang = 'en') => { if (i.placeholder) return i.placeholder; if (STRING_TYPES.has(i.type)) return i.default ? (lang === 'de' ? 'z. B. ' : 'e.g. ') + i.default : ''; const d = Number(i.default) || 0; if (!d) return '0'; return (lang === 'de' ? 'z. B. ' : 'e.g. ') + numFmt(d, lang); };
export const mainInput = inputs => { const m = inputs.find(i => i.main); return m && !PICK.has(m.type) ? m : inputs.find(i => !PICK.has(i.type) && isBlank(i)) || m || inputs.find(i => i.type === 'money'); };
const lc = l => /^[A-Z][a-z]/.test(l) ? l.charAt(0).toLowerCase() + l.slice(1) : l;
export function promptHtml(inputs, lang = 'en', need = null) {
  const S = STR[lang] || STR.en;
  const list = (need && need.length ? need : [mainInput(inputs), ...inputs.filter(i => i.required && !i.main)].filter(Boolean)).slice(0, 3);
  const labels = list.map(i => i.label);
  const join = a => a.length <= 1 ? (a[0] || '') : `${a.slice(0, -1).join(', ')} ${S.and} ${a[a.length - 1]}`;
  const t = lang === 'de' ? `Geben Sie oben ${join(labels.map(l => `„${l}“`))} ein, dann erscheint Ihr Ergebnis hier.` : `Enter your ${join(labels.map(lc))} and your result appears here.`;
  return `<div class="prompt"><p class="prompt-t">${esc(t)}</p><p class="muted">${esc(lang === 'de' ? 'Ergebnisse erscheinen beim Tippen. Ihre Zahlen bleiben auf Ihrem Gerät.' : 'Results update as you type. Your numbers stay on your device.')}</p></div>`;
}

export function defaults(inputs) { return Object.fromEntries(inputs.map(i => [i.id, i.default])); }
export function coerce(inputs, raw) {
  const v = defaults(inputs);
  for (const i of inputs) {
    if (!(i.id in raw)) continue;
    const x = raw[i.id];
    if (i.type === 'checkbox') v[i.id] = x === true || x === 'true' || x === '1' || x === 'on';
    else if (i.type === 'select') { if (i.options.some(o => String(o.value) === String(x))) v[i.id] = i.options.find(o => String(o.value) === String(x)).value; }
    else if (STRING_TYPES.has(i.type)) v[i.id] = String(x ?? '').trim();
    else { const sx = String(x).replace(/,/g, '').trim(); const n = Number(sx); if (sx !== '' && Number.isFinite(n)) v[i.id] = n; else if (sx === '') v[i.id] = 0; }
  }
  return v;
}
