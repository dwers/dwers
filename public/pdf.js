/* Tiny PDF writer: text, filled boxes and tables in Helvetica. ASCII only. */
window.MiniPDF = (() => {
  const W = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const clean = s => String(s ?? '').replace(/[\u2013\u2014]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[^\x20-\x7e]/g, '?');
  const width = (s, size, bold) => { let w = 0; for (const ch of s) { const c = ch.charCodeAt(0); w += W[c - 32] || 556; } return w * size / 1000 * (bold ? 1.06 : 1); };
  const fit = (s, size, max, bold) => { s = clean(s); if (width(s, size, bold) <= max) return s; while (s.length && width(s + '...', size, bold) > max) s = s.slice(0, -1); return s + '...'; };
  const pesc = s => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(x => x.toFixed(3)).join(' '); };

  function build(doc) {
    const PW = 595, PH = 842, M = 40;
    const pages = []; let ops = [], y = 0;
    const text = (s, x, yy, size, opt = {}) => {
      const bold = !!opt.bold; const t = opt.max ? fit(s, size, opt.max, bold) : clean(s);
      let xx = x; if (opt.align === 'r') xx = x - width(t, size, bold); if (opt.align === 'c') xx = x - width(t, size, bold) / 2;
      ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${rgb(opt.color || '#1d1224')} rg ${xx.toFixed(2)} ${yy.toFixed(2)} Td (${pesc(t)}) Tj ET`);
    };
    const box = (x, yy, w, h, col) => ops.push(`${rgb(col)} rg ${x} ${yy} ${w} ${h} re f`);
    const circ = (cx, cy, r) => { const k = 0.5523 * r; return `${cx + r} ${cy} m ${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r} c ${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy} c ${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r} c ${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy} c f`; };
    const logo = (x, y, s) => {
      const u = s / 512, f = n => +(n * u).toFixed(2);
      box(x, y, s, s, '#e84430');
      for (const [bx, top, col] of [[128, 270, '#ffffff'], [224, 144, '#ffc531'], [320, 208, '#ffffff']]) {
        const w = f(64), r = w / 2, X = x + f(bx), yb = y + f(512 - 384), yt = y + f(512 - top);
        ops.push(`${rgb(col)} rg ${X} ${yb + r} ${w} ${(yt - yb - 2 * r).toFixed(2)} re f`);
        ops.push(`${rgb(col)} rg ${circ(X + r, yb + r, r)}`); ops.push(`${rgb(col)} rg ${circ(X + r, yt - r, r)}`);
      }
    };
    const newPage = first => {
      if (ops.length) pages.push(ops); ops = [];
      if (first) {
        box(0, PH - 96, PW, 96, doc.color || '#c8341f');
        logo(PW - M - 52, PH - 82, 52);
        text(doc.brand || '', M, PH - 36, 11, { color: '#ffffff', bold: true });
        text(doc.title, M, PH - 62, 20, { color: '#ffffff', bold: true, max: PW - 2 * M });
        text(doc.subtitle || '', M, PH - 82, 10.5, { color: '#ffe3dc', max: PW - 2 * M });
        y = PH - 120;
      } else { y = PH - M; }
    };
    newPage(true);
    for (const [k, v] of doc.meta || []) { text(k, M, y, 9.5, { color: '#6b5f73' }); text(v, M + 110, y, 9.5, { max: PW - 2 * M - 110 }); y -= 15; }
    if (doc.summary?.length) {
      y -= 8; const n = doc.summary.length, gap = 8, bw = (PW - 2 * M - gap * (n - 1)) / n;
      doc.summary.forEach(([k, v, col], i) => { const x = M + i * (bw + gap); box(x, y - 44, bw, 50, '#fbefea'); text(k, x + 10, y - 8, 8.5, { color: '#6b5f73', max: bw - 20 }); text(v, x + 10, y - 30, 13, { bold: true, color: col || '#1d1224', max: bw - 20 }); });
      y -= 64;
    }
    for (const line of doc.notes || []) { text(line, M, y, 9.5, { color: '#4a3d52', max: PW - 2 * M }); y -= 14; }
    if (doc.notes?.length) y -= 6;
    const cols = doc.columns || []; const total = cols.reduce((a, c) => a + c.w, 0); const scale = (PW - 2 * M) / total;
    const xs = []; let acc = M; cols.forEach(c => { xs.push(acc); acc += c.w * scale; });
    const head = () => { box(M, y - 6, PW - 2 * M, 20, '#c8341f'); cols.forEach((c, i) => { const w = c.w * scale; text(c.h, c.align === 'r' ? xs[i] + w - 5 : xs[i] + 5, y, 8.5, { bold: true, color: '#ffffff', align: c.align, max: w - 10 }); }); y -= 20; };
    if (cols.length) head();
    (doc.rows || []).forEach((r, ri) => {
      if (y < M + 30) { newPage(false); head(); }
      if (ri % 2) box(M, y - 5, PW - 2 * M, 17, '#fdf6f3');
      cols.forEach((c, i) => { const w = c.w * scale; const v = r[i] ?? ''; const col = r.colors?.[i]; text(v, c.align === 'r' ? xs[i] + w - 5 : xs[i] + 5, y, 8.5, { align: c.align, max: w - 10, color: col }); });
      y -= 17;
    });
    if (!(doc.rows || []).length && cols.length) { text(doc.emptyText || 'No entries in this period.', M + 5, y, 9, { color: '#6b5f73' }); y -= 17; }
    pages.push(ops);
    pages.forEach((p, i) => { p.push(`BT /F1 8 Tf ${rgb('#8a7f91')} rg ${M} 24 Td (${pesc(clean(doc.footer || ''))}) Tj ET`); const pg = `Page ${i + 1} of ${pages.length}`; p.push(`BT /F1 8 Tf ${rgb('#8a7f91')} rg ${(PW - M - width(pg, 8)).toFixed(2)} 24 Td (${pg}) Tj ET`); });

    const objs = [];
    objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
    objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
    const kids = [];
    pages.forEach((p, i) => {
      const po = 5 + i * 2, co = po + 1, stream = p.join('\n');
      kids.push(`${po} 0 R`);
      objs[po] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${co} 0 R >>`;
      objs[co] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    });
    objs[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages.length} >>`;
    let out = '%PDF-1.4\n'; const offs = [];
    for (let i = 1; i < objs.length; i++) { offs[i] = out.length; out += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
    const xref = out.length;
    out += `xref\n0 ${objs.length}\n0000000000 65535 f \n` + offs.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
    out += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return out;
  }
  return { build };
})();
