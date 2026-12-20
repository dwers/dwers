/* Tiny PDF writer: text, filled boxes and tables in Helvetica. ASCII only. */
window.MiniPDF = (() => {
  const W = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const clean = s => String(s ?? '').replace(/[\u2013\u2014]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[^\x20-\x7e]/g, '?');
  const width = (s, size, bold) => { let w = 0; for (const ch of s) { const c = ch.charCodeAt(0); w += W[c - 32] || 556; } return w * size / 1000 * (bold ? 1.06 : 1); };
  const fit = (s, size, max, bold) => { s = clean(s); if (width(s, size, bold) <= max) return s; while (s.length && width(s + '...', size, bold) > max) s = s.slice(0, -1); return s + '...'; };
  const pesc = s => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(x => x.toFixed(3)).join(' '); };


  /* ---- password protection: PDF Standard security handler, revision 4, AES-128 (the kind banks use) ---- */
  const PAD = [0x28, 0xBF, 0x4E, 0x5E, 0x4E, 0x75, 0x8A, 0x41, 0x64, 0x00, 0x4E, 0x56, 0xFF, 0xFA, 0x01, 0x08, 0x2E, 0x2E, 0x00, 0xB6, 0xD0, 0x68, 0x3E, 0x80, 0x2F, 0x0C, 0xA9, 0xFE, 0x64, 0x53, 0x69, 0x7A];
  const bytesOf = s => { const b = []; for (const ch of String(s)) { const c = ch.codePointAt(0); if (c < 0x80) b.push(c); else for (const x of unescape(encodeURIComponent(ch))) b.push(x.charCodeAt(0)); } return b; };
  /* PDF passwords are Latin-1 (PDFDocEncoding) in revision 4; other letters fall back to UTF-8 bytes */
  const pwBytes = pw => [...String(pw)].every(c => c.charCodeAt(0) < 256) ? [...String(pw)].map(c => c.charCodeAt(0)) : bytesOf(pw);
  const padPw = pw => pwBytes(pw).slice(0, 32).concat(PAD).slice(0, 32);
  function md5(data) {
    const K = [], S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
    for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0;
    const m = data.slice(), bl = m.length * 8; m.push(0x80); while (m.length % 64 !== 56) m.push(0);
    for (let i = 0; i < 8; i++) m.push(i < 4 ? (bl >>> (8 * i)) & 255 : Math.floor(bl / 2 ** 32) >>> (8 * (i - 4)) & 255);
    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    for (let o = 0; o < m.length; o += 64) {
      const M = []; for (let i = 0; i < 16; i++) M[i] = m[o + 4 * i] | m[o + 4 * i + 1] << 8 | m[o + 4 * i + 2] << 16 | m[o + 4 * i + 3] << 24;
      let A = a0, B = b0, C = c0, D = d0;
      for (let i = 0; i < 64; i++) {
        let F, g;
        if (i < 16) { F = (B & C) | (~B & D); g = i; } else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; } else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; } else { F = C ^ (B | ~D); g = (7 * i) % 16; }
        F = (F + A + K[i] + M[g]) | 0; A = D; D = C; C = B; const sh = S[(i >> 4) * 4 + (i % 4)]; B = (B + ((F << sh) | (F >>> (32 - sh)))) | 0;
      }
      a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
    }
    const out = []; for (const v of [a0, b0, c0, d0]) for (let i = 0; i < 4; i++) out.push((v >>> (8 * i)) & 255); return out;
  }
  function rc4(key, data) {
    const S = []; for (let i = 0; i < 256; i++) S[i] = i;
    for (let i = 0, j = 0; i < 256; i++) { j = (j + S[i] + key[i % key.length]) & 255; [S[i], S[j]] = [S[j], S[i]]; }
    const out = []; for (let k = 0, i = 0, j = 0; k < data.length; k++) { i = (i + 1) & 255; j = (j + S[i]) & 255; [S[i], S[j]] = [S[j], S[i]]; out.push(data[k] ^ S[(S[i] + S[j]) & 255]); } return out;
  }
  /* AES-128 encryption (FIPS-197), CBC mode with PKCS#7 padding */
  const SB = (() => { const s = new Array(256), p = [], l = []; let x = 1; for (let i = 0; i < 256; i++) { p[i] = x; l[x] = i; x ^= (x << 1) ^ (x & 0x80 ? 0x11b : 0); x &= 255; } s[0] = 0x63; for (let i = 1; i < 256; i++) { let q = p[255 - l[i]]; let r = q; for (let k = 0; k < 4; k++) { q = ((q << 1) | (q >> 7)) & 255; r ^= q; } s[i] = r ^ 0x63; } return s; })();
  const xt = a => ((a << 1) ^ (a & 0x80 ? 0x1b : 0)) & 255;
  function aesKeys(key) { const w = key.slice(); let rc = 1; for (let i = 16; i < 176; i += 4) { let t = w.slice(i - 4, i); if (i % 16 === 0) { t = [SB[t[1]] ^ rc, SB[t[2]], SB[t[3]], SB[t[0]]]; rc = xt(rc); } for (let k = 0; k < 4; k++) w[i + k] = w[i - 16 + k] ^ t[k]; } return w; }
  function aesBlock(w, inp) {
    let s = inp.map((b, i) => b ^ w[i]);
    for (let r = 1; r <= 10; r++) {
      s = s.map(b => SB[b]);
      const t = []; for (let c = 0; c < 4; c++) for (let rr = 0; rr < 4; rr++) t[c * 4 + rr] = s[((c + rr) % 4) * 4 + rr]; s = t;
      if (r < 10) { const u = []; for (let c = 0; c < 4; c++) { const a = s.slice(c * 4, c * 4 + 4), x = a[0] ^ a[1] ^ a[2] ^ a[3]; for (let k = 0; k < 4; k++) u[c * 4 + k] = a[k] ^ x ^ xt(a[k] ^ a[(k + 1) % 4]); } s = u; }
      s = s.map((b, i) => b ^ w[r * 16 + i]);
    }
    return s;
  }
  function aesCbc(key, iv, data) {
    const w = aesKeys(key), n = 16 - (data.length % 16), d = data.concat(new Array(n).fill(n)), out = []; let prev = iv;
    for (let o = 0; o < d.length; o += 16) { prev = aesBlock(w, d.slice(o, o + 16).map((b, i) => b ^ prev[i])); out.push(...prev); }
    return out;
  }
  const rand = n => { const a = new Uint8Array(n); (globalThis.crypto || window.crypto).getRandomValues(a); return Array.from(a); };
  const hex = b => b.map(x => x.toString(16).padStart(2, '0')).join('');
  const str = b => String.fromCharCode(...b);
  function security(userPw) {
    const P = -4, id = rand(16), ownerPw = hex(rand(16));
    let h = md5(padPw(ownerPw)); for (let i = 0; i < 50; i++) h = md5(h);
    let O = rc4(h, padPw(userPw)); for (let i = 1; i <= 19; i++) O = rc4(h.map(b => b ^ i), O);
    const pb = [P & 255, (P >> 8) & 255, (P >> 16) & 255, (P >>> 24) & 255];
    let k = md5(padPw(userPw).concat(O, pb, id)); for (let i = 0; i < 50; i++) k = md5(k.slice(0, 16)); k = k.slice(0, 16);
    let U = rc4(k, md5(PAD.concat(id))); for (let i = 1; i <= 19; i++) U = rc4(k.map(b => b ^ i), U); U = U.concat(new Array(16).fill(0));
    return { key: k, id, dict: `<< /Filter /Standard /V 4 /R 4 /Length 128 /CF << /StdCF << /AuthEvent /DocOpen /CFM /AESV2 /Length 16 >> >> /StmF /StdCF /StrF /StdCF /O <${hex(O)}> /U <${hex(U)}> /P ${P} >>` };
  }
  const encStream = (sec, num, text) => { const k = md5(sec.key.concat([num & 255, (num >> 8) & 255, (num >> 16) & 255, 0, 0], [0x73, 0x41, 0x6c, 0x54])).slice(0, 16), iv = rand(16); return str(iv.concat(aesCbc(k, iv, bytesOf(text)))); };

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

    const objs = [], sec = doc.password ? security(doc.password) : null;
    objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
    objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
    const kids = [];
    pages.forEach((p, i) => {
      const po = 5 + i * 2, co = po + 1, stream = p.join('\n');
      kids.push(`${po} 0 R`);
      objs[po] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${co} 0 R >>`;
      const body = sec ? encStream(sec, co, stream) : stream;
      objs[co] = `<< /Length ${body.length} >>\nstream\n${body}\nendstream`;
    });
    objs[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages.length} >>`;
    if (sec) objs.push(sec.dict);
    let out = sec ? '%PDF-1.6\n%\xe2\xe3\xcf\xd3\n' : '%PDF-1.4\n'; const offs = [];
    for (let i = 1; i < objs.length; i++) { offs[i] = out.length; out += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
    const xref = out.length;
    out += `xref\n0 ${objs.length}\n0000000000 65535 f \n` + offs.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
    out += `trailer\n<< /Size ${objs.length} /Root 1 0 R${sec ? ` /Encrypt ${objs.length - 1} 0 R /ID [<${hex(sec.id)}> <${hex(sec.id)}>]` : ''} >>\nstartxref\n${xref}\n%%EOF`;
    return out;
  }
  return { build, _t: { md5, rc4, aesCbc } };
})();
