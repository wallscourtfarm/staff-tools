/* More Year 4 question types so every topic has at least six different ones: Multiplication and Division,
 * Addition and Subtraction, Measures, Money and Time. See src/GENERATORS.md for the rules.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const { svg, txt, line, box } = D;
  const T = F.times, V = F.div, M = F.minus;
  const range = n => [...Array(n).keys()];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const sent = s => `<div class="sent c">${s}</div>`;
  const gap = '&emsp;&emsp;';
  const digitsOf = n => String(n).split('').map(Number);
  const factorPairs = n => { const out = []; for (let a = 1; a * a <= n; a++) if (n % a === 0) out.push([a, n / a]); return out; };
  const twoNames = R => R.names(2);

  /* printed column layout: rows [{d, op, rule, dbl}], W digit columns */
  const columns = (rows, W) => `<table class="wmt" style="margin:1mm auto">` + rows.map(r => {
    const cells = Array(W - String(r.d).length).fill('').concat(String(r.d).split(''));
    return `<tr class="${r.rule ? 'rule' : ''}${r.dbl ? ' dbl' : ''}"><td class="op" style="height:7.5mm;line-height:1">${r.op || ''}</td>` +
      cells.map(c => `<td style="height:7.5mm;line-height:1">${c}</td>`).join('') + `</tr>`;
  }).join('') + `</table>`;

  /* ======================= Y4_009: remainders ======================= */
  add({
    id: 'Y4_009.tick-remainder', topics: ['Y4_009'], level: 2,
    make(R) {
      const r = R.int(1, 4);
      const calc = want => {
        for (let k = 0; k < 100; k++) {
          const d = R.int(Math.max(3, r + 1), 9), n = R.int(14, 89), m = n % d;
          if (n >= 3 * d && (want ? m === r : m !== r)) return [n, d];
        }
        return null;
      };
      const list = [calc(true), calc(true), calc(false), calc(false)];
      if (list.some(x => !x) || new Set(list.map(x => x[0])).size < 4) return null;
      const opts = R.shuffle(list), idx = range(4).filter(i => opts[i][0] % opts[i][1] === r);
      const show = ([n, d]) => `${n} ${V} ${d}`;
      return {
        marks: 1, answer: idx.map(i => show(opts[i])).join(' and '),
        guide: 'Both correct calculations must be ticked, and no others.',
        check: () => idx.length === 2 && opts.every(([n, d], i) => (n - Math.floor(n / d) * d === r) === idx.includes(i)),
        body: A => `<p>Tick the <b>two</b> calculations that have a remainder of <b>${r}</b>.</p>${A.tick(opts.map(show), idx)}`,
      };
    },
  });
  add({
    id: 'Y4_009.big-remainder', topics: ['Y4_009'], level: 2,
    make(R) {
      const d = R.int(3, 9), q = R.int(4, 11), r = R.int(1, d - 1), n = q * d + r, who = R.name();
      if (n > 99) return null;
      return {
        marks: 2, answer: `${q} r ${r}`,
        guide: `Award 1 mark for explaining that the remainder ${r + d} is greater than ${d} (so another group of ${d} can be made). Award 1 mark for ${q} remainder ${r}.`,
        check: () => (q - 1) * d + (r + d) === n && Math.floor(n / d) === q && n % d === r,
        body: A => `<p>${who} says,</p>${sent(`“${n} ${V} ${d} = ${q - 1} remainder ${r + d}”`)}<p>Explain how you can tell that ${who} has not finished the division.</p>${A.explain(`The remainder, ${r + d}, is bigger than ${d}, so another group of ${d} can be made.`, 2)}<p style="margin-top:3mm">Write the correct answer.</p>${sent(`${n} ${V} ${d} = ${A.blank(q)}&nbsp;remainder&nbsp;${A.blank(r)}`)}`,
      };
    },
  });
  add({
    id: 'Y4_009.fill-last', topics: ['Y4_009'], level: 3,
    make(R) {
      const c = R.pick([
        { say: 'packs muffins into boxes', things: 'muffins', one: 'box', many: 'boxes', sizes: [4, 6, 8, 9] },
        { say: 'puts eggs into egg boxes', things: 'eggs', one: 'egg box', many: 'egg boxes', sizes: [6] },
        { say: 'sticks photos onto the pages of an album', things: 'photos', one: 'page', many: 'pages', sizes: [4, 6, 8] },
        { say: 'puts bottles into crates', things: 'bottles', one: 'crate', many: 'crates', sizes: [6, 8, 9] },
        { say: 'plants bulbs in rows', things: 'bulbs', one: 'row', many: 'rows', sizes: [5, 7, 8, 9] },
      ]);
      const d = R.pick(c.sizes), q = R.int(4, 11), r = R.int(1, d - 1), n = q * d + r, who = R.name(), need = d - r;
      if (n > 99 || n < 20 || need === r || need < 2) return null;
      return {
        marks: 2, method: true, answer: `${q} full ${c.many}; ${need} more`,
        guide: `Award 1 mark for each correct answer. If neither is correct, award 1 mark for ${n} ${V} ${d} = ${q} r ${r}.`,
        check: () => (q + 1) * d - n === need && need > 0 && need < d && q * d <= n,
        body: A => `<p>${who} ${c.say}.</p><p>There are <b>${n}</b> ${c.things}. Each full ${c.one} has <b>${d}</b> ${c.things}.</p><p>How many ${c.many} can ${who} fill? How many <b>more</b> ${c.things} would ${who} need to fill one more ${c.one}?</p>${A.work(`${n} ${V} ${d} = ${q} r ${r}<br>${d} ${M} ${r} = ${need}`, 22)}${A.boxes([[q, `full ${c.many}`], [need, `more ${c.things}`]], { w: 18 })}`,
      };
    },
  });

  /* ======================= Y4_011: × and ÷ by 10 and 100 ======================= */
  add({
    id: 'Y4_011.true-false', topics: ['Y4_011'], level: 2,
    make(R) {
      const truths = R.shuffle([true, true, false, R.chance(0.5)]);
      const bases = R.ints(4, 12, 98);
      if (bases.some(b => b % 10 === 0)) return null;
      const rows = bases.map((b, i) => {
        const k = R.pick([10, 100]);
        if (truths[i]) return { big: b * k, k, small: b };
        const kind = R.int(0, 2);
        if (kind === 0) return { big: b * k, k: k === 10 ? 100 : 10, small: b };           // wrong number of times
        if (kind === 1) return { big: (Math.floor(b / 10) * 100 + b % 10) * k, k, small: b };  // extra zero in the middle
        return { big: b, k, small: b * k };                                                 // the wrong way round
      });
      const val = rows.map(x => x.small * x.k === x.big);
      return {
        marks: 1, answer: val.map((v, i) => `${i + 1}: ${v ? 'True' : 'False'}`).join(', '), guide: 'All four rows must be correct.',
        check: () => rows.every((x, i) => (x.big / x.k === x.small) === truths[i]),
        body: A => `<p>Tick <b>True</b> or <b>False</b> for each statement.</p>${A.table(rows.map((x, i) => [`${F.n(x.big)} is ${x.k} times the size of ${F.n(x.small)}`, val[i] ? { a: '✓' } : '', val[i] ? '' : { a: '✓' }]), { head: ['Statement', 'True', 'False'] })}`,
      };
    },
  });
  add({
    id: 'Y4_011.two-step', topics: ['Y4_011'], level: 3,
    make(R) {
      const c = R.pick([
        { things: 'beads', pack: 'bags', each: 'bag', into: 'jars', one: 'jar' },
        { things: 'paper clips', pack: 'boxes', each: 'box', into: 'trays', one: 'tray' },
        { things: 'stickers', pack: 'rolls', each: 'roll', into: 'folders', one: 'folder' },
        { things: 'seeds', pack: 'packets', each: 'packet', into: 'tubs', one: 'tub' },
        { things: 'raffle tickets', pack: 'books', each: 'book', into: 'piles', one: 'pile' },
      ]);
      const up = R.chance(0.65), size = up ? 100 : 10, parts = up ? 10 : 100;
      const n = up ? R.int(12, 89) : R.int(12, 89) * 10, who = R.name();
      if (up && n % 10 === 0) return null;
      const tot = n * size, ans = tot / parts;
      return {
        marks: 2, method: true, answer: F.n(ans), guide: `Award 1 mark for the total, ${F.n(tot)}.`,
        check: () => ans * parts === n * size && Number.isInteger(ans),
        body: A => `<p>${who} has <b>${F.n(n)}</b> ${c.pack} of ${c.things}. There are <b>${size}</b> ${c.things} in each ${c.each}.</p><p>${who} shares all the ${c.things} equally between <b>${parts}</b> ${c.into}.</p><p>How many ${c.things} go in each ${c.one}?</p>${A.work(`${F.n(n)} ${T} ${size} = ${F.n(tot)}<br>${F.n(tot)} ${V} ${parts} = ${F.n(ans)}`, 28)}${A.box(F.n(ans), { unit: c.things })}`,
      };
    },
  });

  /* ======================= Y4_012: rearranging × and ÷, any order ======================= */
  add({
    id: 'Y4_012.array', topics: ['Y4_012'], level: 2,
    make(R) {
      const a = R.int(2, 5), b = R.int(a + 1, 10), p = a * b;
      return {
        marks: 2, answer: `${a} ${T} ${b} = ${p}, ${b} ${T} ${a} = ${p}, ${p} ${V} ${a} = ${b}, ${p} ${V} ${b} = ${a}`,
        guide: 'Award 2 marks for all four correct number sentences. Award 1 mark for two or three correct. The two multiplications may be in either order, and so may the two divisions.',
        check: () => (D.array({ rows: a, cols: b }).match(/<circle/g) || []).length === p && p / a === b && p / b === a,
        body: A => {
          const s = (x, op, y, z) => `<span style="white-space:nowrap">${A.blank(x, 13)}&nbsp;${op}&nbsp;${A.blank(y, 13)}&nbsp;=&nbsp;${A.blank(z, 13)}</span>`;
          return `<p>Write <b>two multiplications</b> and <b>two divisions</b> that this array shows.</p>${D.array({ rows: a, cols: b, gap: 6 })}${sent(s(a, T, b, p) + gap + s(b, T, a, p))}${sent(s(p, V, a, b) + gap + s(p, V, b, a))}`;
        },
      };
    },
  });
  add({
    id: 'Y4_012.shapes', topics: ['Y4_012'], level: 2,
    make(R) {
      const [s1, s2] = R.sample(['circle', 'square', 'triangle', 'star', 'heart'], 2), k = R.int(3, 9);
      // each option: [left, op, right, result] using 'x' (first shape), 'y' (second shape) and 'k'
      const right = [['k', T, 'x', 'y'], ['y', V, 'k', 'x'], ['y', V, 'x', 'k']];
      const wrong = [['y', T, 'k', 'x'], ['k', V, 'y', 'x'], ['x', V, 'k', 'y'], ['x', V, 'y', 'k'], ['k', T, 'y', 'x'], ['k', V, 'x', 'y']];
      const opts = R.shuffle([...R.sample(right, 2), ...R.sample(wrong, 2)]);
      const holds = (o, x) => { const v = { x, y: x * k, k }, res = o[1] === T ? v[o[0]] * v[o[2]] : v[o[0]] / v[o[2]]; return Math.abs(res - v[o[3]]) < 1e-9; };
      const idx = range(4).filter(i => right.includes(opts[i]));
      const sym = t => t === 'k' ? k : D.sym(t === 'x' ? s1 : s2, 5.5);
      const show = o => `${sym(o[0])} ${o[1]} ${sym(o[2])} = ${sym(o[3])}`;
      return {
        marks: 1, answer: idx.map(i => show(opts[i])).join('<br>'), guide: 'Both correct sentences must be ticked, and no others.',
        check: () => idx.length === 2 && opts.every((o, i) => [4, 7, 13].every(x => holds(o, x)) === idx.includes(i)),
        body: A => `<p>Each shape stands for a number.</p>${sent(`<b>${show(['x', T, 'k', 'y'])}</b>`)}<p>Tick the <b>two</b> number sentences that must also be true.</p>${A.tick(opts.map(show), idx, { col: true })}`,
      };
    },
  });
  add({
    id: 'Y4_012.who-more', topics: ['Y4_012'], level: 2,
    make(R) {
      const c = R.pick([['bags', 'marbles', 'bag'], ['boxes', 'pencils', 'box'], ['packs', 'cards', 'pack'], ['plates', 'grapes', 'plate'], ['pots', 'beads', 'pot']]);
      const [who, other] = twoNames(R), b = R.int(3, 8), a = R.int(b + 1, 12), p = a * b;
      return {
        marks: 1, answer: `No: both have ${p} ${c[1]}`,
        guide: `Accept an explanation that ${a} ${T} ${b} and ${b} ${T} ${a} give the same answer (${p}), so they have the same number of ${c[1]}.`,
        check: () => range(a).reduce(s => s + b, 0) === range(b).reduce(s => s + a, 0),
        body: A => `<p>${who} has <b>${a}</b> ${c[0]} with <b>${b}</b> ${c[1]} in each ${c[2]}.</p><p>${other} has <b>${b}</b> ${c[0]} with <b>${a}</b> ${c[1]} in each ${c[2]}.</p><p>${who} says, “I have more ${c[1]} than ${other} because I have more ${c[0]}.”</p><p>Is ${who} correct? Explain how you know.</p>${A.explain(`No. ${a} ${T} ${b} = ${p} and ${b} ${T} ${a} = ${p}, so they have the same number.`, 3)}`,
      };
    },
  });

  /* ======================= Y4_013: distributive law ======================= */
  add({
    id: 'Y4_013.grid-picture', topics: ['Y4_013'], level: 2,
    make(R) {
      const a = R.int(3, 7), o = R.int(2, 8), n = 10 + o, p = a * n, c = 5;
      let s = '', whites = 0, greys = 0;
      for (let y = 0; y < a; y++) for (let x = 0; x < n; x++) {
        const gx = x < 10 ? 0 : 2.5;
        s += box(1 + x * c + gx, 1 + y * c, c, c, x < 10 ? 'bx' : 'shape');
        if (x < 10) whites++; else greys++;
      }
      const fig = svg(n * c + 4.5, a * c + 2, s);
      return {
        marks: 1, answer: `10, ${o}, ${n}, ${p}`, guide: 'All four numbers needed.',
        check: () => whites === a * 10 && greys === a * o && whites + greys === p,
        body: A => `<p>The diagram shows <b>${a}</b> rows of squares, split into a white part and a grey part.</p>${fig}<p>Use the diagram to write the missing numbers.</p>${sent(`(${a} ${T} ${A.blank(10, 13)}) + (${a} ${T} ${A.blank(o, 13)}) = ${a} ${T} ${A.blank(n, 13)}`)}<p>How many squares are there altogether?</p>${A.box(p, { unit: 'squares' })}`,
      };
    },
  });
  add({
    id: 'Y4_013.combine', topics: ['Y4_013'], level: 2,
    make(R) {
      const sum = R.pick([20, 100, 100]);
      const x = sum === 100 ? R.int(23, 77) : R.int(11, 14) + R.pick([0, 0, 2]), y = sum - x;
      if (x % 10 === 0 || x === y) return null;
      const c = R.pick([['boxes', 'pencils', 'box'], ['packs', 'stickers', 'pack'], ['bags', 'apples', 'bag'], ['trays', 'bread rolls', 'tray'], ['packets', 'balloons', 'packet']]);
      const k = R.int(3, 9), tot = sum * k, who = R.name();
      const days = R.pick([['On Monday', 'On Tuesday'], ['In the morning', 'In the afternoon'], ['In June', 'In July']]);
      return {
        marks: 1, answer: `${sum} and ${F.n(tot)}`, guide: 'Both numbers needed.',
        check: () => x * k + y * k === tot,
        body: A => `<p>${who} runs a shop. There are <b>${k}</b> ${c[1]} in each ${c[2]}.</p><p>${days[0]} ${who} sells <b>${x}</b> ${c[0]}. ${days[1]} ${who} sells <b>${y}</b> ${c[0]}.</p><p>Write the missing numbers to find how many ${c[1]} are sold altogether.</p>${sent(`(${x} ${T} ${k}) + (${y} ${T} ${k}) = ${A.blank(sum, 16)} ${T} ${k} = ${A.blank(F.n(tot), 20)}`)}`,
      };
    },
  });

  /* ======================= Y4_NC_05: column addition and subtraction ======================= */
  add({
    id: 'Y4_NC_05.mistake', topics: ['Y4_NC_05'], level: 3,
    make(R) {
      const i = R.int(0, 2), place = ['ones', 'tens', 'hundreds'][i];
      const da = [], db = [];
      for (let j = 0; j < 4; j++) {
        let x, y;
        if (j === i) { x = R.int(0, 7); y = R.int(x + 1, 9); if (y - x === 5) return null; }
        else if (j === 3) { y = R.int(1, 6); x = R.int(y + 2, 9); }
        else if (j === i + 1) { y = R.int(0, 7); x = R.int(y + 1, 9); }
        else { y = R.int(0, 8); x = R.int(y, 9); }
        da.push(x); db.push(y);
      }
      const num = d => d.reduce((s, x, j) => s + x * Math.pow(10, j), 0);
      const a = num(da), b = num(db), right = a - b, wrong = num(da.map((x, j) => Math.abs(x - db[j]))), who = R.name();
      return {
        marks: 2, answer: F.n(right),
        guide: `Award 1 mark for explaining that in the ${place} column ${who} worked out ${db[i]} ${M} ${da[i]} (the digits the wrong way round) instead of exchanging. Award 1 mark for ${F.n(right)}.`,
        check: () => right + b === a && wrong !== right && Math.floor(wrong / Math.pow(10, i)) % 10 === db[i] - da[i],
        body: A => `<p>${who} makes a mistake in this subtraction.</p>${columns([{ d: a }, { d: b, op: M }, { d: wrong, rule: true, dbl: true }], 4)}<p>Explain the mistake.</p>${A.explain(`In the ${place} column ${who} did ${db[i]} ${M} ${da[i]} instead of exchanging to do ${da[i] + 10} ${M} ${db[i]}.`, 2)}${A.box(F.n(right), { label: 'Correct answer' })}`,
      };
    },
  });
  add({
    id: 'Y4_NC_05.pyramid', topics: ['Y4_NC_05'], level: 3,
    make(R) {
      const x = R.int(1050, 2900), y = R.int(1050, 2900), z = R.int(1050, 2900);
      const m1 = x + y, m2 = y + z, top = m1 + m2, mirror = R.chance(0.5), downward = R.chance(0.5);
      if (top > 9999 || x === y || y === z || x === z || top % 10 === 0) return null;
      // layers from the top; given shows which bricks are printed
      let rows = [[top], [m1, m2], [x, y, z]];
      let given = downward ? [[true], [true, false], [true, false, false]] : [[false], [true, false], [true, false, true]];
      if (mirror) { rows = rows.map(r => r.slice().reverse()); given = given.map(r => r.slice().reverse()); }
      const hidden = []; rows.forEach((r, i) => r.forEach((v, j) => { if (!given[i][j]) hidden.push(v); }));
      const w = 34, h = 11;
      const fig = A => {
        let s = '';
        rows.forEach((r, i) => r.forEach((v, j) => {
          const bx = 1 + (2 - i) * w / 2 + j * w, by = 1 + i * h;
          s += box(bx, by, w, h);
          if (given[i][j]) s += txt(bx + w / 2, by + 7.2, F.n(v), { size: 4.6 });
          else if (A.show) s += txt(bx + w / 2, by + 7.2, F.n(v), { size: 4.6, cls: 'ans', bold: true });
        }));
        return svg(3 * w + 2, 3 * h + 2, s);
      };
      return {
        marks: 2, answer: hidden.map(v => F.n(v)).join('; ') + ' (top row first, left to right)',
        guide: 'Award 2 marks for all three numbers correct. Award 1 mark for two correct, or for later numbers that follow correctly from one wrong number.',
        check: () => rows[0][0] === rows[1][0] + rows[1][1] && rows[1][0] === rows[2][0] + rows[2][1] && rows[1][1] === rows[2][1] + rows[2][2] && hidden.length === 3,
        body: A => `<p>In this number pyramid, each number is the <b>sum</b> of the two numbers below it.</p><p>Write the three missing numbers.</p>${fig(A)}${A.space(14)}`,
      };
    },
  });

  /* ======================= Y4_NC_06: estimate and check with the inverse ======================= */
  add({
    id: 'Y4_NC_06.closest', topics: ['Y4_NC_06'], level: 2,
    make(R) {
      const target = R.pick([3000, 4000, 5000, 6000]);
      const near = k => k * 1000 + R.pick([-1, 1]) * R.int(6, 68);
      const make = value => {
        if (R.chance(0.5)) { const a = R.int(1, value / 1000 - 1), b = value / 1000 - a; return { a: near(a), op: '+', b: near(b) }; }
        const b = R.int(1, 9 - value / 1000), a = value / 1000 + b; return { a: near(a), op: M, b: near(b) };
      };
      const offs = R.sample([-2000, -1000, 1000, 2000].filter(o => target + o >= 2000 && target + o <= 8000), 3);
      if (offs.length < 3) return null;
      const list = R.shuffle([make(target), ...offs.map(o => make(target + o))]);
      const val = e => e.op === '+' ? e.a + e.b : e.a - e.b;
      const dist = list.map(e => Math.abs(val(e) - target)), best = dist.indexOf(Math.min(...dist));
      const show = e => `${F.n(e.a)} ${e.op} ${F.n(e.b)}`;
      const r = x => Math.round(x / 1000) * 1000;
      return {
        marks: 1, answer: show(list[best]), guide: `${show({ a: r(list[best].a), op: list[best].op, b: r(list[best].b) })} = ${F.n(target)}.`,
        check: () => dist.filter(d => d < 500).length === 1 && r(list[best].a) + (list[best].op === '+' ? 1 : -1) * r(list[best].b) === target,
        body: A => `<p><b>Estimate</b> to decide which calculation has an answer closest to <b>${F.n(target)}</b>.</p><p>Circle it.</p><div style="width:100mm;margin:0 auto">${A.circle(list.map(show), best)}</div>`,
      };
    },
  });
  add({
    id: 'Y4_NC_06.enough', topics: ['Y4_NC_06'], level: 2,
    make(R) {
      const c = R.pick([
        { place: 'A stadium has', unit: 'seats', g1: 'home fans', g2: 'away fans', tail: 'want a seat' },
        { place: 'A concert hall has', unit: 'seats', g1: 'adults', g2: 'children', tail: 'want a seat' },
        { place: 'A printer has', unit: 'sheets of paper', g1: 'sheets for posters', g2: 'sheets for leaflets', tail: 'are needed' },
        { place: 'A charity has', unit: 'badges', g1: 'badges for runners', g2: 'badges for walkers', tail: 'are needed' },
      ]);
      const cap0 = R.pick([4000, 5000, 6000, 7000, 8000]), yes = R.chance(0.5);
      const a = R.int(Math.floor(cap0 * 0.3), Math.floor(cap0 * 0.7));
      const b = cap0 - a + (yes ? -1 : 1) * R.int(220, 650);
      if (a % 100 === 0 || b % 100 === 0 || b < 1000 || a < 1000) return null;
      const round = x => (yes ? Math.ceil(x / 100) : Math.floor(x / 100)) * 100;
      const ra = round(a), rb = round(b), est = ra + rb;
      if (yes ? est >= cap0 : est <= cap0) return null;
      const word = yes ? 'less' : 'more';
      return {
        marks: 1, answer: yes ? 'Yes' : 'No',
        guide: `The correct box must be ticked with an explanation that uses estimates, e.g. ${F.n(ra)} + ${F.n(rb)} = ${F.n(est)}. Accept any sensible rounding that supports the correct choice. An exact total on its own is not an estimate.`,
        check: () => (a + b <= cap0) === yes && (yes ? a + b <= est && est < cap0 : a + b >= est && est > cap0),
        body: A => `<p>${c.place} <b>${F.n(cap0)}</b> ${c.unit}.</p><p><b>${F.n(a)}</b> ${c.g1} and <b>${F.n(b)}</b> ${c.g2} ${c.tail}.</p><p>Are there enough ${c.unit}? Tick one box.</p>${A.tick(['Yes', 'No'], yes ? 0 : 1)}<p>Use estimates to explain how you know.</p>${A.explain(`${F.n(a)} is ${word} than ${F.n(ra)} and ${F.n(b)} is ${word} than ${F.n(rb)}. ${F.n(ra)} + ${F.n(rb)} = ${F.n(est)}, which is ${word} than ${F.n(cap0)}.`, 3)}`,
      };
    },
  });
  add({
    id: 'Y4_NC_06.think', topics: ['Y4_NC_06'], level: 2,
    make(R) {
      const adds = R.chance(0.5), k = R.int(1150, 3900), start = adds ? R.int(1150, 5800) : R.int(k + 1100, 9500);
      const end = adds ? start + k : start - k, who = R.name();
      const calc = adds ? `${F.n(end)} ${M} ${F.n(k)} = ${F.n(start)}` : `${F.n(end)} + ${F.n(k)} = ${F.n(start)}`;
      return {
        marks: 1, answer: calc,
        guide: `All parts needed.${adds ? '' : ' The two numbers being added may be in either order.'}`,
        check: () => (adds ? start + k : start - k) === end,
        body: A => `<p>${who} thinks of a number. ${who} ${adds ? 'adds' : 'subtracts'} <b>${F.n(k)}</b>. The answer is <b>${F.n(end)}</b>.</p><p>Use the <b>inverse</b> to complete the calculation that finds ${who}’s number.</p>${sent(`${A.blank(F.n(end), 22)}&nbsp;${A.blank(adds ? M : '+', 11)}&nbsp;${A.blank(F.n(k), 22)}&nbsp;=&nbsp;${A.blank(F.n(start), 22)}`)}`,
      };
    },
  });

  /* ======================= Y4_NC_07: written multiplication ======================= */
  add({
    id: 'Y4_NC_07.cards', topics: ['Y4_NC_07'], level: 3,
    make(R) {
      const ds = R.ints(3, 2, 9).sort((a, b) => a - b), big = R.chance(0.6);
      const all = [];
      for (const i of range(3)) for (const j of range(3)) for (const k of range(3)) if (i !== j && j !== k && i !== k) all.push({ n: ds[i] * 10 + ds[j], d: ds[k], p: (ds[i] * 10 + ds[j]) * ds[k] });
      all.sort((a, b) => big ? b.p - a.p : a.p - b.p);
      if (all[0].p === all[1].p) return null;
      const best = all[0], cards = R.shuffle(ds);
      const fig = svg(60, 18, cards.map((v, i) => box(4 + i * 19, 1, 13, 16) + txt(10.5 + i * 19, 11.8, v, { size: 8, bold: true })).join(''));
      const word = big ? 'greatest' : 'smallest';
      return {
        marks: 2, answer: `${best.n} ${T} ${best.d} = ${F.n(best.p)}`,
        guide: `Award 2 marks for ${best.n} ${T} ${best.d} = ${F.n(best.p)}. Award 1 mark for the correct arrangement of cards with a wrong answer, or for a different arrangement of the cards multiplied correctly.`,
        check: () => all.every(x => big ? x.p <= best.p : x.p >= best.p) && all.length === 6,
        body: A => `<p>Here are three digit cards.</p>${fig}<p>Use each card <b>once</b> to make the multiplication with the <b>${word}</b> answer.</p>${sent(`${A.blank(Math.floor(best.n / 10), 11)} ${A.blank(best.n % 10, 11)} &nbsp;${T}&nbsp; ${A.blank(best.d, 11)} &nbsp;=&nbsp; ${A.blank(F.n(best.p), 22)}`)}${A.space(16)}`,
      };
    },
  });
  add({
    id: 'Y4_NC_07.no-carry', topics: ['Y4_NC_07'], level: 3,
    make(R) {
      const a = R.int(123, 489), d = R.int(3, 6), dg = digitsOf(a), prods = dg.map(x => x * d);
      if (dg.includes(0) || prods[2] < 10 || prods[0] >= 10 && prods[1] >= 10) return null;
      const wrong = prods.join(''), right = a * d, who = R.name();
      const carried = prods[2] >= 10;
      return {
        marks: 2, answer: F.n(right),
        guide: `Award 1 mark for explaining that ${who} wrote both digits of a column answer (e.g. ${prods[2]}) instead of carrying into the next column. Award 1 mark for ${F.n(right)}.`,
        check: () => carried && right / d === a && wrong !== String(right),
        body: A => `<p>${who} works out ${a} ${T} ${d}. ${who}’s answer is wrong.</p>${columns([{ d: a }, { d, op: T }, { d: wrong, rule: true, dbl: true }], wrong.length)}<p>Explain what ${who} has done wrong.</p>${A.explain(`${who} wrote all of ${prods[2]} in the answer. The ${Math.floor(prods[2] / 10)} should be carried into the tens column.`, 2)}${A.box(F.n(right), { label: 'Correct answer' })}`,
      };
    },
  });

  /* ======================= Y4_NC_08: three numbers and factor pairs ======================= */
  add({
    id: 'Y4_NC_08.cuboid', topics: ['Y4_NC_08'], level: 2,
    make(R) {
      const l = R.int(3, 6), w = R.int(2, 4), h = R.int(2, 4), p = l * w * h;
      const cubes = [];
      for (let x = 0; x < l; x++) for (let y = 0; y < w; y++) for (let z = 0; z < h; z++) cubes.push([x, y, z]);
      return {
        marks: 1, answer: `${l} ${T} ${w} ${T} ${h} = ${p}`, guide: 'The three numbers may be in any order. The total is also needed.',
        check: () => cubes.length === p && new Set(cubes.map(String)).size === p,
        body: A => `<p>This solid cuboid is made from small cubes.</p>${D.cubes({ cubes, s: 5.5, dots: false }, A)}<p>Complete the multiplication to find the number of small cubes.</p>${sent(`${A.blank(l, 13)} ${T} ${A.blank(w, 13)} ${T} ${A.blank(h, 13)} = ${A.blank(p, 18)}`)}`,
      };
    },
  });
  add({
    id: 'Y4_NC_08.make-three', topics: ['Y4_NC_08'], level: 2, minVariety: 8,
    make(R) {
      const n = R.pick([24, 30, 36, 40, 42, 54, 56, 66, 70, 78, 88, 105, 110]);
      const sets = [];
      for (let a = 2; a <= n; a++) for (let b = a + 1; b <= n; b++) for (let c = b + 1; c <= n; c++) if (a * b * c === n) sets.push([a, b, c]);
      if (sets.length !== 1) return null;
      const s = sets[0];
      return {
        marks: 1, answer: s.join(', '), guide: 'Accept the three numbers in any order.',
        check: () => s[0] * s[1] * s[2] === n && new Set(s).size === 3 && !s.includes(1),
        body: A => `<p>Write <b>three different</b> numbers that multiply together to make <b>${n}</b>.</p><p>Do <b>not</b> use the number 1.</p>${sent(`${A.blank(s[0], 15)} ${T} ${A.blank(s[1], 15)} ${T} ${A.blank(s[2], 15)} = ${n}`)}`,
      };
    },
  });
  add({
    id: 'Y4_NC_08.pairs-claim', topics: ['Y4_NC_08'], level: 3,
    make(R) {
      const small = R.pick([12, 16, 18, 20, 24, 28, 30, 32]);
      const big = R.pick([14, 15, 17, 19, 21, 22, 23, 25, 26, 27, 29, 31, 33, 34, 35, 37, 39, 41, 49]);
      const ps = factorPairs(small), pb = factorPairs(big);
      if (big <= small || pb.length >= ps.length) return null;
      const list = p => p.map(([a, b]) => `${a} ${T} ${b}`).join(', ');
      const who = R.name();
      const count = n => range(n).map(i => i + 1).filter(d => n % d === 0).length;
      return {
        marks: 2, answer: `${small}: ${list(ps)}<br>${big}: ${list(pb)}`,
        guide: 'Award 1 mark for each number with all its factor pairs (including 1 × the number), in any order. A pair written both ways round counts once.',
        check: () => ps.length === Math.ceil(count(small) / 2) && pb.length === Math.ceil(count(big) / 2) && count(big) < count(small),
        body: A => `<p>${who} says, “A bigger number always has more factor pairs than a smaller number.”</p><p>Write <b>all</b> the factor pairs of ${small} and of ${big} to show that ${who} is wrong.</p><table class="qt"><tr><th>Number</th><th style="width:108mm">Factor pairs</th></tr>${[[small, ps], [big, pb]].map(([n, p]) => `<tr><td style="height:13mm"><b>${n}</b></td><td>${A.red(list(p))}</td></tr>`).join('')}</table>`,
      };
    },
  });

  /* ======================= Y4_NC_09: scaling and correspondence ======================= */
  add({
    id: 'Y4_NC_09.list', topics: ['Y4_NC_09'], level: 2,
    make(R) {
      const c = R.pick([
        { intro: 'A sandwich has one type of bread and one filling.', a: 'Bread', as: ['white', 'brown', 'seeded'], b: 'Filling', bs: ['cheese', 'ham', 'egg', 'tuna'] },
        { intro: 'An ice cream has one flavour and one topping.', a: 'Flavour', as: ['mint', 'vanilla', 'mango'], b: 'Topping', bs: ['sprinkles', 'sauce', 'nuts', 'fudge'] },
        { intro: 'A team kit has one shirt colour and one sock colour.', a: 'Shirt', as: ['red', 'blue', 'green'], b: 'Socks', bs: ['white', 'black', 'yellow', 'grey'] },
        { intro: 'A lunch has one main meal and one pudding.', a: 'Main meal', as: ['pasta', 'curry', 'pizza'], b: 'Pudding', bs: ['fruit', 'yoghurt', 'cake', 'jelly'] },
      ]);
      const as = R.sample(c.as, 2), bs = R.sample(c.bs, 3);
      const all = []; as.forEach(a => bs.forEach(b => all.push([a, b])));
      const order = R.shuffle(all), given = order.slice(0, 3), missing = order.slice(3);
      if (new Set(given.map(x => x[0])).size < 2) return null;
      const rows = [...given.map(([a, b]) => [cap(a), cap(b)]), ...missing.map(([a, b]) => [{ a: cap(a) }, { a: cap(b) }])];
      const list = x => x.slice(0, -1).join(', ') + ' or ' + x[x.length - 1];
      return {
        marks: 1, answer: missing.map(([a, b]) => `${a} and ${b}`).join('; '),
        guide: 'All three missing choices needed, in any order, with no repeats.',
        check: () => new Set(order.map(String)).size === as.length * bs.length && missing.length === 3,
        body: A => `<p>${c.intro}<br>${c.a}: ${list(as)}.<br>${c.b}: ${list(bs)}.</p><p>Complete the table to show <b>all</b> the different choices.</p>${A.table(rows, { head: [c.a, c.b] })}`,
      };
    },
  });
  add({
    id: 'Y4_NC_09.recipe-table', topics: ['Y4_NC_09'], level: 3,
    make(R) {
      const c = R.pick([
        { dish: 'pancakes', items: [['flour', 'g', [100, 120, 150]], ['eggs', '', [1, 2, 3]], ['milk', 'ml', [200, 250, 300]]] },
        { dish: 'fruit crumble', items: [['apples', '', [3, 4, 5]], ['flour', 'g', [120, 150, 180]], ['butter', 'g', [50, 60, 75]]] },
        { dish: 'banana smoothies', items: [['bananas', '', [2, 3, 4]], ['milk', 'ml', [250, 300, 400]], ['yoghurt', 'g', [80, 100, 150]]] },
        { dish: 'tomato soup', items: [['tomatoes', '', [5, 6, 8]], ['onions', '', [1, 2, 3]], ['stock', 'ml', [250, 400, 500]]] },
      ]);
      const people = R.pick([2, 3, 4]), k = R.int(3, 5), more = people * k;
      const base = c.items.map(it => R.pick(it[2]));
      const q = (v, u) => `${F.n(v)}${u ? ' ' + u : ''}`;
      return {
        marks: 2, answer: c.items.map((it, i) => `${it[0]} ${q(base[i] * k, it[1])}`).join(', '),
        guide: `Award 2 marks for all three amounts correct. Award 1 mark for two correct, or for showing that each amount is multiplied by ${k}.`,
        check: () => base.every(b => (b * k) / more === b / people),
        body: A => `<p>Here are the amounts needed to make ${c.dish} for <b>${people}</b> people.</p><p>Complete the table to show the amounts for <b>${more}</b> people.</p>${A.table(c.items.map((it, i) => [cap(it[0]), q(base[i], it[1]), { a: q(base[i] * k, it[1]) }]), { head: ['Ingredient', `${people} people`, `${more} people`] })}`,
      };
    },
  });
  add({
    id: 'Y4_NC_09.beads', topics: ['Y4_NC_09'], level: 3,
    make(R) {
      const a = R.int(1, 3), b = R.intNot(2, 4, [a]), m = R.int(4, 9), whole = a + b;
      const useTotal = R.chance(0.4), askWhite = !useTotal && R.chance(0.5), who = R.name();
      const reps = 3, step = 6.2, nb = reps * whole;
      let s = line(1, 5, nb * step + 8, 5, 'thin'), whites = 0, greys = 0;
      for (let i = 0; i < nb; i++) {
        const white = i % whole < a;
        if (i < whole) { if (white) whites++; else greys++; }
        s += `<circle cx="${D.r2(4 + i * step)}" cy="5" r="2.8" class="${white ? 'bead1' : 'bead2'}"/>`;
      }
      s += txt(nb * step + 12, 6.4, '…', { size: 5 });
      const fig = svg(nb * step + 16, 10, s);
      const given = useTotal ? whole * m : askWhite ? b * m : a * m;
      const ans = askWhite ? a * m : b * m, want = askWhite ? 'white' : 'grey';
      const givenWord = useTotal ? 'beads altogether' : askWhite ? 'grey beads' : 'white beads';
      const method = useTotal ? `${whole} beads in each pattern<br>${given} ${V} ${whole} = ${m} patterns, ${m} ${T} ${b} = ${ans}`
        : `${given} ${V} ${askWhite ? b : a} = ${m} patterns<br>${m} ${T} ${askWhite ? a : b} = ${ans}`;
      return {
        marks: 2, method: true, answer: `${ans} ${want} beads`, guide: `Award 1 mark for finding that the pattern is repeated ${m} times.`,
        check: () => whites === a && greys === b && (useTotal ? ans * whole === given * b : askWhite ? ans * b === given * a : ans * a === given * b),
        body: A => `<p>${who} makes a necklace with a repeating pattern of white and grey beads. This is the start of it.</p>${fig}<p>The finished necklace uses only whole patterns. It has <b>${given}</b> ${givenWord}.</p><p>How many <b>${want}</b> beads does it have?</p>${A.work(method, 24)}${A.box(ans, { unit: `${want} beads` })}`,
      };
    },
  });

  /* ======================= Y4_NC_17: area by counting squares ======================= */
  // a shape of joined columns of squares, within w columns and h rows
  function shapeCells(R, w, h) {
    const cells = [];
    let lo = R.int(0, 1), hi = Math.min(h, lo + R.int(1, h));
    for (let x = 0; x < w; x++) {
      if (x) {
        const nlo = R.int(0, Math.min(hi - 1, h - 1)), nhi = R.int(Math.max(nlo, lo) + 1, h);
        lo = nlo; hi = nhi;
      }
      for (let y = lo; y < hi; y++) cells.push([x, y]);
    }
    return cells;
  }
  const squares = (cells, dx, dy, ans) => cells.map(([x, y]) => ({ pts: [[x + dx, y + dy], [x + dx + 1, y + dy], [x + dx + 1, y + dy + 1], [x + dx, y + dy + 1]], ans }));
  const countPolys = fig => (fig.match(/<polygon/g) || []).length;

  add({
    id: 'Y4_NC_17.same-area', topics: ['Y4_NC_17'], level: 2,
    make(R) {
      const shapes = range(4).map(() => shapeCells(R, R.int(2, 4), 4));
      const n = shapes.map(s => s.length);
      const same = [];
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (n[i] === n[j]) same.push([i, j]);
      if (same.length !== 1 || n.some(v => v < 5 || v > 13) || new Set(shapes.map(s => String(s))).size < 4) return null;
      if (Math.max(...n) - Math.min(...n) > 5) return null;
      const [i, j] = same[0], L = ['A', 'B', 'C', 'D'];
      const figs = shapes.map(s => D.grid({ cols: 5, rows: 5, cell: 5, polys: squares(s, Math.floor((5 - (Math.max(...s.map(c => c[0])) + 1)) / 2), 0) }));
      return {
        marks: 1, answer: `${L[i]} and ${L[j]}`, guide: 'Both letters needed.',
        check: () => figs.every((f, k) => countPolys(f) === n[k]) && countPolys(figs[i]) === countPolys(figs[j]),
        body: A => `<p>Two of these shapes have the <b>same area</b>.</p>${D.row(figs.map((f, k) => ({ fig: f, cap: L[k] })), 3)}<p>Circle the <b>two</b> letters.</p>${A.circle(L, [i, j])}`,
      };
    },
  });
  add({
    id: 'Y4_NC_17.shade-more', topics: ['Y4_NC_17'], level: 2,
    make(R) {
      const base = shapeCells(R, R.int(3, 5), 4), m = base.length, extra = R.int(3, 7), target = m + extra;
      if (m < 6 || m > 15) return null;
      const dx = 2, dy = 1;
      const have = new Set(base.map(([x, y]) => `${x + dx},${y + dy}`));
      const added = [], used = new Set(have);
      while (added.length < extra) {
        const edge = [];
        for (let x = 0; x < 9; x++) for (let y = 0; y < 6; y++) if (!used.has(`${x},${y}`) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => used.has(`${x + a},${y + b}`))) edge.push([x, y]);
        const c = R.pick(edge); added.push(c); used.add(`${c[0]},${c[1]}`);
      }
      const polys = [...squares(base, dx, dy), ...squares(added, 0, 0, true)];
      return {
        marks: 1, answer: `${extra} more squares shaded`,
        guide: `Accept any ${extra} extra whole squares shaded (one example is shown), so that ${target} squares are shaded altogether.`,
        check: () => used.size === target && added.every(([x, y]) => !have.has(`${x},${y}`) && x >= 0 && x < 9 && y >= 0 && y < 6),
        body: A => `<p>Shade <b>more</b> squares on the grid so that the area of the shaded shape is <b>${target} squares</b>.</p>${D.grid({ cols: 9, rows: 6, cell: 6.5, polys }, A)}`,
      };
    },
  });
  add({
    id: 'Y4_NC_17.taller', topics: ['Y4_NC_17'], level: 2,
    make(R) {
      // A: tall and narrow. B: low and wide, but with more squares.
      const ha = [R.int(5, 6), R.int(1, 3)];
      const tallLeft = R.chance(0.5), a = [];
      (tallLeft ? ha : ha.slice().reverse()).forEach((h, x) => { for (let y = 0; y < h; y++) a.push([x, y]); });
      const wb = R.int(5, 6), b = [];
      for (let x = 0; x < wb; x++) { const h = R.int(1, 3); for (let y = 0; y < h; y++) b.push([x, y]); }
      if (b.length < a.length + 2 || b.length > a.length + 7) return null;
      const who = R.name();
      const fa = D.grid({ cols: 4, rows: 6, cell: 5, polys: squares(a, 1, 0) }), fb = D.grid({ cols: 8, rows: 6, cell: 5, polys: squares(b, 1, 0) });
      return {
        marks: 1, answer: `No: A is ${a.length} squares, B is ${b.length} squares`,
        guide: `Accept an explanation that compares the areas: B covers ${b.length} squares and A covers only ${a.length}, so B has the larger area even though A is taller.`,
        check: () => countPolys(fa) === a.length && countPolys(fb) === b.length && b.length > a.length && Math.max(...a.map(c => c[1])) > Math.max(...b.map(c => c[1])),
        body: A => `<p>Here are two shapes on grids of squares.</p>${D.row([{ fig: fa, cap: 'A' }, { fig: fb, cap: 'B' }], 14)}<p>${who} says, “Shape A has a larger area than shape B because it is taller.”</p><p>Is ${who} correct? Explain how you know.</p>${A.explain(`No. A covers ${a.length} squares but B covers ${b.length} squares, so B has the larger area.`, 2)}`,
      };
    },
  });

  /* ======================= Y4_NC_18: money ======================= */
  add({
    id: 'Y4_NC_18.order', topics: ['Y4_NC_18'], level: 2,
    make(R) {
      const [a, b] = R.ints(2, 1, 9);
      const pool = [10 * a + b, 100 * a + b, 100 * a + 10 * b, 10 * b + a, 100 * b + a, 100 * b + 10 * a, 100 * a];
      const vals = R.sample([...new Set(pool)], 4);
      const forms = R.shuffle([true, true, false, false]);   // true: written in pence
      const shown = vals.map((v, i) => forms[i] ? `${v}p` : F.money(v));
      const order = range(4).sort((i, j) => vals[i] - vals[j]);
      const read = s => s.endsWith('p') ? +s.slice(0, -1) : Math.round(+s.slice(1) * 100);
      return {
        marks: 1, answer: order.map(i => shown[i]).join(', '), guide: 'All four in the correct order. Accept the same amounts written in another correct way.',
        check: () => order.every((i, k) => k === 0 || read(shown[order[k - 1]]) < read(shown[i])),
        body: A => `<p>Write these amounts of money in order, starting with the <b>smallest</b>.</p>${sent(shown.map(s => `<b>${s}</b>`).join(gap))}${A.boxes(order.map((i, k) => [shown[i], k === 3 ? 'largest' : '', k === 0 ? 'smallest' : '']), { w: 21 })}`,
      };
    },
  });

  /* ======================= Y4_NC_19: analogue and digital clocks ======================= */
  add({
    id: 'Y4_NC_19.draw-hands', topics: ['Y4_NC_19'], level: 2,
    make(R) {
      const h = R.int(13, 23), m = R.int(0, 11) * 5, h12 = h - 12, next = h12 % 12 + 1;
      const diff = Math.abs((h12 * 30 + m / 2) - m * 6) % 360;
      if (Math.min(diff, 360 - diff) < 25) return null;
      const minuteAt = m === 0 ? 12 : m / 5;
      const what = R.pick(['A bus leaves', 'A film starts', 'A club ends', 'A train arrives', 'A match starts']);
      const hourGuide = m === 0 ? `Hour hand pointing to ${h12}.` : `Hour hand between ${h12} and ${next}${m === 30 ? ', about halfway' : m < 30 ? `, nearer to ${h12}` : `, nearer to ${next}`}.`;
      return {
        marks: 1, answer: `Clock showing ${F.t12(h, m)}`,
        guide: `Minute hand pointing to ${minuteAt}. ${hourGuide} The hands must be clearly different lengths.`,
        check: () => h12 >= 1 && h12 <= 11 && minuteAt * 5 % 60 === m,
        body: A => `<p>${what} at this time.</p>${D.row([D.digital({ h, m, mode: '24' }), D.clock({ h: h12, m, ans: true, size: 44 }, A)], 18)}<p>Draw the hands on the clock to show the same time.</p>`,
      };
    },
  });
  add({
    id: 'Y4_NC_19.mistake', topics: ['Y4_NC_19'], level: 2,
    make(R) {
      const h = R.int(14, 21), m = R.int(1, 11) * 5, who = R.name();
      const wrong = `${h - 10}:${String(m).padStart(2, '0')} pm`, right = F.t12(h, m), t = F.t24(h, m);
      return {
        marks: 2, answer: right,
        guide: `Award 1 mark for explaining that 12 (not 10) must be subtracted from the hours. Award 1 mark for ${right}.`,
        check: () => +right.split(':')[0] + 12 === h && wrong !== right,
        body: A => `<p>${who} says, “<b>${t}</b> is the same time as <b>${wrong}</b>.”</p><p>Explain the mistake ${who} has made.</p>${A.explain(`${who} took away 10 from the hours. You need to take away 12: ${h} ${M} 12 = ${h - 12}.`, 2)}<p style="margin-top:3mm">Write ${t} as a 12-hour clock time using am or pm.</p>${A.box(right, { w: 32 })}`,
      };
    },
  });

  /* ======================= Y4_NC_20: units of time ======================= */
  add({
    id: 'Y4_NC_20.table', topics: ['Y4_NC_20'], level: 3,
    make(R) {
      const c = R.pick([
        { what: 'how long three songs last', head: 'Song', labels: ['Song A', 'Song B', 'Song C'], big: 'minutes', small: 'seconds', f: 60, lo: 2, hi: 4 },
        { what: 'how long three films last', head: 'Film', labels: ['Film A', 'Film B', 'Film C'], big: 'hours', small: 'minutes', f: 60, lo: 1, hi: 2 },
        { what: 'the ages of three pets', head: 'Pet', labels: ['Dog', 'Cat', 'Rabbit'], big: 'years', small: 'months', f: 12, lo: 2, hi: 6 },
        { what: 'how long three journeys by ship take', head: 'Journey', labels: ['Journey A', 'Journey B', 'Journey C'], big: 'weeks', small: 'days', f: 7, lo: 2, hi: 8 },
      ]);
      const rows = c.labels.map(() => ({ w: R.int(c.lo, c.hi), r: R.int(1, c.f - 1) }));
      const vals = rows.map(x => x.w * c.f + x.r);
      if (new Set(vals).size < 3) return null;
      const askSmall = R.shuffle([true, false, R.chance(0.5)]);
      const mix = x => `${F.pl(x.w, c.big.replace(/s$/, ''))} ${F.pl(x.r, c.small.replace(/s$/, ''))}`;
      return {
        marks: 2, answer: rows.map((x, i) => `${c.labels[i]}: ${askSmall[i] ? F.pl(vals[i], c.small.replace(/s$/, '')) : mix(x)}`).join('; '),
        guide: 'Award 2 marks for all three correct. Award 1 mark for two correct.',
        check: () => vals.every((v, i) => Math.floor(v / c.f) === rows[i].w && v % c.f === rows[i].r),
        body: A => `<p>The table shows ${c.what}.</p><p>Complete the table.</p>${A.table(rows.map((x, i) => [c.labels[i],
          askSmall[i] ? mix(x) : { a: mix(x) },
          askSmall[i] ? { a: F.pl(vals[i], c.small.replace(/s$/, '')) } : F.pl(vals[i], c.small.replace(/s$/, ''))]),
          { head: [c.head, `${cap(c.big)} and ${c.small}`, `${cap(c.small)} only`] })}`,
      };
    },
  });
  add({
    id: 'Y4_NC_20.mistake', topics: ['Y4_NC_20'], level: 2,
    make(R) {
      const c = R.pick([
        { big: 'hours', small: 'minutes', f: 60, per: 'an hour', as: 100 },
        { big: 'minutes', small: 'seconds', f: 60, per: 'a minute', as: 100 },
        { big: 'years', small: 'months', f: 12, per: 'a year', as: 10 },
        { big: 'weeks', small: 'days', f: 7, per: 'a week', as: 10 },
      ]);
      const w = R.int(2, 5), r = c.f === 60 ? R.int(2, 11) * 5 : R.int(2, Math.min(c.f - 1, 9));
      const wrong = w * c.as + r, ans = w * c.f + r, who = R.name();
      return {
        marks: 2, answer: `${ans} ${c.small}`,
        guide: `Award 1 mark for explaining that there are ${c.f} ${c.small} in ${c.per}, not ${c.as}. Award 1 mark for ${ans}.`,
        check: () => ans - r === range(w).reduce(s => s + c.f, 0) && wrong !== ans,
        body: A => `<p>${who} says, “<b>${w} ${c.big} ${r} ${c.small}</b> is the same as <b>${wrong} ${c.small}</b>.”</p><p>Explain why ${who} is wrong.</p>${A.explain(`There are ${c.f} ${c.small} in ${c.per}, not ${c.as}. ${w} ${T} ${c.f} = ${w * c.f}, then add ${r}.`, 2)}<p style="margin-top:3mm">Write the correct number of ${c.small}.</p>${A.box(ans, { unit: c.small })}`,
      };
    },
  });
})();
