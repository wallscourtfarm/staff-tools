/* The 7 picture gaps found by checking the real KS2 reasoning papers (Testbase tags only, no questions copied),
 * built 28.11.26: magic squares and number triangles, map with scale and compass points, views of cube models,
 * growing patterns, balance puzzles, overlapping strips, dice after turning. See src/GENERATORS.md.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const { svg, txt, line, poly, r2 } = D;

  /* ---------- magic squares ---------- */
  const LOSHU = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function magic(R, a, d) {
    let g = LOSHU.map(r => r.slice());
    for (let k = R.int(0, 3); k > 0; k--) g = g[0].map((_, i) => g.map(r => r[i]).reverse());   // rotate
    if (R.chance(0.5)) g = g.map(r => r.slice().reverse());
    return g.flat().map(x => a + d * (x - 1));
  }
  // can a pupil fill every blank one line at a time?
  function solvable(blank) {
    const b = new Set(blank);
    for (let changed = true; changed && b.size;) {
      changed = false;
      for (const L of LINES) { const m = L.filter(i => b.has(i)); if (m.length === 1) { b.delete(m[0]); changed = true; } }
    }
    return b.size === 0;
  }
  const magicGen = (id, topic, level, aR, dR, scale, dp) => add({
    id, topics: [topic], level,
    make(R) {
      const a = R.int(...aR), d = R.int(...dR), cells = magic(R, a, d), S = cells[0] + cells[1] + cells[2];
      let blank;
      for (let t = 0; t < 50; t++) { blank = R.sample([...Array(9).keys()], R.int(4, 5)); if (solvable(blank)) break; blank = null; }
      if (!blank) return null;
      const show = x => F.n(x / scale, dp);
      return {
        marks: 1, answer: blank.sort((x, y) => x - y).map(i => show(cells[i])).join(', '), guide: 'All the missing numbers needed.',
        check: () => LINES.every(L => L.reduce((s, i) => s + cells[i], 0) === S),
        body: A => `<p>In this magic square, every row, column and diagonal adds up to the same total.</p><p>Write the missing numbers.</p>${A.table([0, 1, 2].map(r => [0, 1, 2].map(c => { const i = r * 3 + c; return blank.includes(i) ? { a: show(cells[i]) } : show(cells[i]); })), { cls: 'magic' })}`,
      };
    },
  });
  magicGen('Y3_012.magic-square', 'Y3_012', 2, [3, 30], [2, 9], 1, undefined);
  magicGen('Y5_NC_13.magic-square', 'Y5_NC_13', 2, [1, 15], [1, 6], 10, 1);

  /* number triangle: three circles at the corners, three on the sides; each side adds to S */
  function numTri(vals, A, blankIdx) {
    const P = [[45, 6], [83, 70], [7, 70], [64, 38], [45, 70], [26, 38]];   // corners 0,1,2; sides 0-1, 1-2, 2-0
    let s = poly([P[0], P[1], P[2]], 'trio');
    P.forEach((p, i) => {
      s += `<circle cx="${p[0]}" cy="${p[1]}" r="6.2" class="bx"/>`;
      if (!blankIdx.includes(i)) s += txt(p[0], p[1] + 1.6, F.n(vals[i]), { size: 4.6 });
      else if (A.show) s += txt(p[0], p[1] + 1.6, F.n(vals[i]), { size: 4.6, bold: true, cls: 'ans' });
    });
    return svg(90, 78, s);
  }
  add({
    id: 'Y3_008.number-triangle', topics: ['Y3_008'], level: 2,
    make(R) {
      const c = R.ints(3, 3, 19), S = R.int(Math.max(...c) + 12, 40);
      const sides = [S - c[0] - c[1], S - c[1] - c[2], S - c[2] - c[0]];
      if (sides.some(x => x <= 0)) return null;
      const vals = [...c, ...sides];
      return {
        marks: 1, answer: sides.join(', '),
        check: () => vals[0] + vals[3] + vals[1] === S && vals[1] + vals[4] + vals[2] === S && vals[2] + vals[5] + vals[0] === S,
        body: A => `<p>The three numbers along each side of the triangle add up to <b>${S}</b>.</p><p>Write the missing numbers.</p>${numTri(vals, A, [3, 4, 5])}`,
      };
    },
  });

  /* ---------- map with compass points and a scale ---------- */
  const PLACES = ['School', 'Park', 'Shop', 'Farm', 'Church', 'Pond', 'Library', 'Café', 'Castle', 'Bridge'];
  // squared map with places and compass: {cols, rows, cell, places, scale, path, ansPath (path drawn on the mark scheme)}
  function mapSvg(o, A) {
    const c = o.cell || 9, cols = o.cols, rows = o.rows, W = cols * c, H = rows * c, ox = 4, oy = 4;
    let s = `<rect x="${ox}" y="${oy}" width="${W}" height="${H}" class="mapbg"/>`;
    for (let i = 0; i <= cols; i++) s += line(ox + i * c, oy, ox + i * c, oy + H, 'gl');
    for (let j = 0; j <= rows; j++) s += line(ox, oy + j * c, ox + W, oy + j * c, 'gl');
    const at = (x, y) => [ox + (x + 0.5) * c, oy + (rows - y - 0.5) * c];   // grid squares, y up
    if (o.path) s += `<polyline points="${o.path.map(p => { const q = [ox + p[0] * c, oy + (rows - p[1]) * c]; return r2(q[0]) + ',' + r2(q[1]); }).join(' ')}" class="route"/>`;
    if (o.ansPath && A && A.show) s += `<polyline points="${o.ansPath.map(p => { const q = at(...p); return r2(q[0]) + ',' + r2(q[1]); }).join(' ')}" class="ansl"/>`;
    for (const pl of o.places) { const q = at(pl.x, pl.y); s += `<rect x="${r2(q[0] - 2.2)}" y="${r2(q[1] - 2.2)}" width="4.4" height="4.4" class="mapp"/>` + txt(q[0], q[1] + 6.2, pl.name, { size: 2.9, bold: true }); }
    // compass
    const cx = ox + W + 13, cy = oy + 14;
    s += line(cx, cy - 9, cx, cy + 9, 'arm') + line(cx - 9, cy, cx + 9, cy, 'arm') + poly([[cx, cy - 10], [cx - 1.8, cy - 6], [cx + 1.8, cy - 6]], 'fillk');
    s += txt(cx, cy - 11.5, 'N', { size: 3.6, bold: true }) + txt(cx, cy + 14, 'S', { size: 3.6, bold: true }) + txt(cx + 12.5, cy + 1.3, 'E', { size: 3.6, bold: true }) + txt(cx - 12.5, cy + 1.3, 'W', { size: 3.6, bold: true });
    if (o.scale) s += line(ox, oy + H + 6, ox + c, oy + H + 6, 'arm') + line(ox, oy + H + 4.5, ox, oy + H + 7.5, 'arm') + line(ox + c, oy + H + 4.5, ox + c, oy + H + 7.5, 'arm') + txt(ox + c + 2, oy + H + 7.2, `1 square = ${o.scale}`, { size: 3.2, anchor: 'start' });
    return svg(W + 34, H + (o.scale ? 14 : 8), s);
  }
  const DIRS = [['north', 0, 1], ['south', 0, -1], ['east', 1, 0], ['west', -1, 0]];
  add({
    id: 'Y2_NC_19.map-directions', topics: ['Y2_NC_19'], level: 2,
    make(R) {
      const cols = 9, rows = 6, names = R.sample(PLACES, 6), spots = [];
      while (spots.length < 6) { const p = [R.int(0, cols - 1), R.int(0, rows - 1)]; if (!spots.some(q => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 2)) spots.push(p); }
      const places = names.map((n, i) => ({ name: n, x: spots[i][0], y: spots[i][1] }));
      const s0 = places[0], t = places[R.int(1, 5)], dx = t.x - s0.x, dy = t.y - s0.y;
      if (!dx || !dy) return null;
      const ew = dx > 0 ? 'east' : 'west', ns = dy > 0 ? 'north' : 'south';
      const occupied = (x, y) => places.find(p => p.x === x && p.y === y);
      if (occupied(s0.x + dx, s0.y) || occupied(s0.x, s0.y + dy)) return null;
      return {
        marks: 1, answer: t.name,
        check: () => s0.x + dx === t.x && s0.y + dy === t.y,
        body: A => `<p>Start at the <b>${s0.name}</b>.</p><p>Go <b>${Math.abs(dx)} ${Math.abs(dx) === 1 ? 'square' : 'squares'} ${ew}</b>, then <b>${Math.abs(dy)} ${Math.abs(dy) === 1 ? 'square' : 'squares'} ${ns}</b>.</p>${mapSvg({ cols, rows, places, ansPath: [[s0.x, s0.y], [s0.x + dx, s0.y], [t.x, t.y]] }, A)}<p>Where are you now?</p>${A.line(t.name, 50)}`,
      };
    },
  });
  add({
    id: 'Y6_010.map-scale', topics: ['Y6_010', 'Y6_NC_08'], level: 3,
    make(R) {
      const cols = 10, rows = 6, per = R.pick([[500, 'm', 'metres'], [250, 'm', 'metres'], [2, 'km', 'kilometres'], [5, 'km', 'kilometres']]);
      // a route along grid lines from one place to another
      const a = [R.int(0, 2), R.int(0, 5)], legs = R.int(2, 3);
      const path = [[a[0], a[1]]]; let x = a[0], y = a[1], len = 0, horiz = true;
      for (let k = 0; k < legs; k++) {
        if (horiz) { const nx = R.int(Math.min(x + 2, cols), cols); len += nx - x; x = nx; }
        else { const ny = y > 2 ? R.int(0, y - 2) : R.int(y + 2, rows); len += Math.abs(ny - y); y = ny; }
        path.push([x, y]); horiz = !horiz;
      }
      if (len < 5 || x > cols || y > rows) return null;
      const total = len * per[0], unit = per[1];
      const ans = unit === 'm' && total >= 1000 ? `${F.n(total / 1000)} km` : `${F.n(total)} ${unit}`;
      const places = [{ name: 'Start', x: Math.min(a[0], cols - 1), y: Math.min(a[1], rows - 1) }];
      return {
        marks: 2, method: true, answer: ans, guide: `Award 1 mark for ${len} squares or a correct method with one error. Accept ${F.n(total)} ${unit}.`,
        check: () => path.slice(1).reduce((s, p, i) => s + Math.abs(p[0] - path[i][0]) + Math.abs(p[1] - path[i][1]), 0) === len,
        body: A => `<p>The thick line on this map shows a cycle route.</p>${mapSvg({ cols, rows, places: [], path, scale: `${F.n(per[0])} ${unit}` }, A)}<p>How long is the cycle route?</p>${A.work(`${len} squares ${F.times} ${F.n(per[0])} ${unit} = ${F.n(total)} ${unit}`, 18)}${A.box(ans, { w: 36 })}`,
      };
    },
  });

  /* ---------- views of a cube model ---------- */
  function viewGrid(h, A, ans) {   // h = column heights left to right, drawn as a front/side view
    const c = 5.5, n = h.length, H = 4;
    let s = '';
    for (let i = 0; i < n; i++) for (let k = 0; k < H; k++) s += `<rect x="${r2(1 + i * c)}" y="${r2(1 + (H - 1 - k) * c)}" width="${c}" height="${c}" class="${k < h[i] ? 'vfill' : 'vgrid'}"/>`;
    return svg(n * c + 2, H * c + 2, s);
  }
  add({
    id: 'Y5_NC_23.views', topics: ['Y5_NC_23', 'Y6_NC_17'], level: 2,
    make(R) {
      const a = R.int(2, 3), b = R.int(2, 3);
      // heights fall towards the front so every cube can be seen
      const h = []; for (let y = 0; y < b; y++) { h[y] = []; for (let x = 0; x < a; x++) h[y][x] = R.int(1, 3); } h[0][0] = 3;
      for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) {
        if (y > 0) h[y][x] = Math.min(h[y][x], h[y - 1][x]);
        if (x > 0) h[y][x] = Math.min(h[y][x], h[y][x - 1]);
      }
      if (Math.max(...h.flat()) < 2 || h.flat().filter(v => v > 1).length < 2) return null;
      const cubes = []; for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) for (let z = 0; z < h[y][x]; z++) cubes.push([x, y, z]);
      const front = [...Array(a).keys()].map(x => Math.max(...h.map(r => r[x])));          // looking at the +y face
      const side = [...Array(b).keys()].map(y => Math.max(...h[y])).reverse();              // looking at the +x face
      const wrong = front.slice(); const k = R.int(0, a - 1); wrong[k] = wrong[k] === 1 ? 2 : wrong[k] - 1;
      const opts0 = [front, side, wrong];
      const keys = opts0.map(o => o.join());
      if (new Set(keys).size < 3) return null;
      const order = R.shuffle([0, 1, 2]), L = ['A', 'B', 'C'];
      const right = order.indexOf(0);
      return {
        marks: 1, answer: L[right],
        check: () => front.every((v, x) => h.some(r => r[x] === v)),
        body: A => `<p>This model is made from cubes.</p>${D.cubes({ cubes, s: 7, arrow: { from: [a / 2, b + 3, 0.5], to: [a / 2, b + 0.4, 0.5], label: 'front' } })}<p>Which drawing shows the model from the <b>front</b>? Circle the letter.</p>${A.pick(order.map((o, i) => ({ fig: viewGrid(opts0[o]), cap: L[i] })), right)}`,
      };
    },
  });

  /* ---------- growing patterns ---------- */
  const PATTERNS = [
    { name: 'squares', f: n => 3 * n + 1, rule: ['3', '1'], unit: 'matchsticks' },
    { name: 'triangles', f: n => 2 * n + 1, rule: ['2', '1'], unit: 'matchsticks' },
    { name: 'border', f: n => 2 * n + 6, rule: ['2', '6'], unit: 'grey tiles' },
  ];
  // matchstick or tile pattern p ({name: squares, triangles, border...} from PATTERNS) at step n
  function patternSvg(p, n) {
    const s0 = 7; let s = '', W, H;
    if (p.name === 'squares') {
      for (let i = 0; i <= n; i++) s += line(2 + i * s0, 2, 2 + i * s0, 2 + s0, 'stick');
      for (let i = 0; i < n; i++) s += line(2 + i * s0, 2, 2 + (i + 1) * s0, 2, 'stick') + line(2 + i * s0, 2 + s0, 2 + (i + 1) * s0, 2 + s0, 'stick');
      W = n * s0 + 4; H = s0 + 4;
    } else if (p.name === 'triangles') {
      const h = s0 * 0.866;
      for (let i = 0; i < n; i++) {
        const x = 2 + i * s0 / 2, up = i % 2 === 0;
        s += up ? line(x, 2 + h, x + s0 / 2, 2, 'stick') + line(x + s0 / 2, 2, x + s0, 2 + h, 'stick') : line(x, 2, x + s0 / 2, 2 + h, 'stick') + line(x + s0 / 2, 2 + h, x + s0, 2, 'stick');
      }
      // bases along the bottom (up triangles) and tops (down triangles)
      for (let i = 0; i < n; i++) { const x = 2 + i * s0 / 2; s += i % 2 === 0 ? line(x, 2 + h, x + s0, 2 + h, 'stick') : line(x, 2, x + s0, 2, 'stick'); }
      W = (n + 1) * s0 / 2 + 4; H = h + 4;
    } else {
      const c = 5;
      for (let i = 0; i < n + 2; i++) for (let j = 0; j < 3; j++) {
        const white = j === 1 && i > 0 && i <= n;
        s += `<rect x="${1 + i * c}" y="${1 + j * c}" width="${c}" height="${c}" class="${white ? 'twhite' : 'tgrey'}"/>`;
      }
      W = (n + 2) * c + 2; H = 3 * c + 2;
    }
    return svg(W, H, s);
  }
  // count the pieces a second way, from the drawing rules
  const countPieces = (p, n) => p.name === 'squares' ? (n + 1) + 2 * n : p.name === 'triangles' ? 2 * n + 1 : (n + 2) * 3 - n;
  add({
    id: 'Y6_NC_10.pattern-term', topics: ['Y6_NC_10'], level: 2,
    make(R) {
      const p = R.pick(PATTERNS), n = R.int(6, 15), ans = p.f(n);
      return {
        marks: 1, answer: F.n(ans),
        check: () => countPieces(p, n) === ans && [1, 2, 3].every(k => countPieces(p, k) === p.f(k)),
        body: A => `<p>Here is a pattern made of ${p.unit}.</p>${D.row([1, 2, 3].map(k => ({ fig: patternSvg(p, k), cap: `Pattern ${k}` })), 10)}<p>How many ${p.unit} are there in <b>pattern ${n}</b>?</p>${A.box(F.n(ans), { unit: p.unit })}`,
      };
    },
  });
  add({
    id: 'Y6_NC_10.pattern-formula', topics: ['Y6_NC_10', 'Y6_NC_11'], level: 3,
    make(R) {
      const p = R.pick(PATTERNS), letter = R.pick(['n', 'p', 'k']);
      return {
        marks: 1, answer: `${p.unit[0] === 'm' ? 'm' : 't'} = ${p.rule[0]}${letter} + ${p.rule[1]}`, guide: `Accept any equivalent, e.g. ${p.rule[0]} ${F.times} ${letter} + ${p.rule[1]}.`,
        check: () => [1, 2, 3, 10].every(k => countPieces(p, k) === +p.rule[0] * k + +p.rule[1]),
        body: A => `<p>Here is a pattern made of ${p.unit}.</p>${D.row([1, 2, 3].map(k => ({ fig: patternSvg(p, k), cap: `Pattern ${k}` })), 10)}<p>Write a formula for the number of ${p.unit} (<b>${p.unit[0] === 'm' ? 'm' : 't'}</b>) in pattern <b>${letter}</b>.</p><div class="sent c">${p.unit[0] === 'm' ? 'm' : 't'} = ${A.blank(`${p.rule[0]}${letter} + ${p.rule[1]}`, 34)}</div>`,
      };
    },
  });

  /* ---------- balance puzzles ---------- */
  // items: [{kind:'big'|'small'|'apple'|'melon'|'mass', label}]
  function item(kind, x, y, label) {
    if (kind === 'big') return `<rect x="${r2(x - 4.5)}" y="${r2(y - 6)}" width="9" height="6" class="brick"/>`;
    if (kind === 'small') return `<rect x="${r2(x - 3)}" y="${r2(y - 4)}" width="6" height="4" class="brick2"/>`;
    if (kind === 'apple') return `<circle cx="${r2(x)}" cy="${r2(y - 3)}" r="3" class="fruit"/>`;
    if (kind === 'melon') return `<ellipse cx="${r2(x)}" cy="${r2(y - 4.5)}" rx="6" ry="4.5" class="fruit2"/>`;
    return poly([[x - 8, y], [x + 8, y], [x + 6, y - 8], [x - 6, y - 8]], 'bx') + txt(x, y - 2.4, label, { size: 3.2, bold: true });
  }
  // balance scale with labelled weights in each pan: left/right are lists of labels
  function balance(left, right) {
    const W = 120, cy = 30;
    let s = poly([[W / 2, cy], [W / 2 - 7, cy + 18], [W / 2 + 7, cy + 18]], 'shape') + line(10, cy, W - 10, cy, 'beam');
    const pan = (x0, items) => {
      let t = line(x0 - 20, cy + 1, x0 + 20, cy + 1, 'arm');
      const per = Math.min(10.5, 40 / Math.max(items.length, 1));
      items.forEach((it, i) => { const x = x0 - (items.length - 1) * per / 2 + i * per; t += item(it.kind, x, cy - 0.3, it.label); });
      return t;
    };
    s += pan(30, left) + pan(W - 30, right);
    return svg(W, cy + 20, s);
  }
  const rep = (n, o) => Array(n).fill(o);
  add({
    id: 'Y5_NC_09.balance-bricks', topics: ['Y5_NC_09'], level: 2,
    make(R) {
      const k = R.int(2, 4), m = R.int(k + 1, 7), sm = R.int(4, 30) * 10;
      if ((m * sm) % k) return null;
      const big = m * sm / k;
      return {
        marks: 1, answer: `${F.n(big)} g`,
        check: () => big * k === sm * m,
        body: A => `<p><b>${k}</b> large bricks balance <b>${m}</b> small bricks.</p>${balance(rep(k, { kind: 'big' }), rep(m, { kind: 'small' }))}<p>One small brick weighs <b>${sm} g</b>. How much does one large brick weigh?</p>${A.box(F.n(big), { unit: 'g' })}`,
      };
    },
  });
  add({
    id: 'Y6_011.balance-two', topics: ['Y6_011'], level: 3,
    make(R) {
      const ap = R.int(8, 30) * 10, me = R.int(40, 150) * 10, n = R.int(2, 3);
      const m1 = n * ap + me, m2 = ap + me;
      if (m1 > 2000) return null;
      const mass = g => g >= 1000 ? `${F.n(g / 1000)} kg` : `${g} g`;
      return {
        marks: 2, answer: `apple ${ap} g, melon ${F.n(me)} g`, guide: 'Award 1 mark for one mass correct.',
        check: () => m1 - m2 === (n - 1) * ap && m2 - ap === me,
        body: A => `<p>Each picture shows a balance.</p>${balance([...rep(n, { kind: 'apple' }), { kind: 'melon' }], [{ kind: 'mass', label: mass(m1) }])}${balance([{ kind: 'apple' }, { kind: 'melon' }], [{ kind: 'mass', label: mass(m2) }])}<p>All the apples weigh the same. Find the mass of one apple and of the melon.</p>${A.boxes([[ap, 'g', 'apple'], [F.n(me), 'g', 'melon']], { w: 22 })}`,
      };
    },
  });

  /* ---------- overlapping strips ---------- */
  function strips(n, Lmm, Omm, labelL, labelO) {
    const sc = Math.min(1, 125 / (n * Lmm - (n - 1) * Omm)), L = Lmm * sc, O = Omm * sc, hh = 6;
    let s = '';
    for (let i = 0; i < n; i++) { const x = 4 + i * (L - O), y = 6 + (i % 2) * 4; s += `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(L)}" height="${hh}" class="strip${i % 2}"/>`; }
    const tot = n * L - (n - 1) * O;
    // label one strip and one overlap
    s += line(4, 3, 4 + L, 3, 'thin') + line(4, 1.8, 4, 4.2, 'thin') + line(4 + L, 1.8, 4 + L, 4.2, 'thin') + txt(4 + L / 2, 2.2, labelL, { size: 3.2 });
    const ox = 4 + L - O;
    s += line(ox, 19, ox + O, 19, 'thin') + txt(ox + O / 2, 23.2, labelO, { size: 3.2 });
    s += line(4, 27, 4 + tot, 27, 'thin') + line(4, 25.8, 4, 28.2, 'thin') + line(4 + tot, 25.8, 4 + tot, 28.2, 'thin') + txt(4 + tot / 2, 31.5, '?', { size: 3.6, bold: true });
    return svg(tot + 8, 33, s);
  }
  add({
    id: 'Y5_NC_06.strips', topics: ['Y5_NC_06', 'Y4_NC_16'], level: 3,
    make(R) {
      const n = R.int(3, 6), L = R.int(15, 45), O = R.int(2, 6), tot = n * L - (n - 1) * O, what = R.pick(['paper strips', 'pieces of card', 'planks of wood']);
      return {
        marks: 2, method: true, answer: `${tot} cm`, guide: `Award 1 mark for ${n * L} cm or ${(n - 1) * O} cm of overlap.`,
        check: () => tot === L + (n - 1) * (L - O),
        body: A => `<p><b>${n}</b> ${what} are joined in a line. Each one is <b>${L} cm</b> long and each overlap is <b>${O} cm</b>.</p>${strips(n, L * 2.2, O * 2.2, `${L} cm`, `${O} cm`)}<p>What is the total length?</p>${A.work(`${n} ${F.times} ${L} = ${n * L}; ${n - 1} overlaps ${F.times} ${O} = ${(n - 1) * O}; ${n * L} ${F.minus} ${(n - 1) * O} = ${tot}`, 22)}${A.box(F.n(tot), { unit: 'cm' })}`,
      };
    },
  });

  /* ---------- dice ---------- */
  const PIPS = { 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .22], [.75, .22], [.25, .5], [.75, .5], [.25, .78], [.75, .78]] };
  // 3D dice showing three faces (pip counts top, left, right); arrow shows a roll direction
  function dice(top, left, right, arrow) {
    const s0 = 22, c = Math.cos(Math.PI / 6) * s0, h = s0 / 2;
    const P = (x, y, z) => [40 + (x - y) * c, 14 + (x + y) * h - z * s0 + s0];
    const face = (o, u, v) => (a, b) => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b];
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
    let s = '';
    const T = [P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)], Rt = [P(1, 0, 1), P(1, 1, 1), P(1, 1, 0), P(1, 0, 0)], Lf = [P(0, 1, 1), P(1, 1, 1), P(1, 1, 0), P(0, 1, 0)];
    s += poly(T, 'ctop') + poly(Rt, 'cright2') + poly(Lf, 'cleft2');
    const pips = (quad, n) => { const f = face(quad[0], sub(quad[1], quad[0]), sub(quad[3], quad[0])); return PIPS[n].map(([a, b]) => { const q = f(a, b); return `<circle cx="${r2(q[0])}" cy="${r2(q[1])}" r="1.7" class="fillk"/>`; }).join(''); };
    s += pips(T, top) + pips(Rt, right) + pips(Lf, left);
    if (arrow) { const a = P(1.3, 0.5, 1.25), b = P(2.0, 0.5, 0.95); s += `<path d="M${r2(a[0])},${r2(a[1])} Q${r2((a[0] + b[0]) / 2 + 3)},${r2(a[1] - 8)} ${r2(b[0])},${r2(b[1])}" class="arm"/>` + poly([[b[0], b[1]], [b[0] - 3, b[1] - 2.2], [b[0] - 0.6, b[1] - 3.6]], 'fillk'); }
    return svg(arrow ? 100 : 82, 62, s);
  }
  const dieFaces = R => {
    const t = R.int(1, 6); let l, r;
    do l = R.int(1, 6); while (l === t || l === 7 - t);
    do r = R.int(1, 6); while ([t, 7 - t, l, 7 - l].includes(r));
    return [t, l, r];
  };
  add({
    id: 'Y5_NC_23.dice-hidden', topics: ['Y5_NC_23'], level: 2,
    make(R) {
      const [t, l, r] = dieFaces(R), hidden = 21 - t - l - r;
      return {
        marks: 1, answer: F.n(hidden),
        check: () => (7 - t) + (7 - l) + (7 - r) === hidden,
        body: A => `<p>On a dice, the numbers on opposite faces add up to <b>7</b>.</p>${dice(t, l, r)}<p>What is the total of the three numbers you <b>cannot</b> see?</p>${A.box(F.n(hidden))}`,
      };
    },
  });
  add({
    id: 'Y6_NC_17.dice-roll', topics: ['Y6_NC_17'], level: 2,
    make(R) {
      const [t, l, r] = dieFaces(R), newTop = 7 - r;
      return {
        marks: 1, answer: F.n(newTop), guide: 'The face opposite the right-hand face comes to the top.',
        check: () => newTop + r === 7 && newTop !== t && newTop !== 7 - t,
        body: A => `<p>On a dice, the numbers on opposite faces add up to <b>7</b>.</p>${dice(t, l, r, true)}<p>The dice is rolled one quarter turn in the direction of the arrow, so the face with <b>${r}</b> ${r === 1 ? 'dot' : 'dots'} ends up at the bottom.</p><p>How many dots are on the top face now?</p>${A.box(F.n(newTop))}`,
      };
    },
  });
  // shared figures (figures/ renderer and other tools): register this file's picture helpers
  RP.FIG = RP.FIG || {};
  Object.assign(RP.FIG, { numTri, mapSvg, viewGrid, patternSvg, balance, strips, dice });
})();
