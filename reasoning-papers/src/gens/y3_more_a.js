/* Year 3, more question types (set A): Number and Place Value, Number Facts.
 * Added so each topic has at least six different kinds of question. See src/GENERATORS.md.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const T = F.times, V = F.div, M = F.minus;

  /* ---------- helpers ---------- */
  const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const sum = a => a.reduce((x, y) => x + y, 0);
  const count = (h, re) => (h.match(re) || []).length;
  const rightIdx = flags => flags.map((v, i) => v ? i : -1).filter(i => i >= 0);
  const gap = '&nbsp;&nbsp;&nbsp;&nbsp;';
  // two things side by side
  const side = (l, r) => `<div style="display:flex;gap:10mm;align-items:center;justify-content:center;margin-top:2mm"><div style="flex:0 0 auto">${l}</div><div style="flex:0 0 auto">${r}</div></div>`;

  /* ====================== Y3_004 10 tens = 1 hundred ====================== */

  // picture of hundred squares and ten sticks: how many tens altogether
  add({
    id: 'Y3_004.blocks', topics: ['Y3_004'], level: 1,
    make(R) {
      const h = R.int(2, 5), t = R.int(1, 9), ans = h * 10 + t, u = 1.9;
      let s = '', x = 1;
      for (let i = 0; i < h; i++) {
        s += D.box(x, 1, 10 * u, 10 * u, 'b10');
        for (let k = 1; k < 10; k++) s += D.line(x + k * u, 1, x + k * u, 1 + 10 * u, 'b10l') + D.line(x, 1 + k * u, x + 10 * u, 1 + k * u, 'b10l');
        x += 10 * u + 3;
      }
      x += 2;
      for (let i = 0; i < t; i++) {
        s += D.box(x, 1, u, 10 * u, 'b10');
        for (let k = 1; k < 10; k++) s += D.line(x, 1 + k * u, x + u, 1 + k * u, 'b10l');
        x += u + 1.7;
      }
      const fig = D.svg(x + 1, 10 * u + 2, s);
      return {
        marks: 1, answer: `${ans} tens`,
        check: () => count(fig, /width="19" height="19" class="b10"/g) * 10 + count(fig, /width="1\.9" height="19" class="b10"/g) === ans,
        body: A => `<p>Each large square is worth <b>100</b>. Each stick is worth <b>10</b>.</p>${fig}<p>How many <b>tens</b> are the blocks worth altogether?</p>${A.box(ans, { unit: 'tens', w: 24 })}`,
      };
    },
  });

  // match "37 tens" to 370
  add({
    id: 'Y3_004.match', topics: ['Y3_004'], level: 1,
    make(R) {
      const [a, b] = R.ints(2, 1, 9);
      const tens = R.shuffle([a * 10, a * 10 + b, b * 10, b * 10 + a]);
      const shown = R.shuffle(tens.map(k => k * 10));
      const pairs = tens.map((k, i) => [i, shown.indexOf(k * 10)]);
      const left = tens.map(k => `${k} tens`);
      return {
        marks: 1, answer: tens.map((k, i) => `${left[i]} → ${F.n(k * 10)}`).join('; '), guide: 'All four lines correct for the mark.',
        check: () => pairs.every(([i, j]) => shown[j] / 10 === parseInt(left[i], 10)) && new Set(shown).size === 4,
        body: A => `<p>Draw a line to match each amount to the number that is equal to it.</p>${A.match(left, shown.map(v => F.n(v)), pairs)}`,
      };
    },
  });

  // two-step: packs of 10 still needed
  add({
    id: 'Y3_004.packs', topics: ['Y3_004'], level: 3,
    make(R) {
      const need = R.int(21, 68), have = R.int(8, need - 5), more = need - have, n = need * 10;
      if (need % 10 === 0) return null;
      const c = R.pick([
        { who: 'A school', item: 'pencils', box: 'packs' },
        { who: 'A shop', item: 'balloons', box: 'bags' },
        { who: 'A baker', item: 'candles', box: 'boxes' },
        { who: 'A farmer', item: 'bean plants', box: 'trays' },
        { who: 'A club', item: 'badges', box: 'boxes' },
      ]);
      return {
        marks: 2, method: true, answer: `${more} ${c.box}`,
        guide: `Award 1 mark for a correct method with one error, e.g. finding that ${F.n(n)} is ${need} tens.`,
        check: () => have * 10 + more * 10 === n && more > 0,
        body: A => `<p>${c.who} needs <b>${F.n(n)}</b> ${c.item}.</p><p>The ${c.item} come in ${c.box} of <b>10</b>.</p><p>${c.who.replace(/^A /, 'The ')} has <b>${have}</b> ${c.box} already.</p><p>How many <b>more</b> ${c.box} are needed?</p>${A.work(`${F.n(n)} is ${need} tens, so ${need} ${c.box}. ${need} ${M} ${have} = ${more}`, 24)}${A.box(more, { unit: c.box, w: 24 })}`,
      };
    },
  });

  /* ====================== Y3_006 3-digit numbers on a number line ====================== */

  // nearer to which multiple of 100
  add({
    id: 'Y3_006.nearer', topics: ['Y3_006'], level: 2,
    make(R) {
      const lo = R.int(1, 8) * 100, k = R.int(11, 89), n = lo + k, hi = lo + 100;
      if (k % 10 === 0 || Math.abs(k - 50) < 5) return null;
      const up = k > 50, near = up ? hi : lo, far = up ? lo : hi;
      const d1 = Math.abs(n - near), d2 = Math.abs(n - far);
      return {
        marks: 1, answer: F.n(near),
        guide: `Award the mark for ${F.n(near)} circled with a reason, e.g. ${F.n(n)} is ${up ? 'more' : 'less'} than halfway (${F.n(lo + 50)}), or it is only ${d1} away.`,
        check: () => Math.round(n / 100) * 100 === near && d1 < d2 && d1 + d2 === 100,
        body: A => `<p>Is <b>${F.n(n)}</b> nearer to ${F.n(lo)} or to ${F.n(hi)}? Circle your answer.</p>${D.numberLine({ width: 140, min: lo, max: hi, minor: 10, major: 100, marks: [{ v: n, ans: true }] }, A)}${A.circle([F.n(lo), F.n(hi)], up ? 1 : 0)}<p>Explain how you know.</p>${A.explain(`${F.n(n)} is ${d1} away from ${F.n(near)} but ${d2} away from ${F.n(far)}.`, 2)}`,
      };
    },
  });

  // estimate an arrow on a 0 to 1,000 line
  add({
    id: 'Y3_006.estimate', topics: ['Y3_006'], level: 2,
    make(R) {
      // four numbers at least 200 apart, from 110 to 950
      const slack = R.ints(4, 0, 24).sort((a, b) => a - b);
      const opts = R.shuffle(slack.map((x, i) => 110 + 200 * i + 10 * x));
      const v = R.pick(opts), idx = opts.indexOf(v);
      if (Math.abs(v - 500) < 40) return null;
      const fig = D.numberLine({ width: 148, min: 0, max: 1000, minor: 500, major: 1000, labels: [0, 1000], marks: [{ v, text: '' }] });
      return {
        marks: 1, answer: F.n(v),
        check: () => {
          // read the arrow tip off the drawing (the line runs from 8 mm to 140 mm)
          const tip = +fig.match(/<polygon points="[^"]* ([\d.]+),[\d.]+"/)[1], read = (tip - 8) / 132 * 1000;
          const near = opts.slice().sort((a, b) => Math.abs(a - read) - Math.abs(b - read))[0];
          return near === opts[idx] && Math.abs(near - read) < 1;
        },
        body: A => `<p>Here is a number line.</p>${fig}<p>Which number is the arrow <b>most likely</b> to be pointing to? Circle it.</p>${A.circle(opts.map(o => F.n(o)), idx)}`,
      };
    },
  });

  // which letter shows each number
  add({
    id: 'Y3_006.letters', topics: ['Y3_006'], level: 2,
    make(R) {
      const lo = R.int(1, 8) * 100;
      const ks = R.ints(4, 1, 9).sort((a, b) => a - b);
      const vals = ks.map(k => lo + k * 10), L = ['A', 'B', 'C', 'D'];
      const ask = R.sample([0, 1, 2, 3], 3);
      const fig = D.numberLine({ width: 148, min: lo, max: lo + 100, minor: 10, major: 100, marks: vals.map((v, i) => ({ v, text: L[i] })) });
      return {
        marks: 1, answer: ask.map(i => `${F.n(vals[i])}: ${L[i]}`).join(', '), guide: 'All three correct for the mark.',
        check: () => ask.every(i => {
          const x = +fig.match(new RegExp(`<text x="([\\d.]+)"[^>]*>${L[i]}</text>`))[1];
          return Math.round(lo + (x - 8) / 132 * 100) === vals[i];
        }) && new Set(vals).size === 4,
        body: A => `<p>The arrows on this number line are marked A, B, C and D.</p>${fig}<p>Write the letter of the arrow that points to each number.</p>${A.table([['Letter', ...ask.map(i => ({ a: L[i] }))]], { head: ['Number', ...ask.map(i => F.n(vals[i]))], rowHead: true })}`,
      };
    },
  });

  /* ====================== Y3_007 scales in 50s, 25s, 20s, 10s ====================== */

  // shade a jug to a level
  add({
    id: 'Y3_007.draw-level', topics: ['Y3_007'], level: 2,
    make(R) {
      const step = R.pick([50, 25, 20, 10]);
      const max = R.pick({ 50: [300, 400, 500], 25: [200, 300], 20: [200, 300], 10: [100, 200] }[step]);
      const v = R.int(1, max / step - 1) * step;
      if (v % 100 === 0) return null;
      const below = Math.floor(v / 100) * 100, jumps = (v - below) / step;
      return {
        marks: 1, answer: `Shaded up to ${v} ml`,
        guide: `The top of the water should be ${F.pl(jumps, 'small mark')} above ${below}.`,
        check: () => v % step === 0 && v > 0 && v < max && below + jumps * step === v,
        body: A => `<p>Shade the jug to show <b>${v} ml</b> of water.</p>${D.scale({ max, major: 100, minor: step, level: v, ansLevel: true, unit: 'ml', height: 62 }, A)}`,
      };
    },
  });

  // read a bar chart with a stepped scale and find a difference
  add({
    id: 'Y3_007.chart', topics: ['Y3_007'], level: 2,
    make(R) {
      const minor = R.pick([50, 25, 20]), max = minor === 50 ? 300 : 200;
      const ks = R.ints(4, 1, max / minor), vals = ks.map(k => k * minor);
      const [i, j] = R.sample([0, 1, 2, 3], 2);
      const big = vals[i] > vals[j] ? i : j, small = big === i ? j : i;
      if (vals[i] % 100 === 0 && vals[j] % 100 === 0) return null;
      if (vals[big] - vals[small] < 2 * minor) return null;
      const diff = vals[big] - vals[small];
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday'];
      const c = R.pick([
        { title: 'Cans collected', thing: 'cans', verb: 'were collected' },
        { title: 'Cups of juice sold', thing: 'cups of juice', verb: 'were sold' },
        { title: 'Visitors to a farm', thing: 'visitors', verb: 'came', q: 'visitors came to the farm' },
        { title: 'Books borrowed', thing: 'books', verb: 'were borrowed' },
      ]);
      const ask = c.q || `${c.thing} ${c.verb}`;
      const fig = D.barChart({ cats: days, vals, step: 100, minor, max, title: c.title, width: 120, height: 40 });
      return {
        marks: 1, answer: F.n(diff),
        check: () => {
          const h = [...fig.matchAll(/height="([\d.]+)" class="bar"/g)].map(m => Math.round(+m[1] / 40 * max));
          return h.length === 4 && h[big] - h[small] === diff && diff > 0;
        },
        body: A => `${fig}<p>How many <b>more</b> ${ask} on ${days[big]} than on ${days[small]}?</p>${A.box(diff, { w: 24 })}`,
      };
    },
  });

  /* ====================== Y3_008 facts that cross 10 ====================== */

  // two jumps through 10 on an empty number line
  add({
    id: 'Y3_008.bridge', topics: ['Y3_008'], level: 2,
    make(R) {
      const sub = R.chance(0.5);
      let start, b, end;
      if (sub) { start = R.int(11, 17); b = R.int(start - 9, 9); end = start - b; }
      else { start = R.int(4, 9); b = R.int(11 - start, 9); end = start + b; }
      const j1 = Math.abs(10 - start), j2 = b - j1, op = sub ? M : '+';
      if (j1 < 1 || j2 < 1) return null;
      return {
        marks: 1, answer: `${op}${j1}, ${op}${j2}, answer ${end}`, guide: 'All three numbers needed for the mark.',
        check: () => (sub ? start - j1 === 10 && 10 - j2 === end : start + j1 === 10 && 10 + j2 === end) && j1 + j2 === b,
        body: A => {
          const y = 24, xs = sub ? [122, 72, 22] : [22, 72, 122];   // start, ten, end
          let s = D.line(8, y, 142, y, 'nl');
          xs.forEach(x => s += D.line(x, y - 2.5, x, y + 2.5, 'arm'));
          [[xs[0], xs[1], j1], [xs[1], xs[2], j2]].forEach(([p, q, j]) => {
            const mid = (p + q) / 2, dir = q > p ? 1 : -1;
            s += `<path d="M${p},${y - 3} Q${mid},${y - 17} ${q},${y - 3}" class="thin"/>`;
            s += D.poly([[q, y - 3], [q - dir * 3.4, y - 3.8], [q - dir * 1.6, y - 6.4]], 'fillk');
            s += D.txt(mid - 8.5, 6.6, op, { size: 5 }) + D.box(mid - 5, 1, 14, 8);
            if (A.show) s += D.txt(mid + 2, 6.6, j, { size: 4.4, cls: 'ans', bold: true });
          });
          s += D.txt(xs[0], y + 8.5, start, { size: 4.4 }) + D.txt(xs[1], y + 8.5, 10, { size: 4.4 });
          s += D.box(xs[2] - 7, y + 4, 14, 8);
          if (A.show) s += D.txt(xs[2], y + 9.6, end, { size: 4.4, cls: 'ans', bold: true });
          return `<p>Work out <b>${start} ${op} ${b}</b> by jumping to 10 first.</p><p>Write the missing numbers in the boxes.</p>${D.svg(150, 38, s)}`;
        },
      };
    },
  });

  // match calculations with the same answer
  add({
    id: 'Y3_008.match', topics: ['Y3_008'], level: 2,
    make(R) {
      const sub = R.chance(0.5);
      const answers = R.sample(sub ? range(3, 9) : range(11, 16), 4);
      const all = v => sub
        ? range(11, 18).filter(a => a - v >= 2 && a - v <= 9 && a - v > a - 10).map(a => [a, a - v])
        : range(2, 9).filter(a => v - a >= a && v - a <= 9).map(a => R.chance(0.5) ? [a, v - a] : [v - a, a]);
      const twos = answers.map(v => R.sample(all(v), 2));
      if (twos.some(t => t.length < 2)) return null;
      const text = p => `${p[0]} ${sub ? M : '+'} ${p[1]}`;
      const val = p => sub ? p[0] - p[1] : p[0] + p[1];
      const order = R.shuffle([0, 1, 2, 3]);
      if (order.every((v, i) => v === i)) return null;
      const left = twos.map(t => text(t[0])), right = order.map(i => text(twos[i][1]));
      const pairs = answers.map((_, i) => [i, order.indexOf(i)]);
      return {
        marks: 1, answer: pairs.map(([i, j]) => `${left[i]} → ${right[j]}`).join('; '), guide: 'All four lines correct for the mark.',
        check: () => pairs.every(([i, j]) => val(twos[i][0]) === val(twos[order[j]][1])) && new Set(twos.map(t => val(t[0]))).size === 4,
        body: A => `<p>Draw a line to match each ${sub ? 'subtraction' : 'addition'} to another one with the <b>same answer</b>.</p>${A.match(left, right, pairs)}`,
      };
    },
  });

  /* ====================== Y3_009 2, 4, 5, 8 and 10 times tables ====================== */

  // sort numbers into a Venn diagram of multiples
  add({
    id: 'Y3_009.sort', topics: ['Y3_009'], level: 2,
    make(R) {
      const [a, b] = R.pick([[4, 5], [4, 10], [8, 5], [2, 5], [8, 10]]);
      const table = t => range(2, 12).map(k => k * t);
      const onlyA = table(a).filter(x => x % b !== 0), onlyB = table(b).filter(x => x % a !== 0);
      const both = range(2, 96).filter(x => x % a === 0 && x % b === 0 && x <= 12 * Math.max(a, b) && x <= 80);
      const none = range(11, 59).filter(x => x % a !== 0 && x % b !== 0);
      const regions = [[R.pick(onlyA)], [R.pick(both)], [R.pick(onlyB)], [R.pick(none)]];
      const extra = R.pick([0, 2, 3]), pool = [onlyA, both, onlyB, none][extra];
      regions[extra].push(R.pick(pool.filter(x => x !== regions[extra][0])));
      const [la, lm, lb, ln] = regions.map(r => r.sort((x, y) => x - y));
      const nums = R.shuffle(regions.flat());
      if (new Set(nums).size !== nums.length) return null;
      return {
        marks: 2, answer: `Only multiples of ${a}: ${la.join(', ')}. Both: ${lm.join(', ')}. Only multiples of ${b}: ${lb.join(', ')}. Outside: ${ln.join(', ')}`,
        guide: 'Award 2 marks for all five numbers in the correct places, 1 mark for three or four correct.',
        check: () => nums.every(x => {
          const ina = x / a === Math.floor(x / a), inb = x / b === Math.floor(x / b);
          return (ina && inb ? lm : ina ? la : inb ? lb : ln).includes(x);
        }),
        body: A => `<p>Write each number in the correct place on the sorting diagram.</p><div class="sent c">${nums.join(gap)}</div>${D.venn({ labels: [`Multiples of ${a}`, `Multiples of ${b}`], a: la, both: lm, b: lb, none: ln, ans: true }, A)}`,
      };
    },
  });

  /* ====================== Y3_010 facts ten times bigger ====================== */

  // groups of ten sticks
  add({
    id: 'Y3_010.sticks', topics: ['Y3_010'], level: 1,
    make(R) {
      const g = R.int(2, 4), k = R.int(2, 5), tens = g * k, n = tens * 10;
      const gw = k * 4.6 + 4;
      let s = '';
      for (let i = 0; i < g; i++) {
        const ox = 1 + i * (gw + 5);
        s += `<rect x="${D.r2(ox)}" y="1" width="${D.r2(gw)}" height="28" rx="5" class="grp"/>`;
        for (let j = 0; j < k; j++) {
          const x = ox + 3.2 + j * 4.6;
          s += D.box(x, 5, 2, 20, 'b10');
          for (let m = 1; m < 10; m++) s += D.line(x, 5 + 2 * m, x + 2, 5 + 2 * m, 'b10l');
        }
      }
      const fig = D.svg(g * (gw + 5), 30, s);
      return {
        marks: 1, answer: `${tens} and ${F.n(n)}`, guide: 'Both numbers needed for the mark.',
        check: () => count(fig, /class="b10"/g) === tens && count(fig, /class="grp"/g) === g && count(fig, /class="b10"/g) * 10 === n,
        body: A => `<p>Each stick is worth <b>10</b>.</p>${fig}<p>Complete the number sentences.</p><div class="sent c">${g} ${T} ${k} tens = ${A.blank(tens, 16)} tens</div><div class="sent c">${g} ${T} ${k * 10} = ${A.blank(n, 18)}</div>`,
      };
    },
  });

  // write the two related subtractions with multiples of ten
  add({
    id: 'Y3_010.two-subtractions', topics: ['Y3_010'], level: 2,
    make(R) {
      const [a, b] = R.ints(2, 2, 9), s = a + b, who = R.name();
      const x = a * 10, y = b * 10, z = s * 10;
      const cards = R.shuffle([x, y, z]);
      return {
        marks: 1, answer: `${z} ${M} ${x} = ${y} and ${z} ${M} ${y} = ${x}`, guide: 'Both subtractions needed, in either order.',
        check: () => z - x === y && z - y === x && x !== y,
        body: A => {
          const row = (p, q) => `<div class="sent c">${A.blank(z, 18)} ${M} ${A.blank(p, 18)} = ${A.blank(q, 18)}</div>`;
          return `<p>${who} knows that <b>${a} + ${b} = ${s}</b>.</p><p>Use this fact to write <b>two different</b> subtractions with these numbers.</p><div class="sent c"><b>${cards.join(gap)}</b></div>${row(x, y)}${row(y, x)}`;
        },
      };
    },
  });

  /* ====================== 2, 5 and 10 times tables ====================== */
  const T2510 = 'new_d_gyjsomge_2_mwtavua1';

  // array: one multiplication and one division
  add({
    id: T2510 + '.array', topics: [T2510], level: 1,
    make(R) {
      const t = R.pick([2, 5, 10]), k = R.int(3, 8), n = t * k;
      const fig = D.array({ rows: k, cols: t, gap: 5.4, cls: 'shaded' });
      return {
        marks: 1, answer: `${k} ${T} ${t} = ${n} and ${n} ${V} ${t} = ${k}`, guide: 'All four numbers needed for the mark.',
        check: () => count(fig, /<circle/g) === n && n / t === k && n / k === t,
        body: A => `<p>Here are some counters in rows of ${t}.</p><p>Complete the number sentences to match the picture.</p>${side(fig, `<div class="sent">${A.blank(k)} ${T} ${t} = ${A.blank(n)}</div><div class="sent">${A.blank(n)} ${V} ${t} = ${A.blank(k)}</div>`)}`,
      };
    },
  });

  // function machine
  add({
    id: T2510 + '.machine', topics: [T2510], level: 2,
    make(R) {
      const t = R.pick([2, 5, 10]), times = R.chance(0.5);
      const ks = R.ints(4, 2, 12);
      const ins = ks.map(k => times ? k : k * t), outs = ks.map(k => times ? k * t : k);
      const sign = times ? T : V;
      const hideIn = R.int(0, 3), hideOut = R.sample([0, 1, 2, 3].filter(i => i !== hideIn), 2);
      const answers = [0, 1, 2, 3].flatMap(i => i === hideIn ? [ins[i]] : []).concat([0, 1, 2, 3].filter(i => hideOut.includes(i)).map(i => outs[i]));
      let s = D.line(8, 9, 46, 9, 'arm') + D.poly([[50, 9], [45, 7], [45, 11]], 'fillk') + D.box(51, 1, 34, 16) + D.txt(68, 11.4, `${sign} ${t}`, { size: 6.5, bold: true });
      s += D.line(86, 9, 124, 9, 'arm') + D.poly([[128, 9], [123, 7], [123, 11]], 'fillk') + D.txt(27, 6, 'in', { size: 4 }) + D.txt(105, 6, 'out', { size: 4 });
      const fig = D.svg(136, 18, s);
      return {
        marks: 1, answer: `In: ${ins[hideIn]}. Out: ${[0, 1, 2, 3].filter(i => hideOut.includes(i)).map(i => outs[i]).join(' and ')}`,
        guide: 'All three numbers needed for the mark.',
        check: () => ins.every((v, i) => times ? outs[i] / t === v : outs[i] * t === v) && answers.length === 3,
        body: A => `<p>Here is a number machine.</p>${fig}<p>Write the missing numbers in the table.</p>${A.table([
          ['In', ...ins.map((v, i) => i === hideIn ? { a: v } : v)],
          ['Out', ...outs.map((v, i) => hideOut.includes(i) ? { a: v } : v)],
        ], { rowHead: true })}`,
      };
    },
  });

  // use a 10 times fact for a 5 times fact
  add({
    id: T2510 + '.half', topics: [T2510], level: 2,
    make(R) {
      const k = R.pick([3, 4, 5, 6, 7, 8, 9, 11, 12]), ten = 10 * k, five = 5 * k, who = R.name();
      return {
        marks: 1, answer: String(five),
        guide: `Award the mark for ${five} with an explanation that uses the fact: 5 is half of 10, so halve ${ten} (or two lots of 5 ${T} ${k} make ${ten}).`,
        check: () => five + five === ten && sum(Array(k).fill(5)) === five,
        body: A => `<p>${who} knows that <b>10 ${T} ${k} = ${ten}</b>.</p><p>Use this fact to work out 5 ${T} ${k}.</p><div class="sent c">5 ${T} ${k} = ${A.blank(five, 16)}</div><p>Explain how the fact helps you.</p>${A.explain(`5 is half of 10, so 5 ${T} ${k} is half of ${ten}.`, 2)}`,
      };
    },
  });

  /* ====================== counting in 3s and 6s ====================== */
  const T36 = 'new_d_n8bvzswy_9_mwuwlh5c';

  // circle the numbers in part of a number grid
  add({
    id: T36 + '.grid', topics: [T36], level: 2,
    make(R) {
      const step = R.pick([3, 6]), rows = step === 3 ? 2 : 3;
      const r0 = R.int(0, step === 3 ? 2 : 4), first = r0 * 10 + 1;
      const nums = range(first, first + rows * 10 - 1), hits = nums.filter(n => n % step === 0), who = R.name();
      return {
        marks: 1, answer: hits.join(', '), guide: 'All of these circled, and no others, for the mark.',
        check: () => { const said = range(1, 30).map(i => i * step); return nums.filter(n => said.includes(n)).join() === hits.join() && hits.length >= 3; },
        body: A => `<p>${who} counts in <b>${step}s</b> from 0.</p><p>Here is part of a number grid. Circle <b>all</b> the numbers in the grid that ${who} will say.</p><table class="qt gat">${range(0, rows - 1).map(r => `<tr>${nums.slice(r * 10, r * 10 + 10).map(n => `<td${A.show && n % step === 0 ? ' class="ringA"' : ''} style="min-width:11mm;height:10mm;padding:1mm">${n}</td>`).join('')}</tr>`).join('')}</table>`,
      };
    },
  });

  // sticks to make triangles or hexagons
  add({
    id: T36 + '.shapes', topics: [T36], level: 2,
    make(R) {
      const step = R.pick([3, 6]), shape = step === 3 ? 'triangle' : 'hexagon', who = R.name();
      const [k, j] = R.ints(2, 5, 12), sticks = step * k, used = step * j;
      const r = step === 3 ? 11 : 9, dx = 30;
      let s = '', x0 = 2;
      for (let i = 0; i < 3; i++) {
        const P = D.regular(step, r, step === 3 ? 0 : 30);
        for (let m = 0; m < step; m++) {
          const p = P[m], q = P[(m + 1) % step], at = f => [x0 + p[0] + (q[0] - p[0]) * f, 2 + p[1] + (q[1] - p[1]) * f];
          s += D.line(...at(0.09), ...at(0.91), 'hand');
        }
        x0 += dx;
      }
      const fig = D.svg(2 * dx + 2 * r + 4, step === 3 ? 1.5 * r + 4 : 2 * r + 4, s);
      return {
        marks: 2, answer: `(a) ${sticks} sticks (b) ${j} ${shape}s`, guide: '1 mark for each part.',
        check: () => count(fig, /<line/g) === 3 * step && sticks / k === step && sum(Array(j).fill(step)) === used,
        body: A => `<p>${who} makes ${shape}s with sticks. Each ${shape} uses <b>${step}</b> sticks.</p>${fig}${A.part('a', `How many sticks does ${who} need to make <b>${k}</b> ${shape}s?${A.box(sticks, { unit: 'sticks', w: 22 })}`)}${A.part('b', `${who} uses <b>${used}</b> sticks. How many ${shape}s does ${who} make?${A.box(j, { unit: shape + 's', w: 22 })}`)}`,
      };
    },
  });

  // numbers that both counts say
  add({
    id: T36 + '.both', topics: [T36], level: 3,
    make(R) {
      const m = R.int(1, 8), lo = 6 * m + R.int(1, 5), hi = 6 * (m + 3) + R.int(1, 5);
      const both = [1, 2, 3].map(i => 6 * (m + i));
      const [p, q] = R.names(2);
      return {
        marks: 1, answer: both.join(', '), guide: 'All three numbers needed, in any order.',
        check: () => range(lo + 1, hi - 1).filter(n => n % 3 === 0 && n % 2 === 0).join() === both.join(),
        body: A => `<p>${p} counts in <b>3s</b> from 0. ${q} counts in <b>6s</b> from 0.</p><p>Write <b>all</b> the numbers between ${lo} and ${hi} that they <b>both</b> say.</p>${A.boxes(both.map(v => [v]), { w: 20 })}`,
      };
    },
  });

  /* ====================== Y3_NC_01 count in 50s and 100s; 10 or 100 more or less ====================== */

  // less / number / more table
  add({
    id: 'Y3_NC_01.table', topics: ['Y3_NC_01'], level: 2,
    make(R) {
      const d = R.pick([10, 100]);
      const ns = R.ints(3, 100 + d, 999 - d);
      if (d === 10 && !ns.some(n => n % 100 >= 90 || n % 100 < 10)) return null;
      const given = R.shuffle([0, 1, 2]);
      const rows = ns.map((n, i) => [n - d, n, n + d].map((v, c) => c === given[i] ? v : { a: v }));
      const ansRows = rows.map(r => r.filter(c => typeof c === 'object').map(c => F.n(c.a)).join(' and '));
      return {
        marks: 2, answer: ansRows.join('; '),
        guide: 'Answers are listed row by row. Award 2 marks for all six correct, 1 mark for four or five correct.',
        check: () => rows.every(r => { const v = r.map(c => typeof c === 'object' ? c.a : c); return v[1] - v[0] === d && v[2] - v[1] === d && v.every(x => x >= 100 && x <= 999); }),
        body: A => `<p>Complete the table.</p>${A.table(rows, { head: [`${d} less`, 'Number', `${d} more`] })}`,
      };
    },
  });

  // chain of more / less steps
  add({
    id: 'Y3_NC_01.chain', topics: ['Y3_NC_01'], level: 2,
    make(R) {
      const steps = R.sample([10, -10, 100, -100], 3);
      const start = R.int(200, 799);
      const vals = [start];
      for (const d of steps) vals.push(vals[vals.length - 1] + d);
      if (vals.some(v => v < 100 || v > 999)) return null;
      const given = R.chance(0.7) ? 0 : 3;
      const lab = d => `${Math.abs(d)} ${d > 0 ? 'more' : 'less'}`;
      return {
        marks: 1, answer: vals.filter((_, i) => i !== given).map(v => F.n(v)).join(', '), guide: 'All three numbers needed for the mark.',
        check: () => vals[3] - vals[0] === sum(steps) && steps.every((d, i) => vals[i + 1] - d === vals[i]),
        body: A => {
          let s = '';
          vals.forEach((v, i) => {
            const x = 1 + i * 42.5;
            s += D.box(x, 6, 20, 11);
            if (i === given) s += D.txt(x + 10, 13.2, F.n(v), { size: 4.8, bold: true });
            else if (A.show) s += D.txt(x + 10, 13.2, F.n(v), { size: 4.8, bold: true, cls: 'ans' });
            if (i < 3) s += D.line(x + 22, 11.5, x + 38, 11.5, 'arm') + D.poly([[x + 41, 11.5], [x + 37, 9.8], [x + 37, 13.2]], 'fillk') + D.txt(x + 31, 8.5, lab(steps[i]), { size: 3.5 });
          });
          return `<p>Follow the arrows. Write the missing numbers in the boxes.</p>${D.svg(150, 20, s)}`;
        },
      };
    },
  });

  // boxes of 100 and 50
  add({
    id: 'Y3_NC_01.boxes', topics: ['Y3_NC_01'], level: 3,
    make(R) {
      const h = R.int(2, 5), f = R.int(2, 7), tot = h * 100 + f * 50;
      if (tot > 800) return null;
      const c = R.pick(['straws', 'beads', 'paper clips', 'cubes', 'buttons']);
      let s = '';
      for (let i = 0; i < h; i++) s += D.box(1 + i * 27, 1, 24, 18, 'shape') + D.txt(13 + i * 27, 12, '100', { size: 5.5, bold: true });
      for (let i = 0; i < f; i++) s += D.box(1 + i * 20, 23, 17, 13, 'bx') + D.txt(9.5 + i * 20, 31.2, '50', { size: 4.8, bold: true });
      const fig = D.svg(Math.max(h * 27, f * 20), 37, s);
      return {
        marks: 2, method: true, answer: `${F.n(tot)} ${c}`,
        guide: `Award 1 mark for a correct method with one error, e.g. finding ${h * 100} from the large boxes and ${f * 50} from the small boxes.`,
        check: () => count(fig, />100</g) * 100 + count(fig, />50</g) * 50 === tot,
        body: A => `<p>Each large box holds <b>100</b> ${c}. Each small box holds <b>50</b> ${c}.</p>${fig}<p>How many ${c} are there altogether?</p>${A.work(`Large boxes: ${h * 100}. Small boxes: ${f * 50}. ${h * 100} + ${f * 50} = ${F.n(tot)}`, 18)}${A.box(tot, { unit: c, w: 24 })}`,
      };
    },
  });

  /* ====================== Y3_NC_02 compare and order numbers to 1,000 ====================== */

  // order data from a table
  add({
    id: 'Y3_NC_02.table-order', topics: ['Y3_NC_02'], level: 2,
    make(R) {
      const [x, y, z] = R.ints(3, 1, 9);
      const pool = [[x, y, z], [x, z, y], [y, x, z], [y, z, x], [z, x, y], [z, y, x]].map(p => +p.join(''));
      const vals = R.sample(pool, 4), names = R.names(4);
      const c = R.pick([
        { intro: 'Four children play a game. The table shows their points.', head: 'Points', ask: 'starting with the <b>most</b> points', desc: true },
        { intro: 'Four children do a sponsored walk. The table shows how many steps they take.', head: 'Steps', ask: 'starting with the <b>fewest</b> steps', desc: false },
        { intro: 'Four children collect shells. The table shows how many they have.', head: 'Shells', ask: 'starting with the <b>most</b> shells', desc: true },
        { intro: 'Four children throw a bean bag. The table shows how far it goes, in centimetres.', head: 'Distance (cm)', ask: 'starting with the <b>shortest</b> throw', desc: false },
      ]);
      const order = [0, 1, 2, 3].sort((a, b) => c.desc ? vals[b] - vals[a] : vals[a] - vals[b]);
      return {
        marks: 1, answer: order.map(i => names[i]).join(', '), guide: 'All four names in the correct order for the mark.',
        check: () => order.every((v, i) => i === 0 || (c.desc ? String(vals[order[i - 1]]) > String(vals[v]) : String(vals[order[i - 1]]) < String(vals[v]))),
        body: A => `<p>${c.intro}</p>${A.table(names.map((n, i) => [n, F.n(vals[i])]), { head: ['Name', c.head] })}<p>Write the names in order, ${c.ask}.</p>${A.boxes(order.map(i => [names[i]]), { w: 26 })}`,
      };
    },
  });

  // which digits can go in the box
  add({
    id: 'Y3_NC_02.missing-digit', topics: ['Y3_NC_02'], level: 3,
    make(R) {
      const h = R.int(1, 9), t = R.int(1, 8), u = R.int(0, 9), o = R.intNot(0, 9, [u]), n = h * 100 + t * 10 + u;
      const greater = R.chance(0.5);
      const ok = range(0, 9).map(d => { const m = h * 100 + d * 10 + o; return greater ? m > n : m < n; });
      const idx = rightIdx(ok);
      if (idx.length < 2 || idx.length > 7) return null;
      const sym = greater ? '&gt;' : '&lt;';
      return {
        marks: 1, answer: idx.join(', '), guide: 'All of these circled, and no others, for the mark.',
        check: () => idx.join() === range(0, 9).filter(d => { const m = `${h}${d}${o}`; return greater ? m > String(n) : m < String(n); }).join(),
        body: A => `<p>A digit is missing from this number.</p><div class="sent c">${h} <span class="ab in" style="min-width:9mm"></span> ${o} &nbsp;${sym}&nbsp; ${F.n(n)}</div><p>Circle <b>all</b> the digits that could go in the box.</p><div class="circles" style="gap:3mm;flex-wrap:nowrap;justify-content:center">${range(0, 9).map(d => `<span class="co${A.show && idx.includes(d) ? ' ring' : ''}">${d}</span>`).join('')}</div>`,
      };
    },
  });

  // explain why a comparison is wrong
  add({
    id: 'Y3_NC_02.explain', topics: ['Y3_NC_02'], level: 2,
    make(R) {
      const who = R.name(), twoDigit = R.chance(0.5);
      let small, big, d1, d2, why;
      if (twoDigit) {
        d1 = R.int(4, 9); d2 = R.int(1, d1 - 1);
        small = d1 * 10 + R.int(0, 9); big = d2 * 100 + R.int(0, 99);
        why = `${F.n(big)} has ${F.pl(d2, 'hundred')}, but ${small} has no hundreds.`;
      } else {
        const h1 = R.int(1, 8), h2 = R.int(h1 + 1, 9);
        d1 = R.int(3, 9); d2 = R.int(0, d1 - 1);
        if ([d1, d2].some(d => d === h1 || d === h2)) return null;   // keeps "8 is greater than 4" clearly about the ones
        small = h1 * 100 + R.int(0, 9) * 10 + d1; big = h2 * 100 + R.int(0, 9) * 10 + d2;
        why = `Compare the hundreds first. ${F.n(big)} has ${F.pl(h2, 'hundred')} and ${F.n(small)} has only ${F.pl(h1, 'hundred')}.`;
      }
      return {
        marks: 1, answer: `No: ${F.n(big)} is greater`,
        guide: `Award the mark for "no" with a reason about ${twoDigit ? 'the number of digits or the hundreds' : 'the hundreds digits'}.`,
        check: () => big > small && d1 > d2 && String(small)[twoDigit ? 0 : 2] === String(d1) && String(big)[twoDigit ? 0 : 2] === String(d2),
        body: A => `<p>${who} says,</p><div class="sent c">"${F.n(small)} is greater than ${F.n(big)} because ${d1} is greater than ${d2}."</div><p>Is ${who} correct? Explain how you know.</p>${A.explain(`No. ${why}`, 2)}`,
      };
    },
  });
})();
