/* Year 3, set C: more question types for Geometry and Statistics, so that each topic has at least six
 * different formats. All drawing helpers used here are in this file.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const { svg, txt, line, poly, pline } = D;

  const rad = d => d * Math.PI / 180;
  const idxs = n => [...Array(n).keys()];
  const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const side = (l, r) => `<div style="display:flex;gap:5mm;align-items:flex-start;margin-top:2mm"><div style="flex:0 0 auto">${l}</div><div style="flex:1">${r}</div></div>`;

  // compact table; first row is the headings
  function gridTable(head, rows, width) {
    const cell = (v, t) => `<${t} style="height:6.5mm;padding:.4mm 2mm">${v}</${t}>`;
    return `<table class="qt" style="width:${width}mm;margin-top:1mm;font-size:10.5pt"><tr>${head.map(h => cell(h, 'th')).join('')}</tr>${rows.map(r => `<tr>${r.map(v => cell(v, 'td')).join('')}</tr>`).join('')}</table>`;
  }

  /* ---------- polygon helpers (points in mm, y down) ---------- */
  // mirror (maybe), turn by deg, then scale
  const place = (pts, deg, sc, mirror) => {
    const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
    return pts.map(([x, y]) => { const u = mirror ? -x : x; return [(u * c - y * s) * sc, (u * s + y * c) * sc]; });
  };
  // angle (0 to 180) at corner i; every shape given to this is convex
  function cornerAngle(p, i) {
    const n = p.length, v = p[i], a = p[(i + n - 1) % n], b = p[(i + 1) % n];
    const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]];
    return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))))) * 180 / Math.PI;
  }
  const isRight = a => Math.abs(a - 90) < 0.01;
  // every corner is either a right angle or clearly not one
  const clearAngles = p => p.every((_, i) => { const a = cornerAngle(p, i); return isRight(a) || Math.abs(a - 90) >= 20; });
  // right angle found a second way: Pythagoras on the three corners
  const pythagRight = (p, i) => {
    const n = p.length, v = p[i], a = p[(i + n - 1) % n], b = p[(i + 1) % n];
    const q = (s, t) => (s[0] - t[0]) ** 2 + (s[1] - t[1]) ** 2;
    return Math.abs(q(a, v) + q(b, v) - q(a, b)) < 1e-6 * q(a, b);
  };
  // draw a polygon; o = {labels:[vertex letters], marks:[vertex] (right-angle squares in red, scheme only)}
  function polyFig(pts, o = {}, A) {
    const pad = o.pad || 7, n = pts.length;
    const mx = Math.min(...pts.map(p => p[0])), my = Math.min(...pts.map(p => p[1]));
    const P = pts.map(([x, y]) => [x - mx + pad, y - my + pad]);
    const W = Math.max(...P.map(p => p[0])) + pad, H = Math.max(...P.map(p => p[1])) + pad;
    const cx = P.reduce((a, p) => a + p[0], 0) / n, cy = P.reduce((a, p) => a + p[1], 0) / n;
    let s = poly(P, 'shape');
    if (A && A.show) for (const i of o.marks || []) {
      const v = P[i], k = 4;
      const unit = q => { const L = Math.hypot(q[0] - v[0], q[1] - v[1]); return [(q[0] - v[0]) / L * k, (q[1] - v[1]) / L * k]; };
      const a = unit(P[(i + n - 1) % n]), b = unit(P[(i + 1) % n]);
      s += pline([[v[0] + a[0], v[1] + a[1]], [v[0] + a[0] + b[0], v[1] + a[1] + b[1]], [v[0] + b[0], v[1] + b[1]]], 'ansl');
    }
    (o.labels || []).forEach((t, i) => {
      const v = P[i], dx = v[0] - cx, dy = v[1] - cy, L = Math.hypot(dx, dy) || 1;
      s += txt(v[0] + dx / L * 4, v[1] + dy / L * 4 + 1.4, t, { size: 4, bold: true });
    });
    return svg(W, H, s);
  }
  const heightOf = p => Math.max(...p.map(q => q[1])) - Math.min(...p.map(q => q[1]));
  const widthOf = p => Math.max(...p.map(q => q[0])) - Math.min(...p.map(q => q[0]));

  /* ================= Y3_019 right angles ================= */

  const MARK_SHAPES = [
    [[0, 0], [5, 0], [2.8, 3], [0, 3]],
    [[0, 0], [5, 0], [5, 2], [3, 4], [0, 4]],
    [[0, 0], [5, 0], [0, 3.2]],
    [[0, 0], [5, 0], [5, 3], [0, 3]],
    [[0, 1.2], [2.5, 0], [5, 1.2], [5, 4], [0, 4]],
    [[0, 0], [2.5, 0], [4.5, 1.6], [6, 5], [0, 5]],
    [[0, 0], [6, 0], [3, 3.2], [0, 4.5]],
  ];
  add({
    id: 'Y3_019.mark-corners', topics: ['Y3_019'], level: 1,
    make(R) {
      const base = R.pick(MARK_SHAPES);
      const pts = place(base, R.pick([20, 30, 40, 50, 130, 150, 200, 220, 310, 330]), 10.5, R.chance(0.5));
      if (!clearAngles(pts) || heightOf(pts) > 62) return null;
      const right = idxs(pts.length).filter(i => isRight(cornerAngle(pts, i)));
      if (!right.length) return null;
      const n = right.length;
      return {
        marks: 1, answer: `${F.pl(n, 'right angle')} marked`,
        guide: n === 1 ? 'The right angle must be marked and no other corner. Any clear mark is accepted.' : `${n === 2 ? 'Both' : `All ${n}`} right angles must be marked and no other corners. Any clear mark is accepted.`,
        check: () => idxs(pts.length).every(i => pythagRight(pts, i) === right.includes(i)),
        body: A => `<p>Mark <b>every</b> right angle in this shape.</p>${polyFig(pts, { marks: right }, A)}`,
      };
    },
  });

  // a dial with arrows pointing at clock numbers; hands = [[number, class]]
  function dial(hands) {
    const r = 22, c = r + 1;
    const at = (h, k) => [c + k * Math.sin(rad(h * 30)), c - k * Math.cos(rad(h * 30))];
    let s = `<circle cx="${c}" cy="${c}" r="${r}" class="face"/>`;
    for (let h = 1; h <= 12; h++) { const [x, y] = at(h, r - 3.6); s += txt(x, y + 1.35, h, { size: 3.8 }); }
    for (const [h, kind] of hands) {
      const e = at(h, r - 7.5), u = [Math.sin(rad(h * 30)), -Math.cos(rad(h * 30))];
      const head = [[e[0], e[1]], [e[0] - u[0] * 3 - u[1] * 1.6, e[1] - u[1] * 3 + u[0] * 1.6], [e[0] - u[0] * 3 + u[1] * 1.6, e[1] - u[1] * 3 - u[0] * 1.6]];
      const stem = [e[0] - u[0] * 2.5, e[1] - u[1] * 2.5];
      if (kind === 'ans') s += line(c, c, ...stem, 'ansl') + poly(head, 'ansl fillc');
      else if (kind === 'dash') s += line(c, c, ...stem, 'dash seg') + poly(head, 'bx');
      else s += line(c, c, ...stem, 'hand') + poly(head, 'fillk');
    }
    return svg(2 * c, 2 * c, s + `<circle cx="${c}" cy="${c}" r="1" class="fillk"/>`);
  }
  add({
    id: 'Y3_019.pointer', topics: ['Y3_019'], level: 2,
    make(R) {
      const start = R.int(1, 12), k = R.int(1, 3), cw = R.chance(0.6), find = R.chance(0.5);
      const end = ((start - 1 + (cw ? 3 * k : 12 - 3 * k)) % 12) + 1;
      const way = cw ? 'clockwise' : 'anticlockwise';
      const checkEnd = () => { const a = (start * 30 + (cw ? 1 : -1) * k * 90 + 720) % 360; return a === (end % 12) * 30; };
      if (find) return {
        marks: 1, answer: String(end), check: checkEnd,
        body: A => `<p>The arrow points to ${start}.</p><p>It turns <b>${way}</b> through <b>${F.pl(k, 'right angle')}</b>.</p>${dial(A.show ? [[start, 'solid'], [end, 'ans']] : [[start, 'solid']])}<p>Which number does it point to now?</p>${A.box(end)}`,
      };
      return {
        marks: 1, answer: String(k), check: checkEnd,
        body: A => `<p>The arrow starts at ${start} (black arrow). It turns <b>${way}</b> until it points to ${end} (dashed arrow).</p>${dial([[start, 'solid'], [end, 'dash']])}<p>How many right angles does it turn through?</p>${A.box(k)}`,
      };
    },
  });

  add({
    id: 'Y3_019.tilted', topics: ['Y3_019'], level: 2,
    make(R) {
      const square = R.chance(0.5), claim4 = R.chance(0.5), who = R.name();
      let base;
      if (square) { const w = R.pick([28, 36]), h = w === 28 ? R.pick([28, 20]) : R.pick([21, 18]); base = [[0, 0], [w, 0], [w, h], [0, h]]; }
      else {
        const a = R.pick([55, 60, 65]), w = R.pick([28, 32]), h = R.pick([24, 20]), dx = h * Math.cos(rad(a)), dy = h * Math.sin(rad(a));
        base = [[0, 0], [w, 0], [w + dx, dy], [dx, dy]];
      }
      const pts = place(base, R.pick([25, 35, 45, 55, 115, 125, 145, 155]), 1, false);
      if (heightOf(pts) > 40) return null;
      const yes = square === claim4;
      const reason = square ? 'All 4 corners are right angles. Turning a shape does not change its angles.'
        : 'None of the corners is a right angle: 2 are less than a right angle and 2 are greater.';
      return {
        marks: 1, answer: yes ? 'Yes' : 'No',
        guide: `Award the mark for "${yes ? 'yes' : 'no'}" with a correct reason, for example: ${reason}`,
        check: () => { const k = idxs(4).filter(i => pythagRight(pts, i)).length; return k === (square ? 4 : 0) && yes === (k === (claim4 ? 4 : 0)); },
        body: A => `<p>${who} says, "This shape has ${claim4 ? '4 right angles' : 'no right angles'}."</p>${polyFig(pts, { pad: 3 })}<p>Is ${who} correct? Explain how you know.</p>${A.explain(`${yes ? 'Yes' : 'No'}. ${reason}`, 2)}`,
      };
    },
  });

  /* ================= Y3_020 polygons, parallel and perpendicular ================= */

  add({
    id: 'Y3_020.complete', topics: ['Y3_020'], level: 2,
    make(R) {
      // two sides at right angles: u from A to B, v from B to C
      const form = R.int(0, 2);
      let u, v;
      if (form === 0) { u = [R.int(3, 6), 0]; v = [0, R.int(2, 5)]; }
      else if (form === 1) { const a = R.int(1, 3), b = R.int(2, 4); u = [a, a]; v = [-b, b]; }
      else { const a = R.int(1, 2); u = [2 * a, a]; v = [-1 * R.int(1, 2), 0]; v[1] = -2 * v[0]; }
      const q = R.int(0, 3);
      for (let i = 0; i < q; i++) { u = [-u[1], u[0]]; v = [-v[1], v[0]]; }
      let p = [[0, 0], u, [u[0] + v[0], u[1] + v[1]], v].map(([x, y]) => [x + 0, y + 0]);
      const mx = Math.min(...p.map(a => a[0])), my = Math.min(...p.map(a => a[1]));
      p = p.map(([x, y]) => [x - mx, y - my]);
      const w = Math.max(...p.map(a => a[0])), h = Math.max(...p.map(a => a[1]));
      if (w > 8 || h > 7) return null;
      const dx = R.int(0, 8 - w), dy = R.int(0, 7 - h);
      p = p.map(([x, y]) => [x + dx, y + dy]);
      const len = a => a[0] * a[0] + a[1] * a[1];
      const name = len(u) === len(v) ? 'square' : 'rectangle';
      return {
        marks: 1, answer: `${name === 'square' ? 'Square' : 'Rectangle'} completed`,
        guide: 'Both new sides must be straight and meet at the correct dot, as shown.',
        check: () => {
          const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
          // the two diagonals are equal and cross at their middles, so it is a rectangle
          return d2(p[0], p[2]) === d2(p[1], p[3]) && p[0][0] + p[2][0] === p[1][0] + p[3][0] && p[0][1] + p[2][1] === p[1][1] + p[3][1]
            && (name === 'square') === (d2(p[0], p[1]) === d2(p[1], p[2]));
        },
        body: A => `<p>Here are two sides of a ${name}.</p><p>Draw <b>two</b> more straight sides to complete the ${name}.</p>${D.grid({ cols: 8, rows: 7, cell: 7.5, dots: true, segs: [{ a: p[0], b: p[1] }, { a: p[1], b: p[2] }, { a: p[2], b: p[3], ans: true }, { a: p[3], b: p[0], ans: true }] }, A)}`,
      };
    },
  });

  // two straight lines in a small frame; kind par / perp / none. Returns the two segments.
  function linePair(R, kind) {
    const rot = 15 * R.int(0, 11);
    const seg = (cx, cy, deg, half) => [[cx - half * Math.cos(rad(deg)), cy - half * Math.sin(rad(deg))], [cx + half * Math.cos(rad(deg)), cy + half * Math.sin(rad(deg))]];
    const shift = (d, along) => [-d * Math.sin(rad(rot)) + along * Math.cos(rad(rot)), d * Math.cos(rad(rot)) + along * Math.sin(rad(rot))];
    if (kind === 'par') {
      const gap = R.pick([7, 10]), slide = R.pick([-3, 0, 3]);
      const [a, b] = shift(gap / 2, slide), [c, d] = shift(-gap / 2, -slide);
      return [seg(a, b, rot, 14), seg(c, d, rot, R.pick([9, 14]))];
    }
    if (kind === 'perp') {
      const t = R.int(0, 1);
      if (t === 0) { const [a, b] = shift(0, R.pick([-5, 0, 5])); return [seg(0, 0, rot, 14), seg(a, b, rot + 90, 12)]; }
      // T shape: the second line ends on the first
      const along = R.pick([-6, 0, 6]);
      return [seg(...shift(-6, 0), rot, 14), [shift(-6, along), shift(11, along)]];
    }
    const turn = R.pick([35, 45, 55, 125, 135, 145]);
    return [seg(0, 0, rot, 14), seg(0, 0, rot + turn, 14)];
  }
  const segDeg = ([a, b], [c, d]) => {
    const u = [b[0] - a[0], b[1] - a[1]], v = [d[0] - c[0], d[1] - c[1]];
    return Math.acos(Math.min(1, Math.abs(u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v)))) * 180 / Math.PI;
  };
  add({
    id: 'Y3_020.line-pairs', topics: ['Y3_020'], level: 1,
    make(R) {
      const KINDS = ['par', 'perp', 'none'], kinds = [0, 1, 2].map(() => R.pick(KINDS));
      if (new Set(kinds).size < 2) return null;
      const pairs = kinds.map(k => linePair(R, k));
      const figs = pairs.map((segs, i) => {
        const all = segs.flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
        const ox = 21 - (Math.min(...xs) + Math.max(...xs)) / 2, oy = 15 - (Math.min(...ys) + Math.max(...ys)) / 2;
        const s = segs.map(([a, b]) => line(a[0] + ox, a[1] + oy, b[0] + ox, b[1] + oy, 'seg')).join('');
        return { fig: svg(42, 30, s), cap: 'ABC'[i] };
      });
      const word = { par: 'parallel', perp: 'perpendicular', none: 'neither' };
      return {
        marks: 1, answer: kinds.map((k, i) => `${'ABC'[i]} ${word[k]}`).join(', '), guide: 'All three rows correct for the mark.',
        check: () => pairs.every((p, i) => { const g = segDeg(p[0], p[1]); return kinds[i] === (g < 0.5 ? 'par' : Math.abs(g - 90) < 0.5 ? 'perp' : 'none') && (kinds[i] !== 'none' || (g > 25 && g < 65)); }),
        body: A => `<p>Are the lines in each picture parallel, perpendicular or neither? Tick <b>one</b> box in each row.</p>${D.row(figs, 8)}${gridTable(['', 'Parallel', 'Perpendicular', 'Neither'], kinds.map((k, i) => ['ABC'[i], ...KINDS.map(c => c === k ? A.red('✓') : '')]), 112)}`,
      };
    },
  });

  const hexPts = (a, b) => [[0, 0], [a, 0], [a + b, b * 1.2], [a, 2 * b * 1.2], [0, 2 * b * 1.2], [-b, b * 1.2]];
  const PAIR_SHAPES = [
    { pts: [[0, 0], [5, 0], [5, 3], [0, 3]], k: 2 },
    { pts: [[0, 0], [4, 0], [4, 4], [0, 4]], k: 2 },
    { pts: [[0, 0], [4.5, 0], [6.5, 3], [2, 3]], k: 2 },
    { pts: [[0, 0], [5, 0], [5, 2], [3, 4], [0, 4]], k: 2 },
    { pts: [[1.5, 0], [4.5, 0], [6, 3.2], [0, 3.2]], k: 1 },
    { pts: [[0, 0], [3, 0], [6, 3.5], [0, 3.5]], k: 1 },
    { pts: [[0, 1.8], [2.5, 0], [5, 1.8], [5, 4.5], [0, 4.5]], k: 1 },
    { pts: D.regular(6, 3, 0), k: 3 },
    { pts: D.regular(6, 3, 30), k: 3 },
    { pts: hexPts(3.5, 1.7), k: 3 },
  ];
  add({
    id: 'Y3_020.count-pairs', topics: ['Y3_020'], level: 2,
    make(R) {
      const sh = R.pick(PAIR_SHAPES);
      const pts = place(sh.pts, 15 * R.int(0, 23), 8.5, R.chance(0.5));
      if (heightOf(pts) > 54 || widthOf(pts) > 100) return null;
      const n = pts.length, k = sh.k;
      return {
        marks: 1, answer: String(k),
        check: () => {
          const dirs = pts.map((p, i) => { const q = pts[(i + 1) % n]; return (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI + 360) % 180; });
          let c = 0;
          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
            let g = Math.abs(dirs[i] - dirs[j]); g = Math.min(g, 180 - g);
            if (g < 0.01) c++; else if (g < 12) return false;
          }
          return c === k;
        },
        body: A => `<p>Look at this shape.</p>${polyFig(pts, { pad: 3 })}<p>How many <b>pairs</b> of parallel sides does it have?</p>${A.box(k, { unit: 'pairs' })}`,
      };
    },
  });

  /* ================= Statistics ================= */

  // pictogram with whole and half circles, styled in place so a half circle prints as a half
  function picto(rows, per, A) {
    const icon = (half, ans) => {
      const fill = ans ? 'fill:rgba(208,2,27,.5);stroke:#d0021b;stroke-width:.3' : 'fill:#555;stroke:#555;stroke-width:.25';
      const shape = half
        ? `<path d="M3.5,0.5 A3,3 0 0 1 3.5,6.5 Z" style="${fill}"/><circle cx="3.5" cy="3.5" r="3" style="fill:none;stroke:${ans ? '#d0021b' : '#555'};stroke-width:.3;stroke-dasharray:.7 .5"/>`
        : `<circle cx="3.5" cy="3.5" r="3" style="${fill}"/>`;
      return `<svg viewBox="0 0 7 7" style="width:7mm;height:7mm">${shape}</svg>`;
    };
    const body = rows.map(([label, value, ans]) => {
      const whole = Math.floor(value / per);
      const pics = ans && !A.show ? '' : idxs(whole).map(() => icon(false, ans)).join('') + (value % per ? icon(true, ans) : '');
      return `<tr><th>${label}</th><td class="pics">${pics}</td></tr>`;
    }).join('');
    return `<table class="picto" style="margin-top:0">${body}</table><div class="key">Key: ${icon(false)} = ${per} pupils</div>`;
  }

  const SETS = [
    { what: 'the favourite fruit of some pupils', head: 'Fruit', cats: ['Apple', 'Banana', 'Pear', 'Grapes'] },
    { what: 'the favourite sport of some pupils', head: 'Sport', cats: ['Football', 'Netball', 'Tennis', 'Swimming'] },
    { what: 'how some pupils travel to school', head: 'Travel', cats: ['Walk', 'Car', 'Bus', 'Bike'] },
    { what: 'the favourite colour of some pupils', head: 'Colour', cats: ['Red', 'Blue', 'Green', 'Yellow'] },
    { what: 'the clubs some pupils go to', head: 'Club', cats: ['Art', 'Chess', 'Dance', 'Choir'] },
  ];

  add({
    id: 'Y3_NC_13.draw-pictogram', topics: ['Y3_NC_13'], level: 2,
    make(R) {
      const S = R.pick(SETS), per = R.pick([2, 4, 10]), half = per / 2;
      const ks = R.ints(4, 2, 11), vals = ks.map(k => k * half);
      const miss = R.sample([0, 1, 2, 3], 2).sort();
      // one missing row needs a half symbol, and one shown row too, so pupils see what half looks like
      if (!miss.some(i => ks[i] % 2) || ![0, 1, 2, 3].some(i => !miss.includes(i) && ks[i] % 2)) return null;
      const sym = v => { const w = Math.floor(v / per), h = v % per ? 1 : 0; return (w ? F.pl(w, 'whole circle') : '') + (h ? `${w ? ' and ' : ''}1 half circle` : ''); };
      return {
        marks: 1, answer: miss.map(i => `${S.cats[i]}: ${sym(vals[i])}`).join('; '), guide: 'Both rows correct for the mark. Circles need not be neat.',
        check: () => miss.every(i => (Math.floor(vals[i] / per) + (vals[i] % per) / per) * per === vals[i] && (vals[i] % per === 0 || vals[i] % per === half)),
        body: A => `<p>The table shows ${S.what}.</p>${A.table([['Pupils', ...vals]], { head: [S.head, ...S.cats] })}<p>Use the table to complete the pictogram.</p>${picto(S.cats.map((c, i) => [c, vals[i], miss.includes(i)]), per, A)}`,
      };
    },
  });

  add({
    id: 'Y3_NC_13.wrong-bar', topics: ['Y3_NC_13'], level: 2,
    make(R) {
      const S = R.pick(SETS), step = R.pick([2, 5, 10]), vals = R.ints(4, 1, 9).map(k => k * step);
      const w = R.int(0, 3), off = R.pick([-2, -1, 1, 2]) * step, shown = vals.slice();
      shown[w] += off;
      if (shown[w] <= 0 || shown[w] > 10 * step || vals.includes(shown[w])) return null;
      const max = Math.ceil((Math.max(...vals, ...shown) + 1) / step) * step, who = R.name();
      return {
        marks: 1, answer: `${S.cats[w]}; it should show ${vals[w]}`, guide: 'Both parts correct for the mark.',
        check: () => { const bad = [0, 1, 2, 3].filter(i => shown[i] !== vals[i]); return bad.length === 1 && bad[0] === w && shown[w] - off === vals[w]; },
        body: A => `<p>${who} draws a bar chart to match the table. <b>One</b> bar is wrong.</p>${D.row([A.table(S.cats.map((c, i) => [c, vals[i]]), { head: [S.head, 'Pupils'] }), D.barChart({ cats: S.cats, vals: shown, step, max, ylab: 'Number of pupils', width: 94, height: 42 }, A)], 4)}<div class="sent" style="margin:2mm 0 0">The bar for&nbsp;${A.line(S.cats[w], 34)}&nbsp;is wrong. It should show&nbsp;${A.blank(vals[w], 16)}</div>`,
      };
    },
  });

  add({
    id: 'Y3_NC_14.true-false', topics: ['Y3_NC_14'], level: 2,
    make(R) {
      const S = R.pick(SETS), step = R.pick([2, 5, 10]), ks = R.ints(4, 1, 7);
      const vals = ks.map(k => k * step), C = S.cats;
      const order = R.shuffle([0, 1, 2, 3]), [a, b, c, d] = order;
      // 'chose apple', 'walk', 'go to Art club'; `second` is the shorter form used after "than", "or" and "as"
      const chose = (i, second) => S.head === 'Travel'
        ? { Walk: 'walk', Car: 'travel by car', Bus: 'travel by bus', Bike: 'travel by bike' }[C[i]]
        : S.head === 'Club' ? `${second ? 'to' : 'go to'} ${C[i]} club` : `${second ? '' : 'chose '}${C[i].toLowerCase()}`;
      const truth = [R.chance(0.5), R.chance(0.5), R.chance(0.5)];
      if (truth.every(t => t === truth[0])) return null;
      // 1: how many more
      const hi = vals[a] > vals[b] ? a : b, lo = hi === a ? b : a, diff = vals[hi] - vals[lo];
      const n1 = truth[0] ? diff : diff + (diff > step ? R.pick([-1, 1]) : 1) * step;
      // 2: altogether
      const sum = vals[c] + vals[d], n2 = truth[1] ? sum : sum + R.pick([-1, 1]) * step;
      // 3: twice as many
      const pairs = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j && (truth[2] ? vals[i] === 2 * vals[j] : vals[i] > vals[j] && vals[i] !== 2 * vals[j])) pairs.push([i, j]);
      if (!pairs.length) return null;
      const [x, y] = R.pick(pairs);
      const rows = [
        [`${n1} more pupils ${chose(hi)} than ${chose(lo, true)}.`, truth[0]],
        [`Altogether, ${n2} pupils ${chose(c)} or ${chose(d, true)}.`, truth[1]],
        [`Twice as many pupils ${chose(x)} as ${chose(y, true)}.`, truth[2]],
      ];
      const perm = R.shuffle([0, 1, 2]), list = perm.map(i => rows[i]);
      return {
        marks: 1, answer: list.map(r => r[1] ? 'True' : 'False').join(', '), guide: 'All three correct for the mark.',
        check: () => (vals[lo] + n1 === vals[hi]) === truth[0] && (n2 - vals[c] === vals[d]) === truth[1] && (ks[x] / ks[y] === 2) === truth[2],
        body: A => `<p>This bar chart shows ${S.what}.${S.head === 'Club' ? ' Each pupil goes to one club.' : ''} Tick <b>True</b> or <b>False</b> for each sentence.</p>${D.barChart({ cats: C, vals, step, max: Math.max(...vals) + step, ylab: 'Number of pupils', width: 110, height: 28 }, A)}${gridTable(['', 'True', 'False'], list.map(([t, v]) => [`<div style="text-align:left">${t}</div>`, v ? A.red('✓') : '', v ? '' : A.red('✓')]), 142).replace(/height:6.5mm/g, 'height:6mm')}`,
      };
    },
  });

  add({
    id: 'Y3_NC_14.missing-row', topics: ['Y3_NC_14'], level: 3,
    make(R) {
      const S = R.pick(SETS), per = R.pick([2, 4, 10]), half = per / 2;
      const ks = R.ints(4, 2, 10), vals = ks.map(k => k * half), m = R.int(0, 3);
      const shown = [0, 1, 2, 3].filter(i => i !== m);
      if (!shown.some(i => ks[i] % 2)) return null;
      const part = shown.reduce((s, i) => s + vals[i], 0), total = part + vals[m], ans = vals[m];
      const name = S.cats[m];
      const ask = S.head === 'Travel'
        ? { Walk: 'walk to school', Car: 'travel by car', Bus: 'travel by bus', Bike: 'travel by bike' }[name]
        : S.head === 'Club' ? `go to ${name} club` : `chose ${name.toLowerCase()}`;
      const each = S.head === 'Travel' ? 'Each pupil travels in one way.' : S.head === 'Club' ? 'Each pupil goes to one club.' : 'Each pupil chose one.';
      return {
        marks: 2, method: true, answer: String(ans),
        guide: `Award 1 mark for a correct method with one slip: add the three rows (${part}), then subtract from ${total}.`,
        check: () => shown.reduce((s, i) => s - vals[i], total) === ans && ans > 0,
        body: A => `<p>This pictogram shows ${S.what}. ${each} The row for <b>${name}</b> is missing.</p><p>There are <b>${total}</b> pupils altogether. How many pupils ${ask}?</p>${side(picto(S.cats.map((c, i) => [c, vals[i], i === m]), per, A), A.work(`${shown.map(i => vals[i]).join(' + ')} = ${part}<br>${total} ${F.minus} ${part} = ${ans}`, 34) + A.box(ans))}`,
      };
    },
  });

  /* ================= Y3_NC_15 3D shapes ================= */

  const NAMES = { cube: 'cube', cuboid: 'cuboid', sqpyramid: 'square-based pyramid', tripyramid: 'triangle-based pyramid', triprism: 'triangular prism', cylinder: 'cylinder', cone: 'cone', sphere: 'sphere' };
  // the flat faces of each solid: ['r', width, height] rectangle, ['t', base, height] triangle, ['c', radius]
  const eq = s => ['t', s, Math.round(s * Math.sqrt(3) / 2 * 100) / 100];
  const FACES = {
    cube: () => Array(6).fill(['r', 14, 14]),
    cuboid: () => [['r', 24, 16], ['r', 24, 16], ['r', 24, 10], ['r', 24, 10], ['r', 16, 10], ['r', 16, 10]],
    sqpyramid: () => [['r', 17, 17], ...Array(4).fill(['t', 17, 20])],
    tripyramid: () => Array(4).fill(eq(21)),
    triprism: () => [eq(17), eq(17), ...Array(3).fill(['r', 17, 27])],
    cylinder: () => [['c', 11], ['c', 11]],
    cone: () => [['c', 11]],
  };
  function faceRow(list) {
    const gap = 4, H = Math.max(...list.map(f => f[0] === 'c' ? 2 * f[1] : f[2])) + 2;
    let x = 1, s = '';
    for (const f of list) {
      const w = f[0] === 'c' ? 2 * f[1] : f[1];
      if (f[0] === 'c') s += `<circle cx="${D.r2(x + f[1])}" cy="${D.r2(H / 2)}" r="${f[1]}" class="shape"/>`;
      else if (f[0] === 'r') s += D.box(x, (H - f[2]) / 2, w, f[2], 'shape');
      else s += poly([[x, (H + f[2]) / 2], [x + w, (H + f[2]) / 2], [x + w / 2, (H - f[2]) / 2]], 'shape');
      x += w + gap;
    }
    return svg(x - gap + 1, H, s);
  }
  add({
    id: 'Y3_NC_15.faces', topics: ['Y3_NC_15'], level: 2,
    make(R) {
      const k = R.pick(Object.keys(FACES)), list = R.shuffle(FACES[k]());
      const ban = k === 'cube' ? ['cuboid'] : k === 'cuboid' ? ['cube'] : [];
      const others = R.sample(Object.keys(NAMES).filter(x => x !== k && !ban.includes(x)), 3);
      const opts = R.shuffle([k, ...others]), idx = opts.indexOf(k), who = R.name(), one = list.length === 1;
      // faces counted by kind, worked out from the picture alone
      const sig = f => [f.filter(x => x[0] === 'c').length, f.filter(x => x[0] === 't').length, f.filter(x => x[0] === 'r').length, f.filter(x => x[0] === 'r' && x[1] === x[2]).length].join(',');
      return {
        marks: 1, answer: NAMES[k],
        check: () => opts.filter(o => FACES[o] && sig(FACES[o]()) === sig(list)).join() === k,
        body: A => `<p>${who} draws around ${one ? 'the only flat face' : 'every flat face'} of a 3D shape.</p><p>${one ? 'This is the shape that is drawn.' : 'Here are all the shapes that are drawn.'}</p>${faceRow(list)}<p>Which 3D shape did ${who} use? Tick <b>one</b>.</p>${A.tick(opts.map(o => NAMES[o]), idx)}`,
      };
    },
  });

  // square-based pyramid with the back corner of the base behind: all three edges to it are dashed
  function sqPyramid(size) {
    const w = size, h = size * 0.9, d = size * 0.3, apex = [2 + w / 2 + d / 2, 2];
    const b = [[2, 2 + h], [2 + w, 2 + h], [2 + w + d, 2 + h - d], [2 + d, 2 + h - d]];
    return svg(w + d + 4, h + 4, line(...b[0], ...b[1]) + line(...b[1], ...b[2]) + line(...b[2], ...b[3], 'hidden') + line(...b[3], ...b[0], 'hidden')
      + line(...apex, ...b[0]) + line(...apex, ...b[1]) + line(...apex, ...b[2]) + line(...apex, ...b[3], 'hidden'));
  }
  // a solid picture, turned, in a fixed square frame so turned pictures do not overlap
  const frame = (k, size, deg, box) => `<div style="width:${box}mm;height:${box}mm;display:flex;align-items:center;justify-content:center;margin:0 auto"><div style="transform:rotate(${deg}deg);flex:none">${k === 'sqpyramid' ? sqPyramid(size) : D.solid(k, size)}</div></div>`;
  const SORTS = [
    { head: ['Has a curved surface', 'Has only flat faces'], yes: ['cylinder', 'cone', 'sphere'], no: ['cube', 'cuboid', 'sqpyramid', 'tripyramid', 'triprism'] },
    { head: ['Has at least one triangle face', 'Has no triangle faces'], yes: ['sqpyramid', 'tripyramid', 'triprism'], no: ['cube', 'cuboid', 'cylinder', 'cone', 'sphere'] },
    { head: ['Has at least one circle face', 'Has no circle faces'], yes: ['cylinder', 'cone'], no: ['cube', 'cuboid', 'sqpyramid', 'tripyramid', 'triprism', 'sphere'] },
  ];
  const HAS = { cube: [0, 0, 0], cuboid: [0, 0, 0], sqpyramid: [0, 4, 0], tripyramid: [0, 4, 0], triprism: [0, 2, 0], cylinder: [1, 0, 2], cone: [1, 0, 1], sphere: [1, 0, 0] };  // curved, triangle faces, circle faces
  add({
    id: 'Y3_NC_15.sort', topics: ['Y3_NC_15'], level: 2,
    make(R) {
      const t = R.int(0, 2), S = SORTS[t], ny = R.int(2, 3);
      if (ny > S.yes.length) return null;
      const list = R.shuffle([...R.sample(S.yes, ny).map(k => [k, true]), ...R.sample(S.no, 5 - ny).map(k => [k, false])])
        .map(([k, y]) => ({ k, y, deg: k === 'sphere' ? 0 : R.pick([0, 90, 180, 270]) }));
      const col = y => list.map((o, i) => o.y === y ? 'ABCDE'[i] : null).filter(Boolean);
      return {
        marks: 1, answer: `${S.head[0]}: ${andList(col(true))}. ${S.head[1]}: ${andList(col(false))}.`,
        guide: 'All five letters in the correct columns for the mark.',
        check: () => list.every(o => (HAS[o.k][t] > 0) === o.y) && col(true).length + col(false).length === 5,
        body: A => `<p>Here are some 3D shapes.</p>${D.row(list.map((o, i) => ({ fig: frame(o.k, 19, o.deg, 29), cap: 'ABCDE'[i] })), 0)}<p>Write each letter in the correct column of the table.</p><table class="qt" style="width:130mm"><tr><th>${S.head[0]}</th><th>${S.head[1]}</th></tr><tr><td style="height:14mm;width:50%">${A.red(col(true).join(', '))}</td><td style="width:50%">${A.red(col(false).join(', '))}</td></tr></table>`,
      };
    },
  });

  add({
    id: 'Y3_NC_15.turned', topics: ['Y3_NC_15'], level: 2,
    make(R) {
      const k = R.pick(['cone', 'cylinder', 'sqpyramid', 'triprism', 'cuboid']), yes = R.chance(0.45), who = R.name();
      const deg = k === 'cylinder' ? R.pick([90, 270]) : k === 'cuboid' ? R.pick([90, 270, 180]) : R.pick([90, 180, 270]);
      const where = deg === 180 ? 'its point is at the bottom' : 'its point is at the side';
      let claim, reason;
      if (k === 'cone') {
        claim = yes ? `This shape is a cone, even though ${where}.` : `This shape is not a cone because ${where}.`;
        reason = 'It has 1 circle face, a curved surface and a point. Turning a shape does not change its name.';
      } else if (k === 'cylinder') {
        claim = yes ? 'This shape is a cylinder, even though it is lying down.' : 'This shape is not a cylinder because it is lying down.';
        reason = 'It has 2 circle faces joined by a curved surface. Turning a shape does not change its name.';
      } else if (k === 'sqpyramid') {
        claim = yes ? `This shape is a pyramid, even though ${where}.` : `This shape is not a pyramid because ${where}.`;
        reason = 'It has a square base and 4 triangle faces that meet at a point. Turning a shape does not change its name.';
      } else if (k === 'triprism') {
        claim = yes ? 'This shape is a prism.' : 'This shape is a pyramid because it has triangle faces.';
        reason = yes ? 'It has 2 matching triangle ends joined by rectangle faces.' : 'It is a prism: it has 2 triangle ends joined by rectangles. The faces do not meet at one point.';
      } else {
        claim = yes ? 'This shape is a cuboid.' : 'This shape is a cube because it has 6 faces.';
        reason = yes ? 'It has 6 rectangle faces.' : 'It is a cuboid. A cube also has 6 faces, but all its faces are squares and these are not.';
      }
      return {
        marks: 1, answer: yes ? 'Yes' : 'No',
        guide: `Award the mark for "${yes ? 'yes' : 'no'}" with a correct reason, for example: ${reason}`,
        check: () => {
          // what the sentence says the shape is (or is not), compared with what was drawn
          const is = { cone: ['cone'], cylinder: ['cylinder'], sqpyramid: ['pyramid'], triprism: ['prism'], cuboid: ['cuboid'] }[k];
          const m = claim.match(/is (not )?a (cone|cylinder|pyramid|prism|cuboid|cube)/);
          return !!m && yes === (m[1] ? !is.includes(m[2]) : is.includes(m[2]));
        },
        body: A => `${frame(k, k === 'cuboid' ? 28 : 30, deg, 42)}<p>${who} says, "${claim}"</p><p>Is ${who} correct? Explain how you know.</p>${A.explain(`${yes ? 'Yes' : 'No'}. ${reason}`, 2)}`,
      };
    },
  });

  /* ================= Y3_NC_16 angles; horizontal and vertical ================= */

  const CORNER_SHAPES = [
    [[0, 0], [5, 0], [2.8, 3], [0, 3]],
    [[0, 0], [4, 0], [6, 3.5], [0, 3.5]],
    [[0, 0], [2.5, 0], [4.5, 1.6], [6, 5], [0, 5]],
    [[0, 0], [6, 0], [3, 3.2], [0, 4.5]],
  ];
  add({
    id: 'Y3_NC_16.corners', topics: ['Y3_NC_16'], level: 2,
    make(R) {
      const pts = place(R.pick(CORNER_SHAPES), 15 * R.int(0, 23), 7.3, R.chance(0.5));
      if (!clearAngles(pts) || heightOf(pts) > 40 || widthOf(pts) > 70) return null;
      const n = pts.length, L = 'ABCDE'.slice(0, n).split('');
      const kind = i => { const a = cornerAngle(pts, i); return isRight(a) ? 1 : a < 90 ? 0 : 2; };
      const cols = [0, 1, 2].map(c => L.filter((_, i) => kind(i) === c));
      const head = ['Less than a right angle', 'Right angle', 'Greater than a right angle'];
      return {
        marks: 2, method: true,
        answer: head.map((h, c) => `${h}: ${andList(cols[c])}`).join('. '),
        guide: `Award 2 marks for all ${n} letters in the correct columns. Award 1 mark if just one letter is wrong or missing.`,
        check: () => {
          // second way: compare the longest side of each corner triangle with Pythagoras
          return pts.every((v, i) => {
            const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], q = (s, t) => (s[0] - t[0]) ** 2 + (s[1] - t[1]) ** 2;
            const d = q(a, b) - q(a, v) - q(b, v), c = Math.abs(d) < 1e-6 ? 1 : d < 0 ? 0 : 2;
            return cols[c].includes(L[i]);
          }) && cols.every(c => c.length);
        },
        body: A => `<p>Write the letter of each corner of this shape in the correct column.</p>${polyFig(pts, { labels: L, pad: 6 }, A)}${gridTable(head.map(h => `<span style="font-size:9.5pt">${h}</span>`), [cols.map(c => A.red(c.join(', ')) || '&nbsp;')], 148).replace(/<td style="height:6.5mm/g, '<td style="width:33.3%;height:11mm')}`,
      };
    },
  });

  add({
    id: 'Y3_NC_16.clock-claim', topics: ['Y3_NC_16'], level: 2,
    make(R) {
      const h = R.pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]), claim = R.pick(['less', 'greater']), who = R.name();
      const turn = Math.min(h, 12 - h) * 30, truth = turn < 90 ? 'less' : turn > 90 ? 'greater' : 'right';
      const yes = truth === claim;
      const reason = truth === 'right' ? 'The angle is exactly a right angle (a quarter turn).'
        : truth === 'less' ? 'The angle is smaller than a quarter turn, so it is less than a right angle.'
          : 'The angle is bigger than a quarter turn, so it is greater than a right angle.';
      return {
        marks: 1, answer: yes ? 'Yes' : 'No',
        guide: `Award the mark for "${yes ? 'yes' : 'no'}" with a correct reason, for example: ${reason} A right angle drawn on the clock as a comparison is enough.`,
        check: () => { const m = Math.min(h, 12 - h); return yes === (claim === 'less' ? m < 3 : m > 3); },
        body: A => `<p>This clock shows ${h} o'clock.</p>${D.clock({ h, m: 0, size: 38 })}<p>${who} says, "The smaller angle between the hands is <b>${claim}</b> than a right angle."</p><p>Is ${who} correct? Explain how you know.</p>${A.explain(`${yes ? 'Yes' : 'No'}. ${reason}`, 2)}`,
      };
    },
  });

  add({
    id: 'Y3_NC_16.draw-lines', topics: ['Y3_NC_16'], level: 1,
    make(R) {
      const cols = 11, rows = 7;
      const [x1, x2] = R.ints(2, 1, cols - 1), [y1, y2] = R.ints(2, 1, rows - 1);
      if (Math.abs(x1 - x2) < 3 || Math.abs(y1 - y2) < 2) return null;
      const hp = [x1, y1], vp = [x2, y2], hFirst = R.chance(0.5), [m, n] = R.pick([['P', 'Q'], ['A', 'B'], ['M', 'N'], ['X', 'Y']]);
      const hName = hFirst ? m : n, vName = hFirst ? n : m;
      const H = { a: [0, hp[1]], b: [cols, hp[1]], ans: true }, V = { a: [vp[0], 0], b: [vp[0], rows], ans: true };
      const task = [`Draw a <b>horizontal</b> line through point ${hName}.`, `Draw a <b>vertical</b> line through point ${vName}.`];
      if (!hFirst) task.reverse();
      return {
        marks: 1, answer: `Horizontal line through ${hName} and vertical line through ${vName}`,
        guide: 'Both lines correct for the mark. Lines may be any length but must pass through the point.',
        check: () => H.a[1] === H.b[1] && H.a[1] === hp[1] && V.a[0] === V.b[0] && V.a[0] === vp[0],
        body: A => `<p>${task[0]}</p><p>${task[1]}</p>${D.grid({ cols, rows, cell: 7.5, segs: [H, V], pts: [{ x: hp[0], y: hp[1], label: hName }, { x: vp[0], y: vp[1], label: vName }] }, A)}`,
      };
    },
  });
})();
