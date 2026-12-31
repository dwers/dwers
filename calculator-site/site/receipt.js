// Receipt-style PDF of the visitor's calculations. Helvetica with WinAnsi encoding, so £ € ä ö ü ß work.
const HW = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const SPECIAL = { '\u20ac': 0x80, '\u201a': 0x82, '\u201e': 0x84, '\u2026': 0x85, '\u2018': 0x91, '\u2019': 0x92, '\u201c': 0x93, '\u201d': 0x94, '\u2022': 0x95, '\u2013': 0x96, '\u2014': 0x97, '\u2122': 0x99, '\u2212': 0x2d, '\u202f': 0x20, '\u2009': 0x20, '\u2007': 0x20 };
const enc = s => { let o = ''; for (const ch of String(s ?? '')) { const c = ch.codePointAt(0); const b = SPECIAL[ch] ?? (c < 0x7f && c >= 0x20 ? c : c >= 0xa0 && c <= 0xff ? c : c === 9 ? 0x20 : 0x3f); o += String.fromCharCode(b); } return o; };
const cw = c => (c >= 32 && c < 127 ? HW[c - 32] : c === 0x80 ? 556 : 556);
const width = (s, size, bold) => { let w = 0; for (const ch of s) w += cw(ch.charCodeAt(0)); return w * size / 1000 * (bold ? 1.06 : 1); };
const pstr = s => '(' + s.replace(/[\\()]/g, m => '\\' + m).replace(/[\x80-\xff]/g, m => '\\' + m.charCodeAt(0).toString(8).padStart(3, '0')) + ')';
const col = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(x => x.toFixed(3)).join(' '); };
const RED = '#e84430', YEL = '#ffc531', INK = '#3a2200', MUTED = '#7a5a2e', LINE = '#ecd6ad', CREAM = '#fff7e6';

