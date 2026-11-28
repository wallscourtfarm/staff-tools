/* More Year 5 question types so every topic has at least six different ones: Multiplication and Division,
 * Addition and Subtraction, Measures, Money and Time. See src/GENERATORS.md for the rules.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const { svg, txt, line, box } = D;
  const T = F.times, V = F.div, M = F.minus;
  const gbp = p => F.money(p);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const range = n => [...Array(n).keys()];
  const isPrimeY5 = x => x > 1 && range(x).slice(2).every(d => x % d);

  /* printed column layout. rows: [{d: '1234', op, rule, dbl, small: [digit or '' per column]}], W digit columns */
  const columns = (rows, W) => `<table class="wmt" style="margin:1mm auto">` + rows.map(r => {
    const cells = r.small ? r.small : Array(W - String(r.d).length).fill('').concat(String(r.d).split(''));
    return `<tr class="${r.rule ? 'rule' : ''}${r.dbl ? ' dbl' : ''}"><td class="op" style="height:${r.small ? 4.5 : 7.5}mm;line-height:1">${r.op || ''}</td>` +
      cells.map(c => r.small ? `<td style="height:4.5mm;font-size:9.5pt;line-height:1">${c}</td>` : `<td style="height:7.5mm;line-height:1">${c}</td>`).join('') + `</tr>`;
  }).join('') + `</table>`;

  /* ======================= Y5_011: × and ÷ by 10 and 100 ======================= */
  add({
    id: 'Y5_011.table', topics: ['Y5_011'], level: 2,
    make(R) {
      // each row: [n ÷ 10, n, n × 100] with n held in tenths; one value given in each row, a different column each time
      const ts = R.ints(3, 3, 995);
      if (ts.some(t => t % 100 === 0)) return null;
      const given = R.shuffle([0, 1, 2]);
      const rows = ts.map(t => [t / 100, t / 10, t * 10]);
      return {
        marks: 2, answer: rows.map(r => r.map(x => F.n(x)).join(', ')).join('<br>'),
        guide: 'Award 2 marks for all six missing numbers correct. Award 1 mark for four or five correct.',
        check: () => rows.every(([a, b, c]) => Math.abs(b - a * 10) < 1e-9 && Math.abs(c - a * 1000) < 1e-6),
        body: A => `<p>In each row, the first column is the number <b>divided by 10</b> and the last column is the number <b>multiplied by 100</b>.</p><p>Complete the table.</p>${A.table(rows.map((r, i) => r.map((x, j) => j === given[i] ? F.n(x) : { a: F.n(x) })), { head: [`number ${V} 10`, 'number', `number ${T} 100`] })}`,
      };
    },
  });

  /* ======================= Y5_012: factor pairs ======================= */
  add({
    id: 'Y5_012.factor-pairs', topics: ['Y5_012'], level: 2,
    make(R) {
      const n = R.pick([24, 28, 30, 32, 36, 40, 42, 44, 45, 48, 50, 52, 54, 56, 63, 64, 66, 68, 70, 75, 76, 78, 80, 88, 100]);
      const pairs = [];
      for (let a = 1; a * a <= n; a++) if (n % a === 0) pairs.push([a, n / a]);
      if (pairs.length < 3 || pairs.length > 5) return null;
      const lead = R.pick([`A factor pair is two whole numbers that multiply to make a number.`, `${R.name()} is finding all the factor pairs of ${n}.`]);
      return {
        marks: 2, answer: pairs.slice(1).map(([a, b]) => `${a} ${T} ${b}`).join(', '),
        guide: `Award 2 marks for all ${pairs.length - 1} missing pairs, in any order and either way round. Award 1 mark for all but one correct. A repeated pair does not count.`,
        check: () => { let c = 0; for (let d = 1; d <= n; d++) if (n % d === 0) c++; return pairs.every(([a, b]) => a * b === n) && pairs.length === Math.ceil(c / 2); },
        body: A => `<p>${lead}</p><p>One factor pair of <b>${n}</b> is shown. Write all the <b>other</b> factor pairs of ${n}.</p>` +
          pairs.map(([a, b], i) => `<div class="sent c">${i ? A.blank(a, 16) : `<b>${a}</b>`}&nbsp;${T}&nbsp;${i ? A.blank(b, 16) : `<b>${b}</b>`}&nbsp;=&nbsp;${n}</div>`).join(''),
      };
    },
  });

  /* ======================= Y5_013: spot the mistake in short multiplication ======================= */
  add({
    id: 'Y5_013.mistake', topics: ['Y5_013'], level: 2,
    make(R) {
      const n = R.int(1234, 4899), k = R.int(3, 9);
      const d = String(n).split('').reverse().map(Number);
      const carry = [0]; d.forEach((x, i) => carry.push(Math.floor((x * k + carry[i]) / 10)));
      // a column where forgetting the carried digit changes only that digit
      const cols = [1, 2, 3].filter(i => carry[i] > 0 && Math.floor(d[i] * k / 10) === carry[i + 1]);
      if (!cols.length) return null;
      const i = R.pick(cols), c = carry[i], right = n * k, wrong = right - c * Math.pow(10, i);
      const who = R.name(), place = ['ones', 'tens', 'hundreds', 'thousands'][i];
      const W = String(right).length;
      const small = Array(W).fill('');
      for (let j = 1; j <= 3; j++) if (carry[j]) small[W - 1 - j] = carry[j];
      return {
        marks: 2, answer: F.n(right),
        guide: `Award 1 mark for explaining that the carried ${c} was not added in the ${place} column. Award 1 mark for ${F.n(right)}.`,
        check: () => String(wrong).split('').reverse()[i] === String((d[i] * k) % 10) && String(wrong).length === W && wrong !== right && right / k === n,
        body: A => `<p>${who} makes one mistake. The small digits show what ${who} carried.</p>${columns([{ d: n }, { d: k, op: T }, { d: wrong, rule: true, dbl: true }, { small }], W)}<p>Explain the mistake.</p>${A.explain(`The carried ${c} was not added in the ${place} column.`, 2)}${A.box(F.n(right), { label: 'Correct answer' })}`,
      };
    },
  });

  /* ======================= Y5_014: short division and remainders ======================= */
  add({
    id: 'Y5_014.missing-dividend', topics: ['Y5_014'], level: 2,
    make(R) {
      const d = R.int(3, 9), q = R.int(124, 1100), r = R.int(1, d - 1), n = q * d + r;
      if (n > 9999) return null;
      const who = R.name(), style = R.int(0, 2);
      return {
        marks: 1, answer: F.n(n),
        check: () => Math.floor(n / d) === q && n % d === r,
        body: A => style === 0
          ? `<p>Write the missing number.</p><div class="sent c">${A.blank(F.n(n), 24)}&nbsp;${V}&nbsp;${d}&nbsp;=&nbsp;${F.n(q)}&nbsp;remainder&nbsp;${r}</div>`
          : style === 1
            ? `<p>${who} divides a number by <b>${d}</b>. The answer is <b>${F.n(q)} remainder ${r}</b>.</p><p>What number did ${who} start with?</p>${A.box(F.n(n))}`
            : `<p>Some beads are shared equally between <b>${d}</b> jars. There are <b>${F.n(q)}</b> beads in each jar and <b>${r}</b> left over.</p><p>How many beads were there at the start?</p>${A.box(F.n(n), { unit: 'beads' })}`,
      };
    },
  });
  add({
    id: 'Y5_014.pack-two-part', topics: ['Y5_014'], level: 3,
    make(R) {
      const [who, things, holder, holders, sizes] = R.pick([
        ['A farmer', 'eggs', 'box', 'boxes', [6]],
        ['A garden centre', 'bulbs', 'tray', 'trays', [6, 8, 9]],
        ['A bakery', 'muffins', 'box', 'boxes', [4, 6, 8]],
        ['A factory', 'tennis balls', 'tube', 'tubes', [3, 4]],
        ['A shop', 'candles', 'pack', 'packs', [5, 6, 8]],
        ['A school', 'pencils', 'pot', 'pots', [7, 8, 9]],
      ]);
      const d = R.pick(sizes), q = R.int(135, 900), r = R.int(1, d - 1), n = q * d + r, more = d - r;
      if (n > 6500 || (d > 3 && r === more)) return null;
      return {
        marks: 2, answer: `(a) ${F.n(q)} ${holders} &nbsp; (b) ${more} more`,
        guide: 'Award 1 mark for each correct answer.',
        check: () => q * d <= n && (q + 1) * d > n && (n + more) % d === 0 && more < d,
        body: A => `<p>${who} has <b>${F.n(n)}</b> ${things}. Each ${holder} holds <b>${d}</b> ${things}.</p>` +
          A.part('a', `<p>How many ${holders} can be completely filled?</p>${A.box(F.n(q), { unit: holders })}`) +
          A.part('b', `<p>How many <b>more</b> ${things} are needed to fill one more ${holder}?</p>${A.box(more, { unit: things })}`),
      };
    },
  });

  /* ======================= long multiplication ======================= */
  const LM = 'new_d_n8bvzswy_3_mwtbupcg';
  add({
    id: LM + '.mistake', topics: [LM], level: 3,
    make(R) {
      const n = R.int(1123, 3987), t = R.int(1, 4), u = R.int(2, 9), m = 10 * t + u;
      const r1 = n * u, r2 = n * t, wrong = r1 + r2, right = n * m;
      const who = R.name(), W = String(right).length;
      return {
        marks: 2, answer: F.n(right),
        guide: `Award 1 mark for explaining that the second row should be ${F.n(n)} ${T} ${10 * t} = ${F.n(10 * r2)} (the place holder zero is missing, or they multiplied by ${t} not ${10 * t}). Award 1 mark for ${F.n(right)}.`,
        check: () => right - wrong === 9 * r2 && r1 + 10 * r2 === right,
        body: A => `<p>${who} works out <b>${F.n(n)} ${T} ${m}</b> but gets the wrong answer.</p>${columns([{ d: n }, { d: m, op: T }, { d: r1, rule: true }, { d: r2 }, { d: wrong, rule: true, dbl: true }], W)}<p>Explain the mistake.</p>${A.explain(`The second row should be ${F.n(10 * r2)} because it is ${F.n(n)} ${T} ${10 * t}.`, 2)}${A.box(F.n(right), { label: 'Correct answer' })}`,
      };
    },
  });
  add({
    id: LM + '.use-fact', topics: [LM], level: 2,
    make(R) {
      const n = R.int(1213, 4879), m = R.int(14, 48);
      if (n % 10 === 0 || n % 10 === 9 || m % 10 === 0) return null;
      const base = n * m;
      const moreGroups = R.pick([[n, m + 1, base + n], [n, m - 1, base - n], [n, m + 2, base + 2 * n]]);
      const moreSize = R.pick([[n + 1, m, base + m], [n - 1, m, base - m], [n + 10, m, base + 10 * m]]);
      const parts = R.shuffle([moreGroups, moreSize]);
      return {
        marks: 2, answer: parts.map((p, i) => `(${'ab'[i]}) ${F.n(p[2])}`).join(' &nbsp; '),
        guide: 'Award 1 mark for each correct answer.',
        check: () => parts.every(([a, b, v]) => a * b === v),
        body: A => `<p>You are told that</p><div class="sent c"><b>${F.n(n)} ${T} ${m} = ${F.n(base)}</b></div><p>Use this fact to help you work out these.</p>` +
          parts.map((p, i) => A.part('ab'[i], `<div class="sent c">${F.n(p[0])} ${T} ${p[1]} =&nbsp;${A.blank(F.n(p[2]), 28)}</div>`)).join(''),
      };
    },
  });

  /* ======================= Y5_008: converting units ======================= */
  // values written as [html, thousandths of the big unit]
  const BIG = [[F.frac(1, 2), 500], [F.frac(1, 4), 250], [F.frac(3, 4), 750], [F.frac(1, 5), 200], [F.frac(2, 5), 400], [F.frac(3, 5), 600],
    [F.frac(1, 10), 100], [F.frac(7, 10), 700], ['0.5', 500], ['0.05', 50], ['0.25', 250], ['0.025', 25], ['0.4', 400], ['0.04', 40],
    ['0.7', 700], ['0.07', 70], ['1.2', 1200], ['1.02', 1020], [F.mixed(1, 1, 2), 1500], [F.mixed(1, 1, 4), 1250]];
  add({
    id: 'Y5_008.match', topics: ['Y5_008'], level: 2,
    make(R) {
      const fam = R.pick([
        { what: 'length', big: ['km', 'km'], small: 'm', k: 1000 }, { what: 'mass', big: ['kg', 'kg'], small: 'g', k: 1000 },
        { what: 'amount', big: ['litre', 'litres'], small: 'ml', k: 1000 }, { what: 'length', big: ['m', 'm'], small: 'cm', k: 100 },
      ]);
      const pool = BIG.filter(b => (b[1] * fam.k) % 1000 === 0);
      const pick = R.sample(pool, 4);
      if (new Set(pick.map(p => p[1])).size < 4) return null;
      const isFr = p => p[0].indexOf('<') === 0;
      if (!pick.some(isFr) || pick.every(isFr)) return null;
      const unit = p => (p[1] > 1000 ? fam.big[1] : isFr(p) ? fam.big[0] : fam.big[1]);
      const vals = pick.map(p => p[1] * fam.k / 1000);
      const order = R.shuffle([0, 1, 2, 3]);
      const left = pick.map(p => `${p[0]} ${unit(p)}`), right = order.map(i => `${F.n(vals[i])} ${fam.small}`);
      const pairs = order.map((i, j) => [i, j]);
      return {
        marks: 1, answer: pick.map((p, i) => `${p[0]} ${unit(p)} = ${F.n(vals[i])} ${fam.small}`).join('<br>'),
        guide: 'All four lines must be correct.',
        check: () => pairs.every(([i, j]) => right[j] === `${F.n(Math.round(pick[i][1] / 1000 * fam.k))} ${fam.small}`),
        body: A => `<p>Draw a line to match each ${fam.what} on the left to the equal ${fam.what} on the right.</p>${A.match(left, right, pairs)}`,
      };
    },
  });
  add({
    id: 'Y5_008.order', topics: ['Y5_008'], level: 2,
    make(R) {
      const fam = R.pick([
        { things: 'masses', big: 'kg', one: 'kg', small: 'g', first: 'lightest', last: 'heaviest' },
        { things: 'distances', big: 'km', one: 'km', small: 'm', first: 'shortest', last: 'longest' },
        { things: 'amounts of water', big: 'litres', one: 'litres', small: 'ml', first: 'smallest', last: 'largest' },
      ]);
      const w = R.int(1, 3) * 1000;
      const [fn, fd, fv] = R.pick([[1, 4, 250], [1, 2, 500], [1, 5, 200], [2, 5, 400], [3, 10, 300]]);
      const a = R.int(1, 7) * 100, b = R.int(2, 9) * 10, c = R.pick([R.int(11, 59) * 10, R.int(2, 9) * 10 + 5]);
      const items = [
        { v: w + a, t: `${F.n((w + a) / 1000)} ${fam.big}` },
        { v: w + b, t: `${F.n((w + b) / 1000)} ${fam.big}` },
        { v: w + fv, t: `${F.mixed(w / 1000, fn, fd)} ${fam.one}` },
        { v: w + c, t: `${F.n(w + c)} ${fam.small}` },
      ];
      if (new Set(items.map(x => x.v)).size < 4) return null;
      if (items.some((x, i) => items.some((y, j) => i < j && Math.abs(x.v - y.v) < 5))) return null;
      const shown = R.shuffle(items), sorted = shown.slice().sort((x, y) => x.v - y.v);
      return {
        marks: 1, answer: sorted.map(x => x.t).join(', '), guide: 'All four must be in the correct order. Accept equivalent measurements.',
        check: () => sorted.every((x, i) => !i || x.v > sorted[i - 1].v) && sorted.length === 4,
        body: A => `<p>Here are four ${fam.things}.</p><div class="sent c">${shown.map(x => `<span style="margin:0 5mm"><b>${x.t}</b></span>`).join('')}</div><p>Write them in order, starting with the <b>${fam.first}</b>.</p><div class="figrow" style="gap:4mm">${sorted.map((x, i) => `<div class="fi">${A.blank(x.t, 30)}<div class="cap" style="font-weight:normal">${i === 0 ? fam.first : i === 3 ? fam.last : '&nbsp;'}</div></div>`).join('')}</div>`,
      };
    },
  });
  add({
    id: 'Y5_008.parcel', topics: ['Y5_008'], level: 3,
    make(R) {
      const [place, items] = R.pick([
        ['parcel', ['a game', 'a jumper', 'a book']],
        ['rucksack', ['a laptop', 'a coat', 'a water bottle']],
        ['suitcase', ['a pair of boots', 'a towel', 'a wash bag']],
        ['bicycle basket', ['a bag of apples', 'a library book', 'a flask']],
      ]);
      const [fn, fd, fv] = R.pick([[1, 2, 500], [1, 4, 250], [3, 4, 750], [1, 5, 200], [2, 5, 400]]);
      const a = R.int(11, 24) * 100, b = R.int(12, 95) * 10;
      const limit = Math.ceil((a + b + fv + 150) / 1000) + R.int(0, 1), left = limit * 1000 - a - b - fv;
      const who = R.name();
      return {
        marks: 2, method: true, answer: `${F.n(left)} g`,
        guide: `Award 2 marks for ${F.n(left)} g. Award 1 mark for a correct method with one error, or for the total ${F.n(a + b + fv)} g (${F.n((a + b + fv) / 1000)} kg).`,
        check: () => left > 0 && left + a + b + fv === limit * 1000,
        body: A => `<p>${who}'s ${place} can hold up to <b>${limit} kg</b>. ${who} packs:</p><ul class="clues"><li>${items[0]} with a mass of <b>${F.n(a / 1000)} kg</b></li><li>${items[1]} with a mass of <b>${F.n(b)} g</b></li><li>${items[2]} with a mass of <b>${F.frac(fn, fd)} kg</b></li></ul><p>How many more <b>grams</b> can go in the ${place}?</p>${A.work(`${F.n(a)} + ${F.n(b)} + ${fv} = ${F.n(a + b + fv)} g<br>${F.n(limit * 1000)} ${M} ${F.n(a + b + fv)} = ${F.n(left)} g`, 26)}${A.box(F.n(left), { unit: 'g' })}`,
      };
    },
  });

  /* ======================= Y5_NC_05: adding and subtracting large numbers ======================= */
  add({
    id: 'Y5_NC_05.wall', topics: ['Y5_NC_05'], level: 2,
    make(R) {
      const round = R.chance(0.35);
      const num = () => round ? R.int(80, 390) * 100 : R.int(8012, 38987);
      const a = num(), b = num(), c = num();
      // cells: 0 top, 1-2 middle, 3-5 bottom
      const v = [a + 2 * b + c, a + b, b + c, a, b, c];
      const given = R.pick([[3, 4, 0], [5, 4, 0], [3, 1, 2]]);
      const miss = [1, 2, 0, 3, 4, 5].filter(i => !given.includes(i));
      const pos = [[58, 1], [40, 13], [76, 13], [22, 25], [58, 25], [94, 25]];
      return {
        marks: 2, answer: miss.map(i => F.n(v[i])).join(', '),
        guide: 'Award 2 marks for all three missing numbers. Award 1 mark for two correct, allowing follow-through from one error.',
        check: () => v[1] - v[3] === v[4] && v[2] - v[5] === v[4] && v[0] - v[3] - v[5] === 2 * v[4] && given.length === 3,
        body: A => `<p>In this number wall, each number is the <b>sum</b> of the two numbers directly below it.</p><p>Write the three missing numbers.</p>${svg(150, 37, pos.map(([x, y], i) => box(x, y, 34, 11) + (given.includes(i) ? txt(x + 17, y + 7.2, F.n(v[i]), { size: 4.6 }) : A.show ? txt(x + 17, y + 7.2, F.n(v[i]), { size: 4.6, cls: 'ans', bold: true }) : '')).join(''))}`,
      };
    },
  });
  add({
    id: 'Y5_NC_05.table', topics: ['Y5_NC_05'], level: 2,
    make(R) {
      const [intro, head, names, cols] = R.pick([
        ['The table shows the number of visitors to three places.', 'Place', ['Castle', 'Zoo', 'Museum'], ['July', 'August']],
        ['The table shows the number of tickets sold by three theatres.', 'Theatre', ['Palace', 'Royal', 'Lyric'], ['Last year', 'This year']],
        ['The table shows the number of bottles collected by three towns for recycling.', 'Town', ['Ashby', 'Burford', 'Colton'], ['Spring', 'Summer']],
        ['The table shows the number of books borrowed from three libraries.', 'Library', ['Central', 'North', 'Riverside'], ['2024', '2025']],
      ]);
      const data = names.map(() => { const a = R.int(12045, 48950), b = R.int(12045, 48950); return [a, b, a + b]; });
      const miss = R.shuffle([0, 1, 2]);   // one gap per row, each in a different column
      return {
        marks: 2, answer: data.map((r, i) => `${names[i]}: ${F.n(r[miss[i]])}`).join('<br>'),
        guide: 'Award 2 marks for all three missing numbers. Award 1 mark for two correct.',
        check: () => data.every(([a, b, t]) => t - a === b) && new Set(miss).size === 3,
        body: A => `<p>${intro}</p><p>Complete the table.</p>${A.table(data.map((r, i) => [names[i], ...r.map((x, j) => j === miss[i] ? { a: F.n(x) } : F.n(x))]), { head: [head, ...cols, 'Total'], rowHead: true })}`,
      };
    },
  });
  add({
    id: 'Y5_NC_05.mistake', topics: ['Y5_NC_05'], level: 2,
    make(R) {
      const a = R.int(41000, 98999), b = R.int(12000, a - 9000);
      const sa = String(a).split('').map(Number), sb = String(b).split('').map(Number);
      const bigger = sa.filter((d, i) => sb[i] > d).length;
      if (bigger < 2) return null;
      const wrong = Number(sa.map((d, i) => Math.abs(d - sb[i])).join('')), right = a - b, who = R.name();
      if (wrong < 10000) return null;
      return {
        marks: 2, answer: F.n(right),
        guide: `Award 1 mark for explaining that in some columns the top digit has been taken from the bottom digit (the smaller digit from the larger) instead of exchanging. Award 1 mark for ${F.n(right)}.`,
        check: () => right + b === a && wrong !== right,
        body: A => `<p>${who} works out <b>${F.n(a)} ${M} ${F.n(b)}</b> but gets the wrong answer.</p>${columns([{ d: a }, { d: b, op: M }, { d: wrong, rule: true, dbl: true }], 5)}<p>Explain the mistake.</p>${A.explain('The smaller digit was taken from the larger. Exchange instead.', 2)}${A.box(F.n(right), { label: 'Correct answer' })}`,
      };
    },
  });

  /* ======================= Y5_NC_06: rounding to estimate and check ======================= */
  add({
    id: 'Y5_NC_06.round-table', topics: ['Y5_NC_06'], level: 2,
    make(R) {
      const [who, items] = R.pick([
        ['A football club', ['new kit', 'pitch repairs', 'new goals']],
        ['A school', ['laptops', 'library books', 'playground paint']],
        ['A village hall', ['new chairs', 'a cooker', 'curtains']],
        ['A youth club', ['a table tennis table', 'tents', 'art supplies']],
      ]);
      const big = R.chance(0.4), unit = big ? 1000 : 100;
      const costs = items.map(() => big ? R.int(1150, 8850) : R.int(180, 2950));
      if (costs.some(c => c % unit === 0 || Math.abs((c % unit) - unit / 2) < unit / 20)) return null;
      const near = costs.map(c => Math.round(c / unit) * unit), total = near.reduce((s, x) => s + x, 0);
      const money = x => '£' + F.n(x);
      return {
        marks: 2, answer: `${near.map(money).join(', ')}; estimate ${money(total)}`,
        guide: `Award 2 marks for all three rounded costs and the estimate ${money(total)}. Award 1 mark for all three rounded costs, or for the correct total of the pupil's rounded costs with one rounding error.`,
        check: () => near.every((x, i) => x % unit === 0 && Math.abs(x - costs[i]) < unit / 2) && total === near[0] + near[1] + near[2],
        body: A => `<p>${who} wants to estimate how much three things will cost altogether.</p><p>Round each cost to the nearest <b>${money(unit)}</b>. Then work out the estimated total.</p>${A.table([...items.map((it, i) => [cap(it), money(costs[i]), { a: money(near[i]) }]), ['<b>Estimated total</b>', '–', { a: money(total) }]], { head: ['Item', 'Cost', `To the nearest ${money(unit)}`] })}`,
      };
    },
  });
  add({
    id: 'Y5_NC_06.inverse-check', topics: ['Y5_NC_06'], level: 1,
    make(R) {
      const kind = R.int(0, 2), who = R.name();
      let calc, good, bad, operands;
      if (kind === 0) {
        const a = R.int(5200, 9800), b = R.int(1150, 3900), c = a - b;
        calc = [a, M, b, c]; operands = [a, b];
        good = [c, '+', b, c + b];
        bad = [[c, '+', a, c + a], [c, M, b, c - b], [a, '+', b, a + b]];
      } else if (kind === 1) {
        const a = R.int(2150, 6900), b = R.int(1150, 4800), c = a + b;
        calc = [a, '+', b, c]; operands = [a, b];
        good = R.chance(0.5) ? [c, M, b, c - b] : [c, M, a, c - a];
        bad = [[c, '+', b, c + b], [a, M, b, a - b], [c, '+', a, c + a]];
        if (a <= b + 100) return null;
      } else {
        const a = R.int(1150, 4800), b = R.int(3, 9), c = a * b;
        calc = [a, T, b, c]; operands = [a, b];
        good = [c, V, b, c / b];
        bad = [[c, T, b, c * b], [c, M, b, c - b], [a, V, b, Math.round(a / b * 100) / 100]];
      }
      const opts = R.shuffle([good, ...bad]), right = opts.indexOf(good);
      if (opts.some(o => o !== good && operands.includes(o[3]))) return null;
      const show = o => `${F.n(o[0])} ${o[1]} ${F.n(o[2])}`;
      return {
        marks: 1, answer: show(good),
        check: () => operands.includes(good[3]) && opts.filter(o => operands.includes(o[3])).length === 1,
        body: A => `<p>${who} works out</p><div class="sent c">${show(calc)} = ${F.n(calc[3])}</div><p>Tick the calculation ${who} could use to <b>check</b> the answer.</p><div style="max-width:100mm;margin:0 auto">${A.tick(opts.map(show), right)}</div>`,
      };
    },
  });

  /* ======================= Y5_NC_07: squares and cubes ======================= */
  add({
    id: 'Y5_NC_07.picture', topics: ['Y5_NC_07'], level: 1,
    make(R) {
      const cube = R.chance(0.45), n = cube ? R.int(2, 5) : R.int(3, 9), p = cube ? 3 : 2, total = Math.pow(n, p);
      const thing = cube ? R.pick(['small cubes', 'sugar cubes', 'building blocks']) : R.pick(['counters', 'dots']);
      const cubes = [];
      if (cube) for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) cubes.push([x, y, z]);
      const dots = () => {
        const g = 5.2; let s = '';
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) s += `<circle cx="${D.r2(3 + c * g)}" cy="${D.r2(3 + r * g)}" r="1.9" class="cnt"/>`;
        return svg(6 + (n - 1) * g, 6 + (n - 1) * g, s);
      };
      return {
        marks: 1, answer: `${n}<sup>${p}</sup> = ${total}`,
        check: () => cube ? cubes.length === n * n * n && total === cubes.length : range(n).reduce(s => s + n, 0) === total,
        body: A => `<p>${cube ? `This large cube is made from ${thing}.` : `These ${thing} are arranged in a square.`}</p>${cube ? D.cubes({ cubes, s: Math.min(8, 24 / n), dots: false }) : dots()}<p>Complete the calculation to show how many ${thing} there are.</p><div class="sent c"><span>${A.blank(n, 14)}<sup>${p}</sup></span>&nbsp;=&nbsp;${A.blank(total, 20)}</div>`,
      };
    },
  });
  add({
    id: 'Y5_NC_07.two-squares', topics: ['Y5_NC_07'], level: 2,
    make(R) {
      // sums: no other pair of squares of any size works. Differences: the question limits both squares to under 150,
      // because larger squares often give a second answer (64 - 4 and 256 - 196 both make 60).
      const sq = range(17).map(i => (i + 1) * (i + 1)), diff = R.chance(0.45);
      const all = [];
      for (let i = 0; i < (diff ? 12 : 17); i++) for (let j = diff ? i + 1 : i; j < (diff ? 12 : 17); j++) all.push([sq[j], sq[i], diff ? sq[j] - sq[i] : sq[j] + sq[i]]);
      const unique = all.filter(p => p[0] <= 144 && p[0] !== p[1] && p[2] > 9 && (diff || p[2] < 290) && all.filter(q => q[2] === p[2]).length === 1);
      const [big, small, N] = R.pick(unique);
      const limit = diff ? ' Both square numbers are less than 150.' : '';
      const who = R.name(), say = R.chance(0.5);
      return {
        marks: 1, answer: diff ? `${big} ${M} ${small} = ${N}` : `${small} + ${big} = ${N}`,
        guide: diff ? `Both numbers must be square numbers, in this order.` : 'Accept the two square numbers in either order.',
        check: () => { let c = 0; for (let x = 1; x <= 17; x++) for (let y = diff ? x + 1 : x; y <= (diff ? 12 : 17); y++) if ((diff ? y * y - x * x : y * y + x * x) === N) c++; return c === 1 && Number.isInteger(Math.sqrt(big)) && Number.isInteger(Math.sqrt(small)); },
        body: A => `<p>${say ? `${who} says, "I can make <b>${N}</b> by ${diff ? 'subtracting one square number from another' : 'adding two square numbers'}."</p><p>Write the two square numbers.${limit}` : `Write two <b>square numbers</b> ${diff ? `that have a difference of <b>${N}</b>` : `that add together to make <b>${N}</b>`}.${limit}`}</p><div class="sent c">${A.blank(diff ? big : small, 18)}&nbsp;${diff ? M : '+'}&nbsp;${A.blank(diff ? small : big, 18)}&nbsp;=&nbsp;${N}</div>`,
      };
    },
  });

  /* ======================= Y5_NC_08: prime factor tree ======================= */
  add({
    id: 'Y5_NC_08.factor-tree', topics: ['Y5_NC_08'], level: 2,
    make(R) {
      const p = R.pick([2, 3, 5, 7]), q = R.pick([2, 3, 5, 7]), r = R.pick([2, 3, 5, 7, 11, 13]);
      const m = q * r, n = p * m;
      if (n > 200) return null;
      const fs = [p, q, r].sort((x, y) => x - y);
      const node = (x, y, val, blank, A) => box(x - 9, y, 18, 9, 'bx') + (blank ? (A.show ? txt(x, y + 6.2, val, { size: 4.6, cls: 'ans', bold: true }) : '') : txt(x, y + 6.2, val, { size: 4.6 }));
      return {
        marks: 2, answer: `tree: ${m} and ${r}; ${n} = ${fs.join(` ${T} `)}`,
        guide: 'Award 1 mark for both numbers in the factor tree. Award 1 mark for the three prime factors, in any order.',
        check: () => fs.every(isPrimeY5) && fs[0] * fs[1] * fs[2] === n && n / p === m && m / q === r,
        body: A => `<p>In a factor tree, each number is the <b>product</b> of the two numbers below it.</p><p>Complete this factor tree for <b>${n}</b>.</p>${svg(150, 45, line(72, 10, 54, 18) + line(78, 10, 96, 18) + line(93, 27, 79, 35) + line(99, 27, 113, 35) +
          node(75, 1, n, false, A) + node(52, 18, p, false, A) + node(98, 18, m, true, A) + node(77, 35, q, false, A) + node(115, 35, r, true, A))}<p>Now write ${n} as a product of three <b>prime</b> numbers.</p><div class="sent c">${n}&nbsp;=&nbsp;${A.blank(fs[0], 14)}&nbsp;${T}&nbsp;${A.blank(fs[1], 14)}&nbsp;${T}&nbsp;${A.blank(fs[2], 14)}</div>`,
      };
    },
  });

  /* ======================= Y5_NC_09: double number line ======================= */
  add({
    id: 'Y5_NC_09.double-line', topics: ['Y5_NC_09'], level: 2,
    make(R) {
      const c = R.pick([
        { intro: 'A printer prints pages at a steady rate.', top: 'minutes', bot: 'pages', u: [2, 3, 4], per: [15, 20, 25, 30, 35, 45] },
        { intro: 'A tap fills a tank at a steady rate.', top: 'minutes', bot: 'litres', u: [2, 3, 4, 5], per: [12, 14, 18, 24, 35] },
        { intro: 'Ribbon is sold by the metre.', top: 'metres', bot: 'cost in £', u: [2, 3, 4], per: [3, 5, 6, 7] },
        { intro: 'A cyclist rides at a steady speed.', top: 'minutes', bot: 'km', u: [10, 15, 20], per: [3, 4, 5, 6] },
        { intro: 'A machine fills jars at a steady rate.', top: 'seconds', bot: 'jars', u: [5, 10, 20], per: [6, 8, 9, 12, 15] },
      ]);
      const u = R.pick(c.u), per = R.pick(c.per);
      const [g, a, b] = R.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3);   // given tick, tick missing bottom, tick missing top
      if (g === 1 && Math.max(a, b) < 4) return null;
      const X = i => 30 + i * 18.5;
      return {
        marks: 2, answer: `${F.n(a * per)} (${c.bot}) and ${F.n(b * u)} (${c.top})`,
        guide: 'Award 1 mark for each correct number.',
        check: () => (a * per) * (g * u) === (g * per) * (a * u) && (b * u) * (g * per) === (g * u) * (b * per),
        body: A => {
          let s = line(X(0), 14, X(6), 14, 'nl') + line(X(0), 24, X(6), 24, 'nl');
          for (let i = 0; i <= 6; i++) s += line(X(i), 11.5, X(i), 26.5);
          s += txt(2, 9, c.top, { size: 3.8, anchor: 'start', bold: true }) + txt(2, 33, c.bot, { size: 3.8, anchor: 'start', bold: true });
          const top = (i, v) => txt(X(i), 8.5, F.n(v), { size: 4.2 }), bot = (i, v) => txt(X(i), 33, F.n(v), { size: 4.2 });
          const empty = (i, y, v) => box(X(i) - 7.5, y, 15, 8) + (A.show ? txt(X(i), y + 5.6, F.n(v), { size: 4.2, cls: 'ans', bold: true }) : '');
          s += top(0, 0) + bot(0, 0) + top(g, g * u) + bot(g, g * per) + top(a, a * u) + empty(a, 28, a * per) + bot(b, b * per) + empty(b, 2.5, b * u);
          return `<p>${c.intro} This double number line shows ${c.top} and ${c.bot}.</p>${svg(150, 38, s)}<p>Write the <b>two</b> missing numbers in the boxes.</p>`;
        },
      };
    },
  });

  /* ======================= Y5_NC_16: metric and imperial ======================= */
  add({
    id: 'Y5_NC_16.match', topics: ['Y5_NC_16'], level: 2,
    make(R) {
      const fam = R.pick([
        { fact: '1 inch is about 2.5 cm', one: 'inch', many: 'inches', unit: 'cm', k: 25, div: 10, ks: [2, 4, 6, 8, 10, 12, 20] },
        { fact: '1 pound is about 450 g', one: 'pound', many: 'pounds', unit: 'g', k: 450, div: 1, ks: [2, 3, 4, 5, 6, 8, 10] },
        { fact: '1 pint is about 570 ml', one: 'pint', many: 'pints', unit: 'ml', k: 570, div: 1, ks: [2, 3, 4, 5, 6, 8, 10] },
      ]);
      const picks = R.sample(fam.ks, 4).sort((a, b) => a - b), order = R.shuffle([0, 1, 2, 3]);
      const val = k => k * fam.k / fam.div;
      const left = picks.map(k => `${k} ${fam.many}`), right = order.map(i => `${F.n(val(picks[i]))} ${fam.unit}`);
      const pairs = order.map((i, j) => [i, j]);
      return {
        marks: 1, answer: picks.map(k => `${k} ${fam.many} → ${F.n(val(k))} ${fam.unit}`).join('<br>'), guide: 'All four lines must be correct.',
        check: () => pairs.every(([i, j]) => Math.abs(parseFloat(right[j].replace(/,/g, '')) / picks[i] - fam.k / fam.div) < 1e-9),
        body: A => `<p><b>${fam.fact}.</b></p><p>Draw a line to match each measurement on the left to the one on the right that is about the same.</p>${A.match(left, right, pairs)}`,
      };
    },
  });
  add({
    id: 'Y5_NC_16.ruler', topics: ['Y5_NC_16'], level: 2,
    make(R) {
      const inches = R.int(2, 5), len = inches * 2.5, from = R.int(0, Math.floor(13 - len));
      const thing = R.pick(['ribbon', 'straw', 'strip of card', 'piece of string', 'stick', 'strip of tape']);
      return {
        marks: 1, answer: `${inches} inches`,
        check: () => Math.round(len * 10) === inches * 25 && from + len <= 13,
        body: A => `<p>Here is a ${thing} above a centimetre ruler.</p>${D.ruler({ cm: 13, len, from, mm: true }, A)}<p><b>1 inch is about 2.5 cm.</b></p><p>About how many <b>inches</b> long is the ${thing}?</p>${A.box(inches, { unit: 'inches' })}`,
      };
    },
  });
  add({
    id: 'Y5_NC_16.how-many-packs', topics: ['Y5_NC_16'], level: 3,
    make(R) {
      const c = R.pick([
        { fact: '1 pint is about 570 ml', k: 570, ks: [3, 4, 5, 6, 7, 8], unit: 'pints', metric: 'ml', need: (w, x) => `${w} is making soup. The recipe needs <b>${x} pints</b> of stock. Stock is sold in cartons of <b>500 ml</b>.`, size: 500, packs: 'cartons' },
        { fact: '1 pound is about 450 g', k: 450, ks: [3, 4, 5, 6, 7, 8, 9], unit: 'pounds', metric: 'g', need: (w, x) => `${w} is making jam. The recipe needs <b>${x} pounds</b> of sugar. Sugar is sold in bags of <b>1 kg</b>.`, size: 1000, packs: 'bags' },
        { fact: '1 inch is about 2.5 cm', k: 2.5, ks: [14, 18, 22, 26, 30, 34, 38, 42], unit: 'inches', metric: 'cm', need: (w, x) => `${w} is making a banner and needs <b>${x} inches</b> of braid altogether. Braid is sold in pieces <b>20 cm</b> long.`, size: 20, packs: 'pieces' },
        { fact: '1 pint is about 570 ml', k: 570, ks: [6, 7, 8, 9, 10, 12], unit: 'pints', metric: 'ml', need: (w, x) => `${w} needs <b>${x} pints</b> of water for a science project. A jug holds <b>1 litre</b>.`, size: 1000, packs: 'jugfuls' },
      ]);
      const x = R.pick(c.ks), need = x * c.k, n = Math.ceil(need / c.size), who = R.name();
      if (need % c.size === 0) return null;
      return {
        marks: 2, method: true, answer: `${n} ${c.packs}`,
        guide: `Award 2 marks for ${n}. Award 1 mark for about ${F.n(need)} ${c.metric} needed, or a correct method with one arithmetic error.`,
        check: () => n * c.size >= need && (n - 1) * c.size < need,
        body: A => `<p>${c.need(who, x)}</p><p><b>${c.fact}.</b></p><p>What is the smallest number of ${c.packs} ${who} needs?</p>${A.work(`${x} ${T} ${F.n(c.k)} = ${F.n(need)} ${c.metric}<br>${n} ${c.packs} = ${F.n(n * c.size)} ${c.metric} (${n - 1} would not be enough)`, 28)}${A.box(n, { unit: c.packs })}`,
      };
    },
  });
  add({
    id: 'Y5_NC_16.true-claim', topics: ['Y5_NC_16'], level: 2,
    make(R) {
      const c = R.pick([
        { fact: '1 kg is about 2.2 pounds', k: 22, d: 10, a: [2, 9], bUnit: 'pounds', aUnit: 'kg', word: ['heavier', 'lighter'] },
        { fact: '1 inch is about 2.5 cm', k: 25, d: 10, a: [6, 30], bUnit: 'cm', aUnit: 'inches', word: ['longer', 'shorter'] },
        { fact: '1 pint is about 570 ml', k: 570, d: 1, a: [2, 8], bUnit: 'ml', aUnit: 'pints', word: ['more', 'less'] },
      ]);
      const x = R.int(...c.a), exact = x * c.k / c.d;
      const gap = c.bUnit === 'pounds' ? R.pick([-2, -1, 1, 2]) : c.bUnit === 'cm' ? R.pick([-8, -5, -3, 3, 5, 8]) : R.pick([-300, -150, -100, 100, 150, 300]);
      let other = c.bUnit === 'pounds' ? Math.round(exact) + gap : c.bUnit === 'cm' ? Math.round(exact) + gap : Math.round(exact / 50) * 50 + gap;
      if (other <= 0 || Math.abs(other - exact) < (c.bUnit === 'pounds' ? 0.5 : c.bUnit === 'cm' ? 2 : 80)) return null;
      const wi = R.int(0, 1), yes = wi === 0 ? other > exact : other < exact;
      const who = R.name();
      const [first, second] = [`${F.n(other)} ${c.bUnit}`, `${x} ${c.aUnit}`];
      const claim = `${first} is <b>${c.word[wi]}</b> than ${second}.`;
      return {
        marks: 1, answer: `${yes ? 'Yes' : 'No'}: ${x} ${c.aUnit} is about ${F.n(exact)} ${c.bUnit}`,
        guide: `Both the correct tick and a reason are needed. Accept any reason that compares ${F.n(other)} ${c.bUnit} with about ${F.n(exact)} ${c.bUnit} (or a correct conversion the other way).`,
        check: () => yes === (wi === 0 ? other * c.d / c.k > x : other * c.d / c.k < x),
        body: A => `<p><b>${c.fact}.</b></p><p>${who} says, "${claim}"</p><p>Is ${who} correct? Tick one.</p>${A.tick(['Yes', 'No'], yes ? 0 : 1)}<p>Explain how you know.</p>${A.explain(`${x} ${c.aUnit} is about ${x} ${T} ${F.n(c.k / c.d)} = ${F.n(exact)} ${c.bUnit}.`, 2)}`,
      };
    },
  });

  /* ======================= Y5_NC_17: perimeter ======================= */
  // closed outline (units) drawn at k mm per unit, top-left at (ox, oy)
  const outline = (pts, k, ox, oy, cls = 'shape') => D.poly(pts.map(p => [ox + p[0] * k, oy + p[1] * k]), cls);
  const perim = pts => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]); }, 0);

  add({
    id: 'Y5_NC_17.joined-rects', topics: ['Y5_NC_17'], level: 3,
    make(R) {
      const a = R.int(8, 24), b = R.int(3, 8);
      if (a < 2 * b + 1 || a > 4 * b || (a - b) % 2) return null;
      const kind = R.pick(['L', 'T', 'U', 'H']), m = (a - b) / 2;
      const shapes = {
        L: { rects: [[0, 0, b, a], [0, a, a, b]], pts: [[0, 0], [b, 0], [b, a], [a, a], [a, a + b], [0, a + b]] },
        T: { rects: [[0, 0, a, b], [m, b, b, a]], pts: [[0, 0], [a, 0], [a, b], [m + b, b], [m + b, a + b], [m, a + b], [m, b], [0, b]] },
        U: { rects: [[0, 0, b, a], [b, a - b, a, b], [a + b, 0, b, a]], pts: [[0, 0], [b, 0], [b, a - b], [a + b, a - b], [a + b, 0], [a + 2 * b, 0], [a + 2 * b, a], [0, a]] },
        H: { rects: [[0, 0, b, a], [b, m, a, b], [a + b, 0, b, a]], pts: [[0, 0], [b, 0], [b, m], [a + b, m], [a + b, 0], [a + 2 * b, 0], [a + 2 * b, a], [a + b, a], [a + b, m + b], [b, m + b], [b, a], [0, a]] },
      };
      const sh = shapes[kind], n = sh.rects.length, P = (n === 2 ? 4 * a + 2 * b : 6 * a + 2 * b);
      return {
        marks: 2, method: true, answer: `${P} cm`,
        guide: `Award 2 marks for ${P} cm. Award 1 mark for a complete method with one arithmetic error.`,
        check: () => perim(sh.pts) === P,
        body: A => {
          const maxX = Math.max(...sh.pts.map(p => p[0])), maxY = Math.max(...sh.pts.map(p => p[1]));
          const k = Math.min(21 / maxY, 70 / maxX);
          const one = svg(a * k + 22, b * k + 14, box(3, 2, a * k, b * k, 'shape') + txt(3 + a * k / 2, b * k + 7.5, `${a} cm`, { size: 3.8 }) + txt(a * k + 5, 2 + b * k / 2 + 1.3, `${b} cm`, { size: 3.8, anchor: 'start' }));
          const whole = svg(maxX * k + 4, maxY * k + 4, outline(sh.pts, k, 2, 2) + sh.rects.map(([x, y, w, h]) => `<rect x="${D.r2(2 + x * k)}" y="${D.r2(2 + y * k)}" width="${D.r2(w * k)}" height="${D.r2(h * k)}" style="fill:none;stroke:#000;stroke-width:.35"/>`).join(''));
          return `<p>This shape is made from <b>${n === 2 ? 'two' : 'three'} identical rectangles</b>. All the corners are right angles.</p>${D.row([{ fig: one, cap: 'one rectangle' }, { fig: whole, cap: 'the shape' }], 14)}<p>What is the perimeter of the shape?</p>${A.work(`Add the outside edges of the shape: ${sh.pts.map((p, i) => { const q = sh.pts[(i + 1) % sh.pts.length]; return F.n(Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1])); }).join(' + ')} = ${P} cm`, 15)}${A.box(P, { unit: 'cm' })}`;
        },
      };
    },
  });
  add({
    id: 'Y5_NC_17.missing-length', topics: ['Y5_NC_17'], level: 3,
    make(R) {
      const unit = R.pick(['m', 'cm']), H = R.int(8, 28), W = R.int(10, 36);
      if (Math.abs(W - H) < 3) return null;
      const nw = Math.max(3, Math.round(W * R.pick([0.35, 0.45, 0.55]))), nh = Math.max(3, Math.round(H * R.pick([0.35, 0.45, 0.55])));
      const P = 2 * (W + H), mirror = R.chance(0.5);
      let pts = [[0, 0], [W - nw, 0], [W - nw, nh], [W, nh], [W, H], [0, H]];
      if (mirror) pts = pts.map(([x, y]) => [W - x, y]);
      const place = R.pick(unit === 'm' ? ['garden', 'playground', 'field', 'car park'] : ['rug', 'poster', 'table top', 'piece of card']);
      return {
        marks: 2, method: true, answer: `${W} ${unit}`,
        guide: `Award 2 marks for ${W} ${unit}. Award 1 mark for ${P} ${V} 2 = ${W + H}, or ${P} ${M} ${2 * H} = ${2 * W}.`,
        check: () => perim(pts) === P,
        body: A => {
          const k = Math.min(21 / H, 70 / W), ox = 24, oy = 2;
          const s = outline(pts, k, ox, oy) + txt(mirror ? ox + W * k + 3 : ox - 3, oy + H * k / 2 + 1.3, `${H} ${unit}`, { size: 3.8, anchor: mirror ? 'start' : 'end' }) +
            txt(ox + W * k / 2, oy + H * k + 6, A.show ? `x = ${W} ${unit}` : 'x', { size: 4.2, bold: true, cls: A.show ? 'ans' : '' });
          return `<p>Here is a plan of a ${place}. All the corners are right angles.</p><p>The <b>perimeter</b> of the ${place} is <b>${P} ${unit}</b>.</p>${svg(W * k + 48, H * k + 9, s + txt(W * k + 47, H * k + 8, 'Not to scale', { size: 3, anchor: 'end' }))}<p>What is the length marked <b>x</b>?</p>${A.work(`${P} ${V} 2 = ${W + H}<br>${W + H} ${M} ${H} = ${W}`, 14)}${A.box(W, { unit })}`;
        },
      };
    },
  });
  add({
    id: 'Y5_NC_17.cut-explain', topics: ['Y5_NC_17'], level: 2,
    make(R) {
      const W = R.int(15, 24), H = R.int(7, 12), c = R.int(2, 4), corner = R.chance(0.55);
      const old = [[0, 0], [W, 0], [W, H], [0, H]];
      const x0 = Math.floor((W - c) / 2);
      const neu = corner ? [[0, 0], [W - c, 0], [W - c, c], [W, c], [W, H], [0, H]] : [[0, 0], [x0, 0], [x0, c], [x0 + c, c], [x0 + c, 0], [W, 0], [W, H], [0, H]];
      const P0 = 2 * (W + H), P1 = corner ? P0 : P0 + 2 * c;
      const claims = [['smaller than', P1 < P0], ['greater than', P1 > P0], ['the same as', P1 === P0]];
      const [say, yes] = R.pick(claims), who = R.name();
      const truth = corner ? 'The perimeter stays the same: the two new edges are the same lengths as the two edges that were removed.' : `The perimeter is ${2 * c} cm greater: there are two new sides of ${c} cm.`;
      return {
        marks: 1, answer: `${yes ? 'Yes' : 'No'}: ${corner ? 'the perimeter stays the same' : `the perimeter is ${2 * c} cm greater`}`,
        guide: `Both the correct tick and a reason are needed. ${truth} Accept both perimeters worked out: ${P0} cm and ${P1} cm.`,
        check: () => perim(old) === P0 && perim(neu) === P1 && yes === (say === 'smaller than' ? perim(neu) < perim(old) : say === 'greater than' ? perim(neu) > perim(old) : perim(neu) === perim(old)),
        body: A => {
          const k = Math.min(18 / H, 55 / W);
          const lab = (t, x, y, anchor) => txt(x, y, t, { size: 3.6, anchor: anchor || 'middle' });
          const before = svg(W * k + 20, H * k + 10, outline(old, k, 2, 2) + lab(`${W} cm`, 2 + W * k / 2, H * k + 8) + lab(`${H} cm`, W * k + 4, 2 + H * k / 2 + 1.3, 'start'));
          const after = svg(W * k + 6, H * k + 10, outline(neu, k, 2, 2) + (corner ? lab(`${c} cm`, W * k, 2 + c * k + 4.5, 'end') : lab(`${c} cm`, 2 + (x0 + c / 2) * k, 2 + c * k + 4.5)));
          return `<p>A <b>square</b> is cut from ${corner ? 'a corner' : 'one long side'} of a rectangle.</p>${D.row([{ fig: before, cap: 'before' }, { fig: after, cap: 'after' }], 14)}<p>${who} says, "The perimeter of the new shape is <b>${say}</b> the perimeter of the rectangle." Is ${who} correct? Tick one.</p>${A.tick(['Yes', 'No'], yes ? 0 : 1)}${A.explain(corner ? `Both perimeters are ${P0} cm.` : `The perimeter was ${P0} cm and is now ${P1} cm.`, 2)}`;
        },
      };
    },
  });

  /* ======================= Y5_NC_18: estimating capacity ======================= */
  add({
    id: 'Y5_NC_18.match', topics: ['Y5_NC_18'], level: 1,
    make(R) {
      // one container from each of four clearly different sizes (ml)
      const tiers = [
        [['a teaspoon', 5], ['a medicine spoon', 5]],
        [['a mug', 300], ['a drinking glass', 250], ['a small carton of juice', 200]],
        [['a kettle', 1500], ['a large bottle of lemonade', 2000]],
        [['a bucket', 10000], ['a washing-up bowl', 8000]],
        [['a bath', 150000], ['a large paddling pool', 400000]],
      ];
      const picks = R.sample(range(5), 4).sort((a, b) => a - b).map(i => R.pick(tiers[i]));
      const say = ml => ml < 1000 ? `${F.n(ml)} ml` : `${F.n(ml / 1000)} litres`;
      const left = R.shuffle(picks), right = R.shuffle(picks);
      const pairs = left.map((p, i) => [i, right.indexOf(p)]);
      return {
        marks: 1, answer: picks.map(p => `${p[0]}: ${say(p[1])}`).join('<br>'), guide: 'All four lines must be correct.',
        check: () => { const byL = left.slice().sort((a, b) => a[1] - b[1]); return new Set(picks.map(p => p[1])).size === 4 && pairs.every(([i, j]) => left[i][1] === right[j][1]) && byL.every((p, i) => p === picks[i]); },
        body: A => `<p>Draw a line to match each object to the best estimate of its <b>capacity</b>.</p>${A.match(left.map(p => cap(p[0].replace(/^a /, ''))), right.map(p => say(p[1])), pairs).replace(/class="mi"/g, 'class="mi" style="min-width:34mm"')}`,
      };
    },
  });

  /* ======================= Y5_NC_19: saving up ======================= */
  add({
    id: 'Y5_NC_19.saving', topics: ['Y5_NC_19'], level: 3,
    make(R) {
      const [item, lo, hi] = R.pick([['a skateboard', 35, 60], ['a pair of skates', 30, 55], ['a keyboard', 45, 80], ['a tent', 30, 70], ['a telescope', 40, 75], ['a bike helmet', 18, 35]]);
      const cost = R.int(lo, hi) * 100 + R.pick([0, 50, 99]), have = R.int(12, 60) * 25, save = R.int(7, 22) * 25;
      const gap = cost - have, w = Math.ceil(gap / save), who = R.name(), job = R.pick(['', ' from doing jobs', ' from pocket money']);
      if (gap <= 0 || w < 4 || w > 14 || gap % save === 0) return null;
      return {
        marks: 2, method: true, answer: `${w} weeks`,
        guide: `Award 2 marks for ${w}. Award 1 mark for ${gbp(gap)} still needed, with a correct method to find the number of weeks.`,
        check: () => have + w * save >= cost && have + (w - 1) * save < cost,
        body: A => `<p>${who} wants to buy ${item} that costs <b>${gbp(cost)}</b>.</p><p>${who} already has <b>${gbp(have)}</b> and saves <b>${gbp(save)}</b>${job} each week.</p><p>After how many weeks will ${who} <b>first</b> have enough money?</p>${A.work(`${gbp(cost)} ${M} ${gbp(have)} = ${gbp(gap)}<br>${w - 1} weeks = ${gbp((w - 1) * save)} (not enough), ${w} weeks = ${gbp(w * save)}`, 30)}${A.box(w, { unit: 'weeks' })}`,
      };
    },
  });

  /* ======================= Y5_NC_20: time ======================= */
  add({
    id: 'Y5_NC_20.match', topics: ['Y5_NC_20'], level: 2,
    make(R) {
      const fam = R.pick([
        { unit: 'minutes', k: 60, list: [[F.frac(1, 4) + ' hour', 15], [F.frac(3, 4) + ' hour', 45], [F.mixed(1, 1, 4) + ' hours', 75], [F.mixed(1, 1, 2) + ' hours', 90], ['1 hour 5 minutes', 65], ['1 hour 50 minutes', 110], [F.mixed(2, 1, 2) + ' hours', 150], [F.frac(1, 3) + ' hour', 20], ['1 hour 40 minutes', 100], ['2 hours 5 minutes', 125]] },
        { unit: 'seconds', k: 60, list: [[F.frac(1, 4) + ' minute', 15], [F.frac(3, 4) + ' minute', 45], [F.mixed(1, 1, 4) + ' minutes', 75], [F.mixed(1, 1, 2) + ' minutes', 90], ['1 minute 5 seconds', 65], ['1 minute 50 seconds', 110], [F.mixed(2, 1, 2) + ' minutes', 150], [F.frac(1, 3) + ' minute', 20], ['1 minute 40 seconds', 100], ['3 minutes', 180]] },
        { unit: 'hours', k: 24, list: [[F.frac(1, 4) + ' day', 6], [F.frac(1, 2) + ' day', 12], [F.mixed(1, 1, 2) + ' days', 36], ['1 day 6 hours', 30], ['1 day 16 hours', 40], ['2 days', 48], [F.mixed(2, 1, 2) + ' days', 60], ['3 days', 72], ['2 days 5 hours', 53]] },
      ]);
      const picks = R.sample(fam.list, 4);
      if (new Set(picks.map(p => p[1])).size < 4) return null;
      const order = R.shuffle([0, 1, 2, 3]), pairs = order.map((i, j) => [i, j]);
      const right = order.map(i => `${picks[i][1]} ${fam.unit}`);
      return {
        marks: 1, answer: picks.map(p => `${p[0]} = ${p[1]} ${fam.unit}`).join('<br>'), guide: 'All four lines must be correct.',
        check: () => pairs.every(([i, j]) => parseInt(right[j], 10) === picks[i][1]) && picks.every(p => p[1] > 0 && p[1] <= 3 * fam.k),
        body: A => `<p>Draw a line to match each length of time on the left to the equal length of time on the right.</p>${A.match(picks.map(p => p[0]), right, pairs)}`,
      };
    },
  });
  add({
    id: 'Y5_NC_20.mistake', topics: ['Y5_NC_20'], level: 2,
    make(R) {
      const kind = R.int(0, 3), who = R.name();
      let claim, truth, ok;
      if (kind === 0 || kind === 1) {
        // decimal read as the smaller unit
        const [big, one, small, per] = kind === 0 ? ['hours', 'hour', 'minutes', 60] : ['minutes', 'minute', 'seconds', 60];
        const w = R.int(1, 6), [dec, frac] = R.pick([['5', 0.5], ['25', 0.25], ['75', 0.75], ['2', 0.2], ['4', 0.4]]);
        const wrong = dec.length === 1 ? +dec * 10 : +dec, right = Math.round(frac * per);
        claim = `${w}.${dec} ${big} is the same as ${w} ${w === 1 ? one : big} ${wrong} ${small}.`;
        truth = `0.${dec} of ${per} is ${right}, so it is ${w} ${w === 1 ? one : big} ${right} ${small}.`;
        ok = () => right !== wrong && Math.abs((w * per + right) / per - (w + frac)) < 1e-9;
      } else {
        // treating 100 small units as one big unit
        const [big, small] = kind === 2 ? ['minutes', 'seconds'] : ['hours', 'minutes'];
        const h = R.int(1, 3), rest = R.int(5, 55), total = h * 100 + rest, q = Math.floor(total / 60), r = total % 60;
        if (r === rest || r === 0) return null;
        const pl = (k, u) => `${k} ${k === 1 ? u.slice(0, -1) : u}`;
        claim = `${total} ${small} is the same as ${pl(h, big)} ${rest} ${small}.`;
        truth = `1 ${big.slice(0, -1)} is 60 ${small}, so it is ${pl(q, big)} ${pl(r, small)}.`;
        ok = () => q * 60 + r === total && (q !== h || r !== rest);
      }
      return {
        marks: 1, answer: truth, guide: 'Accept any clear explanation that uses 60 and gives or implies the correct time.',
        check: ok,
        body: A => `<p>${who} says, "<b>${claim}</b>"</p><p>${who} is <b>not</b> correct. Explain why.</p>${A.explain(truth, 2)}`,
      };
    },
  });
  add({
    id: 'Y5_NC_20.total-table', topics: ['Y5_NC_20'], level: 3,
    make(R) {
      const c = R.pick([
        { intro: 'The table shows the length of each song on a playlist.', head: ['Song', 'Length'], rows: ['Song 1', 'Song 2', 'Song 3'], lo: 135, hi: 285, q: 'How long does the whole playlist last?' },
        { intro: 'The table shows how long each runner took in a relay race.', head: ['Runner', 'Time'], rows: R.names(3), lo: 65, hi: 175, q: 'What was the total time for the team?' },
        { intro: 'The table shows the length of three short films.', head: ['Film', 'Length'], rows: ['The Kite', 'Night Train', 'Lost Boot'], lo: 220, hi: 560, q: 'How long do the three films last altogether?' },
        { intro: 'The table shows the length of three dances in a show.', head: ['Dance', 'Length'], rows: ['Tap', 'Ballet', 'Street'], lo: 130, hi: 400, q: 'How long do the three dances last altogether?' },
      ]);
      const secs = c.rows.map(() => R.int(c.lo, c.hi));
      const total = secs.reduce((s, x) => s + x, 0), m = Math.floor(total / 60), s = total % 60;
      const mins = secs.reduce((a, x) => a + Math.floor(x / 60), 0), rem = secs.reduce((a, x) => a + x % 60, 0);
      if (rem < 60 || s === 0 || secs.some(x => x % 60 === 0)) return null;
      const say = x => `${Math.floor(x / 60)} min ${x % 60} s`;
      return {
        marks: 2, method: true, answer: `${m} minutes ${s} seconds`,
        guide: `Award 2 marks for ${m} minutes ${s} seconds. Award 1 mark for ${F.n(total)} seconds, or for ${mins} minutes and ${rem} seconds, or a correct method with one arithmetic error.`,
        check: () => mins * 60 + rem === m * 60 + s && s < 60,
        body: A => `<p>${c.intro}</p>${A.table(c.rows.map((n, i) => [n, say(secs[i])]), { head: c.head })}<p>${c.q}</p>${A.work(`${mins} min and ${rem} s<br>${rem} s = ${Math.floor(rem / 60)} min ${rem % 60} s, so ${m} min ${s} s`, 22)}${A.boxes([[m, 'minutes'], [s, 'seconds']])}`,
      };
    },
  });
})();
