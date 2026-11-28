/* Year 4, set C: more question types for Geometry and Statistics, so that each topic has at least six
 * different formats. All drawing helpers used here are in this file.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const { svg, txt, line, poly, pline, box, r2 } = D;

  const PER = 'new_d_wug7dgn3_1_mwuwv9x9';
  const LET = ['A', 'B', 'C', 'D', 'E', 'F'];
  const rad = d => d * Math.PI / 180;
  const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const sent = s => `<div class="sent c">${s}</div>`;
  const note = s => `<p style="text-align:center;font-size:10pt">${s}</p>`;

  /* ---------- shared helpers ---------- */
  // table of statements with True / False columns; list = [[statement, isTrue]]
  function tfTable(A, list, heading = 'Statement') {
    const cell = on => `<td style="width:15mm;padding:.6mm 1mm">${on ? A.red('✓') : ''}</td>`;
    return `<table class="qt" style="width:148mm;margin-top:1mm;font-size:10.5pt"><tr><th style="height:6mm;padding:.6mm 2mm">${heading}</th><th style="height:6mm;padding:.6mm 1mm">True</th><th style="height:6mm;padding:.6mm 1mm">False</th></tr>` +
      list.map(([s, t]) => `<tr><td style="text-align:left;height:7mm;padding:.4mm 2mm">${s}</td>${cell(t)}${cell(!t)}</tr>`).join('') + `</table>`;
  }

  /* ---------- polygons ---------- */
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const minXY = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1]))];
  const maxXY = p => [Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))];
  const move = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);
  const toOrigin = p => { const [x, y] = minXY(p); return move(p, -x, -y); };
  const flipX = p => toOrigin(p.map(([x, y]) => [-x, y]));
  const flipY = p => toOrigin(p.map(([x, y]) => [x, -y]));
  const key = p => p.map(q => q.map(v => Math.round(v * 100) / 100).join(',')).sort().join(' ');
  const reflectIn = (p, vert, m) => p.map(([x, y]) => vert ? [2 * m - x, y] : [x, 2 * m - y]);
  const rotPts = (pts, deg) => { const a = rad(deg), c = Math.cos(a), s = Math.sin(a); return pts.map(([x, y]) => [x * c - y * s, x * s + y * c]); };
  // interior angle (degrees, 0 to 180) at vertex i
  function cornerAngle(p, i) {
    const n = p.length, v = p[i], a = p[(i + n - 1) % n], b = p[(i + 1) % n];
    const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]];
    return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))))) * 180 / Math.PI;
  }
  const same = (a, b) => Math.abs(a - b) < 1e-6;
  // facts about a simple triangle or quadrilateral, worked out from its corners alone
  function facts(p) {
    const n = p.length, L = p.map((v, i) => dist(v, p[(i + 1) % n])), g = p.map((_, i) => cornerAngle(p, i));
    const par = (i, j) => { const a = p[i], b = p[(i + 1) % n], c = p[j], d = p[(j + 1) % n]; return Math.abs((b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])) < 1e-6; };
    return {
      n, L, g,
      right: g.some(a => same(a, 90)),
      allRight: g.every(a => same(a, 90)),
      allEq: L.every(l => same(l, L[0])),
      parPairs: n === 4 ? (par(0, 2) ? 1 : 0) + (par(1, 3) ? 1 : 0) : 0,
      eqPairs: L.reduce((s, l, i) => s + L.slice(i + 1).filter(m => same(l, m)).length, 0),
      adjPairs: n === 4 && ((same(L[0], L[1]) && same(L[2], L[3])) || (same(L[1], L[2]) && same(L[3], L[0]))),
    };
  }
  function shapeName(p) {
    const f = facts(p);
    if (f.n === 3) return f.allEq ? 'equilateral triangle' : f.eqPairs ? 'isosceles triangle' : f.right ? 'right-angled triangle' : 'scalene triangle';
    if (f.n === 5) return 'pentagon';
    if (f.n === 6) return 'hexagon';
    if (f.allEq && f.allRight) return 'square';
    if (f.allRight) return 'rectangle';
    if (f.allEq) return 'rhombus';
    if (f.parPairs === 2) return 'parallelogram';
    if (f.parPairs === 1) return 'trapezium';
    if (f.adjPairs) return 'kite';
    return 'quadrilateral';
  }

  // Irregular outlines on a squared grid with no line or half-turn symmetry, so a flip or turn always looks different.
  const OUTLINES = [
    [[0, 0], [3, 0], [3, 1], [1, 1], [1, 4], [0, 4]],
    [[0, 0], [3, 0], [2, 2], [0, 2]],
    [[0, 0], [3, 1], [1, 3]],
    [[0, 0], [3, 0], [1, 2]],
    [[0, 0], [3, 1], [1, 1], [1, 4]],
    [[0, 0], [1, 0], [1, 2], [3, 3], [0, 4]],
    [[0, 0], [3, 0], [3, 1], [2, 2], [2, 3], [0, 3]],
    [[0, 1], [2, 0], [3, 2], [3, 4], [1, 3]],
    [[0, 0], [3, 0], [1, 2], [2, 4], [0, 3]],
    [[0, 0], [3, 0], [3, 3], [2, 1], [0, 2]],
    [[0, 2], [2, 0], [3, 0], [3, 3], [2, 3], [2, 2]],
    [[0, 0], [3, 1], [3, 2], [1, 2], [2, 4], [0, 4]],
    [[0, 0], [2, 0], [3, 3], [0, 2]],
    [[0, 0], [3, 0], [3, 2], [2, 2], [2, 1], [0, 1]],
    [[0, 0], [2, 0], [2, 1], [3, 1], [3, 3], [0, 3]],
    [[1, 0], [3, 2], [2, 3], [2, 2], [0, 2]],
    [[0, 0], [2, 1], [3, 0], [3, 3], [0, 2]],
  ].filter(p => key(flipX(p)) !== key(p) && key(flipY(p)) !== key(p) && key(flipX(flipY(p))) !== key(p));
  function outline(R, filter) {
    let p = R.pick(filter ? OUTLINES.filter(filter) : OUTLINES);
    if (R.chance(0.5)) p = flipX(p);
    if (R.chance(0.5)) p = flipY(p);
    return p;
  }
  // D.grid with extra SVG drawn in the same grid units: extra(P) gets the grid-to-mm function
  function gridPlus(o, A, extra) {
    const c = o.cell, ox = o.axes ? 9 : 2;
    const P = (x, y) => [ox + x * c, 2 + (o.rows - y) * c];
    const g = D.grid(o, A).replace('</svg>', extra(P) + '</svg>');
    return o.axes ? `<div style="padding-top:3.5mm">${g}</div>` : g;
  }
  // straight lines on a grid, as extra SVG for gridPlus. (Not D.grid's segs: their class clashes with a
  // screen style in app.css, so given lines do not show.) segs = [{a, b, ans}]
  const gridLines = (P, segs, A) => segs.filter(s => !s.ans || A.show).map(s => line(...P(...s.a), ...P(...s.b), s.ans ? 'ansl' : 'graph')).join('');
  // the point well inside a polygon (grid units) that is furthest from its sides: where a letter fits best
  function inside(p) {
    const segD = (q, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy); };
    const isIn = q => p.reduce((c, a, i) => { const b = p[(i + 1) % p.length]; return (a[1] > q[1]) !== (b[1] > q[1]) && q[0] < a[0] + (q[1] - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) ? !c : c; }, false);
    const [x0, y0] = minXY(p), [x1, y1] = maxXY(p);
    let best = [x0, y0], bd = -1;
    for (let x = x0 + 0.05; x < x1; x += 0.1) for (let y = y0 + 0.05; y < y1; y += 0.1) {
      if (!isIn([x, y])) continue;
      const d = Math.min(...p.map((a, i) => segD([x, y], a, p[(i + 1) % p.length])));
      if (d > bd) { bd = d; best = [x, y]; }
    }
    return best;
  }

  /* ======================= Y4_017 coordinates and translation ======================= */

  function namedShape(R, nm) {
    const a = R.int(1, 3), b = R.int(1, 3), w = R.int(3, 6), h = R.int(2, 5);
    if (nm === 'square') { const s = R.int(3, 6); return [[0, 0], [s, 0], [s, s], [0, s]]; }
    if (nm === 'rectangle') return w === h ? null : [[0, 0], [w, 0], [w, h], [0, h]];
    if (nm === 'rhombus') { const u = R.int(1, 3), v = R.int(2, 4); return u === v ? null : [[0, v], [u, 0], [2 * u, v], [u, 2 * v]]; }
    if (nm === 'kite') { const t = R.int(1, 2), u = R.int(3, 5); return [[0, u], [a, 0], [2 * a, u], [a, u + t]]; }
    if (nm === 'parallelogram') { const s = R.int(1, 2); return w * w === s * s + h * h || s * 3 < h ? null : [[0, 0], [w, 0], [w + s, h], [s, h]]; }
    if (nm === 'trapezium') { const top = R.int(1, w - 2), s = R.int(0, w - top); return [[0, 0], [w, 0], [s + top, h], [s, h]]; }
    if (nm === 'isosceles triangle') { const k = R.int(2, 6); return k === a ? null : [[0, 0], [2 * a, 0], [a, k]]; }
    if (nm === 'pentagon') return [[0, 0], [2 * a + 1, 0], [2 * a + 2, b + 1], [a, b + 3], [0, b + 1]];
    const m = R.int(2, 3);                      // hexagon
    if (a >= w) return null;
    return R.chance(0.5) ? [[0, 0], [w, 0], [w, b], [a, b], [a, b + m], [0, b + m]] : [[1, 0], [w, 0], [w + 1, m], [w, 2 * m], [1, 2 * m], [0, m]];
  }
  add({
    id: 'Y4_017.plot-name', topics: ['Y4_017'], level: 2,
    make(R) {
      const nm = R.pick(['square', 'rectangle', 'rhombus', 'kite', 'parallelogram', 'trapezium', 'isosceles triangle', 'pentagon', 'hexagon']);
      let p = namedShape(R, nm); if (!p) return null;
      if (R.chance(0.5)) p = toOrigin(p.map(([x, y]) => [y, x]));
      if (R.chance(0.5)) p = flipY(p);
      const [mx, my] = maxXY(p); if (mx > 7 || my > 7) return null;
      p = move(p, R.int(1, 8 - mx), R.int(1, 8 - my));
      const start = R.int(0, p.length - 1); p = p.slice(start).concat(p.slice(0, start));
      if (shapeName(p) !== nm) return null;
      const also = { square: 'Accept square.', rhombus: 'Accept rhombus.', 'isosceles triangle': 'Accept isosceles triangle or triangle.', pentagon: 'Accept pentagon or irregular pentagon.', hexagon: 'Accept hexagon or irregular hexagon.' }[nm] || `Accept ${nm}.`;
      return {
        marks: 2, answer: `Points plotted and joined; ${nm}`,
        guide: `Award 1 mark for all ${p.length} points plotted correctly and joined, and 1 mark for the name. ${also}`,
        check: () => p.every(q => q.every(v => Number.isInteger(v) && v >= 0 && v <= 8)) && shapeName(p.slice().reverse()) === nm,
        body: A => `<p>Plot these points. Join them in order, then join the last point to the first.</p>${sent(p.map(q => `(${q[0]}, ${q[1]})`).join(' &nbsp; '))}${gridPlus({ cols: 8, rows: 8, cell: 5.1, axes: true, polys: [{ pts: p, ans: true }], pts: p.map(q => ({ x: q[0], y: q[1], ans: true })) }, A, () => '')}<div class="sent" style="font-size:12pt;margin:1mm 0 0">What is the name of the shape?&nbsp;${A.blank(nm, 50)}</div>`,
      };
    },
  });

  const hMove = dx => `${Math.abs(dx)} ${Math.abs(dx) === 1 ? 'square' : 'squares'} ${dx > 0 ? 'to the right' : 'to the left'}`;
  const vMove = dy => `${Math.abs(dy)} ${Math.abs(dy) === 1 ? 'square' : 'squares'} ${dy > 0 ? 'up' : 'down'}`;
  // a shape and a place to move it to, on a cols x rows squared grid, with a clear gap between the two
  function movePair(R, cols, rows, filter) {
    const p0 = outline(R, filter), [w, h] = maxXY(p0);
    const x = R.int(0, cols - w), y = R.int(0, rows - h), u = R.int(0, cols - w), v = R.int(0, rows - h);
    const dx = u - x, dy = v - y;
    if (!dx || !dy || !(Math.abs(dx) > w || Math.abs(dy) > h)) return null;
    return { p: move(p0, x, y), q: move(p0, u, v), dx, dy };
  }
  // outlines wide enough somewhere to hold a letter
  const edgeGap = (q, p) => Math.min(...p.map((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy); }));
  const roomy = p => edgeGap(inside(p), p) >= 0.48;
  add({
    id: 'Y4_017.describe-move', topics: ['Y4_017'], level: 2,
    make(R) {
      const m = movePair(R, 12, 8, roomy); if (!m) return null;
      const { p, q, dx, dy } = m;
      return {
        marks: 1, answer: `${hMove(dx)} and ${vMove(dy)}`, guide: 'Both numbers and both directions must be correct.',
        check: () => p.every((a, i) => q[i][0] - a[0] === dx && q[i][1] - a[1] === dy),
        body: A => {
          const g = gridPlus({ cols: 12, rows: 8, cell: 5.2, polys: [{ pts: p }, { pts: q }] }, A,
            P => [[p, 'A'], [q, 'B']].map(([s, l]) => { const [x, y] = P(...inside(s)); return txt(x, y + 1.25, l, { size: 3.5, bold: true }); }).join(''));
          const row = (n, opts, right) => `<div class="sent c" style="margin:0;font-size:12pt">${A.blank(n, 12)}&nbsp;squares&nbsp;&nbsp;${A.circle(opts, right).replace('class="circles"', 'class="circles" style="margin:0;gap:4mm"')}</div>`;
          return `<p>Shape A is translated to shape B.</p>${g}<p>Write the numbers and circle the directions to describe the translation.</p>${row(Math.abs(dx), ['left', 'right'], dx > 0 ? 1 : 0)}<div style="height:1mm"></div>${row(Math.abs(dy), ['up', 'down'], dy > 0 ? 0 : 1)}`;
        },
      };
    },
  });
  add({
    id: 'Y4_017.draw-move', topics: ['Y4_017'], level: 2,
    make(R) {
      const m = movePair(R, 13, 9); if (!m) return null;
      const { p, q, dx, dy } = m;
      return {
        marks: 1, answer: `Shape drawn ${hMove(dx)} and ${vMove(dy)}`, guide: 'All corners must be on the correct grid points and joined with straight lines.',
        check: () => q.every((a, i) => a[0] - dx === p[i][0] && a[1] - dy === p[i][1] && a[0] >= 0 && a[0] <= 13 && a[1] >= 0 && a[1] <= 9),
        body: A => `<p>Translate the shape <b>${hMove(dx)}</b> and <b>${vMove(dy)}</b>.</p><p>Draw the shape in its new position.</p>${D.grid({ cols: 13, rows: 9, cell: 6.5, polys: [{ pts: p }, { pts: q, ans: true }] }, A)}`,
      };
    },
  });

  /* ======================= Y4_018 properties of polygons ======================= */

  const SIDES_NAME = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon' };
  // irregular polygons on a 6 x 6 square, some with a corner pointing inwards
  const IRREG = [
    [[0, 6], [6, 6], [0, 2]],
    [[0, 0], [6, 1], [5, 6]],
    [[0, 1], [6, 0], [4, 4], [1, 6]],
    [[0, 0], [6, 3], [0, 6], [2, 3]],
    [[0, 6], [1, 1], [6, 0], [4, 6]],
    [[0, 1], [2, 0], [6, 3], [5, 6], [0, 6]],
    [[0, 0], [6, 0], [6, 6], [3, 3], [0, 6]],
    [[0, 1], [4, 0], [6, 5], [2, 3], [1, 6]],
    [[0, 0], [4, 0], [6, 3], [4, 6], [0, 6]],
    [[0, 0], [3, 0], [3, 3], [6, 3], [6, 6], [0, 6]],
    [[0, 0], [6, 1], [4, 3], [6, 6], [2, 5], [0, 6]],
    [[0, 2], [2, 0], [6, 0], [4, 3], [6, 6], [0, 5]],
    [[2, 0], [6, 1], [5, 4], [6, 6], [1, 5], [0, 2]],
    [[0, 0], [3, 2], [6, 0], [6, 4], [4, 6], [2, 6], [0, 4]],
    [[0, 0], [6, 0], [6, 3], [4, 3], [4, 6], [2, 4], [0, 5]],
    [[0, 0], [6, 0], [6, 2], [4, 2], [4, 6], [2, 6], [2, 2], [0, 2]],
    [[0, 0], [2, 0], [3, 2], [4, 0], [6, 0], [6, 6], [3, 4], [0, 6]],
  ];
  // number of real corners: points where the outline changes direction
  const corners = p => p.filter((v, i) => Math.abs(cross(p[(i + p.length - 1) % p.length], v, p[(i + 1) % p.length])) > 1e-6).length;
  add({
    id: 'Y4_018.tick-sides', topics: ['Y4_018'], level: 1,
    make(R) {
      const n = R.pick([4, 5, 6]);
      const yes = R.sample(IRREG.filter(p => p.length === n), 2);
      const no = R.sample(IRREG.filter(p => p.length !== n && Math.abs(p.length - n) <= 2), 3);
      const list = R.shuffle([...yes, ...no]).map(p => {
        let q = R.chance(0.5) ? flipX(p) : p;
        const t = R.int(0, 3); for (let k = 0; k < t; k++) q = toOrigin(q.map(([x, y]) => [-y, x]));
        return q;
      });
      const idx = list.map((p, i) => p.length === n ? i : -1).filter(i => i >= 0), L = LET.slice(0, 5);
      return {
        marks: 1, answer: andList(idx.map(i => L[i])), guide: 'Both correct shapes ticked and no others.',
        check: () => list.map((p, i) => corners(p) === n ? i : -1).filter(i => i >= 0).join() === idx.join() && idx.length === 2,
        body: A => `<p>Tick <b>all</b> the ${SIDES_NAME[n]}s.</p>${D.row(list.map((p, i) => ({ fig: D.shape({ pts: p, pad: 1.5, scale: 3.7 }), cap: L[i] })), 5)}${A.tick(L, idx)}`,
      };
    },
  });
  add({
    id: 'Y4_018.table', topics: ['Y4_018'], level: 2,
    make(R) {
      const ns = R.ints(3, 3, 8);
      const reg = R.shuffle(R.pick([[true, false, false], [true, true, false]]));
      const shapes = ns.map((n, i) => {
        if (reg[i]) return { pts: D.regular(n, 12, R.pick([0, 0, 15, 180 / n])), ticks: Array(n).fill(1) };
        let p = R.pick(IRREG.filter(s => s.length === n)); if (!p) return null;
        if (R.chance(0.5)) p = flipX(p);
        return { pts: p.map(q => [q[0] * 3.8, q[1] * 3.8]) };
      });
      if (shapes.some(s => !s)) return null;
      const L = ['A', 'B', 'C'];
      return {
        marks: 2, answer: L.map((l, i) => `${l}: ${ns[i]}, ${SIDES_NAME[ns[i]]}, ${reg[i] ? 'yes' : 'no'}`).join('; '),
        guide: 'Award 2 marks for all nine answers correct, 1 mark for two rows correct. For a regular shape, accept its special name (equilateral triangle or square).',
        check: () => shapes.every((s, i) => { const f = s.pts.map((v, k) => [dist(v, s.pts[(k + 1) % s.pts.length]), cornerAngle(s.pts, k)]); return corners(s.pts) === ns[i] && f.every(x => same(x[0], f[0][0]) && same(x[1], f[0][1])) === reg[i]; }),
        body: A => `<p>Sides marked with dashes are equal. Complete the table.</p>${D.row(shapes.map((s, i) => ({ fig: D.shape({ ...s, pad: 2.5 }), cap: L[i] })), 14)}${A.table(L.map((l, i) => [l, { a: ns[i] }, { a: SIDES_NAME[ns[i]] }, { a: reg[i] ? 'yes' : 'no' }]), { head: ['Shape', 'Number of sides', 'Name of shape', 'Regular? (yes or no)'], rowHead: true })}`,
      };
    },
  });

  /* ======================= Y4_019 symmetry and reflection ======================= */

  add({
    id: 'Y4_019.shade', topics: ['Y4_019'], level: 2,
    make(R) {
      const form = R.pick(['vert', 'horiz', 'diag', 'anti', 'both']), N = 8, h = N / 2;
      const maps = {
        vert: [c => [N - 1 - c[0], c[1]]], horiz: [c => [c[0], N - 1 - c[1]]], diag: [c => [c[1], c[0]]], anti: [c => [N - 1 - c[1], N - 1 - c[0]]],
        both: [c => [N - 1 - c[0], c[1]], c => [c[0], N - 1 - c[1]]],
      }[form];
      const K = c => c.join(',');
      const orbit = c => { const out = [c], seen = new Set([K(c)]); for (let i = 0; i < out.length; i++) for (const m of maps) { const d = m(out[i]); if (!seen.has(K(d))) { seen.add(K(d)); out.push(d); } } return out; };
      const given = new Map(), need = new Map(), used = new Set();
      const want = form === 'both' ? 3 : R.int(4, 5);
      for (let t = 0; t < 200 && used.size < want * (form === 'both' ? 4 : 2); t++) {
        // squares near the middle of the grid more often, so the pattern hangs together
        const c = [R.int(1, N - 2), R.int(1, N - 2)], o = orbit(c);
        if (o.length === 1 || o.some(d => used.has(K(d)))) continue;
        o.forEach(d => used.add(K(d)));
        const sh = R.shuffle(o), keep = form === 'both' ? R.int(1, 2) : 1;
        sh.forEach((d, i) => (i < keep ? given : need).set(K(d), d));
        if (used.size >= want * o.length) break;
      }
      // on a single line, sometimes one pair is already complete
      if (form !== 'both') { const k = R.pick([...need.keys()]); given.set(k, need.get(k)); need.delete(k); }
      if (need.size < 3 || need.size > 7) return null;
      const G = [...given.values()], X = [...need.values()];
      const sq = ([x, y]) => [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
      const mirrors = { vert: [[h, -0.4, h, N + 0.4]], horiz: [[-0.4, h, N + 0.4, h]], diag: [[-0.3, -0.3, N + 0.3, N + 0.3]], anti: [[-0.3, N + 0.3, N + 0.3, -0.3]], both: [[h, -0.4, h, N + 0.4], [-0.4, h, N + 0.4, h]] }[form];
      const two = form === 'both';
      return {
        marks: 1, answer: `${X.length} more squares shaded`, guide: 'All the correct squares shaded and no others.',
        check: () => { const all = new Set([...G, ...X].map(K)); return maps.every(m => [...G, ...X].every(c => all.has(K(m(c))))) && X.every(c => !given.has(K(c)) && orbit(c).some(d => given.has(K(d)))); },
        body: A => `<p>Shade <b>more</b> squares so that the pattern is symmetrical in ${two ? '<b>both</b> dashed mirror lines' : 'the dashed mirror line'}.</p><p>Shade as few squares as you can.</p>${gridPlus({ cols: N, rows: N, cell: 7, polys: [...G.map(c => ({ pts: sq(c), cls: 'shaded' })), ...X.map(c => ({ pts: sq(c), ans: true }))] }, A, P => mirrors.map(([a, b, c, d]) => line(...P(a, b), ...P(c, d), 'mirror')).join(''))}`,
      };
    },
  });

  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const rect = (w, h) => [[0, 0], [w, 0], [w, h], [0, h]];
  const PARA = [[8, 0], [34, 0], [26, 18], [0, 18]];
  const KITE = [[12, 0], [24, 11], [12, 32], [0, 11]];
  const ITRAP = [[8, 0], [24, 0], [32, 18], [0, 18]];
  const RTRAP = [[0, 0], [16, 0], [30, 18], [0, 18]];
  const ARROW = [[14, 0], [28, 28], [14, 19], [0, 28]];
  const HOUSE = [[0, 10], [13, 0], [26, 10], [26, 28], [0, 28]];
  const LSHAPE = [[0, 0], [11, 0], [11, 17], [28, 17], [28, 28], [0, 28]];   // equal arms: only the corner-to-corner line works
  const ISO = [[12, 0], [24, 30], [0, 30]];
  const PENT = D.regular(5, 15), HEX = D.regular(6, 15);
  // [outline, two points on the dashed line]
  const LINES = [
    [rect(32, 18), [[16, 0], [16, 18]]],
    [rect(32, 18), [[0, 9], [32, 9]]],
    [rect(32, 18), [[0, 0], [32, 18]]],
    [rect(24, 24), [[0, 0], [24, 24]]],
    [rect(24, 24), [[0, 12], [24, 12]]],
    [rect(24, 24), [[0, 0], [24, 12]]],
    [PARA, [PARA[0], PARA[2]]],
    [PARA, [mid(PARA[0], PARA[1]), mid(PARA[2], PARA[3])]],
    [KITE, [KITE[0], KITE[2]]],
    [KITE, [KITE[1], KITE[3]]],
    [ITRAP, [[16, 0], [16, 18]]],
    [ITRAP, [mid(ITRAP[0], ITRAP[3]), mid(ITRAP[1], ITRAP[2])]],
    [RTRAP, [mid(RTRAP[0], RTRAP[1]), mid(RTRAP[2], RTRAP[3])]],
    [ARROW, [[14, 0], [14, 19]]],
    [ARROW, [[0, 19], [28, 19]]],
    [HOUSE, [[13, 0], [13, 28]]],
    [HOUSE, [[0, 19], [26, 19]]],
    [LSHAPE, [[0, 28], [11, 17]]],
    [LSHAPE, [[0, 14], [28, 14]]],
    [ISO, [[12, 0], [12, 30]]],
    [ISO, [ISO[1], mid(ISO[0], ISO[2])]],
    [PENT, [PENT[0], mid(PENT[2], PENT[3])]],
    [HEX, [HEX[0], HEX[3]]],
    [HEX, [HEX[0], HEX[2]]],
  ];
  function mirrors(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
    return p.every(q => { const t = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2, r = [2 * (a[0] + t * dx) - q[0], 2 * (a[1] + t * dy) - q[1]]; return p.some(s => dist(s, r) < 0.2); });
  }
  function lineFig(p, a, b) {
    const L = dist(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const ts = p.map(q => (q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1]);
    const ends = [Math.min(...ts) - 3, Math.max(...ts) + 3].map(t => [a[0] + t * u[0], a[1] + t * u[1]]);
    const all = p.concat(ends), [x0, y0] = minXY(all), [x1, y1] = maxXY(all);
    const S = q => [q[0] - x0 + 1, q[1] - y0 + 1];
    return svg(x1 - x0 + 2, y1 - y0 + 2, poly(p.map(S), 'shape') + line(...S(ends[0]), ...S(ends[1]), 'mirror'));
  }
  add({
    id: 'Y4_019.line-check', topics: ['Y4_019'], level: 2,
    make(R) {
      const picks = R.sample(LINES, 4);
      if (new Set(picks.map(s => s[0])).size < 4) return null;
      const items = picks.map(([p, ln]) => {
        const turn = R.int(0, 7) * 45, flip = R.chance(0.5) ? -1 : 1;
        const T = q => rotPts(q.map(([x, y]) => [x * flip, y]), turn);
        const all = T(p.concat(ln)), pts = all.slice(0, p.length), ends = all.slice(p.length);
        const [x0, y0] = minXY(pts), [x1, y1] = maxXY(pts), k = Math.min(1, 26 / Math.max(x1 - x0, y1 - y0));
        const sc = q => q.map(v => [v[0] * k, v[1] * k]);
        return { pts: sc(pts), ends: sc(ends), yes: mirrors(p, ln[0], ln[1]) };
      });
      const idx = items.map((it, i) => it.yes ? i : -1).filter(i => i >= 0), L = LET.slice(0, 4);
      if (idx.length < 1 || idx.length > 3) return null;
      return {
        marks: 1, answer: andList(idx.map(i => L[i])), guide: 'All the correct shapes ticked and no others.',
        check: () => items.every((it, i) => mirrors(it.pts, it.ends[0], it.ends[1]) === idx.includes(i)),
        body: A => `<p>Tick <b>each</b> shape where the dashed line is a line of symmetry.</p>${D.row(items.map((it, i) => ({ fig: lineFig(it.pts, it.ends[0], it.ends[1]), cap: L[i] })), 5)}${A.tick(L, idx)}`,
      };
    },
  });

  add({
    id: 'Y4_019.which-reflection', topics: ['Y4_019'], level: 2,
    make(R) {
      const vert = R.chance(0.6), m = 4;
      // worked with an upright mirror line, then swapped over for a flat one
      const base = outline(R, p => maxXY(p)[0] <= 3 && maxXY(p)[1] <= 4);
      const [w, h] = maxXY(base), x = R.int(0, 4 - w), y = R.int(0, 5 - h);
      const p = move(base, x, y), good = reflectIn(p, true, m), gx = minXY(good)[0];
      const slide = move(base, gx, y);
      const turned = move(flipY(base), gx, y);                      // upside down, not mirrored left to right
      const wrongGap = move(good, gx + w < 8 ? 1 : -1, 0);
      const wrongHeight = move(good, 0, y + h < 5 ? 1 : -1);
      const pool = [slide, turned];
      if (minXY(wrongGap)[0] >= m) pool.push(wrongGap);
      if (minXY(wrongHeight)[1] >= 0) pool.push(wrongHeight);
      const wrong = R.sample(pool, 2);
      const opts = R.shuffle([good, ...wrong]);
      if (new Set(opts.map(key)).size !== 3) return null;
      const idx = opts.indexOf(good), L = ['A', 'B', 'C'];
      const sw = q => vert ? q : q.map(([a, b]) => [b, 5 - a + 3]);
      return {
        marks: 1, answer: L[idx],
        check: () => opts.filter(o => key(o) === key(p.map(([a, b]) => [m + (m - a), b]))).length === 1,
        body: A => `<p>Tick the picture that shows a shape and its <b>reflection</b> in the dashed mirror line.</p>${D.row(opts.map((o, i) => ({
          fig: gridPlus({ cols: vert ? 8 : 5, rows: vert ? 5 : 8, cell: vert ? 4.8 : 5.4, polys: [{ pts: sw(p) }, { pts: sw(o) }] }, A,
            P => vert ? line(...P(m, -0.3), ...P(m, 5.3), 'mirror') : line(...P(-0.3, m), ...P(5.3, m), 'mirror')), cap: L[i],
        })), vert ? 3 : 14)}${A.tick(L, idx)}`,
      };
    },
  });

  /* ======================= perimeter ======================= */

  // rectilinear shapes on a grid, no wider or taller than 5 squares
  const RECTI = [
    rect(4, 3), rect(5, 2), rect(4, 2), rect(3, 3), rect(5, 3), rect(4, 4), rect(5, 1), rect(2, 2), rect(3, 2),
    [[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]],
    [[0, 0], [5, 0], [5, 1], [2, 1], [2, 3], [0, 3]],
    [[0, 0], [3, 0], [3, 1], [1, 1], [1, 4], [0, 4]],
    [[1, 0], [3, 0], [3, 2], [4, 2], [4, 4], [0, 4], [0, 2], [1, 2]],
    [[0, 0], [5, 0], [5, 4], [3, 4], [3, 2], [2, 2], [2, 4], [0, 4]],
    [[0, 0], [4, 0], [4, 3], [3, 3], [3, 1], [1, 1], [1, 3], [0, 3]],
    [[1, 0], [3, 0], [3, 1], [4, 1], [4, 3], [3, 3], [3, 4], [1, 4], [1, 3], [0, 3], [0, 1], [1, 1]],
    [[0, 0], [4, 0], [4, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3], [1, 4], [0, 4]],
    [[0, 0], [3, 0], [3, 1], [2, 1], [2, 2], [1, 2], [1, 3], [0, 3]],
    [[0, 0], [5, 0], [5, 2], [4, 2], [4, 3], [1, 3], [1, 2], [0, 2]],
    [[0, 0], [4, 0], [4, 4], [3, 4], [3, 1], [0, 1]],
  ].map(toOrigin);
  const perim = p => p.reduce((s, a, i) => s + dist(a, p[(i + 1) % p.length]), 0);
  // count the unit edges between a square inside the shape and a square outside it
  function edgeCount(p) {
    const isIn = (x, y) => p.reduce((c, a, i) => { const b = p[(i + 1) % p.length]; return (a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) ? !c : c; }, false);
    let n = 0;
    for (let x = 0; x < 6; x++) for (let y = 0; y < 6; y++) {
      if (!isIn(x + 0.5, y + 0.5)) continue;
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!isIn(x + 0.5 + i, y + 0.5 + j)) n++;
    }
    return n;
  }
  add({
    id: PER + '.grid-same', topics: [PER], level: 2,
    make(R) {
      const first = R.pick(RECTI), P0 = perim(first);
      const mates = RECTI.filter(s => s !== first && perim(s) === P0), odd = RECTI.filter(s => Math.abs(perim(s) - P0) >= 2 && Math.abs(perim(s) - P0) <= 6);
      if (!mates.length || !odd.length) return null;
      let list = R.shuffle([first, R.pick(mates), R.pick(odd)]);
      list = list.map(s => { let q = R.chance(0.5) ? flipX(s) : s; return R.chance(0.5) ? flipY(q) : q; });
      const per = list.map(perim), L = ['A', 'B', 'C'];
      const idx = per.map((v, i) => per.filter(u => u === v).length === 2 ? i : -1).filter(i => i >= 0);
      let x = 1;
      const placed = list.map(s => { const [w, h] = maxXY(s), q = move(s, x, Math.floor((6 - h) / 2) + (6 - h) % 2); x += w + 1; return q; });
      const cols = x;
      return {
        marks: 1, answer: andList(idx.map(i => L[i])), guide: `Perimeters: ${L.map((l, i) => `${l} = ${per[i]} cm`).join(', ')}.`,
        check: () => idx.length === 2 && list.every((s, i) => edgeCount(s) === per[i]) && edgeCount(list[idx[0]]) === edgeCount(list[idx[1]]),
        body: A => `<p>Each square on the grid has sides of 1 cm. (The grid is not actual size.)</p>${gridPlus({ cols, rows: 7, cell: 6.6, polys: placed.map(pts => ({ pts })) }, A,
          P => placed.map((s, i) => { const [a] = minXY(s), [b] = maxXY(s), [cx] = P((a + b) / 2, 0), [, cy] = P(0, 0); return `<rect x="${r2(cx - 2.6)}" y="${r2(cy - 5.6)}" width="5.2" height="4.8" fill="#fff"/>` + txt(cx, cy - 1.9, L[i], { size: 4, bold: true }); }).join(''))}<p>Tick the <b>two</b> shapes that have the same perimeter.</p>${A.tick(L, idx)}`,
      };
    },
  });
  add({
    id: PER + '.draw-same', topics: [PER], level: 2,
    make(R) {
      const half = R.int(6, 9), w = R.int(1, Math.min(5, half - 1)), h = half - w;
      if (h < 1 || h > 5) return null;
      const cols = 14, rows = 7, x0 = 1, y0 = R.int(1, rows - h - 1 < 1 ? 1 : rows - h - 1);
      if (y0 + h > rows) return null;
      const all = []; for (let a = 1; a < half; a++) { const b = half - a; if (a <= b && !(Math.min(a, b) === Math.min(w, h))) all.push([a, b]); }
      const fits = all.map(([a, b]) => [b, a]).filter(([a, b]) => a <= cols - w - 3 && b <= rows - 1);
      if (!fits.length) return null;
      const [a, b] = R.pick(fits), x1 = w + 3;
      const p = move(rect(w, h), x0, y0), q = move(rect(a, b), x1, 1);
      const list = andList(all.map(([m, n]) => `${n} cm by ${m} cm`));
      return {
        marks: 1, answer: `A different rectangle with a perimeter of ${2 * half} cm, e.g. ${a} cm by ${b} cm`,
        guide: `Accept a rectangle ${list.replace(/ and /, ' or ')}, drawn either way round.`,
        check: () => perim(p) === perim(q) && Math.min(a, b) !== Math.min(w, h) && maxXY(q)[0] <= cols && maxXY(q)[1] <= rows,
        body: A => `<p>This is a centimetre square grid. Draw a <b>different</b> rectangle that has the <b>same perimeter</b> as the shaded rectangle.</p>${D.grid({ cols, rows, cell: 10, polys: [{ pts: p }, { pts: q, ans: true }] }, A)}`,
      };
    },
  });
  const POLY_REG = { 3: 'equilateral triangle', 4: 'square', 5: 'regular pentagon', 6: 'regular hexagon', 8: 'regular octagon' };
  add({
    id: PER + '.same-as', topics: [PER], level: 3,
    make(R) {
      const [n1, n2] = R.sample([3, 4, 5, 6, 8], 2), l = F.lcm(n1, n2), unit = R.pick(['cm', 'cm', 'm']);
      const per = l * R.int(1, Math.max(1, Math.floor(96 / l))), a = per / n1, b = per / n2;
      if (per < 18 || a < 2 || b < 2 || a > 24) return null;
      const fig = (n, label) => D.shape({ pts: D.regular(n, 11, n === 4 ? 45 : n === 8 ? 22.5 : n === 6 ? 30 : 0), ticks: Array(n).fill(1), labels: [label], pad: 5 });
      return {
        marks: 2, method: true, answer: `${b} ${unit}`, guide: `Award 1 mark for finding the perimeter of the first shape (${per} ${unit}) and dividing by ${n2}, with one arithmetic error.`,
        check: () => { let s = 0; for (let i = 0; i < n2; i++) s += b; let t = 0; for (let i = 0; i < n1; i++) t += a; return s === t && Number.isInteger(b); },
        body: A => `<p>The ${POLY_REG[n1]} and the ${POLY_REG[n2]} have the <b>same perimeter</b>.</p>${D.row([{ fig: fig(n1, `${a} ${unit}`) }, { fig: fig(n2, '?') }], 22)}${note('Not drawn to scale').replace('font-size:10pt', 'font-size:9.5pt;margin:-2mm 0 1mm')}<p style="margin:0">How long is each side of the ${POLY_REG[n2]}?</p>${A.work(`${a} ${F.times} ${n1} = ${per}<br>${per} ${F.div} ${n2} = ${b}`, 14)}${A.box(b, { unit })}`,
      };
    },
  });

  /* ======================= statistics: drawing ======================= */

  // time graph; points whose index is in o.ans are drawn only on the mark scheme
  function timeGraph(o, A) {
    const W = o.width || 130, Hc = o.height || 42, left = 17, top = 3, n = o.xs.length, dx = (W - left - 9) / (n - 1);
    const X = i => left + 4 + i * dx, Y = v => top + Hc - v / o.max * Hc;
    const show = A && A.show, hide = o.ans || [];
    let s = '';
    for (let k = 0; k * o.minor <= o.max + 1e-9; k++) {
      const v = k * o.minor, maj = Math.abs(v / o.step - Math.round(v / o.step)) < 1e-9;
      s += line(left, Y(v), W - 4, Y(v), maj ? 'gl' : 'gl2');
      if (maj) s += txt(left - 2, Y(v) + 1.2, F.n(v), { size: 3.2, anchor: 'end' });
    }
    o.xs.forEach((x, i) => { s += line(X(i), top, X(i), Y(0), 'gl2') + txt(X(i), top + Hc + 4.5, x, { size: 3.2 }); });
    s += line(left, top, left, Y(0), 'axis') + line(left, Y(0), W - 4, Y(0), 'axis');
    for (let i = 0; i < n - 1; i++) {
      const a = hide.includes(i) || hide.includes(i + 1);
      if (!a || show) s += line(X(i), Y(o.ys[i]), X(i + 1), Y(o.ys[i + 1]), a ? 'ansl' : 'graph');
    }
    o.ys.forEach((v, i) => { const a = hide.includes(i); if (!a || show) s += line(X(i) - 1.1, Y(v) - 1.1, X(i) + 1.1, Y(v) + 1.1, a ? 'ansl' : 'cross') + line(X(i) - 1.1, Y(v) + 1.1, X(i) + 1.1, Y(v) - 1.1, a ? 'ansl' : 'cross'); });
    s += txt(4, top + Hc / 2, o.ylab, { size: 3.2, rot: -90 }) + txt(left + (W - left) / 2, top + Hc + 9.5, o.xlab, { size: 3.2 });
    return svg(W, top + Hc + 11, s);
  }
  const clockTimes = (h0, n, gap = 1) => Array.from({ length: n }, (_, i) => `${h0 + i * gap}:00`);
  // a set of readings: {intro, row, ylab, xlab, xs, ys, max, step, minor}
  function readings(R) {
    const kind = R.int(0, 3);
    const walk = (start, lo, hi, minor, f) => { const v = [start]; for (let i = 1; i < 7; i++) v.push(v[i - 1] + minor * f(i)); return v.every(x => x >= lo && x <= hi) ? v : null; };
    if (kind === 0) {
      const peak = R.int(3, 5), ys = walk(R.int(4, 9), 2, 20, 1, i => i <= peak ? R.int(1, 3) : -R.int(1, 3));
      return ys && { intro: 'the temperature in a classroom', row: 'Temperature (°C)', ylab: 'Temperature (°C)', xlab: 'Time', xs: clockTimes(9, 7), ys, max: 20, step: 5, minor: 1 };
    }
    if (kind === 1) {
      const ys = walk(R.int(1, 4) * 2, 2, 40, 2, () => R.int(1, 3));
      return ys && { intro: 'the height of a sunflower', row: 'Height (cm)', ylab: 'Height (cm)', xlab: 'Week', xs: ['1', '2', '3', '4', '5', '6', '7'], ys, max: 40, step: 10, minor: 2 };
    }
    if (kind === 2) {
      const ys = walk(R.int(1, 4) * 5, 5, 100, 5, () => R.int(0, 4));
      return ys && { intro: 'the water in a paddling pool as it fills', row: 'Water (litres)', ylab: 'Water (litres)', xlab: 'Time (minutes)', xs: ['2', '4', '6', '8', '10', '12', '14'], ys, max: 100, step: 20, minor: 5 };
    }
    const ys = walk(R.int(30, 38), 2, 40, 2, () => -R.int(1, 3));
    const y2 = ys && ys.map(v => v - v % 2);
    return y2 && { intro: 'the height of a candle as it burns', row: 'Height (cm)', ylab: 'Height (cm)', xlab: 'Time', xs: clockTimes(1, 7), ys: y2, max: 40, step: 10, minor: 2 };
  }

  /* ======================= Y4_NC_21 read and present data ======================= */

  add({
    id: 'Y4_NC_21.plot-points', topics: ['Y4_NC_21'], level: 2,
    make(R) {
      const g = readings(R); if (!g) return null;
      const hide = R.pick([[5, 6], [4, 6], [3, 5], [2, 6], [2, 4]]);
      const cells = [[g.xlab, ...g.xs], [g.row, ...g.ys.map(v => F.n(v))]];
      const table = `<table class="qt" style="font-size:10pt;margin:1mm auto">${cells.map(r => `<tr>${r.map((c, i) => i ? `<td style="min-width:8mm;height:6mm;padding:.5mm 2mm">${c}</td>` : `<th style="height:6mm;padding:.5mm 2mm">${c}</th>`).join('')}</tr>`).join('')}</table>`;
      return {
        marks: 1, answer: `Points plotted (${hide.map(i => `${g.xs[i]} → ${g.ys[i]}`).join(', ')}) and joined`,
        guide: 'Both points plotted correctly and the line completed. Accept points within 1 mm.',
        check: () => hide.every(i => g.ys[i] % g.minor === 0 && g.ys[i] >= 0 && g.ys[i] <= g.max) && g.ys.length === g.xs.length,
        body: A => `<p>The table shows ${g.intro}.</p>${table}<p>Plot the <b>two</b> missing points and complete the time graph.</p>${timeGraph({ ...g, ans: hide, height: 44 }, A)}`,
      };
    },
  });

  const BARS = [
    { intro: 'the number of cans each class collected', cats: ['Oak', 'Ash', 'Elm', 'Fir'], head: 'Class', plural: 'classes', ylab: 'Cans', who: c => `${c} class`, did: 'collected', noun: 'cans' },
    { intro: 'the points scored by four teams', cats: ['Red', 'Blue', 'Gold', 'Pink'], head: 'Team', plural: 'teams', ylab: 'Points', who: c => `The ${c} team`, did: 'scored', noun: 'points' },
    { intro: 'the number of tickets sold on four days', cats: ['Mon', 'Tue', 'Wed', 'Thu'], head: 'Day', plural: 'days', ylab: 'Tickets', who: c => ({ Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday' })[c], did: null, noun: 'tickets' },
    { intro: 'the number of ice creams sold at four stalls', cats: ['A', 'B', 'C', 'D'], head: 'Stall', plural: 'stalls', ylab: 'Ice creams', who: c => `Stall ${c}`, did: 'sold', noun: 'ice creams' },
  ];
  function barData(R, steps) {
    const c = R.pick(BARS), [step, minor] = R.pick(steps);
    const vals = R.ints(4, 1, Math.round(5 * step / minor)).map(v => v * minor);
    const max = Math.ceil(Math.max(...vals) / step) * step;
    return { ...c, step, minor, vals, max };
  }
  add({
    id: 'Y4_NC_21.complete-both', topics: ['Y4_NC_21'], level: 2,
    make(R) {
      const d = barData(R, [[10, 5], [20, 10], [20, 5], [50, 25], [100, 50], [4, 2]]);
      const [i0, j0, k] = R.ints(3, 0, 3), i = Math.min(i0, j0), j = Math.max(i0, j0);   // i, j missing from the table; k from the chart
      if (![i, j].some(n => d.vals[n] % d.step !== 0)) return null;
      return {
        marks: 2, answer: `Table: ${d.cats[i]} ${d.vals[i]}, ${d.cats[j]} ${d.vals[j]}. Bar for ${d.cats[k]} drawn to ${d.vals[k]}`,
        guide: 'Award 1 mark for both numbers in the table and 1 mark for the bar (within 1 mm).',
        check: () => i !== k && j !== k && i !== j && d.vals.every(v => v % d.minor === 0 && v > 0 && v <= d.max),
        body: A => `<p>The table and the bar chart show ${d.intro}.</p><p>Complete the table <b>and</b> the bar chart.</p>${D.row([A.table(d.cats.map((c, n) => [c, n === i || n === j ? { a: d.vals[n] } : F.n(d.vals[n])]), { head: [d.head, d.ylab], rowHead: true }), D.barChart({ cats: d.cats, vals: d.vals, step: d.step, minor: d.minor, max: d.max, ylab: d.ylab, width: 98, height: 46, ans: [k] }, A)], 4)}`,
      };
    },
  });

  // a small bar chart, narrow enough for three side by side
  function miniBars(cats, vals, step, minor, max) {
    const W = 47, Hc = 30, left = 7, top = 2, bw = (W - left - 1) / cats.length;
    const Y = v => top + Hc - v / max * Hc;
    let s = '';
    for (let v = 0; v <= max; v += minor) { const maj = v % step === 0; s += line(left, Y(v), W - 1, Y(v), maj ? 'gl' : 'gl2'); if (maj) s += txt(left - 1.2, Y(v) + 1.1, v, { size: 2.9, anchor: 'end' }); }
    cats.forEach((c, i) => { s += box(left + i * bw + bw * 0.18, Y(vals[i]), bw * 0.64, Y(0) - Y(vals[i]), 'bar') + txt(left + i * bw + bw / 2, top + Hc + 4.2, c, { size: 2.9 }); });
    s += line(left, top, left, Y(0), 'axis') + line(left, Y(0), W - 1, Y(0), 'axis');
    return svg(W, top + Hc + 6, s);
  }
  add({
    id: 'Y4_NC_21.which-chart', topics: ['Y4_NC_21'], level: 2,
    make(R) {
      const d = barData(R, [[10, 5], [20, 10], [4, 2], [100, 50]]);
      const [i, j] = R.ints(2, 0, 3);
      if (Math.abs(d.vals[i] - d.vals[j]) < d.minor) return null;
      const swapped = d.vals.slice(); [swapped[i], swapped[j]] = [swapped[j], swapped[i]];
      const k = R.int(0, 3), off = d.vals.slice(); off[k] += d.vals[k] + d.minor <= d.max && (R.chance(0.5) || d.vals[k] <= d.minor) ? d.minor : -d.minor;
      if (off[k] <= 0 || off[k] > d.max) return null;
      const opts = R.shuffle([d.vals, swapped, off]), idx = opts.indexOf(d.vals), L = ['A', 'B', 'C'];
      if (new Set(opts.map(o => o.join())).size !== 3) return null;
      return {
        marks: 1, answer: L[idx],
        check: () => opts.filter(o => o.every((v, n) => v === d.vals[n])).length === 1,
        body: A => `<p>The table shows ${d.intro}.</p>${A.table([[`<b>${d.head}</b>`, ...d.cats], [`<b>${d.ylab}</b>`, ...d.vals.map(v => F.n(v))]]).replace(/<td>/g, '<td style="height:6mm;padding:.5mm 3mm">').replace('<table ', '<table style="margin:1mm auto" ')}<p>Tick the bar chart that matches the table.</p>${D.row(opts.map((o, n) => ({ fig: miniBars(d.cats, o, d.step, d.minor, d.max), cap: L[n] })), 4)}${A.tick(L, idx)}`,
      };
    },
  });

  /* ======================= Y4_NC_22 comparison, sum and difference ======================= */

  add({
    id: 'Y4_NC_22.true-false', topics: ['Y4_NC_22'], level: 2,
    make(R) {
      const d = barData(R, [[10, 5], [20, 10], [50, 25], [100, 50]]);
      // make sure one bar is double another, so a "twice as many" statement can be true
      const [h, g] = R.ints(2, 0, 3), top = Math.round(2.5 * d.step / d.minor);
      d.vals[h] = R.int(1, top) * d.minor; d.vals[g] = 2 * d.vals[h];
      if (new Set(d.vals).size < 4) return null;
      d.max = Math.ceil(Math.max(...d.vals) / d.step) * d.step;
      const v = d.vals, W = i => d.who(d.cats[i]), w = i => W(i).replace(/^The /, 'the ');
      const kinds = R.sample(['more', 'sum', 'twice', 'total'], 3);
      const truths = R.shuffle([true, false, R.chance(0.5)]);
      const list = kinds.map((kind, n) => {
        const t = truths[n], [a, b] = R.ints(2, 0, 3).sort((x, y) => v[y] - v[x]);
        if (kind === 'more') {
          const k = v[a] - v[b] + (t ? 0 : R.pick([-1, 1]) * d.minor);
          return k <= 0 ? null : [d.did ? `${W(a)} ${d.did} ${k} more ${d.noun} than ${w(b)}.` : `${k} more ${d.noun} were sold on ${W(a)} than on ${W(b)}.`, t, () => v[a] - v[b] === k];
        }
        if (kind === 'sum') {
          const k = v[a] + v[b] + (t ? -d.minor : d.minor), x = Math.min(a, b), y = Math.max(a, b);
          return [d.did ? `${W(x)} and ${w(y)} ${d.did} more than ${F.n(k)} ${d.noun} altogether.` : `More than ${F.n(k)} tickets were sold on ${W(x)} and ${W(y)} in total.`, t, () => v[x] + v[y] > k];
        }
        if (kind === 'twice') {
          let x = g, y = h;
          if (!t) { x = a; y = b; if (v[x] === 2 * v[y]) return null; }
          return [d.did ? `${W(x)} ${d.did} twice as many ${d.noun} as ${w(y)}.` : `Twice as many ${d.noun} were sold on ${W(x)} as on ${W(y)}.`, t, () => v[x] === v[y] * 2];
        }
        const sum = v.reduce((s, q) => s + q, 0), k = sum + (t ? 0 : R.pick([-1, 1]) * d.minor);
        return [`The total number of ${d.noun} for all four ${d.plural} is ${F.n(k)}.`, t, () => v[0] + v[1] + v[2] + v[3] === k];
      });
      if (list.some(s => !s)) return null;
      return {
        marks: 2, answer: list.map(s => s[1] ? 'True' : 'False').join(', '), guide: 'Award 2 marks for all three correct, 1 mark for two correct.',
        check: () => list.every(s => s[2]() === s[1]),
        body: A => `<p>This bar chart shows ${d.intro}. Tick <b>true</b> or <b>false</b> for each statement.</p><div style="margin-bottom:-3mm">${D.barChart({ cats: d.cats, vals: d.vals, step: d.step, minor: d.minor, max: d.max, ylab: d.ylab, width: 120, height: 23 }, A)}</div>${tfTable(A, list.map(s => [s[0], s[1]]))}`,
      };
    },
  });

  add({
    id: 'Y4_NC_22.two-way', topics: ['Y4_NC_22'], level: 3,
    make(R) {
      const c = R.pick([
        { intro: 'how the children in two classes travel to school', rows: ['Oak class', 'Ash class'], cols: ['Walk', 'Bus', 'Car'], lo: 4, hi: 16 },
        { intro: 'the pieces of fruit a shop sold on two days', rows: ['Friday', 'Saturday'], cols: ['Apples', 'Pears', 'Plums'], lo: 15, hi: 75 },
        { intro: 'the books borrowed from a library in two weeks', rows: ['Week 1', 'Week 2'], cols: ['Story', 'Poetry', 'Facts'], lo: 20, hi: 90 },
        { intro: 'the tickets sold for two shows', rows: ['Afternoon', 'Evening'], cols: ['Adult', 'Child', 'Senior'], lo: 25, hi: 140 },
      ]);
      const v = c.rows.map(() => c.cols.map(() => R.int(c.lo, c.hi)));
      v.forEach(r => r.push(r[0] + r[1] + r[2]));
      v.push(v[0].map((x, i) => x + v[1][i]));
      const hide = new Set(), all = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) all.push([r, k]);
      const lines = [...[0, 1, 2].map(r => [0, 1, 2, 3].map(k => `${r}${k}`)), ...[0, 1, 2, 3].map(k => [0, 1, 2].map(r => `${r}${k}`))];
      R.sample(all, 4).forEach(([r, k]) => hide.add(`${r}${k}`));
      // every gap must be found one at a time: a row or column with only one number missing
      const left = new Set(hide), order = [];
      for (let t = 0; t < 8 && left.size; t++) for (const ln of lines) { const m = ln.filter(x => left.has(x)); if (m.length === 1) { left.delete(m[0]); order.push([m[0], ln]); } }
      if (left.size) return null;
      // at least one gap needs another gap first
      if (!order.some(([x, ln]) => ln.some(y => y !== x && hide.has(y)))) return null;
      const cell = (r, k) => hide.has(`${r}${k}`) ? { a: v[r][k] } : F.n(v[r][k]);
      const names = [...c.rows, 'Total'];
      return {
        marks: 2, answer: [...hide].sort().map(x => v[+x[0]][+x[1]]).join(', ') + ' (row by row)',
        guide: 'Award 2 marks for all four numbers correct, 1 mark for two or three correct.',
        check: () => [0, 1, 2].every(r => v[r][0] + v[r][1] + v[r][2] === v[r][3]) && [0, 1, 2, 3].every(k => v[0][k] + v[1][k] === v[2][k]) && order.length === 4,
        body: A => `<p>The table shows ${c.intro}.</p><p>Write the <b>four</b> missing numbers.</p>${A.table(names.map((n, r) => [n, ...[0, 1, 2, 3].map(k => cell(r, k))]), { head: ['', ...c.cols, 'Total'], rowHead: true })}`,
      };
    },
  });

  add({
    id: 'Y4_NC_22.graph-interval', topics: ['Y4_NC_22'], level: 2,
    make(R) {
      const g = readings(R); if (!g) return null;
      const falls = g.ys[6] < g.ys[0] && g.intro.includes('candle');
      const graph = A => timeGraph({ ...g, height: 33 }, A);
      if (R.chance(0.5)) {
        // the biggest change between two readings next to each other
        const ch = g.ys.slice(1).map((v, i) => falls ? g.ys[i] - v : v - g.ys[i]), best = Math.max(...ch);
        if (ch.filter(c => c === best).length !== 1 || best <= 0) return null;
        const b = ch.indexOf(best), others = R.sample([0, 1, 2, 3, 4, 5].filter(i => i !== b), 3);
        const opts = [b, ...others].sort((x, y) => x - y), idx = opts.indexOf(b);
        const label = i => g.xlab === 'Week' ? `weeks ${g.xs[i]} and ${g.xs[i + 1]}` : g.xlab.includes('minutes') ? `${g.xs[i]} and ${g.xs[i + 1]} minutes` : `${g.xs[i]} and ${g.xs[i + 1]}`;
        const what = g.intro.includes('temperature') ? 'the temperature rise' : g.intro.includes('sunflower') ? 'the sunflower grow' : g.intro.includes('pool') ? 'the amount of water go up' : 'the candle burn down';
        return {
          marks: 1, answer: `Between ${label(b)}`,
          check: () => opts.every(i => i === b || Math.abs(g.ys[i + 1] - g.ys[i]) < Math.abs(g.ys[b + 1] - g.ys[b]) || (g.ys[i + 1] < g.ys[i]) !== falls),
          body: A => `<p>This time graph shows ${g.intro}.</p>${graph(A)}<p>Between which two readings did ${what} the <b>most</b>? Circle one.</p>${A.circle(opts.map(label), idx).replace('class="circles"', 'class="circles" style="gap:2mm 3mm;margin:0;font-size:11.5pt"')}`,
        };
      }
      // how long between two readings (strictly rising or falling part, so each value happens once)
      if (g.intro.includes('sunflower') || g.intro.includes('temperature')) return null;
      const [i, j] = R.ints(2, 0, 6).sort((x, y) => x - y);
      if (j - i < 2 || g.ys.filter(v => v === g.ys[i]).length !== 1 || g.ys.filter(v => v === g.ys[j]).length !== 1) return null;
      const mins = g.xlab.includes('minutes'), span = (j - i) * (mins ? 2 : 1), unit = mins ? 'minutes' : 'hours';
      const q = mins ? `How many minutes did it take for the water to go from <b>${g.ys[i]} litres</b> to <b>${g.ys[j]} litres</b>?` : `How many hours did it take for the candle to burn from <b>${g.ys[i]} cm</b> tall down to <b>${g.ys[j]} cm</b> tall?`;
      return {
        marks: 1, answer: `${span} ${unit}`,
        check: () => { const a = parseInt(g.xs[g.ys.indexOf(g.ys[i])], 10), b = parseInt(g.xs[g.ys.indexOf(g.ys[j])], 10); return b - a === span; },
        body: A => `<p>This time graph shows ${g.intro}.</p>${graph(A)}<p>${q}</p>${A.box(span, { unit })}`,
      };
    },
  });

  /* ======================= Y4_NC_23 quadrilaterals and triangles ======================= */

  const SORT = [
    { pts: rect(18, 18), right: [0, 1, 2, 3], ticks: [1, 1, 1, 1] },
    { pts: rect(24, 13), right: [0, 1, 2, 3], ticks: [1, 2, 1, 2] },
    { pts: [[7, 0], [24, 0], [17, 15.4919334], [0, 15.4919334]], ticks: [1, 1, 1, 1] },                 // rhombus: sides all 17
    { pts: [[8, 0], [32, 0], [24, 13], [0, 13]], ticks: [1, 2, 1, 2] },
    { pts: [[6, 0], [17, 0], [24, 16], [0, 16]] },
    { pts: [[0, 0], [13, 0], [24, 16], [0, 16]], right: [0, 3] },
    { pts: [[7, 0], [14, 12], [7, 28], [0, 12]], ticks: [1, 2, 2, 1] },
    { pts: [[0, 0], [0, 18], [23, 18]], right: [1] },
    { pts: [[10, 0], [20, 17.3205081], [0, 17.3205081]], ticks: [1, 1, 1] },
    { pts: [[9, 0], [18, 22], [0, 22]], ticks: [1, 0, 1] },
    { pts: [[0, 0], [17, 0], [0, 17]], right: [0], ticks: [1, 0, 1] },
  ];
  const CIRCLES = {
    'has a right angle': f => f.right,
    'all sides equal': f => f.allEq,
    'has parallel sides': f => f.parPairs > 0,
    'quadrilateral': f => f.n === 4,
    'triangle': f => f.n === 3,
  };
  function smallVenn(labels, regions, A) {
    const W = 134, H = 43, r = 17.2, c1 = 54, c2 = 80, cy = 24;
    let s = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" class="vbox"/><circle cx="${c1}" cy="${cy}" r="${r}" class="vc"/><circle cx="${c2}" cy="${cy}" r="${r}" class="vc"/>`;
    s += txt(c1 - 26, 6.5, labels[0], { size: 3.5, bold: true }) + txt(c2 + 26, 6.5, labels[1], { size: 3.5, bold: true });
    if (A.show) {
      const col = (x, items) => items.map((v, i) => txt(x, cy + (i - (items.length - 1) / 2) * 6 + 1.5, v, { size: 4.4, cls: 'ans', bold: true })).join('');
      s += col(c1 - 8, regions[0]) + col((c1 + c2) / 2, regions[1]) + col(c2 + 8, regions[2]);
      regions[3].forEach((v, i) => s += txt(i % 2 ? W - 12 - Math.floor(i / 2) * 8 : 12 + Math.floor(i / 2) * 8, H - 5, v, { size: 4.4, cls: 'ans', bold: true }));
    }
    return svg(W, H, s);
  }
  add({
    id: 'Y4_NC_23.venn', topics: ['Y4_NC_23'], level: 3,
    make(R) {
      const labels = R.pick([['has a right angle', 'all sides equal'], ['has a right angle', 'has parallel sides'], ['triangle', 'has a right angle'], ['quadrilateral', 'all sides equal'], ['has a right angle', 'quadrilateral']]);
      const picks = R.sample(SORT, 5), L = LET.slice(0, 5);
      const regions = [[], [], [], []];
      picks.forEach((s, i) => { const f = facts(s.pts), a = CIRCLES[labels[0]](f), b = CIRCLES[labels[1]](f); regions[a && b ? 1 : a ? 0 : b ? 2 : 3].push(L[i]); });
      if (regions.some(x => x.length > 3) || regions.filter(x => x.length).length < 3) return null;
      const items = picks.map(s => ({ ...s, pts: R.chance(0.5) ? flipX(s.pts) : s.pts }));
      // turning a shape over keeps its corner and side numbers, so the marks stay in the right places
      const names = ['first circle only', 'both circles', 'second circle only', 'outside both'];
      const answer = [0, 1, 2, 3].map(k => `${names[k]}: ${regions[k].join(', ') || 'none'}`).join('; ');
      return {
        marks: 2, answer, guide: `First circle is "${labels[0]}", second is "${labels[1]}". Award 2 marks for all five letters correct, 1 mark for four correct.`,
        check: () => regions.flat().length === 5 && items.every((s, i) => { const f = facts(s.pts); return (regions[0].includes(L[i]) || regions[1].includes(L[i])) === CIRCLES[labels[0]](f) && (regions[2].includes(L[i]) || regions[1].includes(L[i])) === CIRCLES[labels[1]](f); }),
        body: A => `<p>Dashes show equal sides. Small squares show right angles.<br>Write the letter of each shape in the correct place.</p>${D.row(items.map((s, i) => ({ fig: D.shape({ pts: s.pts, right: s.right, ticks: s.ticks, pad: 1.5, scale: 0.66 }), cap: L[i] })), 7)}${smallVenn(labels, regions, A)}`,
      };
    },
  });

  add({
    id: 'Y4_NC_23.draw-complete', topics: ['Y4_NC_23'], level: 2,
    make(R) {
      const nm = R.pick(['square', 'rectangle', 'rhombus', 'parallelogram']);
      let u, v;
      if (nm === 'square') { u = R.pick([[4, 0], [5, 0], [2, 2], [3, 3], [3, 1], [3, 2], [4, 1]]); v = [-u[1], u[0]]; }
      else if (nm === 'rectangle') { const c = R.pick([[[6, 0], [0, 3]], [[7, 0], [0, 4]], [[4, 4], [-2, 2]], [[3, 3], [-2, 2]], [[2, 1], [-2, 4]], [[4, 2], [-1, 2]], [[6, 2], [-1, 3]], [[3, 1], [-2, 6]]]); [u, v] = c; }
      else if (nm === 'rhombus') { [u, v] = R.pick([[[4, 1], [1, 4]], [[3, 1], [1, 3]], [[5, 2], [2, 5]], [[5, 0], [3, 4]], [[4, 2], [2, 4]], [[5, 1], [1, 5]]]); }
      else { u = [R.int(4, 7), R.pick([0, 0, 1])]; v = [R.pick([1, 2, 3, -2, -3]), R.int(2, 4)]; }
      let p = [[0, 0], u, [u[0] + v[0], u[1] + v[1]], v];
      if (R.chance(0.5)) p = p.map(([x, y]) => [-x, y]);
      if (R.chance(0.5)) p = p.map(([x, y]) => [x, -y]);
      p = toOrigin(p);
      const cols = 12, rows = 8, [w, h] = maxXY(p);
      if (w > cols - 2 || h > rows - 1 || shapeName(p) !== nm) return null;
      p = move(p, R.int(1, cols - 1 - w), R.int(0, rows - h));
      const k = R.int(0, 3), q = p.slice(k).concat(p.slice(0, k));   // q[3] is the missing corner
      return {
        marks: 1, answer: `The ${nm} completed (fourth corner on the correct dot)`, guide: 'Both new sides drawn with straight lines, meeting at the correct dot.',
        check: () => q[3][0] === q[0][0] + q[2][0] - q[1][0] && q[3][1] === q[0][1] + q[2][1] - q[1][1] && shapeName(q) === nm,
        body: A => `<p>Here are two sides of a <b>${nm}</b>.</p><p>Draw two more sides to complete the ${nm}.</p>${gridPlus({ cols, rows, cell: 7.2, dots: true }, A, P => gridLines(P, [{ a: q[0], b: q[1] }, { a: q[1], b: q[2] }, { a: q[2], b: q[3], ans: true }, { a: q[3], b: q[0], ans: true }], A))}`,
      };
    },
  });

  const CLAIMS = [
    // [claimed name, outline, marks, true?, explanation]
    ['square', rect(24, 24), { right: [0, 1, 2, 3], ticks: [1, 1, 1, 1] }, true, 'It has four equal sides and four right angles. Turning a shape does not change its name.'],
    ['square', [[9, 0], [31, 0], [22, 20.0748599], [0, 20.0748599]], { ticks: [1, 1, 1, 1] }, false, 'Its sides are equal, but its angles are not right angles. It is a rhombus.'],
    ['square', rect(32, 21), { right: [0, 1, 2, 3], ticks: [1, 2, 1, 2] }, false, 'It has four right angles, but its sides are not all equal. It is a rectangle.'],
    ['rectangle', rect(34, 17), { right: [0, 1, 2, 3], ticks: [1, 2, 1, 2] }, true, 'It has four right angles and its opposite sides are equal.'],
    ['rectangle', [[10, 0], [38, 0], [28, 20], [0, 20]], { ticks: [1, 2, 1, 2] }, false, 'It has no right angles. It is a parallelogram.'],
    ['rhombus', [[9, 0], [31, 0], [22, 20.0748599], [0, 20.0748599]], { ticks: [1, 1, 1, 1] }, true, 'It has four equal sides.'],
    ['rhombus', [[12, 0], [24, 10], [12, 32], [0, 10]], { ticks: [1, 2, 2, 1] }, false, 'Its four sides are not all equal. It is a kite.'],
    ['parallelogram', [[10, 0], [26, 0], [38, 20], [0, 20]], {}, false, 'It has only one pair of parallel sides. It is a trapezium.'],
    ['parallelogram', [[10, 0], [38, 0], [28, 18], [0, 18]], { ticks: [1, 2, 1, 2] }, true, 'It has two pairs of parallel sides.'],
    ['equilateral triangle', [[10, 0], [20, 30], [0, 30]], { ticks: [1, 0, 1] }, false, 'Only two of its sides are equal. It is an isosceles triangle.'],
    ['equilateral triangle', [[15, 0], [30, 25.9807621], [0, 25.9807621]], { ticks: [1, 1, 1] }, true, 'All three of its sides are equal.'],
    ['isosceles triangle', [[0, 0], [26, 0], [0, 26]], { right: [0], ticks: [1, 0, 1] }, true, 'It has two equal sides. (It also has a right angle.)'],
    ['isosceles triangle', [[0, 0], [0, 20], [34, 20]], { right: [1] }, false, 'No two of its sides are equal. It is a right-angled scalene triangle.'],
  ];
  add({
    id: 'Y4_NC_23.claim', topics: ['Y4_NC_23'], level: 2,
    make(R) {
      const who = R.name(), [nm, base, marks, yes, why] = R.pick(CLAIMS), turn = R.int(1, 11) * 30 + R.pick([0, 15]);
      const raw = rotPts(base, turn), [x0, y0] = minXY(raw), [x1, y1] = maxXY(raw), k = Math.min(0.85, 28 / (y1 - y0));
      const pts = raw.map(([x, y]) => [(x - x0) * k, (y - y0) * k]);
      const art = /^[aei]/.test(nm) ? 'an' : 'a';
      return {
        marks: 1, answer: `${yes ? 'Yes' : 'No'}, with a reason`, guide: 'The mark needs the correct choice and a correct reason about sides or angles.',
        check: () => {
          const s = shapeName(pts);
          const fits = s === nm || (nm === 'rectangle' && s === 'square') || (nm === 'rhombus' && s === 'square') || (nm === 'parallelogram' && ['square', 'rectangle', 'rhombus'].includes(s));
          return fits === yes;
        },
        body: A => `<p style="font-size:10.5pt">Sides marked with dashes are equal. Right angles are marked with a small square.</p>${D.shape({ pts, ...marks, pad: 3 })}<p>${who} says, "This shape is ${art} <b>${nm}</b>." Is ${who} correct?</p>${A.tick(['Yes', 'No'], yes ? 0 : 1).replace('class="ticks "', 'class="ticks " style="margin:0"')}<p style="margin:0">Explain how you know.</p>${A.explain(why, 2).replace('class="expl"', 'class="expl" style="margin:0"')}`,
      };
    },
  });

  /* ======================= Y4_NC_24 acute and obtuse angles ======================= */

  const TYPES = ['acute', 'right angle', 'obtuse'];
  const typeOf = a => Math.abs(a - 90) < 1e-6 ? 1 : a < 90 ? 0 : 2;
  const TIMES = [];
  for (let h = 1; h <= 12; h++) for (const m of [0, 15, 30, 45]) {
    let a = Math.abs((h % 12) * 30 + m * 0.5 - m * 6); if (a > 180) a = 360 - a;
    if (a >= 22 && a <= 158 && (Math.abs(a - 90) >= 22 || (m === 0 && a === 90))) TIMES.push([h, m, a]);
  }
  add({
    id: 'Y4_NC_24.clocks', topics: ['Y4_NC_24'], level: 2,
    make(R) {
      const pick = [R.int(0, 2), R.int(0, 2), R.int(0, 2)];
      const list = pick.map(t => R.pick(TIMES.filter(x => typeOf(x[2]) === t)));
      if (new Set(list.map(x => x[0] + ':' + x[1])).size < 3 || new Set(pick).size < 2 || pick.filter(t => t === 1).length > 1) return null;
      const L = ['A', 'B', 'C'];
      return {
        marks: 1, answer: L.map((l, i) => `${l} ${TYPES[pick[i]]}`).join(', '), guide: 'All three rows correct.',
        check: () => list.every(([h, m], i) => { const hour = ((h % 12) + m / 60) / 12 * 360, min = m / 60 * 360, d = Math.min((hour - min + 360) % 360, (min - hour + 360) % 360); return typeOf(d) === pick[i]; }),
        body: A => `<p>Look at the smaller angle between the two hands on each clock.</p>${D.row(list.map(([h, m], i) => ({ fig: D.clock({ h, m, size: 30 }), cap: L[i] })), 14)}<p>Tick one box for each clock.</p>${A.table(L.map((l, i) => [`Clock ${l}`, ...TYPES.map((_, k) => k === pick[i] ? { a: '✓' } : '')]), { head: ['', ...TYPES], rowHead: true }).replace(/<(td|th)([ >])/g, '<$1 style="height:6mm;padding:.5mm 3mm"$2').replace('<table ', '<table style="margin:0 auto" ')}`,
      };
    },
  });

  add({
    id: 'Y4_NC_24.draw', topics: ['Y4_NC_24'], level: 2,
    make(R) {
      const kinds = R.shuffle([0, 2]);
      // each start: a point, and a line from it along one of these directions
      const DIRS = [[4, 0], [-4, 0], [0, 3], [0, -3], [3, 3], [-3, 3], [3, -3], [-3, -3], [4, 2], [-4, 2], [4, -2], [-4, -2]];
      const cols = 18, rows = 7;
      const make = (x0, x1, kind) => {
        for (let t = 0; t < 200; t++) {
          const P = [R.int(x0, x1), R.int(0, rows)], d = R.pick(DIRS), Q = [P[0] + d[0], P[1] + d[1]];
          const fits = q => q[0] >= x0 && q[0] <= x1 && q[1] >= 0 && q[1] <= rows;
          if (!fits(Q)) continue;
          const ends = [];
          for (let x = x0; x <= x1; x++) for (let y = 0; y <= rows; y++) {
            const e = [x - P[0], y - P[1]], len = Math.hypot(...e);
            if (len < 2.8 || len > 5) continue;
            const a = Math.acos(Math.max(-1, Math.min(1, (e[0] * d[0] + e[1] * d[1]) / (len * Math.hypot(...d))))) * 180 / Math.PI;
            if (kind === 0 ? a > 30 && a < 62 : a > 118 && a < 152) ends.push([x, y]);
          }
          if (ends.length) return { P, Q, E: R.pick(ends) };
        }
        return null;
      };
      const a = make(0, 8, kinds[0]), b = make(10, 18, kinds[1]);
      if (!a || !b) return null;
      const names = ['an <b>acute</b> angle', '', 'an <b>obtuse</b> angle'];
      return {
        marks: 1, answer: `${TYPES[kinds[0]]} angle at P and ${TYPES[kinds[1]]} angle at Q`,
        guide: 'Both angles correct. Accept any straight line from the point that makes: acute, smaller than a right angle; obtuse, bigger than a right angle but smaller than two right angles. The red lines are examples.',
        check: () => [a, b].every((s, i) => { const u = [s.Q[0] - s.P[0], s.Q[1] - s.P[1]], w = [s.E[0] - s.P[0], s.E[1] - s.P[1]], dot = u[0] * w[0] + u[1] * w[1], cr = u[0] * w[1] - u[1] * w[0]; return cr !== 0 && (kinds[i] === 0 ? dot > 0 : dot < 0); }),
        body: A => `<p>Draw one straight line from point <b>P</b> to make ${names[kinds[0]]}.</p><p>Draw one straight line from point <b>Q</b> to make ${names[kinds[1]]}.</p>${gridPlus({ cols, rows, cell: 7.4, dots: true }, A,
          G => gridLines(G, [{ a: a.P, b: a.Q }, { a: b.P, b: b.Q }, { a: a.P, b: a.E, ans: true }, { a: b.P, b: b.E, ans: true }], A) + [[a, 'P'], [b, 'Q']].map(([s, l]) => {
            // the letter goes on the side of the point away from both lines
            const unit = e => { const v = [e[0] - s.P[0], e[1] - s.P[1]], n = Math.hypot(...v); return [v[0] / n, v[1] / n]; };
            const u = unit(s.Q), w = unit(s.E); let o = [-(u[0] + w[0]), -(u[1] + w[1])]; const n = Math.hypot(...o) || 1; o = [o[0] / n, o[1] / n];
            const [x, y] = G(...s.P);
            return `<circle cx="${r2(x)}" cy="${r2(y)}" r="1.2" class="fillk"/>` + txt(x + o[0] * 4, y - o[1] * 4 + 1.5, l, { size: 4.4, bold: true });
          }).join(''))}`,
      };
    },
  });

  add({
    id: 'Y4_NC_24.longer-lines', topics: ['Y4_NC_24'], level: 2,
    make(R) {
      const who = R.name(), small = R.int(3, 6) * 10, form = R.int(0, 1);
      const big = form === 0 ? R.int(11, 15) * 10 : R.pick([small <= 50 ? 90 : small + 40, small + R.int(5, 7) * 10]);
      const smallFirst = R.chance(0.5), L = smallFirst ? ['A', 'B'] : ['B', 'A'];   // [letter of the small angle, letter of the big one]
      const figs = [
        { l: L[0], f: D.angle({ deg: small, rot: R.int(0, 4) * 10, len: 30 }) },
        { l: L[1], f: D.angle({ deg: big, rot: R.int(0, 3) * 10, len: 14 }) },
      ].sort((x, y) => x.l < y.l ? -1 : 1);
      const kind = d => d < 90 ? 'acute' : d === 90 ? 'a right angle' : 'obtuse';
      const diff = kind(small) === kind(big) ? `The lines of angle ${L[1]} are opened wider than the lines of angle ${L[0]}.` : `Angle ${L[1]} is ${kind(big)} but angle ${L[0]} is ${kind(small)}.`;
      return {
        marks: 1, answer: `${who} is wrong: angle ${L[1]} is bigger`,
        guide: 'The explanation must say that the size of an angle is how far it opens (the turn between the lines), not how long the lines are.',
        check: () => big - small >= 40 && big < 180 && small > 0,
        body: A => `${D.row(figs.map(x => ({ fig: x.f, cap: x.l })), 22)}<p>${who} says, "Angle <b>${L[0]}</b> is the bigger angle because its lines are longer."</p><p>Explain why ${who} is <b>wrong</b>.</p>${A.explain(`${diff} The length of the lines does not change the size of an angle.`, 2)}`,
      };
    },
  });
})();
