/* Year 5, set C: more question types for Geometry and Statistics, so that each topic has at least six
 * different formats. All drawing helpers used here are in this file.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const { svg, txt, line, pline, box, r2 } = D;

  const PROT = 'new_d_n8bvzswy_4_mwtc1a4g';
  const rad = d => d * Math.PI / 180;
  const LET = ['A', 'B', 'C', 'D', 'E', 'F'];
  const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  /* ---------- small shared helpers ---------- */
  // table of statements with True / False columns; list = [[statement, isTrue]]
  function tfTable(A, list, heading = 'Statement') {
    const cell = on => `<td style="width:15mm;padding:.6mm 1mm">${on ? A.red('✓') : ''}</td>`;
    return `<table class="qt" style="width:148mm;margin-top:1mm;font-size:10.5pt"><tr><th style="height:6mm;padding:.6mm 2mm">${heading}</th><th style="height:6mm;padding:.6mm 1mm">True</th><th style="height:6mm;padding:.6mm 1mm">False</th></tr>` +
      list.map(([s, t]) => `<tr><td style="text-align:left;height:7mm;padding:.4mm 2mm">${s}</td>${cell(t)}${cell(!t)}</tr>`).join('') + `</table>`;
  }
  const tfAnswer = list => list.map(([, t]) => t ? 'True' : 'False').join(', ');

  /* ---------- polygons in grid units (y up) ---------- */
  const signedArea = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
  function isSimple(p) {
    const n = p.length;
    const o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
    const on = (a, b, c) => o(a, b, c) === 0 && Math.min(a[0], b[0]) <= c[0] && c[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= c[1] && c[1] <= Math.max(a[1], b[1]);
    for (let i = 0; i < n; i++) {
      // no straight-through or repeated vertices
      if (o(p[(i + n - 1) % n], p[i], p[(i + 1) % n]) === 0) return false;
      for (let j = i + 1; j < n; j++) {
        if (j === i + 1 || (i === 0 && j === n - 1)) continue;
        const a = p[i], b = p[(i + 1) % n], c = p[j], d = p[(j + 1) % n];
        if (o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0) return false;
        if (on(a, b, c) || on(a, b, d) || on(c, d, a) || on(c, d, b)) return false;
      }
    }
    return true;
  }
  const minXY = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1]))];
  const maxXY = p => [Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))];
  const move = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);
  const toOrigin = p => { const [x, y] = minXY(p); return move(p, -x, -y); };
  const flipX = p => toOrigin(p.map(([x, y]) => [-x, y]));
  const flipY = p => toOrigin(p.map(([x, y]) => [x, -y]));
  const key = p => p.map(q => q.join(',')).sort().join(' ');
  const reflectIn = (p, vert, m) => p.map(([x, y]) => vert ? [2 * m - x, y] : [x, 2 * m - y]);
  // a point and its image: halfway between them is on the mirror line, and the join is square to the line
  const isImage = (p, q, vert, m) => vert ? (p[0] + q[0] === 2 * m && p[1] === q[1]) : (p[1] + q[1] === 2 * m && p[0] === q[0]);

  // Irregular outlines with no line or half-turn symmetry in the grid, so a flip or turn always looks different.
  const SHAPES = [
    [[0, 0], [3, 0], [3, 1], [1, 1], [1, 4], [0, 4]],
    [[0, 0], [3, 0], [2, 2], [0, 2]],
    [[0, 0], [4, 1], [1, 3]],
    [[0, 0], [4, 0], [1, 2]],
    [[0, 0], [3, 1], [1, 1], [1, 4]],
    [[0, 0], [1, 0], [1, 2], [3, 3], [0, 4]],
    [[0, 0], [3, 0], [3, 1], [2, 2], [2, 3], [0, 3]],
    [[0, 0], [2, 0], [4, 2], [1, 3], [0, 2]],
    [[0, 0], [4, 0], [4, 1], [3, 1], [3, 2], [1, 2], [1, 3], [0, 3]],
    [[0, 0], [2, 1], [4, 0], [3, 3], [1, 2]],
    [[0, 1], [2, 0], [3, 2], [3, 4], [1, 3]],
    [[0, 0], [3, 0], [1, 2], [2, 4], [0, 3]],
    [[0, 0], [4, 0], [2, 1], [2, 3]],
    [[0, 0], [1, 0], [4, 2], [4, 3], [0, 1]],
    [[0, 0], [3, 0], [3, 3], [2, 1], [0, 2]],
    [[0, 2], [2, 0], [3, 0], [3, 3], [2, 3], [2, 2]],
    [[0, 0], [4, 0], [4, 3], [3, 1], [1, 1]],
    [[0, 0], [2, 0], [2, 2], [4, 3], [1, 4], [0, 2]],
    [[0, 0], [3, 1], [3, 2], [1, 2], [2, 4], [0, 4]],
    [[1, 0], [4, 0], [2, 1], [3, 3], [0, 2]],
    [[0, 0], [2, 0], [4, 3], [0, 2]],
    [[0, 0], [4, 2], [2, 2], [3, 4], [0, 3]],
  ].filter(p => isSimple(p) && key(flipX(p)) !== key(p) && key(flipY(p)) !== key(p) && key(flipX(flipY(p))) !== key(p));
  // a random outline, sometimes turned over first, so there are four times as many to meet
  function outline(R, filter) {
    let p = R.pick(filter ? SHAPES.filter(filter) : SHAPES);
    if (R.chance(0.5)) p = flipX(p);
    if (R.chance(0.5)) p = flipY(p);
    return p;
  }
  // unit direction pointing out of the polygon at vertex i (y up)
  function outward(p, i) {
    const n = p.length, ccw = signedArea(p) > 0 ? 1 : -1;
    const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); return [ccw * dy / L, -ccw * dx / L]; };
    const u = nrm(p[(i + n - 1) % n], p[i]), v = nrm(p[i], p[(i + 1) % n]);
    const s = [u[0] + v[0], u[1] + v[1]], L = Math.hypot(...s) || 1;
    return [s[0] / L, s[1] / L];
  }
  // D.grid with extra SVG drawn in the same grid units: extra(P) gets the grid-to-mm function
  function gridPlus(o, A, extra) {
    const c = o.cell, ox = o.axes ? 9 : 2;
    const P = (x, y) => [ox + x * c, 2 + (o.rows - y) * c];
    const g = D.grid(o, A).replace('</svg>', extra(P) + '</svg>');
    return o.axes ? `<div style="padding-top:3.5mm">${g}</div>` : g;   // room for the y at the top of the axis
  }
  function vertexLabels(P, p, names, off = 3.1) {
    return names.map((t, i) => {
      if (!t) return '';
      const d = outward(p, i), [x, y] = P(...p[i]);
      return txt(x + d[0] * off, y - d[1] * off + 1.25, t, { size: 3.6, bold: true });
    }).join('');
  }
  const dashed = (P, p, cls) => pline(p.concat([p[0]]).map(q => P(...q)), cls);
  const coord = q => `(${q[0]}, ${q[1]})`;

  /* ======================= Y5_NC_27 reflection and translation ======================= */

  add({
    id: 'Y5_NC_27.which-picture', topics: ['Y5_NC_27'], level: 2,
    make(R) {
      const sh = outline(R), vert = R.chance(0.65), m = 5;
      const [w, h] = maxXY(sh), across = vert ? w : h, along = vert ? h : w;
      const gap = 1, off = R.int(0, 7 - along);   // one clear square between the shape and the line
      if (across + gap > 5) return null;
      const place = vert ? move(sh, m - gap - w, off) : move(sh, off, m - gap - h);
      const good = reflectIn(place, vert, m);
      const [gx, gy] = minXY(good), [ix, iy] = minXY(place);
      const inGrid = p => p.every(([x, y]) => x >= 0 && y >= 0 && x <= (vert ? 10 : 7) && y <= (vert ? 7 : 10));
      const clearOfLine = p => p.every(q => (vert ? q[0] : q[1]) >= m);
      const bad = [];
      bad.push(['slid', vert ? move(place, gx - ix, 0) : move(place, 0, gy - iy)]);
      bad.push(['turned', move(vert ? flipY(good) : flipX(good), gx, gy)]);
      const far = [1, 2, -1].map(k => move(good, vert ? k : 0, vert ? 0 : k)).find(p => inGrid(p) && clearOfLine(p));
      if (far) bad.push(['far', far]);
      const wrong = R.sample(bad.filter(b => inGrid(b[1]) && clearOfLine(b[1]) && key(b[1]) !== key(good)), 2);
      if (wrong.length < 2 || key(wrong[0][1]) === key(wrong[1][1])) return null;
      const opts = R.shuffle([good, wrong[0][1], wrong[1][1]]), right = opts.indexOf(good);
      const L = ['A', 'B', 'C'];
      const figs = opts.map((img, i) => ({
        fig: D.grid({ cols: vert ? 10 : 7, rows: vert ? 7 : 10, cell: vert ? 3.8 : 3.9, polys: [{ pts: place }, { pts: img, cls: 'shape' }], mirror: vert ? { x1: m, y1: 0, x2: m, y2: 7 } : { x1: 0, y1: m, x2: 7, y2: m } }),
        cap: L[i],
      }));
      return {
        marks: 1, answer: L[right],
        check: () => opts.filter(img => place.every(p => img.some(q => isImage(p, q, vert, m)))).length === 1 && place.every(p => opts[right].some(q => isImage(p, q, vert, m))),
        body: A => `<p>Which picture shows a shape and its <b>reflection</b> in the dashed mirror line? Circle its letter.</p>${D.row(figs, vert ? 3 : 10)}${A.circle(L, right)}`,
      };
    },
  });

  add({
    id: 'Y5_NC_27.reflect-coords', topics: ['Y5_NC_27'], level: 3,
    make(R) {
      const sh = outline(R, p => p.length <= 5), m = 6;
      const [w, h] = maxXY(sh), gap = R.int(1, 5 - w > 0 ? Math.min(2, 5 - w + 1) : 1);
      if (m - gap - w < 1) return null;
      const onLeft = R.chance(0.6);
      let pts = move(sh, m - gap - w, R.int(1, 7 - h));
      if (!onLeft) pts = reflectIn(pts, true, m);
      const img = reflectIn(pts, true, m);
      const idx = R.sample([...pts.keys()], 3).sort((a, b) => a - b);
      const names = pts.map((_, i) => idx.includes(i) ? LET[idx.indexOf(i)] : '');
      const ans = idx.map(i => coord(img[i]));
      return {
        marks: 2, answer: ans.map((c, k) => `${LET[k]} ${c}`).join(', '), guide: 'Award 2 marks for all three correct, 1 mark for two correct.',
        check: () => idx.every(i => Math.abs(pts[i][0] - m) === Math.abs(img[i][0] - m) && (pts[i][0] - m) * (img[i][0] - m) < 0 && pts[i][1] === img[i][1]),
        body: A => `<p>The shaded shape is reflected in the dashed mirror line.</p>${gridPlus({ cols: 12, rows: 8, cell: 4.7, axes: true, polys: [{ pts }, { pts: img, ans: true }], mirror: { x1: m, y1: 0, x2: m, y2: 8 } }, A, P => vertexLabels(P, pts, names))}<p>Write the coordinates of vertices A, B and C <b>after</b> the reflection.</p>${A.table([['After reflection', ...ans.map(a => ({ a }))]], { head: ['Vertex', 'A', 'B', 'C'], rowHead: true })}`,
      };
    },
  });

  add({
    id: 'Y5_NC_27.spot-mistake', topics: ['Y5_NC_27'], level: 3,
    make(R) {
      const sh = outline(R, p => p.length <= 5), vert = R.chance(0.65), m = vert ? 6 : 5, who = R.name();
      const [w, h] = maxXY(sh), across = vert ? w : h, gap = R.int(1, 2);
      if (m - gap - across < 1) return null;
      const cols = vert ? 12 : 11, rows = vert ? 8 : 10;
      const off = R.int(1, (vert ? rows - h : cols - w) - 1);
      const pts = vert ? move(sh, m - gap - w, off) : move(sh, off, m - gap - h);
      const img = reflectIn(pts, vert, m);
      const k = R.int(0, img.length - 1);
      const [dx, dy] = R.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      const drawn = img.map((q, i) => i === k ? [q[0] + dx, q[1] + dy] : q);
      const nq = drawn[k];
      if (nq[0] < 0 || nq[1] < 0 || nq[0] > cols || nq[1] > rows || (vert ? nq[0] : nq[1]) <= m) return null;
      if (!isSimple(drawn) || img.some(q => q[0] === nq[0] && q[1] === nq[1])) return null;
      const names = ['P', 'Q', 'R', 'S', 'T'].slice(0, img.length);
      const ans = coord(img[k]);
      return {
        marks: 2, answer: `Vertex ${names[k]}; it should be at ${ans}`, guide: '1 mark for the correct letter, 1 mark for the correct coordinates.',
        check: () => { const wrong = drawn.map((q, i) => pts.some(p => isImage(p, q, vert, m)) ? -1 : i).filter(i => i >= 0); return wrong.length === 1 && wrong[0] === k && isImage(pts[k], img[k], vert, m); },
        body: A => `<p>${who} tries to reflect the shaded shape in the dashed mirror line. ${who} draws shape ${names.join('')}. One vertex is in the wrong place.</p>${gridPlus({ cols, rows, cell: vert ? 5 : 4.4, axes: true, polys: [{ pts }, { pts: drawn, cls: 'bx' }, { pts: img, ans: true }], mirror: vert ? { x1: m, y1: 0, x2: m, y2: rows } : { x1: 0, y1: m, x2: cols, y2: m } }, A, P => drawn.map(q => { const [x, y] = P(...q); return `<circle cx="${r2(x)}" cy="${r2(y)}" r="0.7" class="fillk"/>`; }).join('') + vertexLabels(P, drawn, names))}<div class="sent c">Wrong vertex: ${A.blank(names[k], 12)} <span style="margin-left:6mm">It should be at ${A.blank(ans, 22)}</span></div>`,
      };
    },
  });

  // sketch on plain axes (no grid): items are drawn in "units"; U mm per unit
  function sketchAxes(wu, hu, U, draw) {
    const ox = 8, top = 6, W = ox + wu * U + 8, H = top + hu * U + 9;
    const P = (x, y) => [ox + x * U, top + (hu - y) * U];
    const o = P(0, 0), xe = P(wu, 0), ye = P(0, hu);
    let s = line(o[0] - 2, o[1], xe[0] + 3, o[1], 'axis') + line(o[0], o[1] + 2, o[0], ye[1] - 2, 'axis');
    s += txt(xe[0] + 5, o[1] + 1.3, 'x', { size: 3.8 }) + txt(o[0], ye[1] - 3.5, 'y', { size: 3.8 }) + txt(o[0] - 3, o[1] + 4.5, '0', { size: 3.2 });
    return svg(W, H, s + draw(P));
  }
  // label beside a point in direction d (y up)
  function sideLabel(P, q, d, t, cls) {
    const [x, y] = P(...q);
    const anchor = d[0] > 0.35 ? 'start' : d[0] < -0.35 ? 'end' : 'middle';
    return `<circle cx="${r2(x)}" cy="${r2(y)}" r="0.8" class="fillk"/>` + txt(x + d[0] * 2.2, y - d[1] * 3.2 + 1.25, t, { size: 3.6, anchor, cls: cls || '' });
  }

  add({
    id: 'Y5_NC_27.missing-vertex', topics: ['Y5_NC_27'], level: 2,
    make(R) {
      const sh = outline(R, p => p.length <= 4);
      const [w, h] = maxXY(sh);
      const k = R.int(3, 6), cx = R.int(1, 9), cy = R.int(1, 9);
      const ax = 2.8, bx = ax + w + R.pick([3.4, 3.8, 4.2]);
      const lift = R.pick([-2, -1.5, -1, 1, 1.5, 2]);
      const ay = 1 + Math.max(0, -lift), by = ay + lift;
      // coordinates are whole numbers; the drawing is placed from them, so it stays in proportion
      const dx = Math.round((bx - ax) * k), dy = Math.round(lift * k);
      const A0 = sh.map(([x, y]) => [Math.round(ax * k) + x * k + cx, Math.round(ay * k) + y * k + cy]);
      const B0 = move(A0, dx, dy);
      // the two vertices used: the pair furthest apart
      let best = null;
      sh.forEach((p, i) => sh.forEach((q, j) => { if (i < j) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]) + Math.abs(p[1] - q[1]) * 0.3; if (!best || d > best.d) best = { i, j, d }; } }));
      const [i, j] = R.chance(0.5) ? [best.i, best.j] : [best.j, best.i];
      const P0 = B0[j], ans = coord(P0);
      const hu = Math.max(maxXY(A0)[1], maxXY(B0)[1]) + 0.9 * k;
      const U = Math.min(6.2 / k, 40 / hu);
      const wu = maxXY(B0)[0] + 1.2 * k;
      // the space each label takes (mm), the same placing as sideLabel
      const space = [[A0, i], [A0, j], [B0, i], [B0, j]].map(([p, v]) => {
        const d = outward(p, v), x = p[v][0] * U + d[0] * 2.2, y = -p[v][1] * U - d[1] * 3.2, w = p === B0 && v === j ? 17 : 14;
        const left = d[0] > 0.35 ? x : d[0] < -0.35 ? x - w : x - w / 2;
        return [left, left + w, y - 2.2, y + 2.2];
      });
      const touch = (a, b) => a[0] < b[1] + 1 && b[0] < a[1] + 1 && a[2] < b[3] + 0.5 && b[2] < a[3] + 0.5;
      if (space.some((a, n) => a[0] < 1 || space.some((b, o) => o > n && touch(a, b)))) return null;
      return {
        marks: 1, answer: ans,
        check: () => P0[0] - B0[i][0] === A0[j][0] - A0[i][0] && P0[1] - B0[i][1] === A0[j][1] - A0[i][1] && P0.every(v => v > 0),
        body: A => `<p>Shape A is translated to make shape B. The diagram is not drawn accurately.</p>${sketchAxes(wu, hu, U, P => {
          let s = D.poly(A0.map(q => P(...q)), 'shape') + D.poly(B0.map(q => P(...q)), 'shape');
          for (const [p, n] of [[A0, 'A'], [B0, 'B']]) { const c = [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length]; const [x, y] = P(...c); s += txt(x, y + 1.4, n, { size: 4, bold: true }); }
          s += sideLabel(P, A0[i], outward(A0, i), coord(A0[i])) + sideLabel(P, A0[j], outward(A0, j), coord(A0[j]));
          s += sideLabel(P, B0[i], outward(B0, i), coord(B0[i])) + sideLabel(P, B0[j], outward(B0, j), A.show ? 'P ' + ans : 'P', A.show ? 'ans' : '');
          return s;
        })}<p>What are the coordinates of point P?</p>${A.box(ans, { w: 30, pre: 'P =' })}`,
      };
    },
  });

  add({
    id: 'Y5_NC_27.combined', topics: ['Y5_NC_27'], level: 3,
    make(R) {
      const sh = outline(R, p => p.length <= 6), vert = R.chance(0.6);
      const [w, h] = maxXY(sh), gap = R.int(0, 1), d = R.int(2, 5);
      let cols, rows, m, pts, shift, words;
      if (vert) {
        cols = 14; rows = 11; m = 7;
        const down = R.chance(0.5), y0 = down ? R.int(d, rows - h) : R.int(0, rows - h - d);
        if (y0 < 0 || y0 + h > rows) return null;
        pts = move(sh, m - gap - w, y0); shift = [0, down ? -d : d]; words = `${d} squares <b>${down ? 'down' : 'up'}</b>`;
      } else {
        cols = 16; rows = 10; m = 5;
        const right = R.chance(0.5), x0 = right ? R.int(0, cols - w - d) : R.int(d, cols - w);
        pts = move(sh, x0, m + gap); shift = [right ? d : -d, 0]; words = `${d} squares <b>${right ? 'right' : 'left'}</b>`;
      }
      const mid = reflectIn(pts, vert, m), end = move(mid, ...shift);
      if (pts.concat(mid, end).some(([x, y]) => x < 0 || y < 0 || x > cols || y > rows)) return null;
      return {
        marks: 2, answer: 'Final shape drawn', guide: 'Award 2 marks for the final shape in the correct place (shown solid red; the dashed shape is after the reflection only). Award 1 mark for a correct reflection, or for a correct translation of an incorrect reflection.',
        // moving the answer back and then reflecting it again must give the starting shape
        check: () => key(reflectIn(move(end, -shift[0], -shift[1]), vert, m)) === key(pts),
        body: A => `<p>Reflect the shape in the dashed mirror line. <b>Then</b> translate the new shape ${words}.</p><p>Draw the shape in its final position.</p>${gridPlus({ cols, rows, cell: 5, polys: [{ pts }, { pts: end, ans: true }], mirror: vert ? { x1: m, y1: 0, x2: m, y2: rows } : { x1: 0, y1: m, x2: cols, y2: m } }, A, P => A.show ? dashed(P, mid, 'ansl dash') : '')}`,
      };
    },
  });

  /* ======================= Y5_018 compare and estimate angles ======================= */

  // interior angles (degrees) of a polygon given in mm
  function interior(p) {
    const n = p.length, s = Math.sign(signedArea(p));
    return p.map((v, i) => {
      const a = p[(i + n - 1) % n], b = p[(i + 1) % n];
      const t1 = Math.atan2(b[1] - v[1], b[0] - v[0]), t2 = Math.atan2(a[1] - v[1], a[0] - v[0]);
      let d = (s > 0 ? t2 - t1 : t1 - t2) * 180 / Math.PI;
      while (d < 0) d += 360; while (d >= 360) d -= 360;
      return d;
    });
  }
  // polygon (mm, y down) with every inside angle marked by an arc and a letter
  function angleShape(p, names) {
    const n = p.length, s = Math.sign(signedArea(p)), ang = interior(p);
    const [mx, my] = minXY(p), [Mx, My] = maxXY(p), pad = 4;
    const Q = p.map(([x, y]) => [x - mx + pad, y - my + pad]);
    let out = D.poly(Q, 'bx');
    Q.forEach((v, i) => {
      const b = Q[(i + 1) % n], a = Q[(i + n - 1) % n];
      const from = s > 0 ? b : a, t0 = Math.atan2(from[1] - v[1], from[0] - v[0]), d = rad(ang[i]), rr = 3.6;
      out += `<path d="M${r2(v[0] + rr * Math.cos(t0))},${r2(v[1] + rr * Math.sin(t0))} A${rr},${rr} 0 ${ang[i] > 180 ? 1 : 0} 1 ${r2(v[0] + rr * Math.cos(t0 + d))},${r2(v[1] + rr * Math.sin(t0 + d))}" class="thin"/>`;
      const am = t0 + d / 2, lr = ang[i] < 60 ? 8.4 : 6.8;
      out += txt(v[0] + lr * Math.cos(am), v[1] + lr * Math.sin(am) + 1.2, names[i], { size: 3.8, bold: true });
    });
    return svg(Mx - mx + 2 * pad, My - my + 2 * pad, out);
  }
  const distToSeg = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  };

  add({
    id: 'Y5_018.shape-angles', topics: ['Y5_018'], level: 2,
    make(R) {
      const n = R.pick([4, 5, 5, 6]), want = R.pick(['acute', 'obtuse', 'obtuse', 'reflex']);
      const kind = d => d < 90 ? 'acute' : d < 180 ? 'obtuse' : 'reflex';
      let pts = null, ang = null;
      for (let t = 0; t < 600 && !pts; t++) {
        const p = [...Array(n).keys()].map(i => { const a = rad(i * 360 / n + R.int(-22, 22)), r = R.int(12, 40); return [r * 1.6 * Math.cos(a), r * 0.82 * Math.sin(a)]; });
        if (!isSimple(p)) continue;
        const g = interior(p);
        // every angle clearly one type: well away from 90 and 180 degrees, and wide enough for its letter
        if (g.some(d => d < 32 || Math.abs(d - 90) < 14 || Math.abs(d - 180) < 22 || d > 300)) continue;
        const k = g.filter(d => kind(d) === want).length;
        if (k < 1 || k > 3 || k === n) continue;
        if (p.some((a, i) => Math.hypot(a[0] - p[(i + 1) % n][0], a[1] - p[(i + 1) % n][1]) < 17)) continue;
        if (p.some((v, i) => p.some((a, j) => j !== i && (j + 1) % n !== i && distToSeg(v, a, p[(j + 1) % n]) < 11))) continue;
        const [mx, my] = minXY(p), [Mx, My] = maxXY(p);
        if (My - my > 52 || Mx - mx > 110 || My - my < 28) continue;
        pts = p; ang = g;
      }
      if (!pts) return null;
      const names = LET.slice(0, n).map(c => c.toLowerCase());
      const right = ang.map((d, i) => kind(d) === want ? i : -1).filter(i => i >= 0);
      const ans = andList(right.map(i => names[i]));
      return {
        marks: 1, answer: ans, guide: 'All the correct letters, and no others.',
        check: () => Math.abs(ang.reduce((a, b) => a + b, 0) - (n - 2) * 180) < 1e-6 && right.every(i => want === 'acute' ? ang[i] < 90 : want === 'obtuse' ? ang[i] > 90 && ang[i] < 180 : ang[i] > 180) && right.length > 0,
        body: A => `<p>The angles inside this shape are labelled with letters.</p>${angleShape(pts, names)}<p>Write the letter of <b>every ${want}</b> angle.</p>${A.line(ans, 50)}`,
      };
    },
  });

  add({
    id: 'Y5_018.arm-length', topics: ['Y5_018'], level: 2,
    make(R) {
      const small = R.int(5, 20) * 5, big = small + R.int(7, 12) * 5, who = R.name();
      if (big > 165 || Math.abs(big - 90) < 8 || Math.abs(small - 90) < 8) return null;
      const bigFirst = R.chance(0.5);
      const figS = D.angle({ deg: small, rot: R.int(-1, 3) * 10, len: 28 }), figB = D.angle({ deg: big, rot: R.int(-1, 2) * 10, len: 12 });
      const L = bigFirst ? ['A', 'B'] : ['B', 'A'];   // [letter of the big angle, letter of the small one]
      const bigL = L[0], smallL = L[1];
      const figs = bigFirst ? [{ fig: figB, cap: 'A' }, { fig: figS, cap: 'B' }] : [{ fig: figS, cap: 'A' }, { fig: figB, cap: 'B' }];
      const why = `Angle ${bigL} is bigger because there is more turn between its two lines. The length of the lines does not change the size of an angle.`;
      return {
        marks: 1, answer: `No: angle ${bigL} is bigger`,
        guide: 'Must say the size of an angle is the amount of turn (how far apart the lines are in degrees), not the length of the lines.',
        check: () => big - small >= 35 && figs.findIndex(f => f.fig === figB) === ['A', 'B'].indexOf(bigL),
        body: A => `${D.row(figs, 22)}<p>${who} says, “Angle ${smallL} is bigger than angle ${bigL} because its lines are longer.”</p><p>Is ${who} correct? Explain how you know.</p>${A.explain('No. ' + why, 2)}`,
      };
    },
  });

  /* ======================= measure and draw angles ======================= */

  add({
    id: PROT + '.construct', topics: [PROT], level: 3,
    make(R) {
      const a = R.int(6, 16) * 5, b = R.int(6, 16) * 5, L = R.int(12, 16) * 5;
      if (a + b > 135 || a + b < 70 || a === b) return null;
      const t = L * Math.sin(rad(b)) / Math.sin(rad(a + b));      // length AC
      const cx = t * Math.cos(rad(a)), cy = t * Math.sin(rad(a));  // C above the base
      if (cy > 56 || cy < 22) return null;
      const angleAt = (p, q, r) => Math.acos(((q[0] - p[0]) * (r[0] - p[0]) + (q[1] - p[1]) * (r[1] - p[1])) / Math.hypot(q[0] - p[0], q[1] - p[1]) / Math.hypot(r[0] - p[0], r[1] - p[1])) * 180 / Math.PI;
      const fig = A => {
        const top = 60, x0 = 12, A0 = [x0, top], B0 = [x0 + L, top], C = [x0 + cx, top - cy];
        let s = line(...A0, ...B0, 'arm') + `<circle cx="${A0[0]}" cy="${top}" r="0.8" class="fillk"/><circle cx="${B0[0]}" cy="${top}" r="0.8" class="fillk"/>`;
        s += txt(A0[0] - 3.5, top + 4, 'P', { size: 3.8, bold: true }) + txt(B0[0] + 3.5, top + 4, 'Q', { size: 3.8, bold: true });
        if (A.show) s += line(...A0, ...C, 'ansl') + line(...B0, ...C, 'ansl') + txt(A0[0] + 11, top - 2, a + '°', { size: 3.6, cls: 'ans' }) + txt(B0[0] - 11, top - 2, b + '°', { size: 3.6, cls: 'ans' });
        return svg(L + 24, top + 7, s);
      };
      return {
        marks: 2, answer: `Triangle drawn: ${a}° at P, ${b}° at Q`, guide: `1 mark for each angle drawn within 2° (${a - 2}° to ${a + 2}° at P; ${b - 2}° to ${b + 2}° at Q).`,
        check: () => Math.abs(angleAt([0, 0], [L, 0], [cx, cy]) - a) < 1e-6 && Math.abs(angleAt([L, 0], [0, 0], [cx, cy]) - b) < 1e-6,
        body: A => `<p>Use a protractor and a ruler to complete the triangle. Line PQ is one side.</p><p>Draw an angle of <b>${a}°</b> at P and an angle of <b>${b}°</b> at Q.</p>${fig(A)}`,
      };
    },
  });

  /* ======================= Y5_019 area ======================= */

  add({
    id: 'Y5_019.draw-same', topics: ['Y5_019'], level: 2,
    make(R) {
      const W = R.int(4, 7), H = R.int(3, 5), nw = R.int(1, W - 2), nh = R.int(1, H - 1), nx = R.pick([0, W - nw, R.int(0, W - nw)]);
      const cells = [];
      for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (!(x >= nx && x < nx + nw && y >= H - nh)) cells.push([x, y]);
      const n = cells.length;
      const pairs = []; for (let h = 2; h <= 6; h++) if (n % h === 0 && n / h >= h && n / h <= 10) pairs.push([n / h, h]);
      if (!pairs.length) return null;
      const [ew, eh] = pairs[pairs.length - 1];
      const polys = cells.map(([x, y]) => ({ pts: [[x + 1, y + 1], [x + 2, y + 1], [x + 2, y + 2], [x + 1, y + 2]] }));
      const ex = W + 3, ey = 1, rect = [[ex, ey], [ex + ew, ey], [ex + ew, ey + eh], [ex, ey + eh]];
      const cols = 21, rows = Math.max(H, eh) + 3;
      if (ex + ew > cols - 1) return null;
      return {
        marks: 1, answer: `A rectangle with area ${n} squares`,
        guide: `Accept any rectangle made of ${n} whole squares, e.g. ${andList(pairs.map(([w, h]) => `${w} ${F.times} ${h}`))}. It may be turned either way.`,
        check: () => Math.abs(signedArea(rect)) === W * H - nw * nh && cells.length === ew * eh,
        body: A => `<p>On the grid, draw a <b>rectangle</b> that has the <b>same area</b> as the shaded shape.</p>${D.grid({ cols, rows, cell: 6, polys: [...polys, { pts: rect, ans: true }] }, A)}`,
      };
    },
  });

  add({
    id: 'Y5_019.cut-out', topics: ['Y5_019'], level: 3,
    make(R) {
      const C = R.pick([
        { text: 'A rectangular lawn has a rectangular pond in it.', q: 'What is the area of the grass?', u: 'm', inner: 'pond', lo: 8, hi: 20 },
        { text: 'A rectangular wall has a rectangular window in it. The rest of the wall is painted.', q: 'What area of the wall is painted?', u: 'm', inner: 'window', lo: 6, hi: 14 },
        { text: 'A rectangular rug lies on the floor of a rectangular room.', q: 'What area of the floor is <b>not</b> covered by the rug?', u: 'm', inner: 'rug', lo: 5, hi: 12 },
        { text: 'A photo is stuck onto a rectangular piece of card.', q: 'What area of the card can still be seen?', u: 'cm', inner: 'photo', lo: 14, hi: 30 },
      ]);
      const L = R.int(C.lo, C.hi), W = R.int(Math.ceil(C.lo * 0.6), Math.min(L - 1, Math.ceil(C.hi * 0.65)));
      const l = R.int(2, L - 3), w = R.int(2, W - 2);
      if (l < 2 || w < 2 || l > L - 2 || w > W - 2 || W < 4) return null;
      const big = L * W, small = l * w, ans = big - small;
      // drawn to scale; refused if the labels would not fit
      const k = Math.min(84 / L, 34 / W), dw = L * k, dh = W * k, iwc = l * k, ihc = w * k;
      if (iwc < 15 || ihc < 9 || dw - iwc < 24 || dh - ihc < 9.5) return null;
      const x0 = 4, y0 = 6, ix = x0 + 5 + (dw - iwc - 21) * R.pick([0, 0.5, 1]), iy = y0 + (dh - ihc) * 0.3;
      let s = box(x0, y0, dw, dh, 'shape') + box(ix, iy, iwc, ihc, 'bx');
      s += txt(x0 + dw / 2, y0 - 2, `${L} ${C.u}`, { size: 3.8 }) + txt(x0 + dw + 2.5, y0 + dh / 2 + 1.3, `${W} ${C.u}`, { size: 3.8, anchor: 'start' });
      s += txt(ix + iwc / 2, iy + ihc / 2 + 1.3, C.inner, { size: 3.4 }) + txt(ix + iwc / 2, iy + ihc + 4.4, `${l} ${C.u}`, { size: 3.4 }) + txt(ix + iwc + 1.5, iy + ihc / 2 + 1.3, `${w} ${C.u}`, { size: 3.4, anchor: 'start' });
      const fig = svg(dw + 24, dh + y0 + 3, s);
      return {
        marks: 2, method: true, answer: `${ans} ${C.u}²`, guide: `Award 1 mark for a correct method (${big} ${F.minus} ${small}) with one arithmetic error.`,
        check: () => (L - l) * W + l * (W - w) === ans,
        body: A => `<p>${C.text}</p>${fig}<p>${C.q}</p>${A.work(`${L} ${F.times} ${W} = ${big}, ${l} ${F.times} ${w} = ${small}, ${big} ${F.minus} ${small} = ${ans}`, 12)}${A.box(ans, { unit: C.u + '²' })}`,
      };
    },
  });

  /* ======================= Y5_NC_24 angles at a point and on a line ======================= */

  // lines from a point. dirs in degrees anticlockwise from east; labels[i] sits in the gap after dirs[i]
  function rays(dirs, labels, o = {}) {
    const L = o.len || 26, parts = [], pts = [[0, 0]];
    const P = (a, r) => [Math.cos(rad(a)) * r, -Math.sin(rad(a)) * r];
    if (o.line) { parts.push([[-L - 4, 0], [L + 4, 0]]); pts.push([-L - 4, 0], [L + 4, 0]); }
    for (const d of dirs) { if (o.line && d % 180 === 0) continue; const e = P(d, L); parts.push([[0, 0], e]); pts.push(e); }
    const texts = [];
    labels.forEach((t, i) => {
      if (!t) return;
      const a0 = dirs[i], a1 = i + 1 < dirs.length ? dirs[i + 1] : (o.line ? 180 : dirs[0] + 360);
      const m = P((a0 + a1) / 2, (a1 - a0) < 45 ? 18 : (a1 - a0) < 70 ? 15 : 12);
      texts.push([m, t]); pts.push([m[0] - 5, m[1] - 4], [m[0] + 5, m[1] + 3]);
    });
    const [minx, miny] = minXY(pts), [maxx, maxy] = maxXY(pts);
    const X = p => [p[0] - minx + 3, p[1] - miny + 3];
    let s = parts.map(q => line(...X(q[0]), ...X(q[1]), 'arm')).join('');
    s += texts.map(([m, t]) => { const [x, y] = X(m); return txt(x, y + 1.3, t, { size: 3.8 }); }).join('');
    s += `<circle cx="${r2(X([0, 0])[0])}" cy="${r2(X([0, 0])[1])}" r="0.8" class="fillk"/>`;
    return svg(maxx - minx + 6, maxy - miny + 6, s);
  }

  add({
    id: 'Y5_NC_24.equal-angles', topics: ['Y5_NC_24'], level: 2,
    make(R) {
      const onLine = R.chance(0.4), T = onLine ? 180 : 360;
      const k = onLine ? R.int(2, 3) : R.int(2, 4), two = !onLine && R.chance(0.4);
      const x = R.int(6, onLine ? 16 : 28) * 5;
      const rest = T - k * x;
      let given = [rest];
      if (two) { const g = R.int(6, 30) * 5; given = [g, rest - g]; }
      if (given.some(g => g < 30 || g > 200 || g === 90 || Math.abs(g - x) < 12) || x < 30) return null;
      const order = R.shuffle([...Array(k).fill([x, 'x']), ...given.map(g => [g, g + '°'])]);
      const start = onLine ? 0 : R.int(0, 11) * 30, dirs = [];
      let acc = start; for (const o of order) { dirs.push(acc); acc += o[0]; }
      const nWord = ['', '', 'two', 'three', 'four'][k];
      return {
        marks: 1, answer: x + '°',
        check: () => order.reduce((s, o) => s + o[0], 0) === T && order.filter(o => o[1] === 'x').every(o => o[0] === x),
        body: A => `<p>This diagram shows angles ${onLine ? 'on a straight line' : 'around a point'}. The ${nWord} angles marked <b>x</b> are equal. It is not drawn accurately.</p>${rays(dirs, order.map(o => o[1]), { line: onLine, len: onLine ? 34 : 25 })}<p>Work out the size of <b>one</b> angle x.</p>${A.box(x, { unit: '°' })}`,
      };
    },
  });

  add({
    id: 'Y5_NC_24.cards', topics: ['Y5_NC_24'], level: 2,
    make(R) {
      const onLine = R.chance(0.55), T = onLine ? 180 : 360;
      const lo = onLine ? 4 : 11, hi = onLine ? 22 : 38;
      const a = R.int(lo, hi) * 5, b = R.int(lo, hi) * 5, c = T - a - b;
      if (c < lo * 5 || c > hi * 5 || new Set([a, b, c]).size < 3) return null;
      // two near misses
      const others = [];
      for (let t = 0; others.length < 2 && t < 40; t++) { const v = R.pick([a, b, c]) + R.pick([-20, -10, -5, 5, 10, 20]); if (v >= 20 && ![a, b, c, ...others].includes(v)) others.push(v); }
      if (others.length < 2) return null;
      const cards = R.shuffle([a, b, c, ...others]);
      const triples = () => { const out = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) for (let k = j + 1; k < 5; k++) if (cards[i] + cards[j] + cards[k] === T) out.push([i, j, k]); return out; };
      const found = triples();
      if (found.length !== 1) return null;
      const right = found[0];
      return {
        marks: 1, answer: andList(right.map(i => cards[i] + '°')), guide: 'All three needed, and no others.',
        check: () => right.reduce((s, i) => s + cards[i], 0) === T && [a, b, c].every(v => right.some(i => cards[i] === v)),
        body: A => `<p>Here are five angles.</p><p>Circle the <b>three</b> angles that fit together exactly ${onLine ? 'on a <b>straight line</b>' : 'around a <b>point</b>'}.</p>${A.circle(cards.map(v => v + '°'), right)}`,
      };
    },
  });

  add({
    id: 'Y5_NC_24.check-claim', topics: ['Y5_NC_24'], level: 2,
    make(R) {
      const onLine = R.chance(0.45), T = onLine ? 180 : 360, who = R.name();
      const off = R.pick([-10, -5, 5, 10]), S = T + off;
      const a = R.int(onLine ? 7 : 15, onLine ? 16 : 30) * 5, b = R.int(onLine ? 7 : 15, onLine ? 16 : 30) * 5, c = S - a - b;
      if (c < (onLine ? 30 : 60) || c > (onLine ? 90 : 160) || a === 90 || b === 90 || c === 90) return null;
      const vals = [a, b, c], scale = T / S;
      const dirs = [0, a * scale, (a + b) * scale];
      const why = `${a} + ${b} + ${c} = ${S}, but angles ${onLine ? 'on a straight line' : 'around a point'} add up to ${T}°.`;
      return {
        marks: 1, answer: `Not possible: the total is ${S}°, not ${T}°`,
        guide: `Must show or state that the three angles total ${S}° and that they should total ${T}°.`,
        check: () => S - T === off && off !== 0 && vals.reduce((s, v) => s + v, 0) === S,
        body: A => `<p>${who} measures the three angles ${onLine ? 'on this straight line' : 'around this point'}. The diagram is not drawn accurately.</p>${rays(dirs, vals.map(v => v + '°'), { line: onLine, len: onLine ? 30 : 22 })}<p>Explain how you know ${who} has measured at least one angle wrongly.</p>${A.explain(why, 2)}`,
      };
    },
  });

  /* ======================= Y5_NC_25 properties of rectangles ======================= */

  add({
    id: 'Y5_NC_25.identical', topics: ['Y5_NC_25'], level: 3,
    make(R) {
      const k = R.int(2, 4), w = R.int(2, k === 4 ? 7 : 9), len = k * w;
      const giveHeight = R.chance(0.7), H = len + w;
      const U = Math.min(9, 36 / (k + 1)), fw = k * U, x0 = 22, y0 = giveHeight ? 4 : 9;
      let s = '';
      for (let i = 0; i < k; i++) s += box(x0 + i * U, y0, U, k * U, 'shape');
      s += box(x0, y0 + k * U, fw, U, 'shape');
      if (giveHeight) {
        const xx = x0 + fw + 4, y1 = y0 + (k + 1) * U;
        s += line(xx, y0, xx, y1, 'thin') + line(xx - 1.5, y0, xx + 1.5, y0, 'thin') + line(xx - 1.5, y1, xx + 1.5, y1, 'thin') + txt(xx + 2.5, (y0 + y1) / 2 + 1.3, `${H} cm`, { size: 3.8, anchor: 'start' });
      } else {
        const yy = y0 - 3.5;
        s += line(x0, yy, x0 + fw, yy, 'thin') + line(x0, yy - 1.5, x0, yy + 1.5, 'thin') + line(x0 + fw, yy - 1.5, x0 + fw, yy + 1.5, 'thin') + txt(x0 + fw / 2, yy - 1.8, `${len} cm`, { size: 3.8 });
      }
      const fig = svg(x0 * 2 + fw, y0 + (k + 1) * U + 2, s);
      const words = ['', '', 'three', 'four', 'five'][k];
      const method = giveHeight ? `The bottom length = ${k} short sides, so the height = ${k + 1} short sides. ${H} ${F.div} ${k + 1} = ${w}; ${k} ${F.times} ${w} = ${len}`
        : `The long side matches ${k} short sides. ${len} ${F.div} ${k} = ${w}; the long side lies along the bottom, so it is ${len}`;
      return {
        marks: 2, method: true, answer: `length ${len} cm, width ${w} cm`, guide: 'Award 2 marks for both correct. Award 1 mark for one correct, or for a correct method with one error.',
        check: () => (giveHeight ? len + w === H : len === k * w) && len / w === k,
        body: A => `<p>This shape is made from <b>${words} identical rectangles</b>.</p>${fig}<p>Work out the length and the width of one small rectangle.</p>${A.work(method, 12)}${A.boxes([[len, 'cm', 'length ='], [w, 'cm', 'width =']], { w: 16 })}`,
      };
    },
  });

  add({
    id: 'Y5_NC_25.fourth-corner', topics: ['Y5_NC_25'], level: 2,
    make(R) {
      const x1 = R.int(4, 30), x2 = x1 + R.int(12, 40), y1 = R.int(4, 20), y2 = y1 + R.int(8, 30);
      if (x1 === y1 || x2 === y2) return null;
      const C = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], miss = R.int(0, 3), ans = coord(C[miss]);
      // drawn with fixed proportions, so the coordinates cannot be measured off the picture
      const P0 = [[3.1, 1], [9, 1], [9, 3.8], [3.1, 3.8]];
      const names = ['A', 'B', 'C', 'D'];
      const order = [0, 1, 2, 3].map(i => (i - miss + 3 + 4) % 4);   // the missing corner is always D
      const dirs = [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]];
      return {
        marks: 1, answer: ans,
        check: () => { const o = C[(miss + 2) % 4], p = C[(miss + 1) % 4], q = C[(miss + 3) % 4]; return p[0] + q[0] - o[0] === C[miss][0] && p[1] + q[1] - o[1] === C[miss][1]; },
        body: A => `<p>ABCD is a rectangle with two sides parallel to the x-axis. It is not drawn accurately.</p>${sketchAxes(11.4, 4.7, 8.6, P => D.poly(P0.map(q => P(...q)), 'shape') + P0.map((q, i) => i === miss ? sideLabel(P, q, dirs[i], A.show ? 'D ' + ans : 'D', A.show ? 'ans' : '') : sideLabel(P, q, dirs[i], `${names[order[i]]} ${coord(C[i])}`)).join(''))}<p>What are the coordinates of D?</p>${A.box(ans, { w: 30, pre: 'D =' })}`,
      };
    },
  });

  const RECT_TRUE = ['A rectangle has four right angles.', 'Opposite sides of a rectangle are equal in length.', 'Opposite sides of a rectangle are parallel.',
    'A square is a special kind of rectangle.', 'The two diagonals of a rectangle are the same length.', 'The four angles of a rectangle add up to 360°.',
    'Two sides that meet in a rectangle are perpendicular.', 'A diagonal splits a rectangle into two identical triangles.'];
  const RECT_FALSE = ['All four sides of every rectangle are equal.', 'A rectangle can have exactly three right angles.', 'The diagonals of every rectangle cross at right angles.',
    'Every rectangle has four lines of symmetry.', 'One of the angles in a rectangle can be obtuse.', 'Sides that meet in a rectangle are always equal.',
    'A rectangle with area 24 cm² must be 6 cm by 4 cm.', 'The diagonal of any rectangle cuts a corner into two 45° angles.'];
  add({
    id: 'Y5_NC_25.true-false', topics: ['Y5_NC_25'], level: 2,
    make(R) {
      const nt = R.int(1, 2);
      const list = R.shuffle([...R.sample(RECT_TRUE, nt).map(s => [s, true]), ...R.sample(RECT_FALSE, 3 - nt).map(s => [s, false])]);
      return {
        marks: 1, answer: tfAnswer(list), guide: 'All three needed.',
        check: () => list.every(([s, t]) => (t ? RECT_TRUE : RECT_FALSE).includes(s) && !(t ? RECT_FALSE : RECT_TRUE).includes(s)),
        body: A => `<p>Read each statement about rectangles. Tick <b>True</b> or <b>False</b>.</p>${tfTable(A, list)}`,
      };
    },
  });

  /* ======================= Y5_NC_26 regular and irregular polygons ======================= */

  // equal sides and equal inside angles, worked out from the points
  function polyFacts(p) {
    const n = p.length, sides = p.map((a, i) => Math.hypot(a[0] - p[(i + 1) % n][0], a[1] - p[(i + 1) % n][1])), ang = interior(p);
    const same = a => Math.max(...a) - Math.min(...a) < 1e-6;
    return { n, eqS: same(sides), eqA: same(ang) };
  }
  const reg = (n, r) => D.regular(n, r, n === 4 ? 45 : n === 8 ? 22.5 : 0);
  // walk round with the given side lengths, turning by the given outside angles
  function walk(sides, turns) { let x = 0, y = 0, a = 0; return sides.map((s, i) => { const q = [x, y]; x += s * Math.cos(rad(a)); y += s * Math.sin(rad(a)); a += turns[i]; return q; }); }
  const IRREGULAR = {
    3: [[[0, 18], [20, 18], [4, 2]], [[0, 16], [20, 16], [14, 4]], [[0, 20], [12, 20], [6, 0]]],
    4: [[[0, 3], [20, 3], [20, 15], [0, 15]], [[0, 16], [20, 16], [14, 3], [5, 3]], [[0, 9], [10, 2], [20, 9], [10, 16]], [[0, 16], [10, 0], [20, 16], [10, 11]]],
    5: [[[0, 18], [18, 18], [18, 8], [9, 0], [0, 8]], [[0, 0], [20, 4], [13, 10], [18, 18], [0, 14]], [[0, 6], [8, 0], [20, 4], [16, 18], [3, 16]]],
    6: [[[0, 0], [9, 0], [9, 9], [18, 9], [18, 18], [0, 18]], walk([14, 7, 14, 7, 14, 7], [60, 60, 60, 60, 60, 60]), [[0, 9], [5, 2], [20, 2], [15, 9], [20, 16], [5, 16]]],
    8: [[[5, 0], [13, 0], [13, 5], [18, 5], [18, 13], [8, 18], [0, 13], [0, 5]]],
  };
  function polyFig(p, o = {}) { return D.shape(Object.assign({ pts: p, pad: 3 }, o)); }

  add({
    id: 'Y5_NC_26.sort', topics: ['Y5_NC_26'], level: 2,
    make(R) {
      // one shape for each box of the table, then two more
      const spec = [[true, R.pick([3, 4])], [false, R.pick([3, 4])], [true, R.pick([5, 6, 8])], [false, R.pick([5, 6, 8])]];
      for (let k = 0; k < 2; k++) spec.push([R.chance(0.4), R.pick([3, 4, 5, 6])]);
      const shapes = R.shuffle(spec).map(([r, n]) => r ? reg(n, 10) : R.pick(IRREGULAR[n]));
      if (new Set(shapes.map(p => JSON.stringify(p))).size < 6) return null;
      const cells = [[[], []], [[], []]];
      shapes.forEach((p, i) => { const f = polyFacts(p); cells[f.n <= 4 ? 0 : 1][f.eqS && f.eqA ? 0 : 1].push(LET[i]); });
      const flat = [cells[0][0], cells[0][1], cells[1][0], cells[1][1]];
      return {
        marks: 2, answer: `Regular, 3 or 4 sides: ${flat[0].join(', ')}. Irregular, 3 or 4 sides: ${flat[1].join(', ')}. Regular, more than 4: ${flat[2].join(', ')}. Irregular, more than 4: ${flat[3].join(', ')}`,
        guide: 'Award 2 marks for all six letters in the correct boxes, 1 mark for four or five correct.',
        check: () => flat.every(c => c.length > 0) && flat.reduce((s, c) => s + c.length, 0) === 6 && spec.filter(s => s[0]).length === flat[0].length + flat[2].length,
        body: A => `${D.row(shapes.map((p, i) => ({ fig: polyFig(p, { pad: 2, scale: 0.78 }), cap: LET[i] })), 1.5)}<p>Write the letter of each shape in the correct box.</p>${D.carroll({ cols: ['Regular', 'Irregular'], rows: ['3 or 4 sides', 'More than 4 sides'], cells, ans: true }, A)}`,
      };
    },
  });

  add({
    id: 'Y5_NC_26.property-table', topics: ['Y5_NC_26'], level: 2,
    make(R) {
      const eqHex = walk([12, 6.5, 12, 6.5, 12, 6.5], [60, 60, 60, 60, 60, 60]);
      const rh = walk([14, 14, 14, 14], [55, 125, 55, 125]);
      const POOL = [
        { p: reg(R.pick([3, 5, 6]), 11), o: n => ({ ticks: Array(n).fill(1) }), t: 'reg' },
        { p: reg(4, 11), o: () => ({ ticks: [1, 1, 1, 1], right: [0, 1, 2, 3] }), t: 'reg' },
        { p: rh, o: () => ({ ticks: [1, 1, 1, 1] }), t: 'sides' },
        { p: [[0, 0], [24, 0], [24, 13], [0, 13]], o: () => ({ ticks: [1, 2, 1, 2], right: [0, 1, 2, 3] }), t: 'angles' },
        { p: eqHex, o: () => ({ ticks: [1, 2, 1, 2, 1, 2] }), t: 'angles' },
        { p: [[0, 18], [18, 18], [9, 0]], o: () => ({ ticks: [1, 2, 2] }), t: 'none' },
        { p: [[0, 16], [22, 16], [16, 2], [6, 2]], o: () => ({ ticks: [0, 1, 0, 1] }), t: 'none' },
      ];
      const regs = POOL.filter(s => s.t === 'reg'), rest = POOL.filter(s => s.t !== 'reg');
      const chosen = R.shuffle([R.pick(regs), ...R.sample(rest, 2)]);
      if (chosen[0].t === chosen[1].t && chosen[1].t === chosen[2].t) return null;
      const L = ['A', 'B', 'C'];
      const facts = chosen.map(s => polyFacts(s.p));
      const yn = v => v ? 'Yes' : 'No';
      const rows = facts.map((f, i) => [L[i], { a: yn(f.eqS) }, { a: yn(f.eqA) }, { a: yn(f.eqS && f.eqA) }]);
      return {
        marks: 2, answer: facts.map((f, i) => `${L[i]}: ${yn(f.eqS)}, ${yn(f.eqA)}, ${yn(f.eqS && f.eqA)}`).join('; '),
        guide: 'Award 2 marks for all three rows correct, 1 mark for two rows correct.',
        check: () => facts.every((f, i) => f.eqS === ['reg', 'sides'].includes(chosen[i].t) && f.eqA === ['reg', 'angles'].includes(chosen[i].t)),
        body: A => `<p>Sides with the same marks are equal. The shapes are drawn accurately.</p>${D.row(chosen.map((s, i) => ({ fig: polyFig(s.p, s.o(s.p.length)), cap: L[i] })), 12)}<p>Complete the table. Write <b>yes</b> or <b>no</b> in each box.</p>${A.table(rows, { head: ['Shape', 'All sides equal?', 'All angles equal?', 'Regular?'], rowHead: true })}`,
      };
    },
  });

  add({
    id: 'Y5_NC_26.same-perimeter', topics: ['Y5_NC_26'], level: 3,
    make(R) {
      const NM = { 3: 'equilateral triangle', 4: 'square', 5: 'regular pentagon', 6: 'regular hexagon', 8: 'regular octagon', 10: 'regular decagon' };
      const [n, m] = R.sample([3, 4, 5, 6, 8, 10], 2), l = F.lcm(n, m), P = l * R.int(1, 6);
      const s = P / n, t = P / m;
      if (s < 3 || t < 3 || s > 40 || t > 40) return null;
      const who = R.name(), wire = R.chance(0.5);
      const an = x => (/^[aeiou]/.test(x) ? 'an ' : 'a ') + x;
      // label the side furthest to the right
      const labelled = (k, t) => { const p = reg(k, 10), mid = p.map((q, i) => q[0] + p[(i + 1) % k][0]), at = mid.indexOf(Math.max(...mid)); return D.shape({ pts: p, pad: 6, labels: p.map((_, i) => i === at ? t : '') }); };
      const figs = D.row([labelled(n, `${s} cm`), labelled(m, '?')], 24);
      return {
        marks: 2, method: true, answer: `${t} cm`, guide: `Award 1 mark for a correct method (${n} ${F.times} ${s} ${F.div} ${m}) with one error, or for the perimeter ${P} cm.`,
        check: () => t * m === s * n,
        body: A => (wire ? `<p>${who} bends a piece of wire into ${an(NM[n])} with sides of <b>${s} cm</b>. Then ${who} bends the same wire into ${an(NM[m])}.</p>`
          : `<p>${an(NM[n]).replace(/^a/, 'A')} has sides of <b>${s} cm</b>. ${an(NM[m]).replace(/^a/, 'A')} has the <b>same perimeter</b>.</p>`) +
          `${figs}<p>How long is each side of the ${NM[m]}? (Not drawn to scale.)</p>${A.work(`${n} ${F.times} ${s} = ${P}, ${P} ${F.div} ${m} = ${t}`, 13)}${A.box(t, { unit: 'cm' })}`,
      };
    },
  });

  /* ======================= Y5_NC_21 line graphs ======================= */

  // two lines on one graph, with a key. o = {xs, a, b, names:[a, b], step, minor, max, ylab, title}
  function twoLines(o) {
    const W = 126, Hc = 40, left = 16, top = 3;
    const n = o.xs.length, dx = (W - left - 8) / (n - 1);
    const X = i => left + 4 + i * dx, Y = v => top + Hc - v / o.max * Hc;
    let s = '';
    for (let v = 0; v <= o.max + 1e-9; v += o.minor) {
      const maj = v % o.step === 0;
      s += line(left, Y(v), W - 4, Y(v), maj ? 'gl' : 'gl2');
      if (maj) s += txt(left - 2, Y(v) + 1.2, F.n(v), { size: 3.2, anchor: 'end' });
    }
    o.xs.forEach((x, i) => { s += line(X(i), top, X(i), Y(0), 'gl2') + txt(X(i), top + Hc + 4.5, x, { size: 3.2 }); });
    s += line(left, top, left, Y(0), 'axis') + line(left, Y(0), W - 4, Y(0), 'axis');
    const dot = (x, y) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="1" class="fillk"/>`;
    const cross = (x, y) => line(x - 1.2, y - 1.2, x + 1.2, y + 1.2, 'cross') + line(x - 1.2, y + 1.2, x + 1.2, y - 1.2, 'cross');
    s += pline(o.a.map((v, i) => [X(i), Y(v)]), 'graph') + pline(o.b.map((v, i) => [X(i), Y(v)]), 'graph dash');
    o.a.forEach((v, i) => s += dot(X(i), Y(v))); o.b.forEach((v, i) => s += cross(X(i), Y(v)));
    const ky = top + Hc + 10.5;
    s += line(30, ky, 42, ky, 'graph') + dot(36, ky) + txt(45, ky + 1.2, o.names[0], { size: 3.4, anchor: 'start' });
    s += line(78, ky, 90, ky, 'graph dash') + cross(84, ky) + txt(93, ky + 1.2, o.names[1], { size: 3.4, anchor: 'start' });
    s += txt(4, top + Hc / 2, o.ylab, { size: 3.2, rot: -90 });
    return `<div class="figt">${o.title}</div>` + svg(W, ky + 3.5, s);
  }
  const TWO = [
    { title: 'Temperature in two towns', ylab: 'Temperature (°C)', xs: ['April', 'May', 'June', 'July', 'Aug', 'Sept'], full: ['April', 'May', 'June', 'July', 'August', 'September'], names: ['Ashby', 'Brook'], step: 10, minor: 2, max: 30, lo: 6, hi: 29, x: 'month', q: 'In which month was the difference between the two temperatures the <b>greatest</b>?', unit: '°C' },
    { title: 'Visitors to two museums', ylab: 'Visitors', xs: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], full: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], names: ['City Museum', 'Toy Museum'], step: 100, minor: 20, max: 500, lo: 40, hi: 480, x: 'day', q: 'On which day was the difference between the numbers of visitors the <b>greatest</b>?', unit: 'visitors' },
    { title: 'Money raised by two classes', ylab: 'Total raised (£)', xs: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'], full: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'], names: ['Oak class', 'Elm class'], step: 20, minor: 4, max: 120, lo: 8, hi: 116, up: true, x: 'week', q: 'In which week was the difference between the two totals the <b>greatest</b>?', unit: '£' },
  ];
  add({
    id: 'Y5_NC_21.two-lines', topics: ['Y5_NC_21'], level: 3,
    make(R) {
      const c = R.pick(TWO), lo = Math.ceil(c.lo / c.minor), hi = Math.floor(c.hi / c.minor);
      const series = () => { let v = c.xs.map(() => R.int(lo, hi) * c.minor); if (c.up) v.sort((p, q) => p - q); return v; };
      let a, b, diff, best, k, found = false;
      for (let t = 0; t < 40 && !found; t++) {
        a = series(); b = series();
        diff = a.map((v, i) => Math.abs(v - b[i])); best = Math.max(...diff); k = diff.indexOf(best);
        const second = Math.max(...diff.filter((_, i) => i !== k));
        // the lines never sit on top of each other, and one gap is clearly the biggest
        found = diff.every(d => d >= 2 * c.minor) && best - second >= 2 * c.minor && (!c.up || (new Set(a).size === 6 && new Set(b).size === 6));
      }
      if (!found) return null;
      const money = c.unit === '£';
      return {
        marks: 2, answer: `${c.full[k]}; difference ${money ? '£' + best : best + ' ' + c.unit}`, guide: '1 mark for the correct ' + c.x + ', 1 mark for the correct difference.',
        check: () => { const hiV = Math.max(a[k], b[k]), loV = Math.min(a[k], b[k]); return loV + best === hiV && a.every((v, i) => i === k || Math.max(v - b[i], b[i] - v) < hiV - loV); },
        body: A => `${twoLines({ xs: c.xs, a, b, names: c.names, step: c.step, minor: c.minor, max: c.max, ylab: c.ylab, title: c.title })}<p>${c.q} What was the difference?</p>${A.boxes([[c.full[k], '', c.x[0].toUpperCase() + c.x.slice(1)], [best, money ? '' : c.unit, money ? 'Difference £' : 'Difference']], { w: 22 })}`,
      };
    },
  });

  // k different values on the small gridlines between c.lo and c.hi
  const levels = (R, c, k) => { const lo = Math.ceil(c.lo / c.minor), hi = Math.floor(c.hi / c.minor); return R.sample([...Array(hi - lo + 1).keys()].map(i => (lo + i) * c.minor), k); };
  const TFG = [
    { title: 'Temperature in a classroom', ylab: 'Temperature (°C)', xs: ['9 am', '10 am', '11 am', '12 noon', '1 pm', '2 pm'], step: 4, minor: 2, max: 28, lo: 8, hi: 28, thing: 'temperature', prep: 'at', u: v => v + '°C' },
    { title: 'Water in a rain barrel', ylab: 'Water (litres)', xs: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], full: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], step: 20, minor: 10, max: 100, lo: 10, hi: 90, thing: 'amount of water', prep: 'on', u: v => v + ' litres' },
    { title: 'People in a library', ylab: 'Number of people', xs: ['10 am', '11 am', '12 noon', '1 pm', '2 pm', '3 pm'], step: 10, minor: 5, max: 60, lo: 5, hi: 55, thing: 'number of people', prep: 'at', u: v => String(v) },
  ];
  add({
    id: 'Y5_NC_21.true-false', topics: ['Y5_NC_21'], level: 2,
    make(R) {
      const c = R.pick(TFG), names = c.full || c.xs;
      const ys = levels(R, c, 6);   // six different readings
      const want = R.shuffle([true, R.chance(0.5), false]);
      const hi = ys.indexOf(Math.max(...ys)), lo = ys.indexOf(Math.min(...ys));
      const makers = [
        t => { const [i, j] = R.sample([0, 1, 2, 3, 4, 5], 2); const d = ys[j] - ys[i], shown = Math.abs(d) + (t ? 0 : R.pick([-1, 1]) * c.minor); if (shown <= 0) return null;
          const word = d > 0 ? 'more' : 'less', temp = c.thing === 'temperature';
          const s = temp ? `The temperature ${c.prep} ${names[j]} was ${c.u(shown)} ${d > 0 ? 'higher' : 'lower'} than ${c.prep} ${names[i]}.`
            : c.thing === 'number of people' ? `There were ${shown} ${d > 0 ? 'more' : 'fewer'} people at ${names[j]} than at ${names[i]}.`
              : `There was ${c.u(shown)} ${word} water on ${names[j]} than on ${names[i]}.`;
          return [s, () => (ys[i] + (d > 0 ? shown : -shown) === ys[j])]; },
        t => { const i = R.int(0, 4), up = ys[i + 1] > ys[i], say = t ? up : !up;
          return [`The ${c.thing} went ${say ? 'up' : 'down'} between ${names[i]} and ${names[i + 1]}.`, () => (say ? ys[i + 1] - ys[i] > 0 : ys[i + 1] - ys[i] < 0)]; },
        t => { const top = R.chance(0.5), real = top ? hi : lo, k = t ? real : R.intNot(0, 5, [real]);
          return [`The ${top ? 'highest' : 'lowest'} ${c.thing} was ${c.prep} ${names[k]}.`, () => ys.every(v => top ? v <= ys[k] : v >= ys[k])]; },
        t => { const range = ys[hi] - ys[lo], shown = range + (t ? 0 : R.pick([-2, -1, 1, 2]) * c.minor); if (shown <= 0) return null;
          return [`The difference between the highest and lowest ${c.thing} was ${c.u(shown)}.`, () => Math.max(...ys.map(a => Math.max(...ys.map(b => a - b)))) === shown]; },
      ];
      const picked = R.sample(makers, 3).map((m, i) => { const r = m(want[i]); return r && [r[0], want[i], r[1]]; });
      if (picked.some(p => !p)) return null;
      const fig = D.lineGraph({ xs: c.xs, ys, min: 0, max: c.max, step: c.step, minor: c.minor, ylab: c.ylab, title: c.title, width: 120, height: 26 });
      return {
        marks: 1, answer: tfAnswer(picked), guide: 'All three needed.',
        check: () => picked.every(([, t, test]) => test() === t),
        body: A => `${fig}${tfTable(A, picked, 'Tick True or False for each statement.')}`,
      };
    },
  });

  add({
    id: 'Y5_NC_21.between', topics: ['Y5_NC_21'], level: 2,
    make(R) {
      const C = R.pick([
        { title: 'Temperature outside', warm: true, ylab: 'Temperature (°C)', xs: ['8 am', '10 am', '12 noon', '2 pm', '4 pm', '6 pm'], mids: ['9 am', '11 am', '1 pm', '3 pm', '5 pm'], step: 10, minor: 2, max: 30, lo: 4, hi: 28, q: m => `Estimate the temperature at <b>${m}</b>.`, unit: '°C', tol: 1 },
        { title: 'Height of a bean plant', ylab: 'Height (cm)', xs: ['Week 0', 'Week 2', 'Week 4', 'Week 6', 'Week 8', 'Week 10'], mids: ['week 1', 'week 3', 'week 5', 'week 7', 'week 9'], step: 10, minor: 2, max: 60, lo: 4, hi: 58, up: true, q: m => `Estimate the height of the plant in <b>${m}</b>.`, unit: 'cm', tol: 2 },
        { title: 'Water in a tank', intro: 'Water was let out of a tank.', ylab: 'Water (litres)', xs: ['0', '10', '20', '30', '40', '50'], mids: ['5', '15', '25', '35', '45'], step: 20, minor: 5, max: 100, lo: 5, hi: 95, down: true, xlab: 'Time (minutes)', q: m => `Estimate how much water was in the tank after <b>${m} minutes</b>.`, unit: 'litres', tol: 2 },
      ]);
      const ys = levels(R, C, 6);
      if (C.up) ys.sort((a, b) => a - b);
      if (C.down) ys.sort((a, b) => b - a);
      if (C.warm) {   // rises to its warmest in the early afternoon, then falls
        const up = ys.slice().sort((a, b) => a - b);
        [0, 2, 4, 5, 3, 1].forEach((n, k) => ys[k] = up[n]);
      }
      const good = [0, 1, 2, 3, 4].filter(i => Math.abs(ys[i + 1] - ys[i]) >= 4 * C.minor && (ys[i + 1] - ys[i]) % (2 * C.minor) === 0);
      if (!good.length) return null;
      const i = R.pick(good), ans = (ys[i] + ys[i + 1]) / 2;
      const fig = D.lineGraph({ xs: C.xs, ys, min: 0, max: C.max, step: C.step, minor: C.minor, ylab: C.ylab, xlab: C.xlab, title: C.title, width: 125, height: 37 });
      return {
        marks: 1, answer: `${ans} ${C.unit}`, guide: `Accept ${ans - C.tol} to ${ans + C.tol} ${C.unit}.`,
        check: () => ans - ys[i] === ys[i + 1] - ans && ans % C.minor === 0,
        body: A => `${fig}<p>${C.intro ? C.intro + ' ' : ''}${C.q(C.mids[i])}</p>${A.box(ans, { unit: C.unit })}`,
      };
    },
  });

  /* ======================= Y5_NC_22 tables and timetables ======================= */

  const clockT = t => F.t24(Math.floor(t / 60), t % 60);

  add({
    id: 'Y5_NC_22.fill-timetable', topics: ['Y5_NC_22'], level: 3,
    make(R) {
      const C = R.pick([
        { what: 'train', stops: ['Ashby', 'Brook', 'Colby', 'Denton'] },
        { what: 'bus', stops: ['Market', 'Museum', 'Park', 'Pool'] },
        { what: 'boat', stops: ['Harbour', 'Lighthouse', 'Cove', 'Island'] },
      ]);
      const gaps = [R.int(6, 28), R.int(7, 34), R.int(5, 26)];
      const first = R.int(100, 150) * 5, second = first + R.int(8, 19) * 5, third = second + R.int(8, 19) * 5;
      const runs = [first, second, third].map(s => { let t = s; return [t, t += gaps[0], t += gaps[1], t += gaps[2]]; });
      // two blanks in the second service and the start of the third
      const mid = R.int(1, 2), blanks = [[1, mid], [1, 3], [2, 0]];
      const rows = C.stops.map((name, s) => [name, ...[0, 1, 2].map(b => blanks.some(h => h[0] === b && h[1] === s) ? { a: clockT(runs[b][s]) } : clockT(runs[b][s]))]);
      const ans = blanks.map(([b, s]) => `${C.stops[s]} (${['1st', '2nd', '3rd'][b]}) ${clockT(runs[b][s])}`).join(', ');
      return {
        marks: 2, answer: ans, guide: 'Award 2 marks for all three times correct, 1 mark for two correct.',
        // each service runs the same number of minutes behind the first one at every stop
        check: () => blanks.every(([b, s]) => { const ref = s === 0 ? 1 : 0; return runs[b][s] - runs[0][s] === runs[b][ref] - runs[0][ref]; }),
        body: A => `<p>Every ${C.what} takes the same time to get from one stop to the next.</p>${A.table(rows, { head: ['', `1st ${C.what}`, `2nd ${C.what}`, `3rd ${C.what}`], rowHead: true })}<p>Write the three missing times in the table.</p>`,
      };
    },
  });

  add({
    id: 'Y5_NC_22.price-table', topics: ['Y5_NC_22'], level: 3,
    make(R) {
      const C = R.pick([
        { place: 'a zoo', cols: ['Weekday', 'Weekend'], when: ['on a weekday', 'at the weekend'], lo: 8, hi: 18 },
        { place: 'a castle', cols: ['Winter', 'Summer'], when: ['in winter', 'in summer'], lo: 6, hi: 14 },
        { place: 'a cinema', cols: ['Daytime', 'Evening'], when: ['in the daytime', 'in the evening'], lo: 5, hi: 11 },
      ]);
      const ad = R.int(C.lo * 2, C.hi * 2) * 50, ch = R.int(Math.floor(C.lo), C.hi) * 50, sen = ad - R.int(2, 5) * 50;
      const extra = [R.int(2, 6) * 50, R.int(1, 4) * 50, R.int(1, 6) * 50];
      if (extra[2] > extra[0]) return null;
      const P = [[ad, ad + extra[0]], [ch, ch + extra[1]], [sen, sen + extra[2]]];
      if (ch >= sen) return null;
      const na = R.int(1, 2), nc = R.int(2, 4), who = R.name();
      const f = R.int(0, 2), c = R.int(0, 1);
      const word = (n, w, ws) => `${['', 'one', 'two', 'three', 'four'][n]} ${n === 1 ? w : ws}`;
      const group = `${word(na, 'adult', 'adults')} and ${word(nc, 'child', 'children')}`;
      const tbl = A => A.table([['Adult', F.money(P[0][0]), F.money(P[0][1])], ['Child', F.money(P[1][0]), F.money(P[1][1])], ['Senior', F.money(P[2][0]), F.money(P[2][1])]], { head: ['Ticket', ...C.cols], rowHead: true });
      const cost = k => na * P[0][k] + nc * P[1][k];
      let q, ans, method, check;
      if (f === 0) {
        ans = cost(1) - cost(0);
        q = `<p>${who}’s group is ${group}. How much <b>more</b> do their tickets cost ${C.when[1]} than ${C.when[0]}?</p>`;
        method = `${F.money(cost(1))} ${F.minus} ${F.money(cost(0))} = ${F.money(ans)}`;
        check = () => na * extra[0] + nc * extra[1] === ans;
      } else if (f === 1) {
        const note = cost(c) < 5000 ? 5000 : 10000;
        ans = note - cost(c);
        q = `<p>${who} buys tickets for ${group} ${C.when[c]}. ${who} pays with a £${note / 100} note. How much change does ${who} get?</p>`;
        method = `${na} ${F.times} ${F.money(P[0][c])} + ${nc} ${F.times} ${F.money(P[1][c])} = ${F.money(cost(c))}; £${note / 100} ${F.minus} ${F.money(cost(c))} = ${F.money(ans)}`;
        check = () => { let left = note; for (let i = 0; i < na; i++) left -= P[0][c]; for (let i = 0; i < nc; i++) left -= P[1][c]; return left === ans && ans > 0; };
      } else {
        const fam = Math.floor((2 * P[0][c] + 2 * P[1][c]) * 0.9 / 100) * 100;
        ans = 2 * P[0][c] + 2 * P[1][c] - fam;
        q = `<p>A family ticket for 2 adults and 2 children costs <b>${F.money(fam)}</b> ${C.when[c]}. How much does it <b>save</b> compared with buying the 4 tickets separately?</p>`;
        method = `2 ${F.times} ${F.money(P[0][c])} + 2 ${F.times} ${F.money(P[1][c])} = ${F.money(ans + fam)}; ${F.money(ans + fam)} ${F.minus} ${F.money(fam)} = ${F.money(ans)}`;
        check = () => (P[0][c] + P[1][c]) * 2 === fam + ans && ans > 0;
      }
      return {
        marks: 2, method: true, answer: F.money(ans), guide: 'Award 1 mark for a correct method with one arithmetic error.',
        check,
        body: A => `<p>Here are the ticket prices at ${C.place}.</p>${tbl(A)}${q}${A.work(method, 16)}${A.box(F.n(ans / 100, 2), { pre: '£' })}`,
      };
    },
  });

  add({
    id: 'Y5_NC_22.choose', topics: ['Y5_NC_22'], level: 2,
    make(R) {
      const names = R.sample(['Archery', 'Climbing', 'Cooking', 'Drama', 'Painting', 'Pottery', 'Skating', 'Dancing'], 4);
      const mins = R.int(10, 18) * 5, cost = R.int(8, 14) * 50, who = R.name();
      // one session passes both tests, one is long enough but dear, one is cheap but short
      const longer = () => mins + R.int(1, 8) * 5, shorter = () => mins - R.int(0, 5) * 5;
      const cheaper = () => cost - R.int(1, 5) * 50, dearer = () => cost + R.int(0, 6) * 50;
      const kinds = R.shuffle([[longer(), cheaper()], [longer(), dearer()], [shorter(), cheaper()], R.chance(0.5) ? [longer(), dearer()] : [shorter(), cheaper()]]);
      const sess = kinds.map(([d, p], i) => { const start = R.int(108, 192) * 5; return { n: names[i], start, end: start + d, d, p }; });
      const ok = sess.filter(s => s.d > mins && s.p < cost);
      if (ok.length !== 1) return null;
      const right = ok[0];
      return {
        marks: 1, answer: right.n,
        check: () => sess.filter(s => s.end - s.start > mins && cost - s.p > 0).map(s => s.n).join() === right.n,
        body: A => `<p>The table shows some holiday club sessions.</p>${A.table(sess.map(s => [s.n, clockT(s.start), clockT(s.end), F.money(s.p)]), { head: ['Session', 'Starts', 'Finishes', 'Cost'], rowHead: true })}<p>${who} wants a session that lasts <b>more than ${mins} minutes</b> and costs <b>less than ${F.money(cost)}</b>.</p><p>Which session can ${who} choose?</p>${A.line(right.n, 50)}`,
      };
    },
  });
})();
