/* Year 3 Fractions: more question types, so every topic has at least six different formats.
 * See src/GENERATORS.md for the rules. Fractions are kept as whole-number top and bottom [n, d].
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const fr = F.frac;

  /* ---------------- helpers ---------------- */
  const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  const sent = s => `<div class="sent c">${s}</div>`;
  const yesNo = (A, yes) => A.tick(['Yes', 'No'], yes ? 0 : 1);
  const same = (a, b) => a[0] * b[1] === b[0] * a[1];

  // a bar of equal parts; `shaded` on paper and scheme, `ans` shaded only on the scheme
  function bar(o, A) {
    const w = o.width || 96, h = o.height || 11, cw = w / o.parts;
    let s = '';
    for (let i = 0; i < o.parts; i++) {
      const cls = (o.shaded || []).includes(i) ? 'shaded' : ((o.ans || []).includes(i) && A && A.show) ? 'ansf' : 'bx';
      s += D.box(1 + i * cw, 1, cw, h, cls);
    }
    return D.svg(w + 2, h + 2, s);
  }
  // a fraction written inside a drawing, centred on x, with its middle line at y
  const svgFrac = (x, y, n, d) => D.txt(x, y - 1.1, n, { size: 3.6 }) + D.line(x - 2.4, y, x + 2.4, y, 'thin') + D.txt(x, y + 3.8, d, { size: 3.6 });

  const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const PART = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'] };
  const words = ([n, d]) => `${ONES[n]} ${PART[d][n === 1 ? 0 : 1]}`;

  /* =====================================================================
   * Y3_015 read and write fractions of a whole
   * ===================================================================== */
  add({
    id: 'Y3_015.words', topics: ['Y3_015'], level: 1,
    make(R) {
      const d = R.pick([3, 4, 5, 6, 8, 10]), n = R.int(2, d - 1);
      const fs = [[n, d]];
      // a partner with the same top number, one with the same bottom number, and one more
      const sameTop = range(3, 10).filter(x => x !== d && x > n);
      if (!sameTop.length) return null;
      fs.push([n, R.pick(sameTop)]);
      const m = R.intNot(1, d - 1, [n]);
      fs.push([m, d]);
      for (let i = 0; i < 40 && fs.length < 4; i++) {
        const q = R.int(2, 10), p = R.int(1, Math.min(9, q - 1));
        if (!fs.some(f => (f[0] === p && f[1] === q) || same(f, [p, q]))) fs.push([p, q]);
      }
      if (fs.length < 4 || fs.some((f, i) => fs.some((g, j) => i < j && same(f, g)))) return null;
      const left = R.shuffle(fs), right = R.shuffle(fs);
      const pairs = left.map((f, i) => [i, right.indexOf(f)]);
      return {
        marks: 1, answer: left.map(f => `${words(f)} = ${f[0]}/${f[1]}`).join('; '), guide: 'All four lines correct for the mark.',
        check: () => pairs.every(([i, j]) => {
          const [num, part] = words(left[i]).split(' ');
          const den = +Object.keys(PART).find(k => PART[k].includes(part));
          return ONES.indexOf(num) === right[j][0] && den === right[j][1];
        }) && new Set(pairs.map(p => p[1])).size === 4,
        body: A => `<p>Draw a line to match each fraction in words to the fraction in numbers.</p>${A.match(left.map(words), right.map(f => fr(...f)), pairs)}`,
      };
    },
  });

  add({
    id: 'Y3_015.which-shapes', topics: ['Y3_015'], level: 2,
    make(R) {
      const [n, d] = R.pick([[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5], [4, 5], [1, 6], [5, 6], [3, 8], [5, 8]]);
      const c = 9;
      // a strip or grid of equal squares; `on` lists the shaded squares
      const gridShape = (rows, cols, on) => {
        let s = '', k = 0;
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++, k++) s += D.box(1 + x * c, 1 + y * c, c, c, on.includes(k) ? 'shaded' : 'bx');
        return D.svg(cols * c + 2, rows * c + 2, s);
      };
      // tall strips for 3 and 5 parts, so four shapes fit across the page
      const layout = k => ({ 4: [2, 2], 6: [3, 2], 8: [4, 2], 9: [3, 3], 10: [5, 2], 12: [4, 3] }[k] || (k <= 3 ? [k, 1] : k === 5 ? [5, 1] : null));
      const equal = (total, k) => {
        const L = layout(total);
        return L ? { fig: gridShape(L[0], L[1], R.sample(range(0, total - 1), k)), v: [k, total], eq: true } : null;
      };
      const good1 = { fig: D.fractionCircle({ parts: d, shaded: n, r: 13 }), v: [n, d], eq: true };
      const good2 = equal(d, n);
      // wrong 1: the right number of parts, but the parts are not the same size
      const ws = range(1, d).map(() => R.pick([1, 2, 4]));
      const tot = ws.reduce((a, b) => a + b, 0), on = R.sample(range(0, d - 1), n);
      const part = on.reduce((a, i) => a + ws[i], 0);
      if (Math.max(...ws) / Math.min(...ws) < 2 || Math.abs(part / tot - n / d) < 0.1) return null;
      let s = '', y = 1;
      ws.forEach((w, i) => { const h = 44 * w / tot; s += D.box(1, y, 18, h, on.includes(i) ? 'shaded' : 'bx'); y += h; });
      const uneven = { fig: D.svg(20, 46, s), v: [part, tot], eq: false };
      // wrong 2: the unshaded part is the fraction, or the numbers are used as shaded and unshaded
      const others = [];
      if (2 * n !== d) others.push(equal(d, d - n));
      if (layout(n + d) && n + d !== 7) others.push(equal(n + d, n));
      const pool = others.filter(Boolean);
      if (!good2 || !pool.length) return null;
      const shapes = R.shuffle([good1, good2, uneven, R.pick(pool)]);
      const right = shapes.map((x, i) => (x === good1 || x === good2) ? i : -1).filter(i => i >= 0);
      return {
        marks: 1, answer: right.map(i => ['first', 'second', 'third', 'fourth'][i]).join(' and ') + ' shapes', guide: 'Both correct shapes ticked and no others.',
        check: () => shapes.every((x, i) => (x.eq && x.v[0] * d === n * x.v[1]) === right.includes(i)) && right.length === 2,
        body: A => `<p>Tick the <b>two</b> shapes that have ${fr(n, d)} shaded.</p><div style="display:flex;justify-content:space-around;align-items:flex-end;margin-top:2mm">${shapes.map((x, i) => `<div style="display:flex;flex-direction:column;align-items:center;gap:3mm">${x.fig}<span class="tb">${A.show && right.includes(i) ? '<span class="av">✓</span>' : ''}</span></div>`).join('')}</div>`,
      };
    },
  });

  add({
    id: 'Y3_015.the-rest', topics: ['Y3_015'], level: 2,
    make(R) {
      const d = R.int(6, 10), a = R.int(1, d - 3), b = R.int(1, d - a - 2), rest = d - a - b, who = R.name();
      if (a < 2 && b < 2) return null;
      const [thing, bit, bits, c1, c2, c3, verb] = R.pick([
        ['scarf', 'stripe', 'stripes', 'red', 'blue', 'white', 'is'],
        ['flag', 'stripe', 'stripes', 'green', 'yellow', 'red', 'is'],
        ['quilt', 'square', 'squares', 'blue', 'pink', 'white', 'is'],
        ['garden', 'part', 'parts', 'grass', 'flowers', 'vegetables', 'has'],
      ]);
      const garden = thing === 'garden';
      const s = (k, c) => `${k} ${k === 1 ? bit : bits} ${garden ? (k === 1 ? 'has' : 'have') : (k === 1 ? 'is' : 'are')} ${c}.`;
      return {
        marks: 1, answer: fr(rest, d), guide: 'Accept an equivalent fraction.',
        check: () => rest > 1 && range(1, d).filter(i => i > a + b).length === rest,
        body: A => `<p>${who}&rsquo;s ${thing} has ${d} equal ${bits}.</p><p>${s(a, c1)} ${s(b, c2)}<br>The rest ${garden ? 'have' : 'are'} ${c3}.</p><p>What fraction of the ${thing} ${verb} ${c3}?</p>${A.box(fr(rest, d), { w: 20 })}`,
      };
    },
  });

  /* =====================================================================
   * Y3_016 unit fractions of amounts
   * ===================================================================== */
  add({
    id: 'Y3_016.shade-set', topics: ['Y3_016'], level: 1,
    make(R) {
      const d = R.pick([2, 3, 4, 5, 6, 8]), k = R.int(2, 6), n = d * k;
      if (n < 12 || n > 32) return null;
      const cols = R.pick([6, 7, 8, 9, 10].filter(c => c <= n));
      const thing = R.pick(['counters', 'circles', 'beads', 'buttons']);
      const fig = A => {
        let s = '';
        for (let i = 0; i < n; i++) s += `<circle cx="${5 + (i % cols) * 9}" cy="${5 + Math.floor(i / cols) * 9}" r="3.3" class="${A.show && i < k ? 'ansf' : 'cnt'}"/>`;
        return D.svg(cols * 9 + 1, Math.ceil(n / cols) * 9 + 1, s);
      };
      return {
        marks: 1, answer: `Any ${k} ${thing} shaded`, guide: `Any ${k} of the ${n} ${thing}.`,
        check: () => k * d === n && n % d === 0,
        body: A => `<p>Shade ${fr(1, d)} of these ${thing}.</p>${fig(A)}`,
      };
    },
  });

  /* =====================================================================
   * Y3_017 fractions on a number line
   * ===================================================================== */
  const ends = v => (v === 0 ? '0' : v === 1 ? '1' : '');
  add({
    id: 'Y3_017.letters', topics: ['Y3_017'], level: 2,
    make(R) {
      const d = R.pick([5, 6, 8, 10]), a = R.int(1, d - 1);
      const b = R.intNot(1, d - 1, [a]);
      const extra = R.sample(range(1, d - 1).filter(k => k !== a && k !== b), 2);
      const pts = [a, b, ...extra].sort((x, y) => x - y), L = ['A', 'B', 'C', 'D'];
      const ask = [a, b];
      const la = ask.map(k => L[pts.indexOf(k)]);
      return {
        marks: 1, answer: la.join(' and '), guide: 'Both letters needed, in this order.',
        check: () => ask.every((k, i) => pts[L.indexOf(la[i])] === k) && new Set(pts).size === 4,
        body: A => `<p>Four arrows point to this number line.</p>${D.numberLine({ width: 148, min: 0, max: 1, minor: 1 / d, major: 1, labels: 'ends', fmt: ends, marks: pts.map((k, i) => ({ v: k / d, text: L[i] })) }, A)}<p>Which letter points to each fraction?</p>${sent(ask.map((k, i) => `${fr(k, d)}&nbsp; is at ${A.blank(la[i], 12)}`).join('<span style="display:inline-block;width:14mm"></span>'))}`,
      };
    },
  });

  add({
    id: 'Y3_017.tick-line', topics: ['Y3_017'], level: 2,
    make(R) {
      const d = R.pick([4, 5, 6, 8]), n = R.int(1, d - 1);
      const good = [n, d];
      const wrongs = [];
      if (2 * n !== d) wrongs.push([d - n, d]);
      if (n + 1 < d) wrongs.push([n + 1, d]);
      if (n - 1 > 0) wrongs.push([n - 1, d]);
      wrongs.push([n, d + R.pick([1, 2])]);
      const pickW = R.sample(wrongs, 2);
      if (pickW.some(w => same(w, good)) || same(pickW[0], pickW[1])) return null;
      const lines = R.shuffle([good, ...pickW]), idx = lines.indexOf(good);
      const fig = A => {
        let s = '';
        const x0 = 8, L = 108;
        lines.forEach(([k, q], i) => {
          const y = 11 + i * 19;
          s += D.line(x0 - 2, y, x0 + L + 2, y, 'nl');
          for (let t = 0; t <= q; t++) { const x = x0 + t * L / q, big = t === 0 || t === q; s += D.line(x, y - (big ? 2.8 : 2), x, y + (big ? 2.8 : 2)); }
          s += D.txt(x0, y + 7, '0', { size: 3.6 }) + D.txt(x0 + L, y + 7, '1', { size: 3.6 });
          const ax = x0 + k * L / q;
          s += D.line(ax, y - 9, ax, y - 1.2) + D.poly([[ax, y - 0.8], [ax - 1.4, y - 3.6], [ax + 1.4, y - 3.6]], 'fillk');
          s += D.box(130, y - 4, 8, 8);
          if (A.show && i === idx) s += D.txt(134, y + 2, '✓', { size: 6.5, cls: 'ans', bold: true });
        });
        return D.svg(142, 58, s);
      };
      return {
        marks: 1, answer: `The ${['top', 'middle', 'bottom'][idx]} number line`,
        check: () => lines.filter(([k, q]) => k * d === n * q).length === 1 && lines[idx][0] / lines[idx][1] === n / d,
        body: A => `<p>Tick the number line where the arrow points to ${fr(n, d)}.</p>${fig(A)}`,
      };
    },
  });

  add({
    id: 'Y3_017.mistake', topics: ['Y3_017'], level: 2,
    make(R) {
      const d = R.pick([4, 5, 6, 8, 10]), n = R.int(1, d - 2), who = R.name(), kind = R.int(0, 2);
      const claim = kind === 0 ? [n, d - 1] : kind === 1 ? [n + 1, d + 1] : [n, d];
      const right = kind === 2;
      if (!right && same(claim, [n, d])) return null;
      const why = right
        ? `Yes. The line is split into ${d} equal parts and the arrow is ${F.pl(n, 'part')} along from 0.`
        : `No. The line is split into ${d} equal parts and the arrow is ${F.pl(n, 'part')} along, so it points to ${n}/${d}.`;
      return {
        marks: 1, answer: right ? 'Yes, with a reason' : `No: it is ${fr(n, d)}`,
        guide: right ? `The mark needs "yes" and a reason about ${d} equal parts.` : `The mark needs "no" and a reason: ${n}/${d}, or an explanation that the equal parts must be counted, not the marks.`,
        check: () => (claim[0] / claim[1] === n / d) === right,
        body: A => `<p>${who} says the arrow points to ${fr(...claim)}.</p>${D.numberLine({ width: 140, min: 0, max: 1, minor: 1 / d, major: 1, labels: 'ends', fmt: ends, marks: [{ v: n / d }] }, A)}<p>Is ${who} correct? Explain how you know.</p>${yesNo(A, right)}${A.explain(why, 2)}`,
      };
    },
  });

  /* =====================================================================
   * Y3_018 add and subtract fractions with the same denominator
   * ===================================================================== */
  add({
    id: 'Y3_018.picture', topics: ['Y3_018'], level: 1,
    make(R) {
      const d = R.int(5, 10), s = R.int(3, d - 1), b = R.int(1, s - 1), left = s - b;
      const w = 110, cw = w / d;
      let g = '';
      for (let i = 0; i < d; i++) g += D.box(1 + i * cw, 1, cw, 14, i < s ? 'vfill' : 'bx');
      for (let i = s - b; i < s; i++) g += D.line(1 + i * cw + 1.5, 2.5, 1 + (i + 1) * cw - 1.5, 13.5, 'cross') + D.line(1 + i * cw + 1.5, 13.5, 1 + (i + 1) * cw - 1.5, 2.5, 'cross');
      const fig = D.svg(w + 2, 16, g);
      return {
        marks: 1, answer: `${fr(s, d)} ${F.minus} ${fr(b, d)} = ${fr(left, d)}`, guide: 'All three numbers needed for the mark.',
        check: () => range(0, d - 1).filter(i => i < s && i < s - b).length === left && left + b === s,
        body: A => `<p>Some parts of this bar are shaded. Then some shaded parts are crossed out.</p>${fig}<p>Complete the subtraction the picture shows.</p>${sent(`${fr(A.blank(s, 9), d)} &nbsp;${F.minus}&nbsp; ${fr(A.blank(b, 9), d)} &nbsp;=&nbsp; ${fr(A.blank(left, 9), d)}`)}`,
      };
    },
  });

  add({
    id: 'Y3_018.pair', topics: ['Y3_018'], level: 2,
    make(R) {
      const d = R.int(7, 12), whole = R.chance(0.4), T = whole ? d : R.int(5, d - 1);
      const a = R.int(1, Math.floor((T - 1) / 2)), b = T - a;
      const rest = R.sample(range(1, d - 1).filter(x => x !== a && x !== b), 3);
      const shown = R.shuffle([a, b, ...rest]);
      let count = 0;
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (shown[i] + shown[j] === T) count++;
      if (count !== 1) return null;
      const right = [shown.indexOf(a), shown.indexOf(b)].sort();
      return {
        marks: 1, answer: right.map(i => fr(shown[i], d)).join(' and '), guide: 'Both circled and no others.',
        check: () => shown[right[0]] === T - shown[right[1]] && shown.filter(x => shown.includes(T - x) && T - x !== x).length === 2,
        body: A => `<p>Circle the <b>two</b> fractions that add together to make ${whole ? '<b>1 whole</b>' : fr(T, d)}.</p>${A.circle(shown.map(x => fr(x, d)), right)}`,
      };
    },
  });

  /* =====================================================================
   * Y3_NC_04 tenths
   * ===================================================================== */
  add({
    id: 'Y3_NC_04.share', topics: ['Y3_NC_04'], level: 2,
    make(R) {
      const k = R.int(2, 9), [one, many] = R.pick([['pizza', 'pizzas'], ['flapjack', 'flapjacks'], ['cake', 'cakes'], ['pancake', 'pancakes'], ['sandwich', 'sandwiches']]);
      return {
        marks: 1, answer: fr(k, 10), guide: `Accept an equivalent fraction.`,
        check: () => Math.abs((k / 10) * 10 - k) < 1e-9 && k < 10,
        body: A => `<p>10 children share ${k} ${many} equally.</p><p>What fraction of a ${one} does each child get?</p>${A.box(fr(k, 10), { w: 20 })}`,
      };
    },
  });

  add({
    id: 'Y3_NC_04.true-false', topics: ['Y3_NC_04'], level: 2,
    make(R) {
      const k = R.int(2, 9), x = R.int(2, 8), m = R.int(1, 4);
      const wrongTotal = R.pick([5, 9, 100]);
      // each family gives [statement, check worked a different way]
      const fam = [
        yes => [`${yes ? 10 : wrongTotal} tenths make 1 whole.`, () => ((yes ? 10 : wrongTotal) / 10 === 1) === yes],
        yes => [`${k} ${F.div} 10 = ${yes ? fr(k, 10) : fr(10, k)}`, () => ((yes ? k / 10 : 10 / k) * 10 === k) === yes],
        yes => [`When you count up in tenths, ${fr(x + 1, 10)} comes just ${yes ? 'after' : 'before'} ${fr(x, 10)}.`, () => (yes ? x + 1 > x : x + 1 < x) === yes],
        yes => [`${F.pl(m, 'tenth')} less than 1 whole is ${fr(yes ? 10 - m : 9 - m, 10)}.`, () => ((yes ? 10 - m : 9 - m) + m === 10) === yes],
        yes => [`When 1 whole is cut into 10 equal parts, each part is one ${yes ? 'tenth' : 'half'}.`, () => ((yes ? 10 : 2) === 10) === yes],
      ];
      const picks = R.sample(fam, 3), truth = picks.map(() => R.chance(0.5));
      if (truth.every(t => t) || truth.every(t => !t)) return null;
      const st = picks.map((f, i) => f(truth[i]));
      return {
        marks: 1, answer: 'From the top: ' + truth.map(t => t ? 'True' : 'False').join(', '), guide: 'All three rows correct for the mark.',
        check: () => st.every(s => s[1]()),
        body: A => `<p>Tick <b>True</b> or <b>False</b> for each sentence.</p>${A.table(st.map((s, i) => [s[0], truth[i] ? { a: '✓' } : '', truth[i] ? '' : { a: '✓' }]), { head: ['', 'True', 'False'] })}`,
      };
    },
  });

  add({
    id: 'Y3_NC_04.more-less', topics: ['Y3_NC_04'], level: 2,
    make(R) {
      const mids = R.ints(3, 2, 8);
      const given = R.shuffle([0, 1, 2]);                    // which column is printed in each row
      const rows = mids.map((m, i) => [m - 1, m, m + 1].map((v, c) => (c === given[i] ? fr(v, 10) : { a: fr(v, 10) })));
      const text = mids.map(m => `${m - 1}/10, ${m}/10, ${m + 1}/10`).join('; ');
      return {
        marks: 2, answer: `Rows from the top: ${text}`, guide: '2 marks for all six missing fractions; 1 mark for four or five correct.',
        check: () => mids.every(m => m - 1 >= 1 && m + 1 <= 9 && (m + 1) - (m - 1) === 2),
        body: A => `<p>Complete the table.</p>${A.table(rows, { head: ['One tenth less', 'Fraction', 'One tenth more'] })}`,
      };
    },
  });

  /* =====================================================================
   * Y3_NC_05 equivalent fractions
   * ===================================================================== */
  const WALLS = [[2, 4, 8], [3, 6, 12], [2, 5, 10], [2, 3, 6], [2, 6, 12]];
  add({
    id: 'Y3_NC_05.wall', topics: ['Y3_NC_05'], level: 1,
    make(R) {
      const rows = R.pick(WALLS), W = 144, H = 11.5;
      const all = [];
      for (const b of rows) for (const e of rows) if (e !== b) for (let a = 1; a < b; a++) if ((a * e) % b === 0) all.push([a, b, a * e / b, e]);
      const first = R.pick(all);
      const rest = all.filter(q => !same([q[0], q[1]], [first[0], first[1]]));
      if (!rest.length) return null;
      const qs = [first, R.pick(rest)];
      let s = D.box(1, 1, W, H) + D.txt(1 + W / 2, 1 + H / 2 + 1.4, '1 whole', { size: 3.8 });
      rows.forEach((d, r) => {
        const y = 1 + (r + 1) * H;
        for (let i = 0; i < d; i++) s += D.box(1 + i * W / d, y, W / d, H) + svgFrac(1 + (i + 0.5) * W / d, y + H / 2, 1, d);
      });
      const fig = D.svg(W + 2, 4 * H + 2, s);
      return {
        marks: 1, answer: qs.map(([a, b, c, e]) => `${fr(a, b)} = ${fr(c, e)}`).join(' and '), guide: 'Both needed for the mark.',
        check: () => qs.every(([a, b, c, e]) => rows.includes(b) && rows.includes(e) && Math.abs(a / b - c / e) < 1e-9),
        body: A => `<p>Use the fraction wall to write the missing numbers.</p>${fig}${sent(qs.map(([a, b, c, e]) => `${fr(a, b)} = ${fr(A.blank(c, 9), e)}`).join('<span style="display:inline-block;width:20mm"></span>'))}`,
      };
    },
  });

  add({
    id: 'Y3_NC_05.claim', topics: ['Y3_NC_05'], level: 2,
    make(R) {
      const right = R.chance(0.45), who = R.name();
      const [p, q] = right
        ? R.pick([[[1, 2], [3, 6]], [[1, 2], [4, 8]], [[2, 3], [4, 6]], [[1, 4], [2, 8]], [[3, 4], [6, 8]], [[1, 3], [3, 9]], [[2, 5], [4, 10]], [[1, 5], [2, 10]], [[3, 5], [6, 10]], [[1, 2], [5, 10]]])
        : R.pick([[[1, 2], [2, 3]], [[2, 3], [3, 4]], [[1, 3], [2, 4]], [[3, 4], [5, 6]], [[1, 4], [3, 6]], [[1, 2], [3, 5]], [[3, 4], [4, 5]], [[1, 3], [3, 5]], [[1, 4], [2, 5]], [[1, 2], [5, 8]]]);
      const bigger = q[0] / q[1] > p[0] / p[1] ? q : p, smaller = bigger === q ? p : q;
      const why = right
        ? `Yes. On bars of the same size, the shaded parts for ${p[0]}/${p[1]} and ${q[0]}/${q[1]} are the same length.`
        : `No. On bars of the same size, the shaded part for ${bigger[0]}/${bigger[1]} is longer than for ${smaller[0]}/${smaller[1]}.`;
      const bars = A => [p, q].map(([n, d]) => bar({ parts: d, ans: range(0, n - 1), height: 10 }, A)).join('');
      return {
        marks: 1, answer: right ? 'Yes, with a reason' : 'No, with a reason', guide: 'The mark needs the right choice and a reason. Correctly shaded bars with a matching choice are enough.',
        check: () => same(p, q) === right,
        body: A => `<p>${who} says, &lsquo;${fr(...p)} is equal to ${fr(...q)}.&rsquo;</p><p>Is ${who} correct? Use the bars to explain how you know.</p>${bars(A)}${yesNo(A, right)}${A.explain(why, 2)}`,
      };
    },
  });

  add({
    id: 'Y3_NC_05.match', topics: ['Y3_NC_05'], level: 2,
    make(R) {
      const vals = R.sample([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6]], 4);
      const used = vals.slice(0, 3), spare = vals[3];
      const shown = used.map(([n, d]) => { const k = R.int(2, Math.floor(12 / d)); return [n * k, d * k]; });
      const right = R.shuffle(vals);
      const pairs = used.map((v, i) => [i, right.indexOf(v)]);
      const figs = shown.map(([n, d]) => bar({ parts: d, shaded: range(0, n - 1), width: 48, height: 7.5 }));
      return {
        marks: 1, answer: shown.map((s, i) => `${fr(...s)} shaded = ${fr(...used[i])}`).join('; '),
        guide: `All three lines correct for the mark. ${spare[0]}/${spare[1]} is not used.`,
        check: () => shown.every((s, i) => right.filter(r => same(r, s)).length === 1 && same(right[pairs[i][1]], s)),
        body: A => `<p>Draw a line from each bar to the fraction that is equal to the shaded part.</p><p>You will not use one of the fractions.</p>${A.match(figs, right.map(f => fr(...f)), pairs)}`,
      };
    },
  });

  /* =====================================================================
   * Y3_NC_06 compare and order fractions
   * ===================================================================== */
  add({
    id: 'Y3_NC_06.circle-all', topics: ['Y3_NC_06'], level: 2,
    make(R) {
      const unit = R.chance(0.5), greater = R.chance(0.5);
      let target, opts;
      if (unit) {
        const t = R.int(4, 8);
        target = [1, t];
        opts = R.sample(range(2, 12).filter(x => x !== t), 5).map(x => [1, x]);
      } else {
        const d = R.int(7, 12), t = R.int(3, d - 3);
        target = [t, d];
        opts = R.sample(range(1, d - 1).filter(x => x !== t), 5).map(x => [x, d]);
      }
      const val = f => f[0] / f[1];
      const right = opts.map((o, i) => (greater ? val(o) > val(target) : val(o) < val(target)) ? i : -1).filter(i => i >= 0);
      if (right.length < 2 || right.length > 3) return null;
      return {
        marks: 1, answer: right.map(i => fr(...opts[i])).join(', '), guide: 'All of these circled and no others.',
        check: () => opts.every((o, i) => { const diff = o[0] * target[1] - target[0] * o[1]; return (greater ? diff > 0 : diff < 0) === right.includes(i); }),
        body: A => `<p>Circle <b>all</b> the fractions that are <b>${greater ? 'greater' : 'less'}</b> than ${fr(...target)}.</p>${A.circle(opts.map(o => fr(...o)), right)}`,
      };
    },
  });

  add({
    id: 'Y3_NC_06.who', topics: ['Y3_NC_06'], level: 2,
    make(R) {
      const names = R.names(3);
      let fs;
      if (R.chance(0.6)) fs = R.ints(3, 2, 10).map(d => [1, d]);
      else { const d = R.int(5, 10); fs = R.ints(3, 1, d - 1).map(n => [n, d]); }
      const [intro, verb, label] = R.pick([
        ['Three children each had a bottle of water. The bottles were the same size.', 'drank', 'Fraction drunk'],
        ['Three children each had a pizza. The pizzas were the same size.', 'ate', 'Fraction eaten'],
        ['Three children each had a fence to paint. The fences were the same size.', 'painted', 'Fraction painted'],
        ['Three children each had a copy of the same book.', 'read', 'Fraction read'],
      ]);
      const vals = fs.map(f => f[0] / f[1]);
      const most = vals.indexOf(Math.max(...vals)), least = vals.indexOf(Math.min(...vals));
      return {
        marks: 1, answer: `Most: ${names[most]}. Least: ${names[least]}.`, guide: 'Both names needed for the mark.',
        check: () => fs.every((f, i) => i === most || fs[most][0] * f[1] > f[0] * fs[most][1]) && fs.every((f, i) => i === least || fs[least][0] * f[1] < f[0] * fs[least][1]),
        body: A => `<p>${intro}</p>${A.table([[label, ...fs.map(f => fr(...f))]], { head: ['Name', ...names], rowHead: true })}<p>Who ${verb} the <b>most</b>?</p>${A.line(names[most], 50)}<p style="margin-top:3mm">Who ${verb} the <b>least</b>?</p>${A.line(names[least], 50)}`,
      };
    },
  });

  add({
    id: 'Y3_NC_06.between', topics: ['Y3_NC_06'], level: 2,
    make(R) {
      const unit = R.chance(0.5);
      let low, high, ok, frBox;
      if (unit) {
        const a = R.int(2, 8), b = a + R.int(2, 4);      // 1/b < 1/box < 1/a
        low = [1, b]; high = [1, a]; ok = range(a + 1, b - 1);
        frBox = x => [1, x];
      } else {
        const d = R.int(5, 12), a = R.int(1, d - 3), b = Math.min(d - 1, a + R.int(2, 4));
        low = [a, d]; high = [b, d]; ok = range(a + 1, b - 1);
        frBox = x => [x, d];
      }
      if (!ok.length) return null;
      const ex = ok[0];
      const list = ok.length > 1 ? ok.slice(0, -1).join(', ') + ' or ' + ok[ok.length - 1] : String(ok[0]);
      const shownBox = A => unit ? fr(1, A.blank(ex, 10)) : fr(A.blank(ex, 10), low[1]);
      return {
        marks: 1, answer: list,
        guide: ok.length > 1 ? 'Any one of these numbers is correct.' : '',
        check: () => {
          const hits = range(1, 20).filter(x => { const f = frBox(x); return f[0] * low[1] > low[0] * f[1] && f[0] * high[1] < high[0] * f[1]; });
          return hits.join() === ok.join();
        },
        body: A => `<p>Write a number in the box to complete the fraction.</p><p>The fraction must be <b>greater</b> than ${fr(...low)} but <b>less</b> than ${fr(...high)}.</p>${sent(shownBox(A))}`,
      };
    },
  });
})();
