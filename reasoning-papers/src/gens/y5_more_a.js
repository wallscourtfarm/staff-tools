/* Year 5, more question types (set A): Number and Place Value, Number Facts.
 * Added so each topic has at least six different kinds of question. See src/GENERATORS.md.
 * Decimals are worked in whole tenths or hundredths and divided only to display.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const T = F.times, M = F.minus;

  /* ---------- helpers ---------- */
  const dec = (k, dp) => F.n(k / Math.pow(10, dp));
  const num = s => +String(s).replace(/,/g, '').replace('−', '-');
  const hund = s => Math.round(num(s) * 100);                       // displayed number -> whole hundredths
  const sum = a => a.reduce((x, y) => x + y, 0);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const rightIdx = flags => flags.map((v, i) => v ? i : -1).filter(i => i >= 0);
  function unroman(s) {
    const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    let t = 0;
    for (let i = 0; i < s.length; i++) { const a = v[s[i]], b = v[s[i + 1]] || 0; t += a < b ? -a : a; }
    return t;
  }

  /* ====================== Y5_004 tenths and hundredths ====================== */

  // a hundred square, shaded in whole columns (tenths) and single squares (hundredths)
  add({
    id: 'Y5_004.hundred-square', topics: ['Y5_004'], level: 1,
    make(R) {
      const t = R.int(1, 8), h = R.int(1, 9), n = 10 * t + h, f = R.int(0, 2);
      const shaded = [];
      for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) if (x < t || (x === t && y < h)) shaded.push(y * 10 + x);
      const goal = R.int(t + 1, 9), need = goal * 10 - n;
      const fig = D.rectParts({ rows: 10, cols: 10, shaded, cell: 4.4 });
      const intro = `<p>The large square is <b>1 whole</b>. It is split into 100 equal small squares.</p>${fig}`;
      if (f === 0) return {
        marks: 1, answer: `${t} tenths and ${h} hundredths = ${dec(n, 2)}`, guide: 'All three needed for the mark.',
        check: () => shaded.length === t * 10 + h && new Set(shaded).size === shaded.length,
        body: A => `${intro}<p>Complete the sentence about the shaded part.</p><div class="sent c">${A.blank(t, 11)}<span>&nbsp;tenths and&nbsp;</span>${A.blank(h, 11)}<span>&nbsp;hundredths =&nbsp;</span>${A.blank(dec(n, 2), 16)}</div>`,
      };
      if (f === 1) return {
        marks: 1, answer: dec(100 - n, 2),
        check: () => hund(dec(100 - n, 2)) === 100 - shaded.length,
        body: A => `${intro}<p>What part of the whole square is <b>not</b> shaded? Write your answer as a decimal.</p>${A.box(dec(100 - n, 2), { w: 26 })}`,
      };
      return {
        marks: 1, answer: String(need),
        check: () => shaded.length + need === goal * 10,
        body: A => `${intro}<p>How many <b>more</b> small squares must be shaded so that <b>${dec(goal, 1)}</b> of the whole square is shaded?</p>${A.box(need, { w: 26 })}`,
      };
    },
  });

  // how many 0.1s or 0.01s are in a measure (and the other way round)
  add({
    id: 'Y5_004.pieces', topics: ['Y5_004'], level: 2,
    make(R) {
      const who = R.name(), small = R.chance(0.45), step = small ? 1 : 10;       // step in hundredths
      const n = small ? R.int(105, 195) : R.int(12, 68);
      if (n % 10 === 0) return null;
      const total = n * step, tot = dec(total, 2), s = dec(step, 2), reverse = R.chance(0.35);
      const c = R.pick([
        { unit: 'm', have: `${who} has <b>${tot} m</b> of ribbon and cuts all of it into pieces. Each piece is <b>${s} m</b> long.`, q: 'How many pieces are there?', n: 'pieces', back: `${who} puts <b>${n}</b> pieces of string end to end. Each piece is <b>${s} m</b> long.`, bq: 'How long is the line of string?' },
        { unit: 'litres', have: `A jug holds <b>${tot}&nbsp;litres</b> of juice. All of it is poured into ${small ? 'tiny tubes. Each tube' : 'cups. Each cup'} holds <b>${s}&nbsp;litres</b>.`, q: `How many ${small ? 'tubes' : 'cups'} are filled?`, n: small ? 'tubes' : 'cups', back: `${who} pours <b>${n}</b> ${small ? 'tiny tubes' : 'cups'} of water into an empty jug. Each ${small ? 'tube' : 'cup'} holds <b>${s}&nbsp;litres</b>.`, bq: 'How much water is in the jug?' },
        { unit: 'kg', have: `A sack holds <b>${tot} kg</b> of seeds. All of the seeds are put into bags. Each bag holds <b>${s} kg</b>.`, q: 'How many bags are filled?', n: 'bags', back: `A box holds <b>${n}</b> packets of seeds. Each packet has a mass of <b>${s} kg</b>.`, bq: 'What is the total mass of the packets?' },
        { unit: 'km', have: `A path is <b>${tot} km</b> long. There is a marker at the end of every <b>${s} km</b>.`, q: 'How many markers are there?', n: 'markers', back: `${who} runs <b>${n}</b> short sprints. Each sprint is <b>${s} km</b>.`, bq: 'How far does ' + who + ' sprint altogether?' },
      ]);
      if (reverse) return {
        marks: 1, answer: `${tot} ${c.unit}`,
        check: () => hund(tot) === n * hund(s),
        body: A => `<p>${c.back}</p><p>${c.bq}</p>${A.box(tot, { unit: c.unit })}`,
      };
      return {
        marks: 1, answer: F.n(n),
        check: () => hund(tot) === n * hund(s),
        body: A => `<p>${c.have}</p><p>${c.q}</p>${A.box(F.n(n), { unit: c.n })}`,
      };
    },
  });

  add({
    id: 'Y5_004.match', topics: ['Y5_004'], level: 1,
    make(R) {
      const k = R.int(2, 9);
      const all = [[k, 'tenths'], [k, 'hundredths'], [10 * k, 'tenths'], [10 + k, 'hundredths'], [10 + k, 'tenths'], [100 + k, 'hundredths']];
      const pick = R.sample(all, 4), vals = pick.map(([c, u]) => c * (u === 'tenths' ? 10 : 1));
      if (new Set(vals).size < 4) return null;
      const shown = R.shuffle(vals);
      const pairs = vals.map((v, i) => [i, shown.indexOf(v)]);
      return {
        marks: 1, answer: pick.map(([c, u], i) => `${c} ${u} → ${dec(vals[i], 2)}`).join('; '), guide: 'All four lines correct for the mark.',
        check: () => pairs.every(([i, j]) => Math.abs(num(dec(shown[j], 2)) - pick[i][0] / (pick[i][1] === 'tenths' ? 10 : 100)) < 1e-9),
        body: A => `<p>Draw a line to match each amount to the number that is equal to it.</p>${A.match(pick.map(([c, u]) => `${c} ${u}`), shown.map(v => dec(v, 2)), pairs)}`,
      };
    },
  });

  /* ====================== Y5_005 value of digits, partitioning ====================== */

  // counters on a place value chart, one column needing an exchange
  add({
    id: 'Y5_005.counters', topics: ['Y5_005'], level: 2,
    make(R) {
      const cnt = [R.int(1, 6), R.int(0, 8), R.int(0, 8)];            // ones, tenths, hundredths
      const big = R.int(1, 2); cnt[big] = R.int(11, 14);
      const N = cnt[0] * 100 + cnt[1] * 10 + cnt[2];
      if (N % 10 === 0) return null;
      const dots = k => {
        let s = '';
        for (let i = 0; i < k; i++) s += `<circle cx="${3 + (i % 5) * 5}" cy="${3 + Math.floor(i / 5) * 5}" r="1.9" class="cnt"/>`;
        return D.svg(26, 16, s);
      };
      const table = `<table class="qt"><tr><th>Ones</th><th>Tenths</th><th>Hundredths</th></tr><tr>${cnt.map(k => `<td style="width:34mm;height:20mm;vertical-align:top">${dots(k)}</td>`).join('')}</tr></table>`;
      const who = R.name(), ask = R.pick([
        'What number do the counters show?',
        `${who} makes a number with these counters. What is the number?`,
        'Write the total value of the counters as a decimal number.',
      ]);
      return {
        marks: 1, answer: dec(N, 2), guide: 'Pupils need to exchange 10 counters in one column for 1 counter in the column to its left.',
        check: () => sum((table.match(/<td[\s\S]*?<\/td>/g) || []).map((td, i) => (td.match(/<circle/g) || []).length * [100, 10, 1][i])) === hund(dec(N, 2)),
        body: A => `<p>Each circle is one counter on this place value chart.</p>${table}<p>${ask}</p>${A.box(dec(N, 2), { w: 28 })}`,
      };
    },
  });

  add({
    id: 'Y5_005.tick-partitions', topics: ['Y5_005'], level: 2,
    make(R) {
      const o = R.int(3, 9), t = R.int(2, 8), h = R.intNot(1, 9, [t]), N = o * 100 + t * 10 + h;
      const right = [
        [(o - 1) * 100, 100 + t * 10, h],
        [o * 100, (t - 1) * 10, 10 + h],
        [(o - 2) * 100, 200 + t * 10 + h],
        [o * 100 + h, t * 10],
        [(o - 1) * 100 + t * 10, 100, h],
      ];
      const wrong = [
        [o * 100, t, h * 10],
        [(o - 1) * 100, t * 10, 10 + h],
        [o * 100, (t - 1) * 10, h],
        [o * 100, t * 10, h * 10],
        [(o - 1) * 100, (t + 1) * 10, h],
        [o * 100 + t, h * 10],
      ];
      const opts = R.shuffle([...R.sample(right, 2), ...R.sample(wrong, 3)]);
      const good = rightIdx(opts.map(p => sum(p) === N));
      const text = opts.map(p => p.map(v => dec(v, 2)).join(' + '));
      return {
        marks: 1, answer: good.map(i => text[i]).join(' and '), guide: 'Both ticks needed, and no others.',
        check: () => good.length === 2 && same(rightIdx(text.map(s => sum(s.split(' + ').map(hund)) === hund(dec(N, 2)))), good),
        body: A => `<p>Tick the <b>two</b> calculations that are equal to <b>${dec(N, 2)}</b>.</p>${A.tick(text.map(x => `<span style="display:inline-block;min-width:42mm">${x}</span>`), good, { col: true })}`,
      };
    },
  });

  /* ====================== Y5_006 number lines and rounding ====================== */

  add({
    id: 'Y5_006.draw-arrow', topics: ['Y5_006'], level: 1,
    make(R) {
      const fine = R.chance(0.65);
      const lo = fine ? R.int(1, 98) * 10 : R.int(0, 12) * 100, span = fine ? 10 : 200, step = fine ? 1 : 10;   // hundredths
      const V = lo + R.int(1, span / step - 1) * step;
      if (!fine && V % 100 === 0) return null;
      return {
        marks: 1, answer: `Arrow pointing to ${dec(V, 2)}`, guide: 'Accept an arrow or mark clearly at the correct division.',
        check: () => V > lo && V < lo + span && (V - lo) % step === 0,
        body: A => `<p>Draw an arrow to show <b>${dec(V, 2)}</b> on this number line.</p>${D.numberLine({ min: lo / 100, max: (lo + span) / 100, minor: step / 100, major: fine ? 0.1 : 1, labels: 'major', width: 150, marks: [{ v: V / 100, ans: true }] }, A)}`,
      };
    },
  });

  // which two measurements round to the same given value
  add({
    id: 'Y5_006.rounds-to', topics: ['Y5_006'], level: 2,
    make(R) {
      const whole = R.chance(0.5), unit = whole ? 100 : 10;
      const target = whole ? R.int(3, 19) * 100 : R.int(21, 98) * 10;
      if (!whole && target % 100 === 0) return null;
      const half = unit / 2;
      const offs = (lo, hi) => { let d; do d = R.int(lo, hi) * (R.chance(0.5) ? 1 : -1); while ((target + d) % 10 === 0); return d; };
      const good = [target - Math.abs(offs(1, half - 1)), target + Math.abs(offs(1, half - 1))];
      const bad = [target - Math.abs(offs(half + 1, unit - 1)), target + Math.abs(offs(half + 1, unit - 1)), target + offs(unit + 1, unit + half - 1)];
      const vals = R.shuffle([...good, ...bad]);
      if (new Set(vals).size < 5 || vals.some(v => v % 10 === 0)) return null;
      const right = rightIdx(vals.map(v => good.includes(v)));
      const [noun, u] = R.pick([['numbers', ''], ['lengths', ' m'], ['masses', ' kg'], ['amounts of water', ' litres'], ['distances', ' km']]);
      const place = whole ? 'nearest whole number' : 'nearest tenth';
      const goal = whole ? F.n(target / 100) : dec(target, 2);
      const shown = vals.map(v => dec(v, 2) + u);
      return {
        marks: 1, answer: right.map(i => shown[i]).join(' and '), guide: 'Both needed, and no others.',
        check: () => right.length === 2 && vals.every((v, i) => (Math.round(v / unit) * unit === target) === right.includes(i)),
        body: A => `<p>Circle the <b>two</b> ${noun} that round to <b>${goal}${u}</b> when rounded to the ${place}.</p>${A.circle(shown, right)}`,
      };
    },
  });

  // estimate the position of an arrow on a line with only the ends marked
  add({
    id: 'Y5_006.estimate', topics: ['Y5_006'], level: 2,
    make(R) {
      const f = R.int(0, 2);
      const lo = f === 0 ? R.int(1, 18) * 100 : f === 1 ? R.int(11, 97) * 10 : R.int(0, 4) * 1000;    // hundredths
      const span = f === 0 ? 100 : f === 1 ? 10 : 1000;
      const rel = f === 1 ? [1, R.pick([3, 4]), R.pick([6, 7]), 9] : [R.int(6, 12), R.int(33, 38), R.int(62, 67), R.int(88, 94)];
      const vals = rel.map(r => lo + r * span / (f === 1 ? 10 : 100));
      const k = R.int(0, 3), V = vals[k], order = R.shuffle([0, 1, 2, 3]);
      const shown = order.map(i => dec(vals[i], 2)), right = order.indexOf(k);
      return {
        marks: 1, answer: dec(V, 2),
        check: () => shown.every((s, i) => i === right || Math.abs(hund(s) - V) >= span * 0.19) && hund(shown[right]) === V,
        body: A => `<p>Circle the number that the arrow is most likely pointing to.</p>${D.numberLine({ min: lo / 100, max: (lo + span) / 100, minor: span / 100, major: span / 100, labels: 'major', width: 150, marks: [{ v: V / 100 }] }, A)}${A.circle(shown, right)}`,
      };
    },
  });

  /* ====================== Y5_007 splitting 1 into equal parts ====================== */

  add({
    id: 'Y5_007.count-on', topics: ['Y5_007'], level: 1,
    make(R) {
      const k = R.pick([2, 4, 5, 10]), step = 100 / k, up = R.chance(0.55);
      const first = R.int(1, 8 * k);
      const terms = [0, 1, 2, 3, 4, 5].map(i => (up ? first + i : first + 5 - i) * step);
      if (Math.floor(terms[0] / 100) === Math.floor(terms[5] / 100)) return null;
      const miss = R.pick([[2, 4], [3, 4], [3, 5], [2, 5], [4, 5]]);
      const gap = dec(step, 2);
      const lead = R.pick([
        `Write the missing numbers. The sequence ${up ? 'goes up' : 'goes down'} in equal steps.`,
        `${R.name()} counts ${up ? 'on' : 'back'} in steps of <b>${gap}</b>. Write the missing numbers.`,
        `Count ${up ? 'on' : 'back'} in steps of <b>${gap}</b>. Fill in the two boxes.`,
      ]);
      return {
        marks: 1, answer: miss.map(i => dec(terms[i], 2)).join(' and '), guide: 'Both needed for the mark.',
        check: () => terms.every((v, i) => i === 0 || (v - terms[i - 1]) * k === (up ? 100 : -100)),
        body: A => `<p>${lead}</p><div class="sent c">${terms.map((v, i) => (miss.includes(i) ? A.blank(dec(v, 2), 16) : `<span>${dec(v, 2)}</span>`) + (i < 5 ? '<span>,&nbsp;&nbsp;</span>' : '')).join('')}</div>`,
      };
    },
  });

  // read two bars on a chart whose axis goes up in 0.2, 0.25 or 0.5
  add({
    id: 'Y5_007.chart', topics: ['Y5_007'], level: 2,
    make(R) {
      const k = R.pick([2, 4, 5]), max = k === 2 ? 5 : 3, step = 100 / k;
      const c = R.pick([
        { title: 'Rain that fell', ylab: 'Rain (cm)', unit: 'cm', cats: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], more: (a, b) => `How much more rain fell on ${a} than on ${b}?`, tot: (a, b) => `How much rain fell altogether on ${a} and ${b}?` },
        { title: 'Water drunk', ylab: 'Water (litres)', unit: 'litres', cats: R.names(5), more: (a, b) => `How much more water did ${a} drink than ${b}?`, tot: (a, b) => `How much water did ${a} and ${b} drink altogether?` },
        { title: 'Mass of parcels', ylab: 'Mass (kg)', unit: 'kg', cats: ['A', 'B', 'C', 'D', 'E'], more: (a, b) => `How much heavier is parcel ${a} than parcel ${b}?`, tot: (a, b) => `What is the total mass of parcels ${a} and ${b}?` },
        { title: 'Distance walked', ylab: 'Distance (km)', unit: 'km', cats: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], more: (a, b) => `How much further was the walk on ${a} than on ${b}?`, tot: (a, b) => `What was the total distance walked on ${a} and ${b}?` },
      ]);
      const ks = R.ints(5, 1, max * k), vals = ks.map(j => j * step);
      const [i, j] = R.sample([0, 1, 2, 3, 4], 2);
      const isMore = R.chance(0.6);
      const a = vals[i] >= vals[j] ? i : j, b = a === i ? j : i;
      if (vals[a] % 100 === 0 && vals[b] % 100 === 0) return null;
      const ans = isMore ? vals[a] - vals[b] : vals[a] + vals[b];
      const full = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday' };
      const label = x => full[c.cats[x]] || c.cats[x];
      return {
        marks: 1, answer: `${dec(ans, 2)} ${c.unit}`,
        check: () => ans === (isMore ? ks[a] - ks[b] : ks[a] + ks[b]) * 100 / k && ans > 0,
        body: A => `${D.barChart({ title: c.title, cats: c.cats, vals: vals.map(v => v / 100), step: 1, minor: 1 / k, max, ylab: c.ylab, width: 130, height: k === 2 ? 36 : 40 }, A)}<p>${isMore ? c.more(label(a), label(b)) : c.tot(label(a), label(b))}</p>${A.box(dec(ans, 2), { unit: c.unit })}`,
      };
    },
  });

  /* ====================== Y5_009 multiplication facts ====================== */

  add({
    id: 'Y5_009.grid', topics: ['Y5_009'], level: 2,
    make(R) {
      const cols = R.ints(3, 3, 12), rows = R.ints(2, 3, 12);
      if (rows[0] === rows[1]) return null;
      const [c1, c2, c3] = cols, [r1, r2] = rows;
      const g1 = r1 * c2, g2 = r2 * c1;
      const answers = [c2, r2, r1 * c1, r1 * c3, r2 * c2, r2 * c3];
      return {
        marks: 2, answer: `Missing headings: ${c2} (top), ${r2} (side). Row ${r1}: ${r1 * c1}, ${r1 * c3}. Row ${r2}: ${r2 * c2}, ${r2 * c3}.`,
        guide: '2 marks for all six correct. 1 mark for four or five correct.',
        check: () => g1 % r1 === 0 && g1 / r1 === answers[0] && g2 / c1 === answers[1] && answers[2] / r1 === c1 && answers[3] / c3 === r1 && answers[4] / answers[0] === answers[1] && answers[5] / c3 === answers[1],
        body: A => `<p>Complete this multiplication grid.</p>${A.table([
          [r1, { a: r1 * c1 }, g1, { a: r1 * c3 }],
          [{ a: r2 }, g2, { a: r2 * c2 }, { a: r2 * c3 }],
        ], { head: [T, c1, { a: c2 }, c3], rowHead: true, cls: 'tgrid' })}`,
      };
    },
  });

  add({
    id: 'Y5_009.fraction-problem', topics: ['Y5_009'], level: 3,
    make(R) {
      const d = R.pick([3, 4, 5, 6, 7, 8, 9, 11, 12]), n = R.int(2, d - 1), k = R.int(4, 12), total = d * k;
      if (n < 2 || F.gcd(n, d) !== 1) return null;
      const part = n * k, rest = total - part, who = R.name(), diff = R.chance(0.4);
      const c = R.pick([
        { start: `${who} has <b>${total}</b> stickers.`, a: 'stars', b: 'hearts' },
        { start: `A box holds <b>${total}</b> counters.`, a: 'red', b: 'yellow' },
        { start: `A baker makes <b>${total}</b> rolls.`, a: 'brown', b: 'white' },
        { start: `There are <b>${total}</b> flowers in a garden.`, a: 'tulips', b: 'daisies' },
        { start: `A shop has <b>${total}</b> balloons.`, a: 'blue', b: 'green' },
      ]);
      const ans = diff ? Math.abs(rest - part) : rest;
      const q = diff ? `How many more are <b>${rest > part ? c.b : c.a}</b> than <b>${rest > part ? c.a : c.b}</b>?` : `How many are <b>${c.b}</b>?`;
      const method = `${total} ${F.div} ${d} = ${k}, ${k} ${T} ${n} = ${part}, ${total} ${M} ${part} = ${rest}` + (diff ? `, ${Math.max(part, rest)} ${M} ${Math.min(part, rest)} = ${ans}` : '');
      return {
        marks: 2, method: true, answer: String(ans), guide: '1 mark for a correct method with one arithmetic error.',
        check: () => part * d === total * n && (diff ? Math.abs(total - 2 * part) : total - part) === ans && ans > 0,
        body: A => `<p>${c.start}</p><p>${F.frac(n, d)} of them are ${c.a}. All the others are ${c.b}.</p><p>${q}</p>${A.work(method, 26)}${A.box(ans, { w: 26 })}`,
      };
    },
  });

  add({
    id: 'Y5_009.same-answer', topics: ['Y5_009'], level: 2,
    make(R) {
      const v = R.int(4, 12), ds = R.ints(6, 3, 12), near = R.shuffle([v - 1, v + 1, v + 1, v - 1]);
      const divide = (q, d) => ({ q, d, kind: 0 }), part = (q, d) => ({ q, d, kind: 1 });
      const text = o => o.kind === 0 ? `${o.q * o.d} ${F.div} ${o.d}` : `${F.frac(1, o.d)} of ${o.q * o.d}`;
      const ref = divide(v, ds[0]);
      const w = R.chance(0.5);
      const opts = R.shuffle([
        part(v, ds[1]), divide(v, ds[2]),
        w ? divide(near[0], ds[3]) : part(near[0], ds[3]), part(near[1], ds[4]), divide(near[2], ds[5]),
      ]);
      const good = rightIdx(opts.map(o => o.q === v));
      return {
        marks: 1, answer: good.map(i => text(opts[i])).join(' and '), guide: 'Both ticks needed, and no others.',
        check: () => good.length === 2 && same(rightIdx(opts.map(o => (o.q * o.d) * ref.d === (ref.q * ref.d) * o.d)), good),
        body: A => `<p>Tick the <b>two</b> calculations that have the same answer as <b>${text(ref)}</b>.</p>${A.tick(opts.map(text), good)}`,
      };
    },
  });

  /* ====================== Y5_010 facts with tenths and hundredths ====================== */

  // equal jumps from zero on a number line
  add({
    id: 'Y5_010.jumps', topics: ['Y5_010'], level: 1,
    make(R) {
      const k = R.int(3, 8), s = R.int(2, 9), dp = R.chance(0.6) ? 1 : 2, p = k * s, findSize = R.chance(0.5);
      if (p % 10 === 0) return null;
      const size = dec(s, dp), end = dec(p, dp);
      const line = A => {
        const x0 = 8, w = 134 / k, y = 17;
        let g = D.line(5, y, 145, y, 'nl');
        for (let i = 0; i <= k; i++) g += D.line(x0 + i * w, y - 2.5, x0 + i * w, y + 2.5);
        for (let i = 0; i < k; i++) {
          const a = x0 + i * w, b = a + w;
          g += `<path d="M${D.r2(a)},${y - 2.5} Q${D.r2(a + w / 2)},${y - 15} ${D.r2(b)},${y - 2.5}"/>`;
          if (!findSize) g += D.txt(a + w / 2, 5, size, { size: 3.6 });
          else if (i === 0) g += D.txt(a + w / 2, 5, A.show ? size : '?', { size: 3.8, bold: true, cls: A.show ? 'ans' : '' });
        }
        g += D.txt(x0, y + 8, '0', { size: 3.8 });
        const ex = x0 + k * w;
        if (findSize) g += D.txt(ex, y + 8, end, { size: 3.8 });
        else { g += D.box(ex - 8, y + 4, 16, 8); if (A.show) g += D.txt(ex, y + 9.6, end, { size: 3.8, cls: 'ans', bold: true }); }
        return D.svg(152, y + 14, g);
      };
      if (findSize) return {
        marks: 1, answer: size,
        check: () => Math.round(num(size) * k * Math.pow(10, dp)) === p,
        body: A => `<p>${k} jumps of equal size go from 0 to <b>${end}</b>.</p>${line(A)}<p>What is the size of one jump?</p>${A.box(size, { w: 26 })}`,
      };
      return {
        marks: 1, answer: end,
        check: () => Math.round(num(end) * Math.pow(10, dp)) === Array(k).fill(s).reduce((x, y) => x + y, 0),
        body: A => `<p>Each jump on this number line is <b>${size}</b>.</p>${line(A)}<p>Write the missing number in the box on the number line.</p>`,
      };
    },
  });

  add({
    id: 'Y5_010.word', topics: ['Y5_010'], level: 3,
    make(R) {
      const who = R.name(), each = R.int(2, 9), k = R.int(3, 9), p = each * k;        // tenths
      if (p % 10 === 0) return null;
      const f = R.int(0, 3), e = dec(each, 1);
      const whole = Math.ceil(p / 10) + R.int(0, 2), extra = R.int(2, 9);
      const c = [
        { q: `A barrel holds <b>${whole}&nbsp;litres</b> of juice. ${who} fills <b>${k}</b> bottles from it. Each bottle holds <b>${e}&nbsp;litres</b>.</p><p>How much juice is left in the barrel?`, unit: 'litres', op: -1 },
        { q: `${who} has a plank of wood <b>${whole} m</b> long. ${who} saws off <b>${k}</b> pieces that are each <b>${e} m</b> long.</p><p>How much of the plank is left?`, unit: 'm', op: -1 },
        { q: `An empty crate has a mass of <b>${dec(extra, 1)} kg</b>. ${who} puts <b>${k}</b> tins in it. Each tin has a mass of <b>${e} kg</b>.</p><p>What is the total mass of the crate and the tins?`, unit: 'kg', op: 1 },
        { q: `${who} runs <b>${k}</b> laps of a track. Each lap is <b>${e} km</b>. Then ${who} walks <b>${dec(extra, 1)} km</b> home.</p><p>How far does ${who} travel altogether?`, unit: 'km', op: 1 },
      ][f];
      const base = c.op < 0 ? whole * 10 : extra, ans = c.op < 0 ? base - p : base + p;
      if (ans === p || (c.op > 0 && extra === each)) return null;   // stopping after the first step must not score
      const method = `${e} ${T} ${k} = ${dec(p, 1)}, ${c.op < 0 ? `${whole} ${M} ${dec(p, 1)}` : `${dec(p, 1)} + ${dec(extra, 1)}`} = ${dec(ans, 1)}`;
      return {
        marks: 2, method: true, answer: `${dec(ans, 1)} ${c.unit}`, guide: '1 mark for a correct method with one arithmetic error.',
        check: () => ans > 0 && Math.round(num(dec(ans, 1)) * 10) === (c.op < 0 ? whole * 10 - each * k : each * k + extra),
        body: A => `<p>${c.q}</p>${A.work(method, 24)}${A.box(dec(ans, 1), { unit: c.unit })}`,
      };
    },
  });

  add({
    id: 'Y5_010.two-missing', topics: ['Y5_010'], level: 2,
    make(R) {
      const one = (form, dp) => {
        const a = R.int(2, 9), b = R.int(3, 9), p = a * b;
        if (p % 10 === 0) return null;
        const A1 = dec(a, dp), P = dec(p, dp), B = String(b), u = Math.pow(10, dp);
        const L = [
          { s: x => `${x} ${T} ${B} = ${P}`, m: A1, ok: () => Math.round(num(A1) * u) * b === p },
          { s: x => `${A1} ${T} ${x} = ${P}`, m: B, ok: () => Math.round(num(A1) * u) * num(B) === p },
          { s: x => `${x} ${F.div} ${B} = ${A1}`, m: P, ok: () => Math.round(num(P) * u) === a * b },
          { s: x => `${P} ${F.div} ${x} = ${A1}`, m: B, ok: () => Math.round(num(P) * u) / num(B) === a },
          { s: x => `${B} ${T} ${x} = ${P}`, m: A1, ok: () => Math.round(num(A1) * u) * b === p },
        ][form];
        return L;
      };
      const forms = R.sample([0, 1, 2, 3, 4], 2);
      if (forms.includes(0) && forms.includes(4)) return null;
      const dps = R.shuffle([1, 2]), q = forms.map((f, i) => one(f, dps[i]));
      if (q.some(x => !x)) return null;
      return {
        marks: 2, answer: `${q[0].m} and ${q[1].m}`, guide: '1 mark for each correct number.',
        check: () => q.every(x => x.ok()),
        body: A => `<p>Write the missing numbers.</p>${q.map(x => `<div class="sent c"><span>${x.s(A.blank(x.m, 18))}</span></div>`).join('')}`,
      };
    },
  });

  /* ====================== Y5_NC_01 numbers to 1,000,000 ====================== */

  add({
    id: 'Y5_NC_01.table', topics: ['Y5_NC_01'], level: 2,
    make(R) {
      const c = R.pick([
        { intro: 'The table shows the number of visitors to four museums in one year.', head: ['Museum', 'Visitors'], names: ['Castle', 'Railway', 'Science', 'Toy', 'Farming', 'Sea'], closest: 'Which museum had a number of visitors closest to', many: 'How many of the museums had', unit: 'visitors' },
        { intro: 'The table shows the number of people living in four cities.', head: ['City', 'People'], names: ['City A', 'City B', 'City C', 'City D'], closest: 'Which city has a number of people closest to', many: 'How many of the cities have', unit: 'people' },
        { intro: 'The table shows how many times four videos have been watched.', head: ['Video', 'Views'], names: ['Pets', 'Space', 'Baking', 'Football', 'Magic', 'Drawing'], closest: 'Which video has a number of views closest to', many: 'How many of the videos have had', unit: 'views' },
        { intro: 'The table shows the number of tickets sold by four theme parks.', head: ['Theme park', 'Tickets sold'], names: ['Dragon Park', 'Rocket World', 'Jungle Land', 'Pirate Cove', 'Star City'], closest: 'Which theme park sold a number of tickets closest to', many: 'How many of the theme parks sold', unit: 'tickets' },
      ]);
      const names = R.sample(c.names, 4).sort(), goal = R.int(2, 8) * 100000;
      const a = R.int(1, 8), b = R.intNot(1, 8, [a]);
      const offs = R.shuffle([a * 1000 + b * 10, a * 100 + b * 10000, b * 1000 + a * 100, a * 10000 + b * 100, b * 10000 + a * 10, a * 1000 + b * 100]).slice(0, 4);
      const vals = offs.map(o => goal + o * (R.chance(0.5) ? 1 : -1));
      if (new Set(vals).size < 4) return null;
      const dist = vals.map(v => Math.abs(v - goal)), sorted = dist.slice().sort((x, y) => x - y);
      if (sorted[1] - sorted[0] < 200) return null;
      const near = dist.indexOf(sorted[0]);
      const order = vals.slice().sort((x, y) => x - y), cut = R.int(1, 3);
      const mark = Math.round((order[cut - 1] + order[cut]) / 2000) * 1000;
      if (!(order[cut - 1] < mark && order[cut] > mark)) return null;
      const more = R.chance(0.5), count = vals.filter(v => more ? v > mark : v < mark).length;
      return {
        marks: 2, answer: `(a) ${names[near]} (b) ${count}`, guide: '1 mark for each part.',
        check: () => vals.every((v, i) => i === near || Math.abs(v - goal) > Math.abs(vals[near] - goal)) && count === (more ? 4 - order.filter(v => v < mark).length : order.filter(v => v < mark).length),
        body: A => `<p>${c.intro}</p>${A.table([[c.head[1], ...vals.map(v => F.n(v))]], { head: [c.head[0], ...names], rowHead: true })}
          ${A.part('a', `<p>${c.closest} <b>${F.n(goal)}</b>?</p>${A.line(names[near], 45)}`)}
          ${A.part('b', `<p>${c.many} ${more ? 'more' : 'fewer'} than <b>${F.n(mark)}</b> ${c.unit}?</p>${A.box(count, { w: 20 })}`)}`,
      };
    },
  });

  // make a six-digit number from digit cards
  add({
    id: 'Y5_NC_01.digit-cards', topics: ['Y5_NC_01'], level: 3,
    make(R) {
      const ds = R.ints(6, 0, 9);
      if (!ds.includes(0) && R.chance(0.6)) return null;
      const f = R.int(0, 4), goal = R.int(2, 8) * 100000;
      const perms = [];
      (function go(pre, left) { if (!left.length) { if (pre[0] !== '0') perms.push(+pre); return; } left.forEach((d, i) => go(pre + d, left.filter((_, j) => j !== i))); })('', ds);
      const desc = ds.slice().sort((x, y) => y - x), asc = ds.slice().sort((x, y) => x - y);
      let ans, want;
      if (f === 0 || f === 1) {               // greatest odd / even: choose the last digit, then the rest largest first
        const odd = f === 0 ? 1 : 0, last = asc.find(d => d % 2 === odd);
        if (last === undefined || desc[5] % 2 === odd) return null;
        ans = +(desc.filter(d => d !== last).join('') + last);
        want = `the <b>greatest ${odd ? 'odd' : 'even'}</b> number you can`;
      } else if (f === 2) {                   // smallest
        const first = asc.find(d => d > 0);
        ans = +('' + first + asc.filter(d => d !== first).join(''));
        want = 'the <b>smallest</b> number you can';
      } else {
        const sorted = perms.slice().sort((x, y) => Math.abs(x - goal) - Math.abs(y - goal));
        if (Math.abs(sorted[1] - goal) === Math.abs(sorted[0] - goal)) return null;
        ans = sorted[0];
        want = `the number that is as <b>close to ${F.n(goal)}</b> as possible`;
      }
      const pool = f === 0 ? perms.filter(x => x % 2 === 1) : f === 1 ? perms.filter(x => x % 2 === 0) : perms;
      const cards = R.shuffle(ds);
      const fig = D.svg(6 * 17, 19, cards.map((d, i) => D.box(2 + i * 17, 1, 12, 16) + D.txt(8 + i * 17, 12, d, { size: 8, bold: true })).join(''));
      return {
        marks: 1, answer: F.n(ans),
        check: () => pool.includes(ans) && pool.every(x => f === 0 || f === 1 ? x <= ans : f === 2 ? x >= ans : x === ans || Math.abs(x - goal) > Math.abs(ans - goal)),
        body: A => `<p>Here are six digit cards.</p>${fig}<p>Use each card once to make a six-digit number. Make ${want}.</p>${A.box(F.n(ans), { w: 40 })}`,
      };
    },
  });

  /* ====================== Y5_NC_02 negative numbers ====================== */

  add({
    id: 'Y5_NC_02.table', topics: ['Y5_NC_02'], level: 2,
    make(R) {
      const c = R.pick([
        { intro: 'The table shows the temperature at five weather stations at 6 am.', head: 'Station', names: ['Hill', 'Lake', 'Valley', 'Harbour', 'Forest'] },
        { intro: 'The table shows the temperature in five places on one winter night.', head: 'Place', names: ['Park', 'Garden', 'Car park', 'Field', 'Pond'] },
        { intro: 'A scientist records the temperature at five camps.', head: 'Camp', names: ['Camp A', 'Camp B', 'Camp C', 'Camp D', 'Camp E'] },
      ]);
      const temps = R.ints(5, -15, 9);
      if (temps.filter(t => t < 0).length < 2 || temps.filter(t => t > 0).length < 2 || temps.includes(0)) return null;
      const neg = rightIdx(temps.map(t => t < 0)), pos = rightIdx(temps.map(t => t > 0));
      const i = R.pick(pos), j = R.pick(neg), diff = temps[i] - temps[j];
      const coldest = R.chance(0.65), ext = temps.indexOf(coldest ? Math.min(...temps) : Math.max(...temps));
      return {
        marks: 2, answer: `(a) ${c.names[ext]} (b) ${diff} degrees`, guide: '1 mark for each part.',
        check: () => temps.every(t => coldest ? t >= temps[ext] : t <= temps[ext]) && temps[j] + diff === temps[i],
        body: A => `<p>${c.intro}</p>${A.table([['Temperature (°C)', ...temps.map(t => F.n(t))]], { head: [c.head, ...c.names], rowHead: true })}
          ${A.part('a', `<p>Which ${c.head.toLowerCase()} was the <b>${coldest ? 'coldest' : 'warmest'}</b>?</p>${A.line(c.names[ext], 45)}`)}
          ${A.part('b', `<p>How many degrees warmer was <b>${c.names[i]}</b> than <b>${c.names[j]}</b>?</p>${A.box(diff, { unit: 'degrees', w: 22 })}`)}`,
      };
    },
  });

  // label boxes on a number line that crosses zero
  add({
    id: 'Y5_NC_02.line', topics: ['Y5_NC_02'], level: 1,
    make(R) {
      const step = R.pick([2, 3, 4, 5, 6, 10]), below = R.int(3, 6), n = 8;
      const vals = [...Array(n + 1).keys()].map(i => (i - below) * step);
      const a = R.int(0, below - 2), b = R.int(a + 2, n);
      const holes = [vals[a], vals[b]];
      if (holes.includes(0)) return null;
      return {
        marks: 1, answer: holes.map(v => F.n(v)).join(' and '), guide: 'Both needed for the mark.',
        check: () => holes.every(v => v % step === 0 && (v - vals[0]) / step >= 0) && vals.every((v, i) => i === 0 || v - vals[i - 1] === step),
        body: A => `<p>The marks on this number line are equally spaced.</p><p>Write the missing numbers in the boxes.</p>${D.numberLine({ min: vals[0], max: vals[n], minor: step, major: step, labels: 'major', labelBoxes: holes, width: 150 }, A)}`,
      };
    },
  });

  // two moves up and down through zero; sometimes working back to the start
  add({
    id: 'Y5_NC_02.moves', topics: ['Y5_NC_02'], level: 3,
    make(R) {
      const c = R.pick([
        { lo: -6, hi: 12, kind: 'lift' }, { lo: -15, hi: 12, kind: 'temp' }, { lo: -20, hi: 15, kind: 'diver' },
      ]);
      let start, m1, m2, mid, end;
      for (let tries = 0; ; tries++) {
        if (tries > 200) return null;
        start = R.int(c.lo, c.hi); m1 = R.int(3, 14) * (R.chance(0.5) ? 1 : -1); m2 = R.int(3, 14) * (m1 > 0 ? -1 : 1);
        mid = start + m1; end = mid + m2;
        if ([mid, end].some(v => v < c.lo || v > c.hi) || end === 0 || end === start || start === 0) continue;
        if (Math.min(start, mid, end) < 0 && Math.max(start, mid, end) > 0) break;
      }
      const back = R.chance(0.4), ans = back ? start : end, who = R.name();
      if (ans >= 0 && R.chance(0.6)) return null;
      const up = m => m > 0 ? 'up' : 'down';
      let text, unit = '', pre = '';
      if (c.kind === 'lift') {
        pre = 'floor';
        const intro = `In a tall building, the ground floor is floor 0. Floors below the ground have negative numbers.`;
        text = back
          ? `<p>${intro}</p><p>A lift goes ${up(m1)} <b>${Math.abs(m1)}</b> floors and then ${up(m2)} <b>${Math.abs(m2)}</b> floors. It stops at floor <b>${F.n(end)}</b>.</p><p>At which floor did the lift start?</p>`
          : `<p>${intro}</p><p>A lift starts at floor <b>${F.n(start)}</b>. It goes ${up(m1)} <b>${Math.abs(m1)}</b> floors and then ${up(m2)} <b>${Math.abs(m2)}</b> floors.</p><p>At which floor is the lift now?</p>`;
      } else if (c.kind === 'temp') {
        unit = '°C';
        const v = m => m > 0 ? 'rises' : 'falls';
        text = back
          ? `<p>${who} is doing a science experiment. The temperature ${v(m1)} by <b>${Math.abs(m1)}</b> degrees. Then it ${v(m2)} by <b>${Math.abs(m2)}</b> degrees. It is now <b>${F.n(end)} °C</b>.</p><p>What was the temperature at the start?</p>`
          : `<p>${who} is doing a science experiment. At the start, the temperature is <b>${F.n(start)} °C</b>. It ${v(m1)} by <b>${Math.abs(m1)}</b> degrees. Then it ${v(m2)} by <b>${Math.abs(m2)}</b> degrees.</p><p>What is the temperature now?</p>`;
      } else {
        unit = 'm';
        const intro = `Sea level is 0 m. Heights below sea level are negative.`;
        text = back
          ? `<p>${intro}</p><p>A seabird moves ${up(m1)} <b>${Math.abs(m1)}</b> m and then ${up(m2)} <b>${Math.abs(m2)}</b> m. It is now at <b>${F.n(end)} m</b>.</p><p>At what height did the seabird start?</p>`
          : `<p>${intro}</p><p>A seabird is at <b>${F.n(start)} m</b>. It moves ${up(m1)} <b>${Math.abs(m1)}</b> m and then ${up(m2)} <b>${Math.abs(m2)}</b> m.</p><p>At what height is the seabird now?</p>`;
      }
      const sg = m => (m > 0 ? '+ ' : `${M} `) + Math.abs(m);
      const method = back ? `${F.n(end)} ${sg(-m2)} = ${F.n(mid)}, ${F.n(mid)} ${sg(-m1)} = ${F.n(start)}` : `${F.n(start)} ${sg(m1)} = ${F.n(mid)}, ${F.n(mid)} ${sg(m2)} = ${F.n(end)}`;
      return {
        marks: 2, method: true, answer: pre ? `${pre} ${F.n(ans)}` : `${F.n(ans)} ${unit}`, guide: '1 mark for a correct method with one counting error.',
        check: () => back ? ans + m1 + m2 === end : ans - m2 - m1 === start,
        body: A => `${text}${A.work(method, 24)}${A.box(F.n(ans), { pre, unit, w: 26 })}`,
      };
    },
  });

  /* ====================== Y5_NC_03 rounding ====================== */

  const PL = [10, 100, 1000, 10000, 100000];

  add({
    id: 'Y5_NC_03.which-rounds', topics: ['Y5_NC_03'], level: 2,
    make(R) {
      const p = R.pick([100, 1000, 10000, 100000]);
      const X = p === 100000 ? R.int(2, 8) * p : R.int(Math.ceil(20000 / p), Math.floor(900000 / p)) * p;
      const half = p / 2;
      const near = () => R.int(Math.ceil(p / 50), half - 1), far = () => half + R.int(1, Math.floor(p * 0.4));
      const good = [X - near(), X + near()];
      const bad = [X - far(), X + far(), X + (R.chance(0.5) ? 1 : -1) * (p + near())];
      const vals = R.shuffle([...good, ...bad]);
      if (new Set(vals).size < 5 || vals.some(v => v <= 0 || v >= 1000000)) return null;
      const right = rightIdx(vals.map(v => good.includes(v)));
      return {
        marks: 1, answer: right.map(i => F.n(vals[i])).join(' and '), guide: 'Both needed, and no others.',
        check: () => right.length === 2 && vals.every((v, i) => (Math.floor((v + half) / p) * p === X) === right.includes(i)),
        body: A => `<p>Circle the <b>two</b> numbers that round to <b>${F.n(X)}</b> to the nearest ${F.n(p)}.</p>${A.circle(vals.map(v => F.n(v)), right)}`,
      };
    },
  });

  add({
    id: 'Y5_NC_03.which-place', topics: ['Y5_NC_03'], level: 2,
    make(R) {
      const n = R.int(100001, 949999), k = R.int(0, 4), p = PL[k], who = R.name();
      if (PL.some(q => n % q === q / 2)) return null;
      const res = PL.map(q => Math.round(n / q) * q);
      if (res.filter(r => r === res[k]).length !== 1) return null;
      return {
        marks: 1, answer: `Nearest ${F.n(p)}`,
        check: () => PL.filter(q => Math.floor((n + q / 2) / q) * q === res[k]).length === 1 && res[k] % p === 0 && Math.abs(n - res[k]) < p / 2,
        body: A => `<p>${who} rounds <b>${F.n(n)}</b> and gets <b>${F.n(res[k])}</b>.</p><p>What did ${who} round the number to? Tick <b>one</b>.</p>${A.tick(PL.map(q => `<span style="display:inline-block;min-width:36mm">nearest ${F.n(q)}</span>`), k, { col: true })}`,
      };
    },
  });

  add({
    id: 'Y5_NC_03.mistake', topics: ['Y5_NC_03'], level: 2,
    make(R) {
      const k = R.int(1, 4), p = PL[k], n = R.int(120000, 890000), who = R.name();
      const next = Math.floor(n / (p / 10)) % 10, digit = Math.floor(n / p) % 10;
      if ([4, 5].includes(next) || n % p === 0 || digit === 9) return null;
      const down = Math.floor(n / p) * p, up = down + p, goUp = next > 5;
      const right = goUp ? up : down, wrong = goUp ? down : up;
      const place = ['tens', 'hundreds', 'thousands', 'ten thousands'][k - 1];
      return {
        marks: 1, answer: `${F.n(right)}, with a reason`,
        guide: `Accept: ${F.n(n)} is nearer to ${F.n(right)} than to ${F.n(wrong)}, or the ${place} digit is ${next}, so it rounds ${goUp ? 'up' : 'down'}. The correct answer (${F.n(right)}) must be clear.`,
        check: () => Math.abs(n - right) < Math.abs(n - wrong) && right === Math.round(n / p) * p,
        body: A => `<p>${who} says,</p><div class="sent c">“${F.n(n)} rounded to the nearest ${F.n(p)} is ${F.n(wrong)}.”</div><p>${who} is <b>not</b> correct. Explain why, and give the correct answer.</p>${A.explain(`The ${place} digit is ${next}, so round ${goUp ? 'up' : 'down'}. The answer is ${F.n(right)}.`, 3)}`,
      };
    },
  });

  /* ====================== Y5_NC_04 Roman numerals ====================== */

  add({
    id: 'Y5_NC_04.match', topics: ['Y5_NC_04'], level: 1,
    make(R) {
      const set = R.pick([[40, 60, 90, 110], [400, 600, 900, 490], [140, 160, 190, 210], [340, 360, 390, 410], [440, 460, 640, 660], [90, 110, 900, 1000], [240, 260, 290, 310], [540, 560, 590, 610], [740, 760, 790, 810], [4, 6, 40, 60]]);
      const u = set[0] < 10 ? 0 : R.pick([0, 0, 1, 4, 5, 6, 9]);
      const nums = set.map(x => x === 1000 ? x : x + u);
      const left = R.shuffle(nums), shown = R.shuffle(nums);
      const rom = left.map(n => F.roman(n));
      const pairs = left.map((n, i) => [i, shown.indexOf(n)]);
      return {
        marks: 1, answer: left.map((n, i) => `${rom[i]} → ${F.n(n)}`).join('; '), guide: 'All four lines correct for the mark.',
        check: () => pairs.every(([i, j]) => unroman(rom[i]) === shown[j]) && new Set(nums).size === 4,
        body: A => `<p>Draw a line to match each Roman numeral to its value.</p>${A.match(rom, shown.map(n => F.n(n)), pairs)}`,
      };
    },
  });

  add({
    id: 'Y5_NC_04.calc', topics: ['Y5_NC_04'], level: 2,
    make(R) {
      const plus = R.chance(0.6);
      const a = R.int(3, plus ? 60 : 90) * (R.chance(0.6) ? 10 : 5), b = R.int(2, 40) * (R.chance(0.6) ? 10 : 5);
      const ans = plus ? a + b : a - b;
      if (a === b || ans < 10 || ans > 1000 || a > 900 || b < 10) return null;
      const ra = F.roman(a), rb = F.roman(b), r = F.roman(ans);
      if (ra.length > 6 || rb.length > 6 || r.length > 7 || ra.length < 2) return null;
      return {
        marks: 1, answer: r,
        check: () => unroman(r) === (plus ? unroman(ra) + unroman(rb) : unroman(ra) - unroman(rb)),
        body: A => `<p>Work out this calculation. Write your answer in <b>Roman numerals</b>.</p><div class="sent c">${ra} ${plus ? '+' : M} ${rb} = ${A.blank(r, 34)}</div>`,
      };
    },
  });

  add({
    id: 'Y5_NC_04.years', topics: ['Y5_NC_04'], level: 3,
    make(R) {
      const [x, y] = R.pick([['bridge', 'library'], ['church', 'school'], ['clock tower', 'town hall'], ['statue', 'museum'], ['lighthouse', 'railway station'], ['fountain', 'theatre']]);
      const a = R.int(1701, 1948), b = a + R.int(12, 140);
      if (b > 1999) return null;
      const ra = F.roman(a), rb = F.roman(b), ans = b - a, f = R.int(0, 1);
      const later = R.int(2, 9) * 10 + R.int(0, 9);
      if (f === 1) {
        // how old was it in a given year, also written in numerals
        const c = a + later;
        if (c > 1999) return null;
        const rc = F.roman(c);
        return {
          marks: 2, method: true, answer: `${later} years`, guide: `1 mark for changing both dates correctly (${a} and ${c}).`,
          check: () => unroman(rc) - unroman(ra) === later,
          body: A => `<p>The date carved on a ${x} shows when it was built.</p><div class="sent c"><b>${ra}</b></div><p>It was repaired in the year <b>${rc}</b>.</p><p>How many years after it was built was it repaired?</p>${A.work(`${ra} = ${a}, ${rc} = ${c}, ${c} ${M} ${a} = ${later}`, 22)}${A.box(later, { unit: 'years' })}`,
        };
      }
      return {
        marks: 2, method: true, answer: `${ans} years`, guide: `1 mark for changing both dates correctly (${a} and ${b}).`,
        check: () => unroman(ra) + ans === unroman(rb),
        body: A => `<p>These dates show when a ${x} and a ${y} were built.</p>${D.row([{ fig: `<div style="border:.5mm solid #000;padding:2mm 6mm;font-size:14pt;font-weight:bold">${ra}</div>`, cap: cap(x) }, { fig: `<div style="border:.5mm solid #000;padding:2mm 6mm;font-size:14pt;font-weight:bold">${rb}</div>`, cap: cap(y) }], 14)}<p>How many years after the ${x} was the ${y} built?</p>${A.work(`${ra} = ${a}, ${rb} = ${b}, ${b} ${M} ${a} = ${ans}`, 22)}${A.box(ans, { unit: 'years' })}`,
      };
    },
  });
})();
