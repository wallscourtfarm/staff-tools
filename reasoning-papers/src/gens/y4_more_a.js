/* Year 4, more question types (set A): Number and Place Value, Number Facts.
 * Added so each topic has at least six different kinds of question. See src/GENERATORS.md.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const T = F.times, V = F.div, M = F.minus;

  /* ---------- helpers ---------- */
  const num = s => +String(s).replace(/,/g, '').replace(M, '-');
  const sum = a => a.reduce((x, y) => x + y, 0);
  const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const rightIdx = flags => flags.map((v, i) => v ? i : -1).filter(i => i >= 0);
  const count = (h, re) => (h.match(re) || []).length;
  const gap = '&nbsp;&nbsp;&nbsp;&nbsp;';
  const roundTo = (n, u) => Math.floor((n + u / 2) / u) * u;
  function unroman(s) {
    const v = { I: 1, V: 5, X: 10, L: 50, C: 100 };
    let t = 0;
    for (let i = 0; i < s.length; i++) { const a = v[s[i]], b = v[s[i + 1]] || 0; t += a < b ? -a : a; }
    return t;
  }
  const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));

  /* ====================== Y4_004 hundreds and thousands ====================== */

  // pictures of hundred squares: how many more to make a whole number of thousands
  add({
    id: 'Y4_004.squares', topics: ['Y4_004'], level: 2,
    make(R) {
      const n = R.int(12, 26);
      if (n % 10 === 0) return null;
      const goal = R.int(Math.ceil(n / 10), 3) * 1000, more = goal / 100 - n;
      let s = '';
      for (let i = 0; i < n; i++) {
        const x = 1 + (i % 10) * 12.8, y = 1 + Math.floor(i / 10) * 12.8;
        s += D.box(x, y, 11, 11, 'b10');
        for (let k = 1; k < 10; k++) s += D.line(x + k * 1.1, y, x + k * 1.1, y + 11, 'b10l') + D.line(x, y + k * 1.1, x + 11, y + k * 1.1, 'b10l');
      }
      const fig = D.svg(129, Math.ceil(n / 10) * 12.8 + 0.4, s);
      return {
        marks: 1, answer: String(more),
        check: () => (count(fig, /class="b10"/g) + more) * 100 === goal && more > 0,
        body: A => `<p>Each large square is made of <b>100</b> small squares.</p>${fig}<p>How many <b>more</b> large squares are needed to show <b>${F.n(goal)}</b>?</p>${A.box(more, { w: 24 })}`,
      };
    },
  });

  add({
    id: 'Y4_004.match', topics: ['Y4_004'], level: 1,
    make(R) {
      const [a, b] = R.ints(2, 1, 9);
      const hs = R.shuffle([a, a * 10, a * 10 + b, b * 10 + a]);
      const shown = R.shuffle(hs.map(h => h * 100));
      const pairs = hs.map((h, i) => [i, shown.indexOf(h * 100)]);
      const left = hs.map(h => `${h} ${h === 1 ? 'hundred' : 'hundreds'}`);
      return {
        marks: 1, answer: hs.map((h, i) => `${left[i]} → ${F.n(h * 100)}`).join('; '), guide: 'All four lines correct for the mark.',
        check: () => pairs.every(([i, j]) => shown[j] / 100 === parseInt(left[i], 10)) && new Set(shown).size === 4,
        body: A => `<p>Draw a line to match each amount to the number that is equal to it.</p>${A.match(left, shown.map(v => F.n(v)), pairs)}`,
      };
    },
  });

  add({
    id: 'Y4_004.more-packs', topics: ['Y4_004'], level: 3,
    make(R) {
      const need = R.int(13, 48), have = R.int(3, need - 4), more = need - have;
      if (need % 10 === 0) return null;
      const c = R.pick([
        { who: 'A school', item: 'pencils', box: 'boxes' },
        { who: 'An office', item: 'envelopes', box: 'packs' },
        { who: 'A garden centre', item: 'seeds', box: 'packets' },
        { who: 'A club', item: 'stickers', box: 'rolls' },
        { who: 'A craft shop', item: 'beads', box: 'bags' },
      ]);
      return {
        marks: 2, method: true, answer: `${more} ${c.box}`, guide: '1 mark for a correct method with one error, for example finding that ' + F.n(need * 100) + ' is ' + need + ' hundreds.',
        check: () => (have + more) * 100 === need * 100 && more > 0,
        body: A => `<p>${c.who} needs <b>${F.n(need * 100)}</b> ${c.item}.</p><p>The ${c.item} come in ${c.box} of <b>100</b>.</p><p>${c.who.replace(/^An? /, 'The ')} already has <b>${have}</b> ${c.box}. How many <b>more</b> ${c.box} are needed?</p>${A.work(`${F.n(need * 100)} is ${need} hundreds, so ${need} ${c.box}. ${need} ${M} ${have} = ${more}`, 24)}${A.box(more, { unit: c.box, w: 24 })}`,
      };
    },
  });

  /* ====================== Y4_006 number lines and rounding ====================== */

  add({
    id: 'Y4_006.draw-arrow', topics: ['Y4_006'], level: 1,
    make(R) {
      const fine = R.chance(0.5);
      const lo = fine ? R.int(12, 97) * 100 : R.int(1, 8) * 1000, span = fine ? 100 : 1000, step = span / 10;
      const v = fine ? lo + R.int(1, 9) * 10 : lo + R.int(1, 9) * 100 + (R.chance(0.4) ? 50 : 0);
      if (v >= lo + span || v === lo + span / 2) return null;
      const half = (v - lo) % step !== 0;
      return {
        marks: 1, answer: `Arrow pointing to ${F.n(v)}`,
        guide: half ? `Accept an arrow clearly between ${F.n(v - 50)} and ${F.n(v + 50)}, close to halfway.` : 'The arrow must point to the correct mark.',
        check: () => v > lo && v < lo + span && v % (fine ? 10 : 50) === 0,
        body: A => `<p>Draw an arrow to show <b>${F.n(v)}</b> on this number line.</p>${D.numberLine({ min: lo, max: lo + span, minor: step, major: span, labels: 'ends', width: 140, marks: [{ v, ans: true }] }, A)}`,
      };
    },
  });

  add({
    id: 'Y4_006.smallest-greatest', topics: ['Y4_006'], level: 3,
    make(R) {
      const th = R.chance(0.35), u = th ? 1000 : 100;
      const target = th ? R.int(2, 9) * 1000 : R.int(12, 98) * 100;
      if (!th && target % 1000 === 0) return null;
      const lo = target - u / 2, hi = target + u / 2 - 1, who = R.name();
      return {
        marks: 2, answer: `Smallest ${F.n(lo)}, greatest ${F.n(hi)}`, guide: '1 mark for each correct number.',
        check: () => { const all = range(1000, 10999).filter(n => Math.round(n / u) * u === target); return all[0] === lo && all[all.length - 1] === hi; },
        body: A => `<p>${who} thinks of a whole number. Rounded to the <b>nearest ${F.n(u)}</b>, it is <b>${F.n(target)}</b>.</p>${A.part('a', `What is the <b>smallest</b> number ${who} could be thinking of?${A.box(lo, { w: 28 })}`)}${A.part('b', `What is the <b>greatest</b> number ${who} could be thinking of?${A.box(hi, { w: 28 })}`)}`,
      };
    },
  });

  add({
    id: 'Y4_006.two-reports', topics: ['Y4_006'], level: 3,
    make(R) {
      const n = R.int(1200, 8900);
      if (n % 100 === 50 || n % 1000 === 500 || n % 100 === 0) return null;
      const h = roundTo(n, 100), t = roundTo(n, 1000), diff = Math.abs(h - t);
      if (diff === 0) return null;
      const c = R.pick([
        { fact: `<b>${F.n(n)}</b> people watch a football match.`, a: 'A newspaper', b: 'A radio station' },
        { fact: `<b>${F.n(n)}</b> people visit a museum.`, a: 'A poster', b: 'A website' },
        { fact: `A library has <b>${F.n(n)}</b> books.`, a: 'A leaflet', b: 'A sign' },
        { fact: `<b>${F.n(n)}</b> people run in a fun run.`, a: 'A magazine', b: 'A TV station' },
      ]);
      return {
        marks: 2, method: true, answer: F.n(diff), guide: `1 mark for both ${F.n(h)} and ${F.n(t)}, or for one rounding error followed by a correct subtraction.`,
        check: () => Math.abs(Math.round(n / 100) * 100 - Math.round(n / 1000) * 1000) === diff,
        body: A => `<p>${c.fact}</p><p>${c.a} rounds this number to the nearest <b>100</b>. ${c.b} rounds it to the nearest <b>1,000</b>.</p><p>What is the difference between the two rounded numbers?</p>${A.work(`Nearest 100: ${F.n(h)}. Nearest 1,000: ${F.n(t)}. ${F.n(Math.max(h, t))} ${M} ${F.n(Math.min(h, t))} = ${F.n(diff)}`, 26)}${A.box(diff, { w: 26 })}`,
      };
    },
  });

  /* ====================== Y4_007 splitting 1,000 into equal parts ====================== */

  add({
    id: 'Y4_007.bar', topics: ['Y4_007'], level: 2,
    make(R) {
      const k = R.pick([4, 5, 10]), m = R.int(2, k - 1), not = R.chance(0.4);
      const part = 1000 / k, ans = (not ? k - m : m) * part;
      const W = 130, w = W / k;
      let s = D.box(1, 1, W, 10) + D.txt(1 + W / 2, 7.4, '1,000', { size: 4.4, bold: true });
      for (let i = 0; i < k; i++) s += D.box(1 + i * w, 11, w, 10, i < m ? 'shaded' : 'bx');
      const fig = D.svg(W + 2, 22, s);
      return {
        marks: 1, answer: F.n(ans),
        check: () => { const sh = count(fig, /class="shaded"/g), all = sh + count(fig, /class="bx"/g) - 1; return (not ? all - sh : sh) * 1000 === ans * all; },
        body: A => `<p>The top bar is worth <b>1,000</b>. The bottom bar is the same length and is split into <b>equal</b> parts.</p>${fig}<p>What is the value of the part of the bottom bar that is <b>${not ? 'not shaded' : 'shaded'}</b>?</p>${A.box(ans, { w: 28 })}`,
      };
    },
  });

  add({
    id: 'Y4_007.fill-jug', topics: ['Y4_007'], level: 2,
    make(R) {
      const [step, major] = R.pick([[100, 500], [100, 500], [200, 1000], [250, 1000]]);
      const level = R.int(1, 1000 / step - 1) * step;
      if (level % major === 0) return null;
      const what = R.pick(['water', 'juice', 'milk', 'squash']);
      return {
        marks: 1, answer: `Line drawn at ${level} ml`, guide: 'Accept a line, or shading up to a line, at the correct mark.',
        check: () => level % step === 0 && 1000 % step === 0 && level > 0 && level < 1000,
        body: A => `<p>Draw a line on the jug to show <b>${level} ml</b> of ${what}.</p>${D.scale({ max: 1000, major, minor: step, level, ansLevel: true, unit: 'ml', height: 56 }, A)}`,
      };
    },
  });

  /* ====================== Y4_008 facts to 12 x 12 ====================== */

  add({
    id: 'Y4_008.venn', topics: ['Y4_008'], level: 3,
    make(R) {
      const [p, q] = R.pick([[3, 4], [4, 6], [3, 5], [4, 5], [6, 8], [6, 9], [8, 12]]);
      const l = F.lcm(p, q), top = 12 * Math.min(p, q);
      const both = R.pick(range(1, Math.floor(top / l)).map(i => i * l));
      const onlyP = R.sample(range(2, 12).map(i => i * p).filter(v => v % q), 2).sort((x, y) => x - y);
      const onlyQ = R.sample(range(2, 12).map(i => i * q).filter(v => v % p), 2).sort((x, y) => x - y);
      if (onlyP.length < 2 || onlyQ.length < 2) return null;
      const none = R.pick(range(10, 70).filter(v => v % p && v % q));
      const list = R.shuffle([both, ...onlyP, ...onlyQ, none]);
      if (new Set(list).size < 6) return null;
      return {
        marks: 2, answer: `Multiples of ${p} only: ${onlyP.join(', ')}. Both: ${both}. Multiples of ${q} only: ${onlyQ.join(', ')}. Outside both circles: ${none}.`,
        guide: '2 marks for all six numbers in the correct places. 1 mark for four or five correct.',
        check: () => list.every(v => {
          const a = v % p === 0, b = v % q === 0;
          return a && b ? v === both : a ? onlyP.includes(v) : b ? onlyQ.includes(v) : v === none;
        }),
        body: A => `<p>Write each number in the correct part of the diagram.</p><div class="sent c">${list.join(gap)}</div>${D.venn({ labels: [`Multiples of ${p}`, `Multiples of ${q}`], a: onlyP, both: [both], b: onlyQ, none: [none], ans: true }, A)}`,
      };
    },
  });

  add({
    id: 'Y4_008.two-numbers', topics: ['Y4_008'], level: 2,
    make(R) {
      const [a, b] = R.ints(2, 3, 12).sort((x, y) => x - y), who = R.name();
      const p = a * b, s = a + b;
      return {
        marks: 1, answer: `${a} and ${b}`, guide: 'Both needed, in either order.',
        check: () => { const sols = []; for (let x = 1; x <= p; x++) { const y = s - x; if (y >= x && x * y === p) sols.push([x, y]); } return sols.length === 1 && sols[0][0] === a && sols[0][1] === b; },
        body: A => `<p>${who} thinks of two numbers.</p><p>When the two numbers are <b>multiplied</b>, the answer is <b>${p}</b>.<br>When they are <b>added</b>, the answer is <b>${s}</b>.</p><p>What are the two numbers?</p>${A.boxes([[a, 'and'], [b]], { w: 22 })}`,
      };
    },
  });

  /* ====================== Y4_010 facts 100 times bigger ====================== */

  add({
    id: 'Y4_010.complete', topics: ['Y4_010'], level: 1,
    make(R) {
      const [a, b] = R.ints(2, 3, 9), p = a * b;
      const A00 = a * 100, P00 = p * 100;
      return {
        marks: 1, answer: `${F.n(P00)}, ${F.n(P00)} and ${F.n(A00)}`, guide: 'All three needed for the mark.',
        check: () => P00 / A00 === b && P00 / b === A00,
        body: A => `<p>Use this fact to complete the calculations.</p><div class="sent c"><b>${a} ${T} ${b} = ${p}</b></div><div class="sent c">${F.n(A00)} ${T} ${b} = ${A.blank(P00, 20)}</div><div class="sent c">${b} ${T} ${F.n(A00)} = ${A.blank(P00, 20)}</div><div class="sent c">${F.n(P00)} ${V} ${b} = ${A.blank(A00, 20)}</div>`,
      };
    },
  });

  // adding and subtracting facts scaled by 100, on a bar model
  add({
    id: 'Y4_010.bar', topics: ['Y4_010'], level: 2,
    make(R) {
      const a = R.int(3, 9), b = R.int(3, 9);
      if (a + b < 11) return null;
      const w = a + b, f = R.int(0, 2);
      const whole = w * 100, p1 = a * 100, p2 = b * 100;
      const ans = [whole, p1, p2][f];
      const vals = [whole, p1, p2].map((v, i) => i === f ? { a: v } : v);
      // an empty box in the paper copy: a question mark marks the missing part
      const model = A => D.barModel({ whole: !A.show && f === 0 ? '?' : vals[0], parts: [1, 2].map(i => !A.show && f === i ? '?' : vals[i]), widths: [a, b] }, A);
      const fact = f === 0 ? `${a} + ${b} = ${w}` : `${w} ${M} ${f === 1 ? b : a} = ${f === 1 ? a : b}`;
      return {
        marks: 1, answer: F.n(ans),
        check: () => (f === 0 ? p1 + p2 : f === 1 ? whole - p2 : whole - p1) === ans,
        body: A => `<p>You know that <b>${fact}</b>.</p><p>Use this fact to find the missing number in the bar model.</p>${model(A)}${A.box(ans, { w: 28 })}`,
      };
    },
  });

  add({
    id: 'Y4_010.delivery', topics: ['Y4_010'], level: 3,
    make(R) {
      const n = R.int(3, 9), each = R.int(3, 9), used = R.int(2, n * each - 3);
      const total = n * each * 100, gone = used * 100, left = total - gone;
      const c = R.pick([
        { start: `A lorry carries <b>${n}</b> crates. Each crate holds <b>${each * 100}</b> bottles.`, use: `The driver delivers <b>${F.n(gone)}</b> bottles to a shop.`, q: 'How many bottles are left on the lorry?', unit: 'bottles' },
        { start: `A school buys <b>${n}</b> boxes of paper. Each box holds <b>${each * 100}</b> sheets.`, use: `The school uses <b>${F.n(gone)}</b> sheets.`, q: 'How many sheets are left?', unit: 'sheets' },
        { start: `A factory fills <b>${n}</b> tubs. It puts <b>${each * 100}</b> buttons in each tub.`, use: `<b>${F.n(gone)}</b> of the buttons are sold.`, q: 'How many buttons are left?', unit: 'buttons' },
        { start: `A farm packs <b>${n}</b> sacks. Each sack holds <b>${each * 100}</b> bulbs.`, use: `The farm sells <b>${F.n(gone)}</b> bulbs.`, q: 'How many bulbs are left?', unit: 'bulbs' },
      ]);
      return {
        marks: 2, method: true, answer: `${F.n(left)} ${c.unit}`, guide: '1 mark for a correct method with one arithmetic error.',
        check: () => (left + gone) / n === each * 100 && left > 0,
        body: A => `<p>${c.start}</p><p>${c.use}</p><p>${c.q}</p>${A.work(`${n} ${T} ${each * 100} = ${F.n(total)}, ${F.n(total)} ${M} ${F.n(gone)} = ${F.n(left)}`, 26)}${A.box(left, { unit: c.unit, w: 26 })}`,
      };
    },
  });

  /* ====================== 11 and 12 times tables ====================== */
  const T1112 = 'new_d_n8bvzswy_10_mwuwr70v';

  // the multiplication split into tens and ones on a rectangle
  add({
    id: T1112 + '.split', topics: [T1112], level: 2,
    make(R) {
      const t = R.pick([11, 12, 12]), n = R.int(3, 12), o = t - 10, p1 = n * 10, p2 = n * o;
      const model = A => {
        const x = 10, y = 7, w1 = 82, w2 = 34, h = 24;
        let s = D.box(x, y, w1, h) + D.box(x + w1, y, w2, h);
        s += D.txt(x + w1 / 2, 5, '10', { bold: true }) + D.txt(x + w1 + w2 / 2, 5, o, { bold: true }) + D.txt(5, y + h / 2 + 1.4, n, { bold: true });
        [[x + w1 / 2, `${n} ${T} 10`, p1], [x + w1 + w2 / 2, `${n} ${T} ${o}`, p2]].forEach(([cx, label, v]) => {
          s += D.txt(cx, y + 8, label) + D.box(cx - 10, y + 11.5, 20, 9);
          if (A.show) s += D.txt(cx, y + 17.5, v, { cls: 'ans', bold: true });
        });
        return D.svg(w1 + w2 + 12, h + 9, s);
      };
      return {
        marks: 1, answer: `${p1}, ${p2} and ${n * t}`, guide: 'All three boxes needed for the mark.',
        check: () => p1 + p2 === n * t && p2 === (t - 10) * n,
        body: A => `<p>This rectangle shows <b>${n} ${T} ${t}</b> split into two parts.</p><p>Write the three missing numbers.</p>${model(A)}<div class="sent c">${n} ${T} ${t} = ${A.blank(n * t, 20)}</div>`,
      };
    },
  });

  add({
    id: T1112 + '.sort', topics: [T1112], level: 2,
    make(R) {
      const only11 = R.sample(range(2, 11).map(i => i * 11), 2);
      const only12 = R.sample(range(2, 10).concat(12).map(i => i * 12), 2);
      const neither = R.pick([54, 56, 64, 78, 82, 90, 98, 100, 112, 116, 122, 128, 134, 142]);
      const nums = R.shuffle([only12[0], only11[0], ...(R.chance(0.7) ? [132] : [only11[1]]), R.chance(0.5) ? neither : only12[1]]);
      const in11 = v => range(1, 12).some(i => i * 11 === v), in12 = v => range(1, 12).some(i => i * 12 === v);
      const mark = ok => ok ? { a: '✓' } : '';
      const rows = nums.map(v => [v, mark(in11(v)), mark(in12(v))]);
      return {
        marks: 1,
        answer: nums.map(v => `${v}: ${in11(v) && in12(v) ? 'both' : in11(v) ? '11 only' : in12(v) ? '12 only' : 'neither'}`).join('; '),
        guide: 'All rows correct, with no extra ticks.',
        check: () => rows.every(r => !!r[1] === (r[0] % 11 === 0) && !!r[2] === (r[0] % 12 === 0)) && new Set(nums).size === 4,
        body: A => `<p>Tick to show which times table each number is in. A number may need two ticks, one tick or none.</p>${A.table(rows, { head: ['Number', '11 times table', '12 times table'], rowHead: true })}`,
      };
    },
  });

  add({
    id: T1112 + '.how-many-more', topics: [T1112], level: 3,
    make(R) {
      const a = R.int(4, 12), b = R.int(3, 12), more = a * 12 - b * 11, total = a * 12 + b * 11;
      if (more < 3) return null;
      const asMore = R.chance(0.6), ans = asMore ? more : total;
      const c = R.pick([
        { who: 'A baker', verb: 'makes', box: 'trays', x: 'buns', y: 'tarts', all: 'buns and tarts' },
        { who: 'A shop', verb: 'orders', box: 'boxes', x: 'red pens', y: 'blue pens', all: 'pens' },
        { who: 'A gardener', verb: 'plants', box: 'rows', x: 'carrots', y: 'onions', all: 'carrots and onions' },
        { who: 'A hall', verb: 'sets out', box: 'rows', x: 'chairs for adults', y: 'chairs for children', all: 'chairs' },
      ]);
      const q = asMore ? `How many <b>more</b> ${c.x} than ${c.y} are there?` : `How many ${c.all} are there <b>altogether</b>?`;
      return {
        marks: 2, method: true, answer: String(ans), guide: '1 mark for a correct method with one arithmetic error.',
        check: () => (asMore ? ans + b * 11 === a * 12 : ans - b * 11 === a * 12),
        body: A => `<p>${c.who} ${c.verb} <b>${a}</b> ${c.box} of <b>12</b> ${c.x} and <b>${b}</b> ${c.box} of <b>11</b> ${c.y}.</p><p>${q}</p>${A.work(`${a} ${T} 12 = ${a * 12}, ${b} ${T} 11 = ${b * 11}, ${a * 12} ${asMore ? M : '+'} ${b * 11} = ${ans}`, 28)}${A.box(ans, { w: 26 })}`,
      };
    },
  });

  /* ====================== 3 and 6 times tables ====================== */
  const T36 = 'new_d_n8bvzswy_1_mwtaspor';

  add({
    id: T36 + '.straws', topics: [T36], level: 3,
    make(R) {
      const hex = R.int(2, 7), tri = R.int(3, 12), total = 6 * hex + 3 * tri, who = R.name();
      const shape = (n, r, rot) => D.shape({ pts: D.regular(n, r, rot), cls: 'bx', pad: 3 });
      const fig = D.row([{ fig: shape(6, 8, 30), cap: 'hexagon' }, { fig: shape(3, 8, 0), cap: 'triangle' }], 16);
      return {
        marks: 2, method: true, answer: `${tri} triangles`, guide: '1 mark for a correct method with one arithmetic error.',
        check: () => (total - hex * 6) / 3 === tri,
        body: A => `<p>${who} makes shapes from straws. Each side of a shape is one straw.</p>${fig}<p>${who} has <b>${total}</b> straws and makes <b>${hex}</b> hexagons. All the other straws are used to make triangles. How many triangles does ${who} make?</p>${A.work(`${hex} ${T} 6 = ${hex * 6}, ${total} ${M} ${hex * 6} = ${total - hex * 6}, ${total - hex * 6} ${V} 3 = ${tri}`, 18)}${A.box(tri, { unit: 'triangles', w: 24 })}`,
      };
    },
  });

  add({
    id: T36 + '.claim', topics: [T36], level: 2,
    make(R) {
      const f = R.int(0, 3), who = R.name();
      const odd = R.pick([9, 15, 21, 27, 33]), six = R.int(4, 12) * 6;
      const c = [
        { say: `${odd} is in the 3 times table, so it must be in the 6 times table too.`, yes: false, why: `No: ${odd} = 3 ${T} ${(odd) / 3}, but it is not in the 6 times table (it is between ${odd - 3} and ${odd + 3}).`, ok: () => odd % 3 === 0 && odd % 6 !== 0 },
        { say: `${six} is in the 6 times table, so it must be in the 3 times table too.`, yes: true, why: `Yes: every group of 6 is 2 groups of 3, so ${six} = ${six / 3} ${T} 3.`, ok: () => six % 6 === 0 && six % 3 === 0 },
        { say: 'Every number in the 3 times table is also in the 6 times table.', yes: false, why: 'No: for example, 9 is in the 3 times table but not in the 6 times table.', ok: () => range(1, 12).some(i => (i * 3) % 6 !== 0) },
        { say: 'Every number in the 6 times table is also in the 3 times table.', yes: true, why: 'Yes: 6 is 2 lots of 3, so every group of 6 can be split into 2 groups of 3.', ok: () => range(1, 12).every(i => (i * 6) % 3 === 0) },
      ][f];
      return {
        marks: 1, answer: `${c.yes ? 'Yes' : 'No'}, with a reason`,
        guide: c.yes ? `Accept a reason that links 6 to two lots of 3${f === 1 ? `, or shows ${six} = ${six / 3} ${T} 3` : '. Examples alone are not enough'}.` : 'Accept a correct counter-example or reason.',
        check: () => c.ok(),
        body: A => `<p>${who} says, “${c.say}”</p><p>Is ${who} correct? Circle your answer.</p>${A.circle(['Yes', 'No'], c.yes ? 0 : 1)}<p>Explain how you know.</p>${A.explain(c.why, 3)}`,
      };
    },
  });

  add({
    id: T36 + '.machine', topics: [T36], level: 2,
    make(R) {
      const k = R.pick([3, 6]), ins = R.ints(4, 3, 12);
      const hideIn = R.sample([0, 1, 2, 3], 2);                 // two columns hide the input, two the output
      const top = ins.map((v, i) => hideIn.includes(i) ? { a: v } : v);
      const bottom = ins.map((v, i) => hideIn.includes(i) ? v * k : { a: v * k });
      let s = D.box(40, 1, 34, 14) + D.txt(57, 10.4, `${T} ${k}`, { size: 7, bold: true });
      [[12, 38], [76, 102]].forEach(([a, b]) => s += D.line(a, 8, b, 8) + D.poly([[b, 8], [b - 3, 6.4], [b - 3, 9.6]], 'fillk'));
      s += D.txt(6, 9.4, 'in') + D.txt(110, 9.4, 'out');
      return {
        marks: 1, answer: ins.map((v, i) => String(hideIn.includes(i) ? v : v * k)).join(', ') + ' (left to right)', guide: 'All four missing numbers needed for the mark.',
        check: () => ins.every((v, i) => (hideIn.includes(i) ? top[i].a * k === bottom[i] : bottom[i].a / k === top[i])),
        body: A => `<p>Each number that goes into this machine is multiplied by <b>${k}</b>.</p>${D.svg(118, 16, s)}<p>Write the missing numbers in the table.</p>${A.table([['in', ...top], ['out', ...bottom]], { rowHead: true })}`,
      };
    },
  });

  /* ====================== 7 and 9 times tables ====================== */
  const T79 = 'new_d_n8bvzswy_2_mwtatg2a';

  add({
    id: T79 + '.line', topics: [T79], level: 1,
    make(R) {
      const k = R.pick([7, 9]), first = R.int(0, 5), vals = range(first, first + 7).map(i => i * k);
      const idx = R.pick([[2, 4, 6], [1, 4, 6], [2, 5, 7], [3, 5, 7], [1, 3, 6], [2, 4, 7]]);
      const boxes = idx.map(i => vals[i]);
      return {
        marks: 1, answer: boxes.join(', '), guide: 'All three needed for the mark.',
        check: () => boxes.every((v, j) => v % k === 0 && v / k === first + idx[j]),
        body: A => `<p>The marks on this number line go up in equal steps.</p><p>Write the three missing numbers.</p>${D.numberLine({ min: vals[0], max: vals[7], minor: k, major: k, labels: 'major', labelBoxes: boxes, width: 150 }, A)}`,
      };
    },
  });

  add({
    id: T79 + '.compare', topics: [T79], level: 2,
    make(R) {
      const sign = (x, y) => x < y ? '&lt;' : x > y ? '&gt;' : '=';
      const mul = () => {
        const a = R.int(3, 12), b = R.int(3, 12), l = { s: `7 ${T} ${a}`, v: 7 * a }, r = { s: `9 ${T} ${b}`, v: 9 * b };
        return Math.abs(l.v - r.v) <= 12 ? (R.chance(0.5) ? [l, r] : [r, l]) : null;
      };
      const dv = () => {
        const a = R.int(3, 12), b = R.chance(0.35) ? a : R.intNot(3, 12, [a]);
        const l = { s: `${7 * a} ${V} 7`, v: a }, r = { s: `${9 * b} ${V} 9`, v: b };
        return Math.abs(a - b) <= 2 ? (R.chance(0.5) ? [l, r] : [r, l]) : null;
      };
      const until = f => { for (let i = 0; i < 60; i++) { const r = f(); if (r) return r; } return null; };
      const rows = [until(mul), until(dv), until(mul)];
      if (rows.some(r => !r) || new Set(rows.flat().map(x => x.s)).size < 6) return null;
      const signs = rows.map(([l, r]) => sign(l.v, r.v));
      const calc = s => { const p = s.split(' '); return p[1] === T ? +p[0] * +p[2] : +p[0] / +p[2]; };
      return {
        marks: 1, answer: rows.map(([l, r], i) => `${l.s} ${signs[i]} ${r.s}`).join('; '), guide: 'All three signs needed for the mark.',
        check: () => rows.every(([l, r], i) => sign(calc(l.s), calc(r.s)) === signs[i]),
        body: A => `<p>Write <b>&lt;</b>, <b>&gt;</b> or <b>=</b> in each box.</p>${rows.map(([l, r], i) => `<div class="sent c"><span style="display:inline-block;width:30mm;text-align:right">${l.s}&nbsp;</span>${A.blank(signs[i], 12)}<span style="display:inline-block;width:30mm">&nbsp;${r.s}</span></div>`).join('')}`,
      };
    },
  });

  add({
    id: T79 + '.weeks', topics: [T79], level: 3,
    make(R) {
      const [p, q] = R.names(2), w = R.int(3, 12), diff = R.int(2, 9) * (R.chance(0.5) ? 1 : -1);
      const days = 7 * w + diff;
      if (days % 7 === 0) return null;
      const c = R.pick([
        { a: `${p} has been learning the piano for <b>${w} weeks</b>.`, b: `${q} has been learning the piano for <b>${days} days</b>.`, ask: 'Who has been learning for longer?' },
        { a: `${p}’s puppy is <b>${w} weeks</b> old.`, b: `${q}’s kitten is <b>${days} days</b> old.`, ask: 'Whose pet is older?' },
        { a: `${p}’s bean plant has been growing for <b>${w} weeks</b>.`, b: `${q}’s bean plant has been growing for <b>${days} days</b>.`, ask: 'Whose plant has been growing for longer?' },
      ]);
      const winner = diff > 0 ? q : p, by = Math.abs(diff);
      return {
        marks: 2, method: true, answer: `${winner}, by ${by} days`, guide: '2 marks for the correct name and number of days. 1 mark for a correct method with one arithmetic error.',
        check: () => (winner === q ? days - w * 7 : w * 7 - days) === by,
        body: A => `<p>${c.a}<br>${c.b}</p><p>${c.ask} By how many days?</p>${A.work(`${w} ${T} 7 = ${w * 7} days. ${Math.max(w * 7, days)} ${M} ${Math.min(w * 7, days)} = ${by}`, 24)}<div class="ar"><span class="au">Name</span><span class="ab" style="min-width:32mm">${A.red(winner)}</span><span class="gap"></span><span class="au">by</span><span class="ab" style="min-width:18mm">${A.red(by)}</span><span class="au">days</span></div>`,
      };
    },
  });

  /* ====================== Y4_NC_01 counting; 1,000 more or less ====================== */

  add({
    id: 'Y4_NC_01.more-less-table', topics: ['Y4_NC_01'], level: 2,
    make(R) {
      const ns = R.ints(3, 1005, 8995), given = R.shuffle([0, 1, 2]);
      const rows = ns.map((n, i) => [n - 1000, n, n + 1000].map((v, j) => j === given[i] ? v : { a: v }));
      const val = c => typeof c === 'object' ? c.a : c;
      return {
        marks: 2, answer: rows.map(r => r.map(c => F.n(val(c))).join(' | ')).join('; '),
        guide: '2 marks for all six correct. 1 mark for four or five correct.',
        check: () => rows.every(r => val(r[1]) - val(r[0]) === 1000 && val(r[2]) - val(r[1]) === 1000 && r.filter(c => typeof c !== 'object').length === 1),
        body: A => `<p>Complete the table.</p>${A.table(rows.map(r => r.map(c => typeof c === 'object' ? { a: F.n(c.a) } : F.n(c))), { head: ['1,000 less', 'Number', '1,000 more'] })}`,
      };
    },
  });

  add({
    id: 'Y4_NC_01.circle-25', topics: ['Y4_NC_01'], level: 2,
    make(R) {
      const k = R.int(2, 3), who = R.name();
      const good = R.ints(k, 5, 48).map(i => i * 25);
      const bad = R.ints(5 - k, 1, 11).map(h => h * 100 + R.pick([5, 15, 20, 30, 35, 45, 55, 60, 65, 70, 80, 85, 90, 95]));
      const nums = R.shuffle([...good, ...bad]);
      if (new Set(nums).size < 5) return null;
      const right = rightIdx(nums.map(v => good.includes(v)));
      return {
        marks: 1, answer: right.map(i => F.n(nums[i])).join(' and ').replace(/ and (?=.* and )/, ', '), guide: 'All correct numbers circled, and no others.',
        check: () => right.length === k && nums.every((v, i) => ['00', '25', '50', '75'].includes(String(v).slice(-2)) === right.includes(i)),
        body: A => `<p>${who} counts on in <b>25s</b> from 0.</p><p>Circle <b>all</b> the numbers that ${who} will say.</p>${A.circle(nums.map(v => F.n(v)), right)}`,
      };
    },
  });

  add({
    id: 'Y4_NC_01.both-say', topics: ['Y4_NC_01'], level: 2,
    make(R) {
      const [a, b, top] = R.pick([[6, 7, 2], [6, 9, 4], [6, 9, 4], [7, 9, 1]]), l = F.lcm(a, b);
      const ans = l * R.int(1, top), [p, q] = R.names(2), half = Math.floor(l / 2);
      const lo = ans - R.int(3, half), hi = ans + R.int(3, half);
      return {
        marks: 1, answer: String(ans),
        check: () => { const hit = range(lo + 1, hi - 1).filter(n => n % a === 0 && n % b === 0); return hit.length === 1 && hit[0] === ans; },
        body: A => `<p>${p} counts in <b>${a}s</b> from 0.<br>${q} counts in <b>${b}s</b> from 0.</p><p>Write a number between <b>${lo}</b> and <b>${hi}</b> that they will <b>both</b> say.</p>${A.box(ans, { w: 26 })}`,
      };
    },
  });

  /* ====================== Y4_NC_02 counting back through zero ====================== */

  add({
    id: 'Y4_NC_02.jumps', topics: ['Y4_NC_02'], level: 2,
    make(R) {
      const k = R.int(2, 5), n = R.int(4, 7), up = R.int(1, n - 2), rem = R.chance(0.5) ? 0 : R.int(1, k - 1);
      const start = up * k + rem, end = start - n * k, who = R.name();
      if (end >= 0 || start > 20) return null;
      return {
        marks: 1, answer: String(n),
        check: () => { let x = start, c = 0; while (x > end) { x -= k; c++; } return x === end && c === n; },
        body: A => `<p>${who} starts at <b>${F.n(start)}</b> and counts <b>back</b> in <b>${k}s</b>.</p><div class="sent c">${F.n(start)},&nbsp;&nbsp;${F.n(start - k)},&nbsp;&nbsp;…,&nbsp;&nbsp;${F.n(end)}</div><p>How many jumps of ${k} does it take to get from ${F.n(start)} to ${F.n(end)}?</p>${A.box(n, { unit: 'jumps', w: 22 })}`,
      };
    },
  });

  add({
    id: 'Y4_NC_02.lift', topics: ['Y4_NC_02'], level: 2,
    make(R) {
      const LO = -3, HI = 5, who = R.name(), f = R.int(0, 2);
      const start = R.int(1, HI), low = R.int(LO, -1);
      const downBy = start - low;
      const upBy = R.int(1, 4), end = low + upBy;
      if (f === 2 && (end > HI || end === start)) return null;
      const lift = at => {
        const h = 6.2;
        let s = '';
        for (let fl = HI; fl >= LO; fl--) {
          const y = 1 + (HI - fl) * h;
          s += D.box(24, y, 56, h, fl < 0 ? 'shape' : 'bx') + D.txt(21, y + h / 2 + 1.3, F.n(fl), { size: 3.8, anchor: 'end' });
          if (fl === at) s += D.box(45, y + 0.6, 14, h - 1.2, 'bx') + D.txt(52, y + h / 2 + 1.1, 'lift', { size: 3.2, bold: true });
        }
        const gy = 1 + (HI + 1) * h;
        s += D.line(18, gy, 92, gy, 'seg') + D.txt(82, gy - 1.5, 'ground', { size: 3.2, anchor: 'start' }) + D.txt(8, 1 + h * 4.5 + 1.3, 'Floor', { size: 3.4 });
        return D.svg(96, (HI - LO + 1) * h + 2, s);
      };
      const q = f === 0 ? { text: `${who} gets into the lift on floor <b>${F.n(start)}</b>. The lift goes <b>down ${downBy}</b> floors. Which floor is the lift on now?`, ans: low, shown: F.n(low), unit: '', pre: 'floor', ok: () => start - downBy === low }
        : f === 1 ? { text: `The lift is on floor <b>${F.n(start)}</b>. ${who} wants to go to floor <b>${F.n(low)}</b>. How many floors <b>down</b> must the lift go?`, ans: downBy, shown: String(downBy), unit: 'floors', pre: '', ok: () => range(low + 1, start).length === downBy }
          : { text: `The lift starts on floor <b>${F.n(start)}</b>. It goes <b>down ${downBy}</b> floors and then <b>up ${upBy}</b> floor${upBy > 1 ? 's' : ''}. Which floor is the lift on now?`, ans: end, shown: F.n(end), unit: '', pre: 'floor', ok: () => start - downBy + upBy === end };
      return {
        marks: 1, answer: (q.pre ? 'Floor ' : '') + q.shown + (q.unit ? ' ' + q.unit : ''),
        check: () => q.ok() && low >= LO && low < 0,
        body: A => `${lift(start)}<p>${q.text}</p>${A.box(q.shown, { unit: q.unit, pre: q.pre, w: 22 })}`,
      };
    },
  });

  add({
    id: 'Y4_NC_02.will-say', topics: ['Y4_NC_02'], level: 2,
    make(R) {
      const k = R.int(3, 5), start = R.int(5, 14), n = R.int(Math.floor(start / k) + 2, Math.floor(start / k) + 4);
      const yes = R.chance(0.5), target = start - n * k + (yes ? 0 : R.pick([1, -1])), who = R.name();
      if (target >= -1) return null;
      const said = [];
      for (let x = start; x >= target - k + 1; x -= k) said.push(x);
      const shown = said.map(v => F.n(v)).join(', ');
      return {
        marks: 1, answer: `${yes ? 'Yes' : 'No'}, with a reason`,
        guide: yes ? `Accept a list that reaches ${F.n(target)}.` : `Accept a correct list showing that ${F.n(target)} is missed out.`,
        check: () => said.includes(target) === yes && (((start - target) % k) === 0) === yes,
        body: A => `<p>${who} starts at <b>${start}</b> and counts back in <b>${k}s</b>.</p><p>Will ${who} say the number <b>${F.n(target)}</b>? Circle your answer.</p>${A.circle(['Yes', 'No'], yes ? 0 : 1)}<p>Explain how you know.</p>${A.explain(`${yes ? 'Yes' : 'No'}: the numbers are ${shown}`, 3)}`,
      };
    },
  });

  /* ====================== Y4_NC_03 compare, order, round ====================== */

  add({
    id: 'Y4_NC_03.digit-cards', topics: ['Y4_NC_03'], level: 2,
    make(R) {
      const digits = R.sample(R.chance(0.35) ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
      const f = R.int(0, 3);
      const kinds = [
        ['greatest', 'number', () => true, true], ['smallest', 'number', () => true, false],
        ['greatest', 'even number', n => n % 2 === 0, true], ['smallest', 'odd number', n => n % 2 === 1, false],
      ];
      const [word, noun, ok, big] = kinds[f];
      const all = perms(digits).filter(p => p[0] !== 0).map(p => +p.join('')).filter(ok);
      if (!all.length) return null;
      const ans = big ? Math.max(...all) : Math.min(...all);
      let s = '';
      digits.forEach((d, i) => s += D.box(1 + i * 20, 1, 15, 19) + D.txt(8.5 + i * 20, 13.5, d, { size: 9, bold: true }));
      return {
        marks: 1, answer: F.n(ans),
        check: () => String(ans).split('').sort().join('') === digits.slice().sort().join('') && ok(ans) && all.every(n => big ? n <= ans : n >= ans),
        body: A => `<p>Here are four digit cards.</p>${D.svg(77, 21, s)}<p>Use each card once. Make the <b>${word}</b> 4-digit ${noun} you can.</p>${A.box(ans, { w: 30 })}`,
      };
    },
  });

  add({
    id: 'Y4_NC_03.missing-digit', topics: ['Y4_NC_03'], level: 3,
    make(R) {
      const other = R.int(1200, 9800), str = String(other).split('').map(Number);
      const pos = R.pick([1, 2]), d = str.slice();
      d[pos + 1] = R.intNot(0, 9, [d[pos + 1]]);
      const op = R.chance(0.5) ? '>' : '<';
      const made = x => { const t = d.slice(); t[pos] = x; return +t.join(''); };
      const good = range(0, 9).filter(x => op === '>' ? made(x) > other : made(x) < other);
      if (good.length < 2 || good.length > 7) return null;
      const box = '<span class="ab in" style="min-width:8mm"></span>';
      const t = d.map(String);
      const left = (t[0] + ',' + [1, 2, 3].map(i => i === pos ? box : t[i]).join(''));
      return {
        marks: 1, answer: good.join(', '), guide: 'All correct digits circled, and no others.',
        check: () => range(0, 9).every(x => { const w = String(made(x)), o = String(other); return (op === '>' ? w > o : w < o) === good.includes(x); }),
        body: A => `<p>One digit is missing from this statement.</p><div class="sent c">${left}&nbsp;&nbsp;${op === '>' ? '&gt;' : '&lt;'}&nbsp;&nbsp;${F.n(other)}</div><p>Circle <b>all</b> the digits that could go in the box to make it correct.</p>${A.circle(range(0, 9), good).replace('class="circles"', 'class="circles" style="gap:2mm"')}`,
      };
    },
  });

  add({
    id: 'Y4_NC_03.table', topics: ['Y4_NC_03'], level: 3,
    make(R) {
      const c = R.pick([
        { intro: 'The table shows how many people visited a castle.', head: ['Month', 'Visitors'], cats: ['April', 'May', 'June', 'July'], one: 'month', most: 'had the second greatest number of visitors', round: x => `Round the number of visitors in <b>${x}</b> to the nearest <b>10</b>.` },
        { intro: 'The table shows the heights of four mountains.', head: ['Mountain', 'Height (m)'], cats: ['Eagle Peak', 'Grey Fell', 'Stone Top', 'Cloud Hill'], one: 'mountain', most: 'is the second highest', round: x => `Round the height of <b>${x}</b> to the nearest <b>10</b> metres.` },
        { intro: 'The table shows how many points four teams scored in a computer game.', head: ['Team', 'Points'], cats: ['Red', 'Blue', 'Green', 'Gold'], one: 'team', most: 'came second', round: x => `Round the points scored by the <b>${x}</b> team to the nearest <b>10</b>.` },
      ]);
      const th = R.int(1, 7), h = R.int(1, 8);
      // close numbers: same thousands for three of them, so hundreds, tens and ones matter
      const vals = [th * 1000 + h * 100 + R.int(11, 99), th * 1000 + h * 100 + R.int(11, 99), th * 1000 + R.int(0, 9) * 100 + R.int(11, 99), (th + R.pick([0, 1])) * 1000 + R.int(0, 9) * 100 + R.int(11, 99)];
      if (new Set(vals).size < 4) return null;
      const v = R.shuffle(vals), sorted = v.slice().sort((a, b) => b - a), second = v.indexOf(sorted[1]);
      const pickable = [0, 1, 2, 3].filter(i => v[i] % 10 !== 0 && v[i] % 10 !== 5);
      if (!pickable.length) return null;
      const j = R.pick(pickable), rounded = roundTo(v[j], 10);
      return {
        marks: 2, answer: `(a) ${c.cats[second]} (b) ${F.n(rounded)}`, guide: '1 mark for each part.',
        check: () => v.filter(x => x > v[second]).length === 1 && Math.abs(rounded - v[j]) < 5 && rounded % 10 === 0,
        body: A => `<p>${c.intro}</p>${A.table([[c.head[1], ...v.map(x => F.n(x))]], { head: [c.head[0], ...c.cats], rowHead: true })}${A.part('a', `Which ${c.one} ${c.most}?${A.line(c.cats[second], 45)}`)}${A.part('b', `${c.round(c.cats[j])}${A.box(rounded, { w: 28 })}`)}`,
      };
    },
  });

  /* ====================== Y4_NC_04 Roman numerals to 100 ====================== */

  add({
    id: 'Y4_NC_04.match', topics: ['Y4_NC_04'], level: 1,
    make(R) {
      const [a, b] = R.sample([[40, 60], [14, 16], [9, 11], [24, 26], [44, 66], [39, 41], [49, 51], [89, 91], [94, 96], [4, 6]], 2);
      const vals = R.shuffle([...a, ...b]), shown = R.shuffle(vals);
      const pairs = vals.map((v, i) => [i, shown.indexOf(v)]);
      return {
        marks: 1, answer: vals.map(v => `${F.roman(v)} → ${v}`).join('; '), guide: 'All four lines correct for the mark.',
        check: () => pairs.every(([i, j]) => unroman(F.roman(vals[i])) === shown[j]) && new Set(vals).size === 4,
        body: A => `<p>Draw a line to match each Roman numeral to its number.</p>${A.match(vals.map(v => F.roman(v)), shown, pairs)}`,
      };
    },
  });

  add({
    id: 'Y4_NC_04.problem', topics: ['Y4_NC_04'], level: 3,
    make(R) {
      const plus = R.chance(0.5), a = plus ? R.int(14, 58) : R.int(45, 99), b = plus ? R.int(7, 39) : R.int(7, 38);
      const ans = plus ? a + b : a - b, who = R.name(), r = F.roman;
      if (ans > 100 || ans < 4 || a === b) return null;
      const c = R.pick(plus ? [
        { text: `${who} has <b>${r(a)}</b> marbles and wins <b>${r(b)}</b> more.`, q: `How many marbles does ${who} have now?` },
        { text: `There are <b>${r(a)}</b> red beads and <b>${r(b)}</b> white beads in a jar.`, q: 'How many beads are there altogether?' },
      ] : [
        { text: `A book has <b>${r(a)}</b> pages. ${who} has read <b>${r(b)}</b> pages.`, q: 'How many pages are left to read?' },
        { text: `A baker makes <b>${r(a)}</b> rolls and sells <b>${r(b)}</b> of them.`, q: 'How many rolls are left?' },
      ]);
      return {
        marks: 2, method: true, answer: r(ans), guide: `2 marks for ${r(ans)}. 1 mark for ${ans} not written as a Roman numeral, or a correct method with one error.`,
        check: () => unroman(r(ans)) === (plus ? unroman(r(a)) + unroman(r(b)) : unroman(r(a)) - unroman(r(b))),
        body: A => `<p>${c.text}</p><p>${c.q} Write your answer in <b>Roman numerals</b>.</p>${A.work(`${r(a)} = ${a}, ${r(b)} = ${b}. ${a} ${plus ? '+' : M} ${b} = ${ans} = ${r(ans)}`, 28)}${A.box(r(ans), { w: 34 })}`,
      };
    },
  });

  add({
    id: 'Y4_NC_04.mistake', topics: ['Y4_NC_04'], level: 2,
    make(R) {
      const f = R.int(0, 3), who = R.name();
      let n, wrong, why;
      if (f === 0) {
        n = R.int(0, 8) * 10 + 4; wrong = F.roman(n).replace('IV', 'IIII');
        why = '4 is written IV (1 less than 5), not IIII.';
      } else if (f === 1) {
        n = 40 + R.pick([0, 1, 2, 3, 5, 6, 7, 8]); wrong = F.roman(n).replace('XL', 'XXXX');
        why = '40 is written XL (10 less than 50), not XXXX.';
      } else if (f === 2) {
        n = R.int(0, 8) * 10 + 9; wrong = F.roman(n).replace('IX', 'VIIII');
        why = '9 is written IX (1 less than 10), not VIIII.';
      } else {
        n = R.pick([49, 99]); wrong = n === 49 ? 'IL' : 'IC';
        why = `I can only be taken from V or X. ${n} is ${n - 9} and 9: ${F.roman(n - 9)} then IX.`;
      }
      const right = F.roman(n);
      return {
        marks: 1, answer: `${right}, with the mistake explained`, guide: `Both needed: ${right} and a sensible explanation of the mistake.`,
        check: () => unroman(right) === n && wrong !== right && unroman(wrong) === n,
        body: A => `<p>${who} writes the number <b>${n}</b> as <b>${wrong}</b>. This is not correct.</p><p>Explain the mistake.</p>${A.explain(why, 2)}<p style="margin-top:3mm">Write ${n} correctly in Roman numerals.</p>${A.box(right, { w: 34 })}`,
      };
    },
  });
})();
