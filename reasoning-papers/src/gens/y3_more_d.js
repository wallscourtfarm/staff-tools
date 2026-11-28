/* More Year 3 question types so every topic has at least six different ones: Addition and Subtraction,
 * Multiplication and Division, Measures, Money and Time. See src/GENERATORS.md for the rules.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const { svg, txt, line, box, r2 } = D;
  const T = F.times, V = F.div, M = F.minus;
  const range = n => [...Array(n).keys()];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const sent = s => `<div class="sent c">${s}</div>`;
  const gap = '&emsp;&emsp;';
  const pad2 = m => String(m).padStart(2, '0');
  const count = (s, re) => (s.match(re) || []).length;

  /* ======================= Y3_011: complements to 100 ======================= */
  add({
    id: 'Y3_011.match', topics: ['Y3_011'], level: 1,
    make(R) {
      // two of the answers are exactly 10 apart, the usual slip
      const a = R.int(21, 79), b = a + R.pick([-10, 10]);
      const left = R.shuffle([a, b, ...R.ints(2, 11, 89)]);
      const right = R.shuffle(left.map(v => 100 - v));
      const all = left.concat(right);
      if (new Set(all).size < 8 || all.some(v => v % 10 === 0)) return null;
      const pairs = left.map((v, i) => [i, right.indexOf(100 - v)]);
      return {
        marks: 1, answer: left.map(v => `${v} and ${100 - v}`).join(', '), guide: 'All four lines correct for the mark.',
        check: () => pairs.every(([i, j]) => left[i] + right[j] === 100) && left.every(v => right.filter(w => v + w === 100).length === 1),
        body: A => `<p>Draw lines to match the pairs of numbers that add to make <b>100</b>.</p>${A.match(left, right, pairs)}`,
      };
    },
  });
  add({
    id: 'Y3_011.number-line', topics: ['Y3_011'], level: 1,
    make(R) {
      const a = R.int(11, 78); if (a % 10 === 0) return null;
      const t = Math.ceil(a / 10) * 10, j1 = t - a, j2 = 100 - t;
      if (j2 < 20) return null;
      const x0 = 14, x1 = 58, x2 = 136, y = 27;
      const fig = A => {
        let s = line(6, y, 144, y, 'nl');
        [[x0, a], [x1, t], [x2, 100]].forEach(([x, v]) => { s += line(x, y - 2.5, x, y + 2.5) + txt(x, y + 7.5, v, { size: 4.2 }); });
        [[x0, x1, j1], [x1, x2, j2]].forEach(([p, q, j]) => {
          const mx = (p + q) / 2;
          s += `<path d="M${p},${y - 3} Q${mx},${y - 25} ${q},${y - 3}"/>`;
          s += `<polyline points="${q - 3.4},${y - 5.2} ${q},${y - 3} ${r2(q - 0.4)},${y - 7}"/>`;
          s += txt(mx - 10, 8.6, '+', { size: 4.6 }) + box(mx - 7, 2.5, 14, 8.5);
          if (A.show) s += txt(mx, 8.4, j, { size: 4.4, cls: 'ans', bold: true });
        });
        return svg(150, 37, s);
      };
      return {
        marks: 1, answer: `+${j1}, +${j2}; ${a} + ${j1 + j2} = 100`, guide: 'All three boxes correct for the mark.',
        check: () => a + j1 === t && t % 10 === 0 && t + j2 === 100 && a + (100 - a) === 100 && j1 + j2 === 100 - a,
        body: A => `<p>Use the number line to find what you add to ${a} to make 100.</p><p>Write the missing numbers.</p>${fig(A)}${sent(`${a} + ${A.blank(j1 + j2, 18)} = 100`)}`,
      };
    },
  });
  add({
    id: 'Y3_011.two-step', topics: ['Y3_011'], level: 3,
    make(R) {
      const a = R.int(21, 58), left = R.int(12, 39), ans = 100 - a - left, who = R.name();
      if (ans < 11 || a % 10 === 0 || ans === a || ans === left) return null;
      const c = R.pick([
        { s: `A book has <b>100</b> pages.</p><p>${who} reads <b>${a}</b> pages on Monday and some more pages on Tuesday.</p><p>Now there are <b>${left}</b> pages left to read.</p><p>How many pages did ${who} read on Tuesday?`, u: 'pages' },
        { s: `A tub has <b>100</b> straws in it.</p><p>Class 1 takes <b>${a}</b> straws. Then Class 2 takes some straws.</p><p>Now there are <b>${left}</b> straws left in the tub.</p><p>How many straws did Class 2 take?`, u: 'straws' },
        { s: `A ribbon is <b>100 cm</b> long.</p><p>${who} cuts off <b>${a} cm</b>. Later ${who} cuts off another piece.</p><p>Now there is <b>${left} cm</b> of ribbon left.</p><p>How long was the second piece?`, u: 'cm' },
        { s: `${who} has <b>100</b> stickers.</p><p>${who} gives <b>${a}</b> stickers to a friend and uses some on a poster.</p><p>Now ${who} has <b>${left}</b> stickers left.</p><p>How many stickers went on the poster?`, u: 'stickers' },
      ]);
      return {
        marks: 2, method: true, answer: `${ans} ${c.u}`,
        guide: `Award 1 mark for a correct method with one slip, e.g. 100 ${M} ${a} = ${100 - a}, then ${100 - a} ${M} ${left}.`,
        check: () => a + ans + left === 100,
        body: A => `<p>${c.s}</p>${A.work(`100 ${M} ${a} = ${100 - a}<br>${100 - a} ${M} ${left} = ${ans}`, 26)}${A.box(ans, { unit: c.u })}`,
      };
    },
  });

  /* ======================= Y3_013: inverses, part-whole, any order ======================= */
  add({
    id: 'Y3_013.fact-family', topics: ['Y3_013'], level: 2,
    make(R) {
      const p = R.int(130, 560), q = R.int(120, 430), W = p + q;
      if (W > 999 || Math.abs(p - q) < 20) return null;
      return {
        marks: 2, answer: `${p} + ${q} = ${W}, ${q} + ${p} = ${W}, ${W} ${M} ${p} = ${q}, ${W} ${M} ${q} = ${p}`,
        guide: 'Award 2 marks for all four correct number sentences. Award 1 mark for two or three correct. The two additions may be in either order, and so may the two subtractions.',
        check: () => W - p === q && W - q === p && q + p === W,
        body: A => {
          const s = (x, op, y, z) => `<span style="white-space:nowrap">${A.blank(x, 15)}&nbsp;${op}&nbsp;${A.blank(y, 15)}&nbsp;=&nbsp;${A.blank(z, 15)}</span>`;
          return `<p>Use the bar model to write <b>two additions</b> and <b>two subtractions</b>.</p>${D.barModel({ whole: W, parts: [p, q], widths: [p, q], width: 130 })}${sent(s(p, '+', q, W) + gap + s(q, '+', p, W))}${sent(s(W, M, p, q) + gap + s(W, M, q, p))}`;
        },
      };
    },
  });
  add({
    id: 'Y3_013.machine', topics: ['Y3_013'], level: 2,
    make(R) {
      const plus = R.chance(0.55), who = R.name(), b = R.int(115, 385);
      const n = plus ? R.int(140, 590) : R.int(b + 120, 960);
      const out = plus ? n + b : n - b;
      if (out > 999 || b % 10 === 0 || n % 10 === 0) return null;
      const calc = plus ? `${out} ${M} ${b}` : `${out} + ${b}`;
      const fig = A => {
        const y = 4, h = 13;
        let s = box(8, y, 30, h) + txt(23, y + 8.5, A.show ? `<tspan class="ans" font-weight="bold">${n}</tspan>` : '?', { size: 5 });
        s += `<rect x="62" y="${y - 2}" width="34" height="${h + 4}" rx="4" class="shape"/>` + txt(79, y + 8.5, `${plus ? '+' : M} ${b}`, { size: 5, bold: true });
        s += box(120, y, 30, h) + txt(135, y + 8.5, out, { size: 5 });
        [[40, 60], [98, 118]].forEach(([p, q]) => { s += line(p, y + h / 2, q, y + h / 2) + D.poly([[q - 3, y + h / 2 - 1.8], [q, y + h / 2], [q - 3, y + h / 2 + 1.8]], 'fillk'); });
        return svg(152, h + 8, s);
      };
      return {
        marks: 2, answer: `${calc} = ${n}`,
        guide: `Award 1 mark for the correct calculation (${calc}${plus ? '' : ` or ${b} + ${out}`}). Award 1 mark for ${n}.`,
        check: () => (plus ? n + b === out : n - b === out),
        body: A => `<p>${who} thinks of a number. ${who} ${plus ? `adds ${b}` : `takes away ${b}`}. The answer is ${out}.</p>${fig(A)}<p>Write the calculation that finds ${who}’s number. Then work it out.</p>${sent(`${A.blank(calc, 44)} = ${A.blank(n, 22)}`)}`,
      };
    },
  });
  add({
    id: 'Y3_013.same-answer', topics: ['Y3_013'], level: 2,
    make(R) {
      const [a, b, c] = R.ints(3, 23, 89);
      const rev = +String(b).split('').reverse().join('');
      if (a + b - c <= 0 || a - b + c <= 0 || a <= b || rev === b || rev < 10 || [a, c].includes(rev)) return null;
      // each calculation as [numbers, signs]
      const calc = (x, y, z, s1 = '+', s2 = '+') => ({ n: [x, y, z], s: [s1, s2] });
      const base = calc(a, b, c);
      const right = R.sample([calc(c, a, b), calc(b, c, a), calc(c, b, a), calc(b, a, c)], 2);
      const wrong = R.sample([calc(a, b, c, '+', M), calc(a, b, c, M, '+'), calc(c, rev, a)], 2);
      const opts = R.shuffle([...right, ...wrong]);
      const show = o => `${o.n[0]} ${o.s[0]} ${o.n[1]} ${o.s[1]} ${o.n[2]}`;
      const value = o => o.s.reduce((v, s, i) => (s === '+' ? v + o.n[i + 1] : v - o.n[i + 1]), o.n[0]);
      const idx = range(4).filter(i => right.includes(opts[i]));
      return {
        marks: 1, answer: idx.map(i => show(opts[i])).join(' and '), guide: 'Both correct calculations ticked, and no others.',
        check: () => idx.length === 2 && opts.every((o, i) => (value(o) === a + b + c) === idx.includes(i)),
        body: A => `<p>Do <b>not</b> work out the answers.</p><p>Tick the <b>two</b> calculations that have the same answer as</p>${sent(`<b>${show(base)}</b>`)}<div style="width:104mm;margin:0 auto">${A.tick(opts.map(show), idx)}</div>`,
      };
    },
  });

  /* ======================= Y3_014: sharing and grouping in context ======================= */
  add({
    id: 'Y3_014.match-stories', topics: ['Y3_014'], level: 2,
    make(R) {
      const a = R.pick([2, 3, 4, 5, 8]), k = R.int(3, 8), p = a * k;
      if (p < 12 || p - a === k) return null;
      const [things, one, many] = R.pick([['pens', 'box', 'boxes'], ['buns', 'tray', 'trays'], ['shells', 'jar', 'jars'], ['cards', 'pack', 'packs'], ['marbles', 'bag', 'bags']]);
      const grouping = R.chance(0.5);
      const stories = {
        times: `${p} ${many} hold ${a} ${things} each.<br>How many ${things} altogether?`,
        share: grouping ? `${p} ${things} are put into ${many} of ${a}.<br>How many ${many} are filled?` : `${p} ${things} are shared equally into<br>${a} ${many}. How many in each ${one}?`,
        plus: `A ${one} has ${p} ${things} in it. ${a} more<br>are put in. How many are there now?`,
        less: `A ${one} has ${p} ${things} in it. ${a} are<br>taken out. How many are left?`,
      };
      const calcs = { times: `${p} ${T} ${a}`, share: `${p} ${V} ${a}`, plus: `${p} + ${a}`, less: `${p} ${M} ${a}` };
      const used = R.shuffle(['times', 'share', R.pick(['plus', 'less'])]);
      const order = R.shuffle(['times', 'share', 'plus', 'less']);
      const pairs = used.map((u, i) => [i, order.indexOf(u)]);
      const value = { times: p * a, share: k, plus: p + a, less: p - a };
      const evalCalc = s => { const [x, op, y] = s.split(' '); return op === T ? +x * +y : op === V ? +x / +y : op === '+' ? +x + +y : +x - +y; };
      return {
        marks: 1, answer: used.map(u => calcs[u]).join(', ') + ' (stories top to bottom)',
        guide: 'All three lines correct for the mark. One calculation is not used.',
        check: () => pairs.every(([i, j]) => evalCalc(calcs[order[j]]) === value[used[i]]),
        body: A => `<p>Draw a line from each story to the calculation that solves it.</p>${A.match(used.map(u => `<span style="display:block;font-size:10pt;line-height:1.3;width:66mm">${stories[u]}</span>`), order.map(o => calcs[o]), pairs)}`,
      };
    },
  });
  add({
    id: 'Y3_014.share-draw', topics: ['Y3_014'], level: 1,
    make(R) {
      const d = R.int(3, 5), k = R.int(2, 6), n = d * k;
      if (n < 12) return null;
      const [things, one, many, on] = R.pick([['counters', 'plate', 'plates', 'on'], ['cherries', 'bowl', 'bowls', 'in'], ['marbles', 'pot', 'pots', 'in'], ['grapes', 'plate', 'plates', 'on']]);
      const fig = A => {
        const r = 13, step = 2 * r + 3;
        let s = '';
        for (let i = 0; i < d; i++) {
          const cx = 1 + r + i * step, cy = r + 1;
          s += `<circle cx="${cx}" cy="${cy}" r="${r}" class="grp"/>`;
          if (A.show) for (let j = 0; j < k; j++) {
            const cols = Math.min(3, k), rows = Math.ceil(k / 3), inRow = Math.min(cols, k - Math.floor(j / 3) * 3);
            s += `<circle cx="${r2(cx + (j % 3 - (inRow - 1) / 2) * 6)}" cy="${r2(cy + (Math.floor(j / 3) - (rows - 1) / 2) * 6)}" r="2" class="ansf"/>`;
          }
        }
        return svg(d * step, 2 * r + 2, s);
      };
      return {
        marks: 1, answer: `${F.pl(k, things.replace(/ies$/, 'y').replace(/s$/, ''), things)} ${on} each ${one}; ${n} ${V} ${d} = ${k}`,
        guide: 'The drawing and the number must both be correct. Accept dots or circles for the objects.',
        check: () => count(fig({ show: true }), /class="ansf"/g) === n && n - d * k === 0,
        body: A => `<p>Share <b>${n}</b> ${things} equally between <b>${d}</b> ${many}.</p><p>Draw the ${things} ${on} the ${many}.</p>${fig(A)}<p>Complete the division.</p>${sent(`${n} ${V} ${d} = ${A.blank(k, 16)}`)}`,
      };
    },
  });
  add({
    id: 'Y3_014.enough', topics: ['Y3_014'], level: 2,
    make(R) {
      const s = R.pick([3, 4, 5, 8]), k = R.int(3, 9), have = s * k, yes = R.chance(0.5), who = R.name();
      const off = R.int(1, s - 1), need = yes ? have - off : have + off;
      const things = R.pick(['party hats', 'pencils', 'bread rolls', 'juice cartons', 'balloons', 'paper cups']);
      const why = yes ? `Yes. ${k} ${T} ${s} = ${have}, which is more than ${need}.` : `No. ${k} ${T} ${s} = ${have}, which is less than ${need}.`;
      return {
        marks: 1, answer: why,
        guide: `Award the mark for “${yes ? 'yes' : 'no'}” with a reason that compares ${have} with ${need}, or that shows ${yes ? `${k - 1} packs (${have - s}) would not be enough but ${k} packs are` : `${need - have} more are needed`}.`,
        check: () => (Array(k).fill(s).reduce((x, y) => x + y, 0) >= need) === yes,
        body: A => `<p>${who} needs <b>${need}</b> ${things}.</p><p>There are <b>${s}</b> ${things} in a pack. ${who} buys <b>${k}</b> packs.</p><p>Does ${who} have enough ${things}?</p><p>Explain how you know.</p>${A.explain(why, 3)}`,
      };
    },
  });

  /* ======================= Y3_NC_03: 2-digit x 1-digit ======================= */
  add({
    id: 'Y3_NC_03.grid', topics: ['Y3_NC_03'], level: 1,
    make(R) {
      const b = R.pick([3, 4, 5, 8]), t = R.int(1, b >= 5 ? 4 : 7), o = R.int(2, 9), n = 10 * t + o, ans = n * b;
      const x = 10 * t * b, y = o * b;
      return {
        marks: 1, answer: `${x}, ${y}, ${n} ${T} ${b} = ${F.n(ans)}`, guide: 'All three numbers needed for the mark.',
        check: () => x + y === ans && ans / b === n,
        body: A => `<p>Complete the grid to work out <b>${n} ${T} ${b}</b>.</p><table class="qt" style="font-size:13pt"><tr><th style="width:20mm;height:11mm">${T}</th><th style="width:40mm">${10 * t}</th><th style="width:26mm">${o}</th></tr><tr><th style="height:14mm">${b}</th><td>${A.red(x)}</td><td>${A.red(y)}</td></tr></table>${sent(`${n} ${T} ${b} = ${A.blank(ans, 22)}`)}`,
      };
    },
  });
  add({
    id: 'Y3_NC_03.counters', topics: ['Y3_NC_03'], level: 1,
    make(R) {
      const g = R.int(2, 4), t = R.int(1, 4), o = R.int(2, 5), n = 10 * t + o, ans = n * g;
      const step = 11.5, rowH = 12.5, split = 4 + t * step + 6;
      const W = split + o * step + 4, H = g * rowH + 2;
      let s = box(1, 1, W - 2, H - 2);
      for (let y = 0; y < g; y++) {
        const cy = 1 + y * rowH + rowH / 2;
        if (y) s += line(1, 1 + y * rowH, W - 1, 1 + y * rowH, 'thin');
        for (let i = 0; i < t + o; i++) {
          const ten = i < t, cx = ten ? 4 + i * step + 5 : split + (i - t) * step + 5;
          s += `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="4.8" class="cnt"/>` + txt(cx, cy + 1.4, ten ? '10' : '1', { size: 3.8, bold: true });
        }
      }
      const fig = svg(W, H, s);
      return {
        marks: 1, answer: `${n} ${T} ${g} = ${ans}`, guide: `Accept ${g} ${T} ${n} = ${ans}. All three numbers needed for the mark.`,
        check: () => count(fig, />10<\/text>/g) * 10 + count(fig, />1<\/text>/g) === ans && count(fig, /class="cnt"/g) === g * (t + o),
        body: A => `<p>Each row of counters shows the same number.</p>${fig}<p>Complete the multiplication for the picture.</p>${sent(`${A.blank(n, 18)} ${T} ${A.blank(g, 14)} = ${A.blank(ans, 20)}`)}`,
      };
    },
  });
  add({
    id: 'Y3_NC_03.missing-digit', topics: ['Y3_NC_03'], level: 2,
    make(R) {
      const b = R.pick([3, 4, 5, 8]), t = R.int(1, b >= 5 ? 4 : 9), o = R.int(1, 9), n = 10 * t + o, p = n * b;
      const hideTens = R.chance(0.35), d = hideTens ? t : o;
      return {
        marks: 1, answer: String(d),
        check: () => range(10).filter(x => (hideTens ? 10 * x + o : 10 * t + x) * b === p).join() === String(d),
        body: A => `<p>Write the missing digit.</p>${sent(`<span style="white-space:nowrap;font-size:16pt">${hideTens ? `${A.blank(d, 10)}${o}` : `${t}${A.blank(d, 10)}`} ${T} ${b} = ${F.n(p)}</span>`)}`,
      };
    },
  });

  /* ======================= Y3_NC_07: compare lengths, mass, capacity ======================= */
  add({
    id: 'Y3_NC_07.order', topics: ['Y3_NC_07'], level: 2,
    make(R) {
      const c = R.pick([
        { what: 'lengths', big: 'm', small: 'cm', f: 100, first: 'shortest', last: 'longest' },
        { what: 'lengths', big: 'cm', small: 'mm', f: 10, first: 'shortest', last: 'longest' },
        { what: 'masses', big: 'kg', small: 'g', f: 1000, first: 'lightest', last: 'heaviest' },
        { what: 'amounts of water', big: 'litre', small: 'ml', f: 1000, first: 'smallest', last: 'largest' },
      ]);
      // items: [value in small units, written as mixed units?]
      let items;
      if (c.f === 10) {
        const [x, y] = R.ints(2, 3, 8), z = R.int(1, 9);
        items = [[10 * x + y, true], [10 * y + x, false], [10 * x, true], [10 * R.int(2, 8) + z, false]];
      } else {
        const u = c.f / 100, r = R.int(2, 9);
        items = [[c.f + r * u, true], [c.f + 10 * r * u, false], [c.f - R.int(1, 9) * u, false], [c.f + (10 * R.int(1, 9) + R.pick([0, 5])) * u, true]];
      }
      if (new Set(items.map(x => x[0])).size < 4) return null;
      items = R.shuffle(items);
      const show = ([v, mix]) => {
        if (!mix) return `${F.n(v)} ${c.small}`;
        const w = Math.floor(v / c.f), r = v % c.f;
        return `${w} ${c.big}${r ? ` ${r} ${c.small}` : ''}`;
      };
      const sorted = items.slice().sort((p, q) => p[0] - q[0]);
      const read = s => { const m = s.replace(/,/g, '').split(' '); return m.length === 4 ? +m[0] * c.f + +m[2] : m[1] === c.big ? +m[0] * c.f : +m[0]; };
      return {
        marks: 1, answer: sorted.map(show).join(', '), guide: 'All four in the correct order for the mark.',
        check: () => sorted.every((x, i) => i === 0 || read(show(sorted[i - 1])) < read(show(x))),
        body: A => `<p>Write these ${c.what} in order. Start with the <b>${c.first}</b>.</p>${sent(items.map(x => `<b style="white-space:nowrap">${show(x)}</b>`).join(gap))}${A.boxes(sorted.map(x => [show(x)]), { w: c.big === 'litre' ? 30 : 29 })}<div style="display:flex;justify-content:space-between;padding:1mm 2mm 0 16mm;font-size:10pt"><span>${c.first}</span><span>${c.last}</span></div>`,
      };
    },
  });

  /* ======================= Y3_NC_08: perimeter ======================= */
  add({
    id: 'Y3_NC_08.measure', topics: ['Y3_NC_08'], level: 2,
    make(R) {
      let pts, sides, name;
      if (R.chance(0.5)) {
        const w = R.int(4, 11), h = R.int(2, 4);
        if (w <= h) return null;
        pts = [[0, 0], [w * 10, 0], [w * 10, h * 10], [0, h * 10]]; sides = [w, h, w, h]; name = 'rectangle';
      } else {
        const a = R.int(5, 10), b = R.int(3, 8), c = R.int(3, 8);   // a is the base
        const x = (c * c + a * a - b * b) / (2 * a), y2 = c * c - x * x;
        if (x < 0.5 || x > a - 0.5 || y2 < 6.5 || y2 > 21) return null;
        const y = Math.sqrt(y2);
        pts = [[0, y * 10], [x * 10, 0], [a * 10, y * 10]]; sides = [c, b, a]; name = 'triangle';
      }
      const per = sides.reduce((s, v) => s + v, 0);
      return {
        marks: 2, answer: `${per} cm`,
        guide: `The paper must be printed at 100% (actual size). The sides are ${sides.map(v => v + ' cm').join(', ')}. Award 2 marks for ${per} cm. Award 1 mark for all sides measured correctly with an adding slip, or one side measured wrongly and then added correctly.`,
        check: () => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0) - per * 10) < 1e-6,
        body: A => `<p>Use a ruler. What is the perimeter of this ${name}?</p>${D.shape({ pts, pad: 11, labels: A.show ? sides.map(v => `<tspan class="ans" font-weight="bold">${v} cm</tspan>`) : [] })}${A.box(per, { unit: 'cm' })}`,
      };
    },
  });
  add({
    id: 'Y3_NC_08.draw', topics: ['Y3_NC_08'], level: 3,
    make(R) {
      const long = R.int(3, 9), short = R.int(2, 5);
      if (short >= long) return null;
      const P = 2 * (long + short), giveLong = R.chance(0.5), s = giveLong ? long : short, o = giveLong ? short : long;
      const x = 1, y = 6 - short - (short < 5 ? 1 : 0);
      const pts = [[x, y], [x + long, y], [x + long, y + short], [x, y + short]];
      return {
        marks: 2, answer: `A rectangle ${long} cm by ${short} cm`,
        guide: `The other side must be ${o} cm. Accept the rectangle in any position and either way round if it fits. Award 1 mark for a rectangle with one side of ${s} cm but the wrong perimeter, or a different rectangle with a perimeter of ${P} cm.`,
        check: () => 2 * (s + o) === P && pts.reduce((t, p, i) => { const q = pts[(i + 1) % 4]; return t + Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]); }, 0) === P && pts.every(p => p[0] <= 13 && p[1] <= 6 && p[1] >= 0),
        body: A => `<p>This grid is made of 1 cm squares.</p><p>Draw a rectangle with a perimeter of <b>${P} cm</b>. One side must be <b>${s} cm</b> long.</p>${D.grid({ cols: 13, rows: 6, cell: 10, polys: [{ pts, ans: true }] }, A)}`,
      };
    },
  });
  add({
    id: 'Y3_NC_08.ribbon', topics: ['Y3_NC_08'], level: 3,
    make(R) {
      const l = R.int(12, 29), w = R.int(8, l - 3), P = 2 * (l + w), left = 100 - P, who = R.name();
      if (left < 6) return null;
      const c = R.pick([['ribbon', 'a card'], ['tape', 'a picture'], ['string', 'a photo frame'], ['braid', 'a book cover']]);
      const sc = Math.min(40 / l, 28 / w);
      const fig = D.shape({ pts: [[0, 0], [l * sc, 0], [l * sc, w * sc], [0, w * sc]], labels: [`${l} cm`, `${w} cm`], right: [0, 1, 2, 3], pad: 10 });
      return {
        marks: 2, method: true, answer: `${left} cm`,
        guide: `Award 1 mark for the perimeter, ${P} cm, or for a correct method with one slip.`,
        check: () => left + l + w + l + w === 100,
        body: A => `<p>${who} has <b>1 m</b> of ${c[0]}. ${who} sticks some of it all the way round the edge of ${c[1]}. It is a rectangle.</p><p>How many centimetres of ${c[0]} are left?</p><div style="display:flex;gap:5mm;align-items:flex-start"><div style="flex:0 0 auto">${fig}</div><div style="flex:1">${A.work(`${l} + ${w} + ${l} + ${w} = ${P}<br>100 ${M} ${P} = ${left}`, 34)}${A.box(left, { unit: 'cm' })}</div></div>`,
      };
    },
  });

  /* ======================= Y3_NC_09: money ======================= */
  const coinName = p => p >= 100 ? '£' + (p / 100) : p + 'p';
  const COIN_R = { 1: 4.6, 2: 5.6, 5: 4.4, 10: 5.4, 20: 5, 50: 6, 100: 5.4, 200: 6.2 };
  const ringCoins = (list, pick, A) => {
    let s = '', x = 3;
    list.forEach((p, i) => {
      const r = COIN_R[p], cx = x + r, cy = 10;
      if (p === 20 || p === 50) s += D.poly(range(7).map(k => { const a = k * 2 * Math.PI / 7 - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }), 'coin');
      else s += `<circle cx="${r2(cx)}" cy="${cy}" r="${r}" class="coin${p >= 100 ? ' gold' : ''}"/>`;
      s += txt(cx, cy + 1.3, coinName(p), { size: 3.4, bold: true });
      if (A.show && pick.includes(i)) s += `<circle cx="${r2(cx)}" cy="${cy}" r="${r + 2.2}" class="ansl" style="fill:none"/>`;
      x += 2 * r + 9;
    });
    return svg(x - 6, 20, s);
  };
  add({
    id: 'Y3_NC_09.exact', topics: ['Y3_NC_09'], level: 2,
    make(R) {
      const coins = R.sample([1, 2, 5, 10, 20, 50, 100, 200], 6).sort((a, b) => a - b);
      const list = R.shuffle(coins);
      const pick = R.sample(range(6), R.int(3, 4)).sort((a, b) => a - b);
      const total = pick.reduce((s, i) => s + list[i], 0);
      if (total < 25) return null;
      const subsets = range(64).filter(m => list.reduce((s, c, i) => s + ((m >> i) & 1 ? c : 0), 0) === total);
      const who = R.name();
      const item = R.pick(['a comic', 'a drink', 'a snack', 'a pencil case', 'a bouncy ball']);
      const chosen = pick.map(i => list[i]).sort((a, b) => b - a);
      return {
        marks: 1, answer: chosen.map(coinName).join(', '), guide: 'These coins and no others.',
        check: () => subsets.length === 1 && subsets[0] === pick.reduce((m, i) => m | (1 << i), 0),
        body: A => `<p>${who} has these coins.</p>${ringCoins(list, pick, A)}<p>${who} buys ${item} for <b>${F.money(total, true)}</b> and pays the exact amount.</p><p>Circle the coins ${who} uses.</p>`,
      };
    },
  });
  add({
    id: 'Y3_NC_09.who-more', topics: ['Y3_NC_09'], level: 3,
    make(R) {
      const names = R.names(2);
      const purse = () => { const l = R.sample([5, 10, 20, 50, 100, 200], R.int(2, 3)); l.push(R.pick([2, 5, 10, 20, 50])); return l.sort((a, b) => b - a); };
      const lists = [purse(), purse()];
      const tot = lists.map(l => l.reduce((a, b) => a + b, 0));
      const diff = Math.abs(tot[0] - tot[1]);
      if (diff < 6 || diff > 200) return null;
      const hi = tot[0] > tot[1] ? 0 : 1, lo = 1 - hi;
      // the child with less money sometimes has just as many or more coins
      if (lists[hi].length > lists[lo].length && R.chance(0.6)) return null;
      const figs = lists.map(l => D.coins(l));
      const value = l => [200, 100, 50, 20, 10, 5, 2].reduce((s, d) => s + d * l.filter(x => x === d).length, 0);
      return {
        marks: 2, method: true, answer: `${names[hi]}, ${F.money(diff, true)} more`,
        guide: `Award 2 marks for the correct name and amount${diff >= 100 ? ` (accept ${diff}p)` : ''}. Award 1 mark for both totals correct (${names[0]} ${F.money(tot[0], true)}, ${names[1]} ${F.money(tot[1], true)}).`,
        check: () => value(lists[hi]) - value(lists[lo]) === diff,
        body: A => `<table style="margin:0 auto;border-collapse:collapse">${names.map((n, i) => `<tr><td style="border:.35mm solid #000;padding:0 4mm;font-weight:bold">${n}</td><td style="border:.35mm solid #000;padding:0 3mm;width:90mm">${figs[i]}</td></tr>`).join('')}</table><div style="display:flex;justify-content:space-between;align-items:center;gap:4mm"><span>Who has more money? Circle the name.</span>${A.circle(names, hi)}<span style="width:14mm"></span></div><p style="margin:0">How much more money?</p><div style="display:flex;gap:5mm;align-items:flex-end"><div style="flex:1">${A.work(`${F.money(tot[hi], true)} ${M} ${F.money(tot[lo], true)} = ${F.money(diff, true)}`, 22)}</div>${A.box(F.money(diff, true))}</div>`,
      };
    },
  });

  /* ======================= Y3_NC_10: telling the time ======================= */
  const words = (h, m) => {
    const next = h % 12 + 1;
    return m === 15 ? `quarter past ${h}` : m === 45 ? `quarter to ${next}` : m < 30 ? `${m} minutes past ${h}` : `${60 - m} minutes to ${next}`;
  };
  add({
    id: 'Y3_NC_10.which-clock', topics: ['Y3_NC_10'], level: 2,
    make(R) {
      const h = R.int(1, 12), m = R.pick([15, 45, 45, 5, 10, 20, 25, 35, 40, 50, 55]);
      const norm = x => ((x - 1 + 12) % 12) + 1;
      const mirror = [m < 30 ? norm(h - 1) : norm(h + 1), 60 - m];   // past and to mixed up
      const wrongHour = [norm(h + (m < 30 ? R.pick([1, -1]) : 1)), m];
      const swapped = [norm(m / 5), (h % 12) * 5];                    // hands the wrong way round
      const all = R.shuffle([[h, m], mirror, wrongHour, swapped]);
      if (new Set(all.map(String)).size < 4) return null;
      // no clock may have one hand hidden under the other
      const apart = ([a, b]) => { const d = Math.abs(((a % 12) * 30 + b / 2) - b * 6) % 360; return Math.min(d, 360 - d); };
      if (all.some(t => apart(t) < 25)) return null;
      const L = ['A', 'B', 'C', 'D'], idx = all.findIndex(t => t[0] === h && t[1] === m);
      const say = words(h, m);
      return {
        marks: 1, answer: L[idx],
        check: () => {
          const k = say.startsWith('quarter') ? 15 : parseInt(say, 10), named = +say.split(' ').pop();
          const mins = say.includes(' past ') ? named * 60 + k : named * 60 - k;
          return all.filter(t => (t[0] * 60 + t[1]) % 720 === (mins + 720) % 720).length === 1 && (all[idx][0] * 60 + all[idx][1]) % 720 === (mins + 720) % 720;
        },
        body: A => `<p>Tick the clock that shows <b>${say}</b>.</p>${D.row(all.map((t, i) => ({ fig: D.clock({ h: t[0], m: t[1], size: 35 }), cap: `<span class="tk" style="margin-top:2mm">${L[i]}<span class="tb">${A.show && i === idx ? '<span class="av">✓</span>' : ''}</span></span>` })), 3)}`,
      };
    },
  });
  add({
    id: 'Y3_NC_10.roman-face', topics: ['Y3_NC_10'], level: 1,
    make(R) {
      const miss = R.sample(range(12).map(i => i + 1), 3).sort((a, b) => a - b);
      // keep the empty boxes apart, and always ask for at least one numeral with two or more letters
      if (miss.some((v, i) => miss.some((w, j) => i !== j && (Math.abs(v - w) === 1 || Math.abs(v - w) === 11)))) return null;
      if (!miss.some(v => [4, 6, 7, 8, 9, 11, 12].includes(v))) return null;
      const S = 66, c = S / 2, r = c - 1;
      const fig = A => {
        let s = `<circle cx="${c}" cy="${c}" r="${r}" class="face"/>`;
        for (let i = 0; i < 60; i++) {
          const a = i * Math.PI / 30, len = i % 5 === 0 ? 2.8 : 1.4;
          s += line(c + Math.sin(a) * (r - len), c - Math.cos(a) * (r - len), c + Math.sin(a) * r, c - Math.cos(a) * r, i % 5 === 0 ? 'tk2' : 'tk1');
        }
        for (let n = 1; n <= 12; n++) {
          const a = n * Math.PI / 6, rr = r - 8.2, x = c + Math.sin(a) * rr, y = c - Math.cos(a) * rr;
          if (miss.includes(n)) {
            s += box(x - 5.5, y - 3.8, 11, 7.6);
            if (A.show) s += txt(x, y + 1.5, F.roman(n), { size: 4.2, cls: 'ans', bold: true });
          } else s += txt(x, y + 1.5, F.roman(n), { size: 4.4 });
        }
        return svg(S, S, s + `<circle cx="${c}" cy="${c}" r="0.9" class="fillk"/>`);
      };
      const value = s => { const v = { I: 1, V: 5, X: 10 }; return [...s].reduce((t, ch, i) => t + (v[ch] < v[s[i + 1]] ? -v[ch] : v[ch]), 0); };
      return {
        marks: 1, answer: miss.map(n => `${F.roman(n)} (at ${n})`).join(', '), guide: 'All three correct for the mark.',
        check: () => miss.every(n => value(F.roman(n)) === n),
        body: A => `<p>This clock has Roman numerals. Three of them are missing.</p><p>Write the missing Roman numerals in the boxes.</p>${fig(A)}`,
      };
    },
  });
  add({
    id: 'Y3_NC_10.match-24h', topics: ['Y3_NC_10'], level: 2,
    make(R) {
      const [h, k] = R.ints(2, 1, 9), m = 5 * R.int(1, 11);
      const left = R.shuffle([[h, m], [h + 12, m], [k + 12, m]]);
      const spare = R.pick([[k, m], [h + 10, m]]);
      const all = left.concat([spare]);
      if (new Set(all.map(String)).size < 4) return null;
      const right = R.shuffle(all);
      const pairs = left.map((t, i) => [i, right.indexOf(t)]);
      const parse = s => { const [hm, ap] = s.split(' '), [a, b] = hm.split(':').map(Number); return F.t24((a % 12) + (ap === 'pm' ? 12 : 0), b); };
      return {
        marks: 1, answer: left.map(([a, b]) => `${F.t12(a, b)} and ${F.t24(a, b)}`).join(', '),
        guide: 'All three lines correct for the mark. One 24-hour time is not used.',
        check: () => pairs.every(([i, j]) => parse(F.t12(...left[i])) === F.t24(...right[j])),
        body: A => `<p>Draw a line from each time to the 24-hour clock time that matches it.</p>${A.match(left.map(t => F.t12(...t)), right.map(t => F.t24(...t)), pairs)}`,
      };
    },
  });

  /* ======================= Y3_NC_11: am, pm and comparing times ======================= */
  add({
    id: 'Y3_NC_11.day-order', topics: ['Y3_NC_11'], level: 2,
    make(R) {
      const events = R.sample(['Swimming', 'Piano lesson', 'Football', 'Shopping', 'Art club', 'Dentist', 'Bike ride', 'Library visit', 'Dance class'], 4);
      const nAm = R.int(1, 2);
      const times = range(4).map(i => (i < nAm + 1 ? R.int(7, 11) : R.int(13, 19)) * 60 + 5 * R.int(0, 11));
      if (new Set(times).size < 4) return null;
      const t = R.shuffle(times);
      const rank = t.map(v => 1 + t.filter(w => w < v).length);
      const shown = t.map(v => F.t12(Math.floor(v / 60), v % 60));
      // ignoring am and pm must give a different order
      const face = v => ((Math.floor(v / 60) % 12) || 12) * 60 + v % 60;
      if (t.every((v, i) => 1 + t.filter(w => face(w) < face(v)).length === rank[i])) return null;
      const parse = s => { const [hm, ap] = s.split(' '), [a, b] = hm.split(':').map(Number); return ((a % 12) + (ap === 'pm' ? 12 : 0)) * 60 + b; };
      const who = R.name();
      return {
        marks: 1, answer: events.map((e, i) => `${e} ${rank[i]}`).join(', '), guide: 'All four numbers correct for the mark.',
        check: () => shown.map(parse).slice().sort((a, b) => a - b).every((v, k) => parse(shown[rank.indexOf(k + 1)]) === v),
        body: A => `<p>Here are the times of some things ${who} does in one day.</p>${A.table(events.map((e, i) => [e, shown[i], { a: rank[i] }]), { head: ['Activity', 'Time', 'Order'] })}<p>Write 1, 2, 3 and 4 to show the order. Write <b>1</b> for the earliest.</p>`,
      };
    },
  });

  /* ======================= Y3_NC_12: days in months and years ======================= */
  const MONTHS = D.MONTHS;
  const daysOf = (m, y = 2025) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  add({
    id: 'Y3_NC_12.circle-months', topics: ['Y3_NC_12'], level: 1,
    make(R) {
      const want = R.pick([30, 31]), k = R.int(2, 3);
      const yes = R.sample(range(12).filter(m => daysOf(m) === want), k);
      const no = R.sample(range(12).filter(m => daysOf(m) !== want), 6 - k);
      const list = [...yes, ...no].sort((a, b) => a - b);
      const idx = range(6).filter(i => yes.includes(list[i]));
      return {
        marks: 1, answer: idx.map(i => MONTHS[list[i]]).join(', '), guide: 'All the correct months circled, and no others.',
        check: () => idx.length === k && list.every((m, i) => ([0, 2, 4, 6, 7, 9, 11].includes(m) ? 31 : m === 1 ? 28 : 30) === want ? idx.includes(i) : !idx.includes(i)),
        body: A => `<p>Circle <b>all</b> the months in this list that have <b>${want} days</b>.</p>${[0, 3].map(f => A.circle(list.slice(f, f + 3).map(m => MONTHS[m]), idx.filter(i => i >= f && i < f + 3).map(i => i - f))).join('')}`,
      };
    },
  });
  add({
    id: 'Y3_NC_12.days-total', topics: ['Y3_NC_12'], level: 3,
    make(R) {
      const k = R.chance(0.35) ? 3 : 2, first = R.int(0, 12 - k), ms = range(k).map(i => first + i);
      const feb = ms.includes(1), leap = feb && R.chance(0.5), year = leap ? 2028 : 2027;
      const days = ms.map(m => daysOf(m, year)), total = days.reduce((a, b) => a + b, 0), who = R.name();
      const job = R.pick([['reads a book', 'read'], ['writes in a diary', 'write in the diary'], ['feeds the fish', 'feed the fish'], ['waters a plant', 'water the plant'], ['practises the drums', 'practise the drums']]);
      const names = ms.map(m => MONTHS[m]);
      const listText = k === 2 ? `${names[0]} and ${names[1]}` : `${names[0]}, ${names[1]} and ${names[2]}`;
      const yearText = feb ? (leap ? ' It is a leap year.' : ' It is not a leap year.') : '';
      return {
        marks: 2, method: true, answer: `${total} days`,
        guide: `Award 1 mark for the correct number of days in each month (${days.join(', ')}) with an adding slip, or for one wrong month length added correctly.`,
        check: () => (Date.UTC(year, first + k, 1) - Date.UTC(year, first, 1)) / 864e5 === total,
        body: A => `<p>${who} ${job[0]} every day in <b>${listText}</b>.${yearText}</p><p>On how many days does ${who} ${job[1]} altogether?</p>${A.work(`${days.join(' + ')} = ${total}`, 28)}${A.box(total, { unit: 'days' })}`,
      };
    },
  });
})();
