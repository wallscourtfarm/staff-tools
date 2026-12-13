/* The last 6 "Not drawn yet" pictures, built 28.11.26: bar models in questions, place value chart,
 * base-10 blocks and place value counters, Gattegno chart, printed written-method layouts,
 * number track / bead string / rekenrek. See src/GENERATORS.md.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const { svg, txt, line, box, r2 } = D;
  const T = F.times;

  /* ======================= bar models ======================= */
  // comparison bars: rows [{label, units, unitW, text}], one row may carry {a} text
  function bars(rows, o, A) {
    const left = 18, uw = o.unitW || 12, H = 9, gap = 5;
    let s = '', y = 2, maxX = 0;
    rows.forEach(r => {
      s += txt(left - 2, y + H / 2 + 1.3, r.label, { size: 3.6, anchor: 'end', bold: true });
      if (r.parts) r.parts.forEach((p, i) => { s += box(left + i * uw, y, uw, H) + (p !== '' ? txt(left + i * uw + uw / 2, y + H / 2 + 1.3, p, { size: 3.6 }) : ''); });
      else s += box(left, y, r.len * uw, H) + txt(left + r.len * uw / 2, y + H / 2 + 1.3, r.text || '', { size: 3.6 });
      maxX = Math.max(maxX, left + (r.parts ? r.parts.length : r.len) * uw);
      y += H + gap;
    });
    if (o.brace) { const [x0, x1, t, ans] = o.brace; const yy = y - gap + 2.5; s += line(left + x0 * uw, yy, left + x1 * uw, yy, 'thin') + line(left + x0 * uw, yy - 1.4, left + x0 * uw, yy + 1.4, 'thin') + line(left + x1 * uw, yy - 1.4, left + x1 * uw, yy + 1.4, 'thin'); if (!ans || A.show) s += txt(left + (x0 + x1) * uw / 2, yy + 5, t, { size: 3.6, cls: ans ? 'ans' : '', bold: !!ans }); y += 8; }
    if (o.total) { const [len, t] = o.total; s += line(maxX + 3, 2, maxX + 3, y - gap - (o.brace ? 8 : 0), 'thin') + txt(maxX + 5, (y - gap) / 2 + 1, t, { size: 3.6, anchor: 'start' }); maxX += 24; }
    return svg(maxX + 4, y, s);
  }
  add({
    id: 'Y3_016.bar-fraction', topics: ['Y3_016'], level: 2,
    make(R) {
      const d = R.pick([2, 3, 4, 5, 8, 10]), part = R.int(2, 12), whole = d * part, k = 1;
      const what = R.pick(['sweets', 'stickers', 'marbles', 'cards']);
      return {
        marks: 1, answer: F.n(k * part),
        check: () => whole / d * k === k * part,
        body: A => `<p>The bar model shows <b>${whole}</b> ${what} split into <b>${d}</b> equal parts.</p>${D.barModel({ whole, parts: Array(d).fill('').map((_, i) => i < k ? '' : ''), widths: Array(d).fill(1) }, A)}<p>What is ${F.frac(k, d)} of ${whole}?</p>${A.box(F.n(k * part), { unit: what })}`,
      };
    },
  });
  add({
    id: 'Y2_007.bar-compare', topics: ['Y2_007'], level: 2,
    make(R) {
      const [a, b] = R.names(2), x = R.int(12, 60), more = R.int(5, 30), y = x + more;
      const what = R.pick(['stickers', 'shells', 'conkers', 'stamps']);
      return {
        marks: 1, answer: F.n(more),
        check: () => y - x === more,
        body: A => `<p>${a} has <b>${y}</b> ${what}. ${b} has <b>${x}</b> ${what}.</p>${bars([{ label: a, len: y / 8, text: String(y) }, { label: b, len: x / 8, text: String(x) }], { unitW: 8, brace: [x / 8, y / 8, String(more), true] }, A)}<p>How many more ${what} does ${a} have than ${b}?</p>${A.box(F.n(more))}`,
      };
    },
  });
  add({
    id: 'Y6_010.bar-ratio', topics: ['Y6_010'], level: 3,
    make(R) {
      const [p, q] = R.pick([[2, 3], [1, 3], [3, 4], [2, 5], [1, 4], [3, 5]]), u = R.int(3, 25) * (R.chance(0.5) ? 1 : 2), tot = (p + q) * u;
      const [a, b] = R.names(2);
      return {
        marks: 2, method: true, answer: `${a} £${F.n(p * u)}, ${b} £${F.n(q * u)}`, guide: `Award 1 mark for one part worth £${u}.`,
        check: () => p * u + q * u === tot && (p * u) * q === (q * u) * p,
        body: A => `<p>${a} and ${b} share <b>£${F.n(tot)}</b> in the ratio <b>${p} : ${q}</b>.</p>${bars([{ label: a, parts: Array(p).fill('') }, { label: b, parts: Array(q).fill('') }], { unitW: 13, total: [p + q, `£${F.n(tot)}`] }, A)}<p>How much does each person get?</p>${A.work(`${p + q} parts = £${tot}, 1 part = £${u}; ${a}: ${p} ${T} ${u} = £${p * u}; ${b}: ${q} ${T} ${u} = £${q * u}`, 20)}${A.boxes([[F.n(p * u), '', `${a} £`], [F.n(q * u), '', `${b} £`]], { w: 20 })}`,
      };
    },
  });

  /* ======================= place value chart ======================= */
  const dotsIn = (n, cls) => { let s = ''; for (let i = 0; i < n; i++) { const r = Math.floor(i / 3), c = i % 3; s += `<circle cx="${3.5 + c * 5}" cy="${3.5 + r * 5}" r="1.9" class="${cls || 'pvdot'}"/>`; } return `<svg viewBox="0 0 18 18" style="width:18mm;height:18mm">${s}</svg>`; };
  // place value chart: heads ["Th","H","T","O"], cells (HTML per column, e.g. dots or digits)
  function pvChart(heads, cells) {
    return `<table class="qt pvc"><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr><tr>${cells.map(c => `<td>${c}</td>`).join('')}</tr></table>`;
  }
  add({
    id: 'Y4_005.pv-chart', topics: ['Y4_005', 'Y3_005'], level: 1,
    make(R) {
      const four = R.chance(0.6), ds = (four ? [R.int(1, 9)] : []).concat([R.int(0, 9), R.int(0, 9), R.int(0, 9)]);
      if (!four && ds[0] === 0) return null;
      const n = ds.reduce((a, d) => a * 10 + d, 0), heads = four ? ['Th', 'H', 'T', 'O'] : ['H', 'T', 'O'];
      return {
        marks: 1, answer: F.n(n),
        check: () => ds.reduce((s, d, i) => s + d * Math.pow(10, ds.length - 1 - i), 0) === n,
        body: A => `<p>Each counter is worth the value of its column.</p>${pvChart(heads, ds.map(d => dotsIn(d)))}<p>What number is shown?</p>${A.box(F.n(n))}`,
      };
    },
  });
  add({
    id: 'Y5_011.pv-chart-x10', topics: ['Y5_011', 'Y4_011'], level: 2,
    make(R) {
      // number with up to 2 dp (stored as hundredths), ×10/×100/÷10/÷100; chart H T O . t h
      const k = R.pick([10, 100]), mult = R.chance(0.5), n = R.int(11, 999) * (mult ? 1 : 10);   // hundredths
      const res = mult ? n * k : n / k;
      if (!Number.isInteger(res) || res >= 100000 || res < 1) return null;
      const cols = ['H', 'T', 'O', 't', 'h'], toDigits = v => { const s = String(v).padStart(5, '0'); return s.slice(-5).split('').map(Number); };
      if (n >= 100000) return null;
      const dn = toDigits(n), dr = toDigits(res);
      const lead = ds => { const i = ds.findIndex(d => d); return i === -1 ? 2 : Math.min(i, 2); };
      const show = (ds, f) => ds.map((d, i) => i >= lead(ds) && (i <= 2 || ds.slice(i).some(x => x)) ? f(d) : '');
      const val = ds => F.n(ds.reduce((s, d) => s * 10 + d, 0) / 100);
      return {
        marks: 1, answer: val(dr), guide: 'Accept the digits in the right columns, or the number written.',
        check: () => Math.abs((mult ? n * k : n / k) - res) < 1e-9 && (mult ? res / k : res * k) === n,
        body: A => `<p>Write the digits in the chart to show <b>${val(dn)} ${mult ? T : F.div} ${k}</b>.</p><table class="qt pvc pvd"><tr><th></th>${cols.map((c, i) => `<th>${c}${i === 2 ? '' : ''}</th>`).join('')}</tr><tr><th>${val(dn)}</th>${show(dn, d => d).map(c => `<td>${c}</td>`).join('')}</tr><tr><th>${mult ? T : F.div} ${k}</th>${show(dr, d => A.red(d)).map(c => `<td>${c}</td>`).join('')}</tr></table><p class="small">The point sits between the O and t columns.</p>`,
      };
    },
  });

  /* ======================= base-10 blocks and counters ======================= */
  // base-10 blocks: h hundreds, t tens, o ones
  function blocks(h, t, o) {
    const u = 1.9; let s = '', x = 2;
    for (let i = 0; i < h; i++) { s += `<rect x="${r2(x)}" y="2" width="${u * 10}" height="${u * 10}" class="b10"/>`; for (let k = 1; k < 10; k++) s += line(x + k * u, 2, x + k * u, 2 + 10 * u, 'b10l') + line(x, 2 + k * u, x + 10 * u, 2 + k * u, 'b10l'); x += 10 * u + 3; }
    for (let i = 0; i < t; i++) { s += `<rect x="${r2(x)}" y="2" width="${u}" height="${u * 10}" class="b10"/>`; for (let k = 1; k < 10; k++) s += line(x, 2 + k * u, x + u, 2 + k * u, 'b10l'); x += u + 1.6; }
    x += 1.5;
    for (let i = 0; i < o; i++) { const c = i % 2, r = Math.floor(i / 2); s += `<rect x="${r2(x + c * (u + 1))}" y="${r2(2 + 10 * u - (r + 1) * (u + 1))}" width="${u}" height="${u}" class="b10"/>`; }
    x += o ? 2 * u + 3 : 0;
    return svg(x + 2, 10 * u + 4, s);
  }
  add({
    id: 'Y3_005.blocks', topics: ['Y3_005'], level: 1,
    make(R) {
      const h = R.int(1, 4), t = R.int(0, 9), o = R.int(0, 9), n = 100 * h + 10 * t + o;
      if (t + o === 0) return null;
      return {
        marks: 1, answer: F.n(n),
        check: () => n % 10 === o && Math.floor(n / 100) === h,
        body: A => `<p>Each square is 100, each stick is 10 and each small cube is 1.</p>${blocks(h, t, o)}<p>What number is shown?</p>${A.box(F.n(n))}`,
      };
    },
  });
  add({
    id: 'Y3_005.blocks-exchange', topics: ['Y3_005'], level: 2,
    make(R) {
      const h = R.int(1, 3), t = R.int(11, 15), o = R.int(10, 14), n = 100 * h + 10 * t + o;
      const who = R.name();
      return {
        marks: 1, answer: F.n(n), guide: 'Pupils need to exchange 10 tens for 1 hundred and 10 ones for 1 ten.',
        check: () => n === 100 * (h + 1) + 10 * (t - 10 + 1) + (o - 10),
        body: A => `<p>${who} makes a number with ${h} ${h === 1 ? 'hundred' : 'hundreds'}, <b>${t} tens</b> and <b>${o} ones</b>.</p>${blocks(h, t, o)}<p>What number has ${who} made?</p>${A.box(F.n(n))}`,
      };
    },
  });
  // place value counters: list of [value, count], e.g. [[100,3],[10,4],[1,7]]
  function counters(list) {   // list of [value, count]
    let s = '', x = 2; const r = 4.3;
    for (const [v, c] of list) {
      for (let i = 0; i < c; i++) { const col = Math.floor(i / 3), row = i % 3; s += `<circle cx="${r2(x + r + col * (2 * r + 1.2))}" cy="${r2(2 + r + row * (2 * r + 1.2))}" r="${r}" class="pvc${String(v).length}"/>` + txt(x + r + col * (2 * r + 1.2), 2 + r + row * (2 * r + 1.2) + 1, F.n(v), { size: String(v).length > 3 ? 2.2 : 2.7, bold: true }); }
      x += Math.ceil(c / 3) * (2 * r + 1.2) + 4;
    }
    return svg(x, 3 * (2 * r + 1.2) + 3, s);
  }
  add({
    id: 'Y4_005.counters', topics: ['Y4_005'], level: 2,
    make(R) {
      const th = R.int(1, 5), hu = R.int(0, 14), te = R.int(0, 14), on = R.int(0, 9);
      if (hu < 10 && te < 10) return null;   // always needs an exchange
      const n = 1000 * th + 100 * hu + 10 * te + on;
      return {
        marks: 1, answer: F.n(n),
        check: () => n === [[1000, th], [100, hu], [10, te], [1, on]].reduce((s, [v, c]) => s + v * c, 0),
        body: A => `<p>These place value counters show a number.</p>${counters([[1000, th], [100, hu], [10, te], [1, on]].filter(p => p[1]))}<p>What is the number?</p>${A.box(F.n(n))}`,
      };
    },
  });

  /* ======================= Gattegno chart ======================= */
  const GROWS = [1000, 100, 10, 1, 0.1, 0.01];
  // Gattegno chart: rows (place values, e.g. [100,10,1]), rings ["k@row"] circled, ansRings circled on the mark scheme
  function gattegno(rows, rings, ansRings, A) {
    const fmt = v => F.n(+v.toFixed(2));
    return `<table class="qt gat">${rows.map(r => `<tr>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => { const v = +(k * r).toFixed(2), key = k + '@' + r; const cls = rings.includes(key) ? 'ring' : (A.show && ansRings.includes(key) ? 'ringA' : ''); return `<td class="${cls}">${fmt(v)}</td>`; }).join('')}</tr>`).join('')}</table>`;
  }
  add({
    id: 'Y6_005.gattegno', topics: ['Y6_005', 'Y5_005'], level: 2,
    make(R) {
      const rows = R.chance(0.5) ? [1000, 100, 10, 1] : [100, 10, 1, 0.1, 0.01];
      const used = R.sample(rows, Math.min(rows.length, 3)), picks = used.map(r => [R.int(1, 9), r]);
      const total = +picks.reduce((s, [k, r]) => s + k * r, 0).toFixed(2);
      return {
        marks: 1, answer: F.n(total),
        check: () => Math.abs(picks.reduce((s, [k, r]) => s + Math.round(k * r * 100), 0) / 100 - total) < 1e-9,
        body: A => `<p>This is part of a Gattegno chart. ${R.name ? '' : ''}Three numbers are circled.</p>${gattegno(rows, picks.map(([k, r]) => k + '@' + r), [], A)}<p>What number do the circled numbers make when they are added together?</p>${A.box(F.n(total))}`,
      };
    },
  });
  add({
    id: 'new_d_n8bvzswy_11_mwux59o2.gattegno', topics: ['new_d_n8bvzswy_11_mwux59o2', 'Y5_011'], level: 2,
    make(R) {
      const rows = [1000, 100, 10, 1, 0.1, 0.01], k = R.int(1, 9), i = R.int(0, 5), j = R.int(0, 5);
      if (i === j) return null;
      const from = rows[i], to = rows[j], factor = from > to ? from / to : to / from, op = to > from ? T : F.div;
      const v = +(k * from).toFixed(2), w = +(k * to).toFixed(2);
      if (factor > 1000) return null;
      return {
        marks: 1, answer: F.n(w),
        check: () => Math.abs((to > from ? v * factor : v / factor) - w) < 1e-9,
        body: A => `<p>The number <b>${F.n(v)}</b> is circled on this Gattegno chart.</p>${gattegno(rows, [k + '@' + from], [k + '@' + to], A)}<p><b>${F.n(v)} ${op} ${F.n(Math.round(factor))}</b> = ?</p><p>Circle the answer on the chart, then write it in the box.</p>${A.box(F.n(w))}`,
      };
    },
  });

  /* ======================= written-method layouts ======================= */
  // digit grid: rows of strings/arrays right-aligned into W columns; cell value {a:d} = answer box; lines under rows in `rules`
  function grid(rows, W, A, o = {}) {
    const cell = c => c === undefined || c === '' || c === ' ' ? '<td></td>' : (typeof c === 'object' ? `<td>${A.blank(c.a, 7)}</td>` : `<td>${c}</td>`);
    return `<table class="wmt">${rows.map((r, i) => {
      const cells = Array(W - r.cells.length).fill('').concat(r.cells);
      return `<tr class="${r.rule ? 'rule' : ''}${r.double ? ' dbl' : ''}">${cells.map((c, k) => k === 0 && r.op ? `<td class="op">${r.op}</td>` : cell(c)).join('')}</tr>`;
    }).join('')}</table>`;
  }
  const digs = n => String(n).split('').map(Number);
  const hide = (R, rows, count, pickable) => {
    const spots = []; rows.forEach((r, i) => r.cells.forEach((c, k) => { if (pickable(i, k, c)) spots.push([i, k]); }));
    const chosen = R.sample(spots, Math.min(count, spots.length));
    const ans = [];
    chosen.forEach(([i, k]) => { ans.push({ i, k, d: rows[i].cells[k] }); rows[i].cells[k] = { a: rows[i].cells[k] }; });
    return ans;
  };
  add({
    id: 'Y5_013.short-mult-layout', topics: ['Y5_013', 'Y4_NC_07'], level: 2,
    make(R) {
      const a = R.int(1000, 9999), b = R.int(3, 9), p = a * b;
      const rows = [{ cells: digs(a) }, { cells: [b], op: T }, { cells: digs(p), rule: true, double: true }];
      const W = Math.max(digs(p).length, digs(a).length) + 1;
      const ans = hide(R, rows, 3, (i, k) => i === 2 || (i === 0 && R.chance(0.3)));
      return {
        marks: 1, answer: ans.map(x => x.d).join(', '), guide: 'All the missing digits needed.',
        check: () => p / b === a,
        body: A => `<p>Write the missing digits to make this multiplication correct.</p>${grid(rows, W, A)}`,
      };
    },
  });
  add({
    id: 'Y5_014.short-div-layout', topics: ['Y5_014', 'Y6_NC_02'], level: 2,
    make(R) {
      const d = R.int(3, 9), q = R.int(120, 999), n = d * q;
      if (n > 9999 || String(q).includes('0')) return null;
      const nd = digs(n), qd = String(q).padStart(nd.length, ' ').split('');
      // carried remainders as small digits
      let rem = 0; const carry = nd.map(x => { const cur = rem * 10 + x; const c = rem; rem = cur % d; return c; });
      const hideQ = R.sample(qd.map((c, i) => c === ' ' ? -1 : i).filter(i => i >= 0), 2);
      const body = A => `<p>Write the missing digits to complete this short division.</p><table class="wmt sdiv"><tr><td></td>${qd.map((c, i) => `<td>${c === ' ' ? '' : hideQ.includes(i) ? A.blank(c, 7) : c}</td>`).join('')}</tr><tr><td class="dv">${d}</td>${nd.map((x, i) => `<td class="${i === 0 ? 'first' : ''}">${carry[i] ? `<sup>${carry[i]}</sup>` : ''}${x}</td>`).join('')}</tr></table>`;
      return {
        marks: 1, answer: hideQ.map(i => qd[i]).join(', '), guide: 'Both missing digits needed.',
        check: () => q * d === n && carry.every(c => c < d),
        body,
      };
    },
  });
  add({
    id: 'new_d_n8bvzswy_3_mwtbupcg.long-mult-layout', topics: ['new_d_n8bvzswy_3_mwtbupcg', 'new_d_afe4i7p9_6_mwt9hhe3'], level: 3,
    make(R) {
      const a = R.int(120, 989), b = R.int(12, 89), u = b % 10, t = Math.floor(b / 10);
      if (!u) return null;
      const p1 = a * u, p2 = a * t * 10, p = a * b;
      const W = String(p).length + 1;
      const rows = [{ cells: digs(a) }, { cells: digs(b), op: T }, { cells: digs(p1), rule: true }, { cells: digs(p2) }, { cells: digs(p), rule: true, double: true }];
      const ans = hide(R, rows, 4, (i, k) => i >= 2 && !(i === 3 && k === rows[3].cells.length - 1));
      return {
        marks: 2, answer: ans.map(x => x.d).join(', '), guide: 'Award 2 marks for all four digits correct, 1 mark for two or three.',
        check: () => p1 + p2 === p && p === a * b,
        body: A => `<p>Write the missing digits to complete this long multiplication.</p>${grid(rows, W, A)}`,
      };
    },
  });
  add({
    id: 'new_d_afe4i7p9_7_mwt9ixue.long-div-layout', topics: ['new_d_afe4i7p9_7_mwt9ixue'], level: 3,
    make(R) {
      const d = R.int(12, 35), q = R.int(21, 98), n = d * q;
      if (n < 1000 || n > 9999) return null;
      // long division steps for a 4-digit dividend and 2-digit quotient: first step uses the first 3 digits
      const nd = digs(n), first = Math.floor(n / 10), q1 = Math.floor(first / d), q0 = q % 10;
      if (q1 !== Math.floor(q / 10) || q1 > 9) return null;
      const s1 = q1 * d, r1 = first - s1, bring = r1 * 10 + nd[3], s2 = q0 * d;
      if (bring - s2 !== 0) return null;
      const W = 5;
      const pad = (v, endCol) => { const ds = digs(v); return Array(endCol + 1 - ds.length).fill('').concat(ds).concat(Array(W - 1 - endCol).fill('')); };
      // columns: 0 = divisor area is separate; dividend occupies cols 1..4
      const rows = [
        { cells: ['', '', '', ...digs(q)].slice(-W), cls: 'ldq' },
        { cells: ['', ...nd], cls: 'ldn' },
        { cells: pad(s1, 3), cls: 'ldsub' },
        { cells: pad(bring, 4), cls: 'ldrule' },
        { cells: pad(s2, 4), cls: 'ldsub' },
        { cells: pad(0, 4), cls: 'ldrule' },
      ];
      const spots = [[0, 3], [0, 4], ...rows[2].cells.map((c, k) => c !== '' ? [2, k] : null).filter(Boolean), ...rows[4].cells.map((c, k) => c !== '' ? [4, k] : null).filter(Boolean)];
      const hidden = R.sample(spots, 3);
      const ans = hidden.map(([i, k]) => rows[i].cells[k]);
      return {
        marks: 2, answer: ans.join(', '), guide: 'Award 2 marks for all three digits correct, 1 mark for two.',
        check: () => q * d === n && s1 + Math.floor(s2 / 10) * 0 <= first && bring === s2,
        body: A => `<p>Write the missing digits to complete this long division.</p><table class="wmt ldiv">${rows.map((r, i) => `<tr class="${r.cls}">${i === 1 ? `<td class="dv">${d}</td>` : '<td></td>'}${r.cells.map((c, k) => `<td class="${i === 1 && k === 1 ? 'first' : ''}">${c === '' ? (r.cls === 'ldsub' && k === r.cells.findIndex(x => x !== '') - 1 ? F.minus : '') : hidden.some(([a, b]) => a === i && b === k) ? A.blank(c, 7) : c}</td>`).join('')}</tr>`).join('')}</table>`,
      };
    },
  });

  /* ======================= number track, bead string, rekenrek ======================= */
  add({
    id: 'Y1_NC_01.number-track', topics: ['Y1_NC_01', 'Y1_005'], level: 1,
    make(R) {
      const step = R.pick([1, 1, 1, -1, 2, 10]), len = 8, start = step > 0 ? R.int(step === 10 ? 3 : 1, step === 10 ? 25 : 90) : R.int(20, 100);
      const vals = [...Array(len).keys()].map(i => start + i * step);
      if (vals.some(v => v < 0 || v > 120)) return null;
      const blank = R.sample([...Array(len).keys()].slice(2), 3);
      return {
        marks: 1, answer: blank.sort((a, b) => a - b).map(i => vals[i]).join(', '), guide: 'All three numbers needed.',
        check: () => vals.every((v, i) => i === 0 || v - vals[i - 1] === step),
        body: A => `<p>Write the missing numbers on the number track.</p><table class="qt track"><tr>${vals.map((v, i) => blank.includes(i) ? `<td class="tcell-a">${A.red(v)}</td>` : `<td>${v}</td>`).join('')}</tr></table>`,
      };
    },
  });
  // bead string of n beads, colours change every colourEvery; cover [a,b] hides beads a to b under a cloth
  function beads(n, cover, colourEvery = 5) {
    const r = 3.2, gapX = 7; let s = line(2, 8, 4 + n * gapX + 2, 8, 'thin');
    for (let i = 0; i < n; i++) s += `<circle cx="${r2(6 + i * gapX)}" cy="8" r="${r}" class="${Math.floor(i / colourEvery) % 2 ? 'bead2' : 'bead1'}"/>`;
    if (cover) { const [a, b] = cover; s += `<rect x="${r2(6 + a * gapX - 4.5)}" y="1" width="${r2((b - a) * gapX + 2)}" height="14" rx="2.5" class="cloth"/>`; }
    return svg(n * gapX + 8, 16, s);
  }
  add({
    id: 'Y1_011.bead-string', topics: ['Y1_011', 'new_d_0feya92m_2_mwt90v9g'], level: 2,
    make(R) {
      const hidden = R.int(2, 8), seen = 10 - hidden, at = R.int(0, seen);
      return {
        marks: 1, answer: F.n(hidden),
        check: () => seen + hidden === 10,
        body: A => `<p>There are <b>10</b> beads on the string. A cloth covers some of them.</p>${beads(10, [at, at + hidden], 5)}<p>How many beads are under the cloth?</p>${A.box(F.n(hidden), { w: 20 })}`,
      };
    },
  });
  // rekenrek (two rows of 10 beads): top and bottom = beads pushed left
  function rekenrek(top, bottom) {
    const r = 2.6, gx = 6, W = 2 * 10 * gx + 30; let s = '';
    [top, bottom].forEach((k, row) => {
      const y = 8 + row * 10;
      s += line(2, y, W - 2, y, 'thin');
      for (let i = 0; i < 10; i++) { const moved = i < k, x = moved ? 6 + i * gx : W - 6 - (9 - i) * gx; s += `<circle cx="${r2(x)}" cy="${y}" r="${r}" class="${i < 5 ? 'bead2' : 'bead1'}"/>`; }
    });
    s += `<rect x="0.5" y="2" width="1.5" height="24" class="fillk"/><rect x="${W - 2}" y="2" width="1.5" height="24" class="fillk"/>`;
    return svg(W, 28, s);
  }
  add({
    id: 'Y2_006.rekenrek', topics: ['Y2_006', 'Y1_007'], level: 2,
    make(R) {
      const a = R.int(5, 9), b = R.int(3, 9);
      if (a + b <= 10) return null;
      return {
        marks: 1, answer: `${a} + ${b} = ${a + b}`, guide: `Accept ${b} + ${a} = ${a + b}.`,
        check: () => (10 - a) + (b - (10 - a)) === b,
        body: A => `<p>The beads that have been pushed to the left show an addition.</p>${rekenrek(a, b)}<p>Write the addition and its answer.</p><div class="sent c">${A.blank(a, 12)} + ${A.blank(b, 12)} = ${A.blank(a + b, 14)}</div>`,
      };
    },
  });
  // shared figures (figures/ renderer and other tools): register this file's picture helpers
  RP.FIG = RP.FIG || {};
  Object.assign(RP.FIG, { bars, pvChart, blocks, counters, gattegno, grid, beads, rekenrek });
})();