export function receiptPdf(d) {
  const PW = 595.28, PH = 841.89, M = 48, R = PW - M;
  const pages = []; let ops = []; let y = 0;
  const T = (txt, x, yy, size = 10, { bold = false, color = INK, align = 'left' } = {}) => {
    const s = enc(txt); const w = width(s, size, bold); const xx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${col(color)} rg ${xx.toFixed(2)} ${yy.toFixed(2)} Td ${pstr(s)} Tj ET`);
  };
  const box = (x, yy, w, h, color) => ops.push(`${col(color)} rg ${x.toFixed(2)} ${yy.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  const line = (x1, y1, x2, color = LINE, wd = 0.8) => ops.push(`${col(color)} RG ${wd} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y1.toFixed(2)} l S`);
  const wrap = (txt, size, maxW, bold) => { const words = enc(txt).split(/\s+/).filter(Boolean); const out = []; let cur = ''; for (const w of words) { const t = cur ? cur + ' ' + w : w; if (width(t, size, bold) > maxW && cur) { out.push(cur); cur = w; } else cur = t; } if (cur) out.push(cur); return out; };
  const fit = (txt, size, maxW, bold) => { let s = enc(txt); if (width(s, size, bold) <= maxW) return s; while (s.length && width(s + '...', size, bold) > maxW) s = s.slice(0, -1); return s + '...'; };
  const Traw = (s, x, yy, size, o = {}) => { const bold = !!o.bold; const w = width(s, size, bold); const xx = o.align === 'right' ? x - w : x; ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${col(o.color || INK)} rg ${xx.toFixed(2)} ${yy.toFixed(2)} Td ${pstr(s)} Tj ET`); };
  const L = d.labels;
  const header = first => {
    box(0, PH - 70, PW, 70, RED);
    box(M, PH - 52, 30, 30, YEL); Traw('D', M + 15 - width('D', 18, true) / 2, PH - 44, 18, { bold: true });
    T('Dwers', M + 40, PH - 44, 20, { bold: true, color: '#ffffff' });
    T(L.receipt, R, PH - 44, 11, { color: '#ffffff', align: 'right' });
    y = PH - 100;
    if (!first) { T(d.title, M, y, 12, { bold: true }); y -= 22; }
  };
  const newPage = () => { if (ops.length) pages.push(ops); ops = []; header(pages.length === 0); };
  const need = h => { if (y - h < 70) newPage(); };
  newPage();
  // title block
  for (const ln of wrap(d.title, 20, R - M, true)) { T(ln, M, y, 20, { bold: true }); y -= 24; }
  y -= 4;
  const meta = [[L.date, d.date], [L.name, d.name], [L.forName, d.forName], [L.ref, d.ref]].filter(([, v]) => v);
  for (const [k, v] of meta) { T(k, M, y, 10, { color: MUTED }); Traw(fit(v, 10.5, R - M - 120, true), M + 120, y, 10.5, { bold: true }); y -= 16; }
  if (d.note) { y -= 4; T(L.note, M, y, 10, { color: MUTED }); for (const ln of wrap(d.note, 10, R - M - 120)) { Traw(ln, M + 120, y, 10); y -= 14; } }
  y -= 10; line(M, y, R, INK, 1.2); y -= 22;
  d.items.forEach((it, k) => {
    need(90);
    box(M, y - 6, R - M, 22, CREAM);
    Traw(fit(`${k + 1}. ${it.title}`, 12, R - M - 140, true), M + 8, y, 12, { bold: true });
    if (it.year) T(it.year, R - 8, y, 9, { color: MUTED, align: 'right' });
    y -= 26;
    if (it.inputs.length) {
      T(L.inputs, M + 8, y, 9, { bold: true, color: MUTED }); y -= 14;
      for (const [a, b] of it.inputs) { need(16); Traw(fit(a, 10, 300), M + 8, y, 10); Traw(fit(b, 10, 180, true), R - 8, y, 10, { bold: true, align: 'right' }); y -= 14; }
      y -= 4;
    }
    if (it.lines.length) {
      T(L.breakdown, M + 8, y, 9, { bold: true, color: MUTED }); y -= 14;
      for (const [a, b, info] of it.lines) { need(16); Traw(fit(a, 10, 320), M + 8, y, 10, { color: info ? MUTED : INK }); Traw(enc(b), R - 8, y, 10, { align: 'right', color: info ? MUTED : INK }); line(M + 8, y - 4, R - 8); y -= 15; }
    }
    if (it.table && it.table.rows?.length) {
      y -= 4; need(40);
      if (it.table.title) { T(it.table.title, M + 8, y, 9, { bold: true, color: MUTED }); y -= 14; }
      const nc = it.table.columns.length, cw2 = (R - M - 16) / nc;
      const row = (cells, bold, color) => { need(14); cells.forEach((c, j) => { const s2 = fit(String(c), 8.5, cw2 - 4, bold); if (j === 0) Traw(s2, M + 8, y, 8.5, { bold, color }); else Traw(s2, M + 8 + cw2 * (j + 1) - 2, y, 8.5, { bold, color, align: 'right' }); }); y -= 12; };
      row(it.table.columns, true, MUTED); line(M + 8, y + 8, R - 8);
      for (const r of it.table.rows) row(r, false, INK);
      y -= 4;
    }
    need(40); y -= 4;
    box(M, y - 9, R - M, 26, YEL);
    Traw(fit(it.headline[0], 12, 300, true), M + 8, y, 12, { bold: true });
    Traw(enc(it.headline[1]), R - 8, y, 13, { bold: true, align: 'right' });
    y -= 30;
    if (it.summary) { for (const ln of wrap(it.summary, 9.5, R - M - 16)) { need(14); Traw(ln, M + 8, y, 9.5, { color: MUTED }); y -= 13; } }
    y -= 14;
  });
  pages.push(ops);
  // footer on every page
  const total = pages.length;
  pages.forEach((p, i) => {
    ops = p;
    line(M, 50, R, LINE);
    T(L.footer, M, 36, 8, { color: MUTED });
    T(`dwers.com · ${i + 1} / ${total}`, R, 36, 8, { color: MUTED, align: 'right' });
  });
  // assemble
  const objs = [];
  const add = s => { objs.push(s); return objs.length; };
  const fontR = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const fontB = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const pagesId = objs.length + 1 + pages.length * 2; // placeholder computed after
  const kids = [];
  const contentIds = [];
  for (const p of pages) { const s = p.join('\n'); contentIds.push(add(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`)); }
  const pagesObjId = objs.length + pages.length + 1;
  for (const cid of contentIds) kids.push(add(`<< /Type /Page /Parent ${pagesObjId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${fontR} 0 R /F2 ${fontB} 0 R >> >> /Contents ${cid} 0 R >>`));
  add(`<< /Type /Pages /Kids [${kids.map(k => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`);
  const info = add(`<< /Title ${pstr(enc(d.title))} /Producer (dwers.com) /Creator (Dwers calculators) >>`);
  const cat = add(`<< /Type /Catalog /Pages ${pagesObjId} 0 R >>`);
  void pagesId;
  let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  const bytes = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
  return bytes;
}
