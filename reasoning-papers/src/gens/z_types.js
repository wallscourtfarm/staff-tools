/* Question types added 28.11.26 after checking the real 2016–2026 KS2 reasoning papers (Testbase tags only,
 * no questions copied): tick every calculation that works, pick two numbers that fit a rule, clue puzzles,
 * draw or mark a measurement, 3-mark questions, best buy. See src/GENERATORS.md for the rules.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const T = F.times, M = F.minus;
  const gbp = p => F.money(p);

  /* ---------- tick every calculation that works (one done for you) ---------- */
  // rows: [{t: text, v: value, done}]; ticked = rows whose value equals the target
  const tickList = (A, rows, target) => `<div class="tkl">` + rows.map(r =>
    `<div class="tkr"><span class="tkc">${r.t}</span><span class="tb">${r.done ? '✓' : (A.show && r.v === target ? '<span class="av">✓</span>' : '')}</span></div>`).join('') + `</div>`;
  const tickAnswer = (rows, target) => rows.filter(r => !r.done && r.v === target).map(r => r.t).join('<br>');

  // k × p, written in ways that do and do not work
  function multRows(R, k, p) {
    const t = Math.floor(p / 10) * 10, u = p % 10, up = Math.ceil(p / 10) * 10, r = up - p;
    const right = [
      { t: `(${t} ${T} ${k}) + (${u} ${T} ${k})`, v: t * k + u * k },
      { t: `(${k} ${T} ${up}) ${M} (${k} ${T} ${r})`, v: k * up - k * r },
      { t: `${k * 2 <= 12 ? `(${p} ${T} 2) ${T} ${k / 2}` : `${p} ${T} ${k}`}`, v: k % 2 === 0 && k * 2 <= 12 ? p * 2 * (k / 2) : p * k },
    ];
    const wrong = [
      { t: `(${k} ${T} ${t}) + ${u}`, v: k * t + u },
      { t: `(${k} ${T} ${up}) ${M} ${r}`, v: k * up - r },
      { t: `(${t} ${T} ${k}) + (${u} ${T} ${k + 1})`, v: t * k + u * (k + 1) },
    ];
    return { right, wrong };
  }
  const tickCalcGen = (id, topic, level, kr, pr, ctxFn) => add({
    id, topics: [topic], level,
    make(R) {
      const k = R.int(...kr), p = R.int(...pr);
      if (p % 10 === 0 || p % 10 === 1 || k * p > 9999) return null;
      const { right, wrong } = multRows(R, k, p);
      if (right[2].t.startsWith(`${p} ${T}`)) right.pop();   // only keep the halving/doubling row when k is even
      const done = k <= 5 ? { t: Array(k).fill(p).join(' + '), v: k * p, done: true } : { t: `${k} ${T} ${p}`, v: k * p, done: true };
      const rows = [done, ...R.shuffle([...R.sample(right, 2), ...R.sample(wrong, 2)])];
      const target = k * p;
      if (rows.some(r => !r.done && r.v !== target && Math.abs(r.v - target) < 1)) return null;
      const [who, thing] = ctxFn(R);
      return {
        marks: 1, answer: tickAnswer(rows, target), guide: 'Both correct calculations must be ticked, and no others.',
        check: () => rows.filter(r => !r.done && r.v === target).length === 2 && rows.filter(r => r.v !== target).length === 2,
        body: A => `<p>${who} buys <b>${F.n(k)}</b> ${thing}. Each one costs <b>${gbp(p * 100).replace('.00', '')}</b>.</p><p>Tick each calculation ${who} could use to work out the total cost. One has been done for you.</p>${tickList(A, rows, target)}`,
      };
    },
  });
  const ctxTickets = R => [R.name(), R.pick(['concert tickets', 'cinema tickets', 'football shirts', 'train tickets', 'theatre tickets'])];
  tickCalcGen('Y4_013.tick-calcs', 'Y4_013', 2, [3, 5], [13, 49], ctxTickets);
  tickCalcGen('Y5_013.tick-calcs', 'Y5_013', 2, [4, 8], [23, 98], ctxTickets);

  add({
    id: 'Y3_012.tick-methods', topics: ['Y3_012'], level: 2,
    make(R) {
      const a = R.int(23, 89) * 10 + R.int(0, 9), r = R.int(1, 3), b = 100 - r, c = R.int(1, 4) * 100 + b;   // e.g. 482 − 297
      if (a <= c + 10) return null;
      const h = c + r, target = a - c;
      const right = [
        { t: `${a} ${M} ${h} + ${r}`, v: a - h + r },
        { t: `${a + r} ${M} ${h}`, v: a + r - h },
        { t: `${a} ${M} ${h - 100} ${M} ${100 - r}`, v: a - (h - 100) - (100 - r) },
      ];
      const wrong = [
        { t: `${a} ${M} ${h} ${M} ${r}`, v: a - h - r },
        { t: `${a - r} ${M} ${h}`, v: a - r - h },
        { t: `${h} ${M} ${a} + ${r}`, v: h - a + r },
      ];
      const who = R.name();
      const rows = [{ t: `${a} ${M} ${c}`, v: target, done: true }, ...R.shuffle([...R.sample(right, 2), ...R.sample(wrong, 2)])];
      return {
        marks: 1, answer: tickAnswer(rows, target), guide: 'Both correct calculations must be ticked, and no others.',
        check: () => rows.filter(r2 => !r2.done && r2.v === target).length === 2 && rows.filter(r2 => r2.v !== target).length === 2,
        body: A => `<p>${who} wants to work out <b>${a} ${M} ${c}</b>.</p><p>Tick each calculation that gives the same answer. One has been done for you.</p>${tickList(A, rows, target)}`,
      };
    },
  });

  /* ---------- pick two numbers that fit a rule ---------- */
  const pairs = n => { const out = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) out.push([i, j]); return out; };
  const nearestGen = (id, topic, level, N, lo, hi) => add({
    id, topics: [topic], level,
    make(R) {
      const nums = R.ints(5, lo, hi);
      const ranked = pairs(5).map(([i, j]) => ({ i, j, d: Math.abs(nums[i] + nums[j] - N) })).sort((x, y) => x.d - y.d);
      if (ranked[0].d === 0 || ranked[1].d - ranked[0].d < Math.max(2, N / 100)) return null;
      const { i, j } = ranked[0];
      return {
        marks: 1, answer: `${F.n(nums[i])} and ${F.n(nums[j])}`, guide: 'Both numbers needed.',
        check: () => pairs(5).every(([x, y]) => Math.abs(nums[x] + nums[y] - N) >= ranked[0].d),
        body: A => `<p>Circle the <b>two</b> numbers that have a total <b>nearest to ${F.n(N)}</b>.</p>${A.circle(nums.map(x => F.n(x)), [i, j])}`,
      };
    },
  });
  nearestGen('Y3_012.two-nearest', 'Y3_012', 2, 100, 18, 79);
  nearestGen('Y4_NC_05.two-nearest', 'Y4_NC_05', 2, 1000, 180, 790);

  add({
    id: 'Y4_NC_14.two-round', topics: ['Y4_NC_14'], level: 2,
    make(R) {
      const wholes = R.ints(4, 2, 19), shared = wholes[0];
      const dec = w => { let t; do t = R.int(-4, 4); while (t === 0); return w * 10 + t; };   // never x.5, never a whole number
      const tenths = [dec(shared), dec(shared), dec(wholes[1]), dec(wholes[2]), dec(wholes[3])];
      if (tenths[0] === tenths[1]) return null;
      const order = R.shuffle([0, 1, 2, 3, 4]), shown = order.map(k => tenths[k]);
      const right = [order.indexOf(0), order.indexOf(1)];
      return {
        marks: 1, answer: `${F.n(tenths[0] / 10)} and ${F.n(tenths[1] / 10)}`, guide: 'Both numbers needed.',
        check: () => Math.round(tenths[0] / 10) === Math.round(tenths[1] / 10) && new Set(tenths.map(t => Math.round(t / 10))).size === 4,
        body: A => `<p>Circle the <b>two</b> numbers that round to the same whole number.</p>${A.circle(shown.map(t => F.n(t / 10, 1)), right)}`,
      };
    },
  });
  const PR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
  add({
    id: 'Y5_NC_08.two-primes', topics: ['Y5_NC_08', 'Y6_NC_04'], level: 2,
    make(R) {
      const twins = [[11, 13], [17, 19], [29, 31], [41, 43], [5, 7]], [p, q] = R.pick(twins);
      const others = R.sample(PR.filter(x => x !== p && x !== q && !PR.some(y => Math.abs(y - x) === 2 && y !== p && y !== q && false)), 6);
      const comps = R.sample([9, 15, 21, 25, 27, 33, 35, 39, 45, 49].filter(x => Math.abs(x - p) !== 2 && Math.abs(x - q) !== 2), 2);
      const pool = [p, q];
      for (const x of others) if (pool.length < 5 && !pool.some(y => Math.abs(y - x) === 2)) pool.push(x);
      const nums = R.shuffle([...pool.slice(0, 5), ...comps]);
      const primes = nums.filter(x => PR.includes(x));
      const twinPairs = pairs(nums.length).filter(([i, j]) => PR.includes(nums[i]) && PR.includes(nums[j]) && Math.abs(nums[i] - nums[j]) === 2);
      if (twinPairs.length !== 1 || primes.length < 4) return null;
      const [i, j] = twinPairs[0];
      return {
        marks: 1, answer: `${Math.min(p, q)} and ${Math.max(p, q)}`, guide: 'Both numbers needed.',
        check: () => Math.abs(nums[i] - nums[j]) === 2 && [nums[i], nums[j]].every(x => [...Array(x).keys()].slice(2).every(d => x % d)),
        body: A => `<p>Circle the <b>two prime numbers</b> that have a difference of <b>2</b>.</p>${A.circle(nums.map(String), [i, j])}`,
      };
    },
  });

  /* ---------- clue puzzles ---------- */
  const isPrime = x => x > 1 && [...Array(x).keys()].slice(2).every(d => x % d);
  const dsum = x => String(x).split('').reduce((a, c) => a + +c, 0);
  const CLUES = {
    y3: [
      R => { const m = R.pick([2, 3, 4, 5, 8, 10]); return [`It is a multiple of ${m}.`, x => x % m === 0]; },
      R => { const a = R.int(1, 7) * 10; return [`It is between ${a} and ${a + 20}.`, x => x > a && x < a + 20]; },
      R => R.chance(0.5) ? ['It is odd.', x => x % 2 === 1] : ['It is even.', x => x % 2 === 0],
      R => { const s = R.int(5, 13); return [`Its digits add up to ${s}.`, x => dsum(x) === s]; },
      R => { const d = R.int(1, 9); return [`Its tens digit is ${d}.`, x => Math.floor(x / 10) === d]; },
      R => { const d = R.int(1, 8); return [`Its ones digit is more than ${d}.`, x => x % 10 > d]; },
    ],
    y5: [
      R => { const m = R.pick([3, 4, 6, 7, 8, 9]); return [`It is a multiple of ${m}.`, x => x % m === 0]; },
      R => { const f = R.pick([36, 48, 60, 72, 84, 90]); return [`It is a factor of ${f}.`, x => f % x === 0]; },
      R => ['It is a prime number.', x => isPrime(x)],
      R => ['It is a square number.', x => Number.isInteger(Math.sqrt(x))],
      R => { const a = R.int(1, 6) * 10; return [`It is greater than ${a}.`, x => x > a]; },
      R => { const a = R.int(3, 9) * 10; return [`It is less than ${a}.`, x => x < a]; },
      R => R.chance(0.5) ? ['It is odd.', x => x % 2 === 1] : ['It is even.', x => x % 2 === 0],
      R => { const s = R.int(4, 12); return [`Its digits add up to ${s}.`, x => dsum(x) === s]; },
    ],
  };
  const clueGen = (id, topics, level, set, lo, hi, want, must) => add({
    id, topics, level,
    make(R) {
      let cl, sols;
      for (let tries = 0; tries < 300; tries++) {
        cl = (must !== undefined ? [CLUES[set][must], ...R.sample(CLUES[set].filter((_, i) => i !== must), 2)] : R.sample(CLUES[set], 3)).map(f => f(R));
        if (new Set(cl.map(c => c[0])).size < 3) continue;
        sols = []; for (let x = lo; x <= hi; x++) if (cl.every(c => c[1](x))) sols.push(x);
        if (want === 1 ? sols.length !== 1 : sols.length < 2 || sols.length > 3) continue;
        // every clue must matter
        let needed = true;
        for (let k = 0; k < 3 && needed; k++) { let n = 0; for (let x = lo; x <= hi; x++) if (cl.every((c, j) => j === k || c[1](x))) n++; if (n === sols.length) needed = false; }
        if (needed) break;
        cl = null;
      }
      if (!cl) return null;
      const who = R.name();
      const intro = `<p>${who} is thinking of a whole number between ${lo} and ${hi}.</p><ul class="clues">${cl.map(c => `<li>${c[0]}</li>`).join('')}</ul>`;
      return {
        marks: 1, answer: sols.join(', '), guide: want === 1 ? '' : 'All the numbers needed, and no others. A box marked – should be left empty.',
        check: () => sols.every(x => cl.every(c => c[1](x))) && sols.length >= 1,
        body: A => want === 1
          ? `${intro}<p>What is ${who}'s number?</p>${A.box(sols[0])}`
          : `${intro}<p>Write <b>all</b> the numbers it could be.</p>${A.boxes([0, 1, 2].map(i => [i < sols.length ? sols[i] : '–']), { w: 16 })}`,
      };
    },
  });
  clueGen('Y3_009.clues', ['Y3_009'], 2, 'y3', 10, 99, 1);
  clueGen('Y5_012.clues-all', ['Y5_012'], 3, 'y5', 2, 99, 'all');
  clueGen('Y5_NC_07.clues', ['Y5_NC_07'], 2, 'y5', 2, 99, 1, 3);
  clueGen('Y5_NC_08.clues', ['Y5_NC_08'], 2, 'y5', 2, 99, 1, 2);

  /* ---------- draw or mark a measurement (printed at true size) ---------- */
  const lineTask = (mm, A) => {
    let s = `<circle cx="6" cy="8" r="1" class="fillk"/>`;
    if (A.show) s += D.line(6, 8, 6 + mm, 8, 'ansl') + D.line(6 + mm, 5, 6 + mm, 11, 'ansl');
    return D.svg(150, 16, s);
  };
  add({
    id: 'Y2_NC_10.draw-line', topics: ['Y2_NC_10'], level: 2,
    make(R) {
      const cm = R.int(4, 13);
      return {
        marks: 1, answer: `a line ${cm} cm long`, guide: 'Accept 2 mm either way. The paper must be printed at 100% (actual size).',
        check: () => cm * 10 <= 135,
        body: A => `<p>Use a ruler. Draw a line exactly <b>${cm} cm</b> long, starting at the dot.</p>${lineTask(cm * 10, A)}`,
      };
    },
  });
  add({
    id: 'Y3_NC_07.draw-line', topics: ['Y3_NC_07'], level: 2,
    make(R) {
      const mm = R.int(45, 128), asMm = R.chance(0.5);
      if (mm % 10 === 0) return null;
      return {
        marks: 1, answer: `a line ${asMm ? mm + ' mm' : F.n(mm / 10) + ' cm'} long`, guide: 'Accept 2 mm either way. The paper must be printed at 100% (actual size).',
        check: () => mm / 10 * 10 === mm,
        body: A => `<p>Use a ruler. Draw a line exactly <b>${asMm ? mm + ' mm' : F.n(mm / 10) + ' cm'}</b> long, starting at the dot.</p>${lineTask(mm, A)}`,
      };
    },
  });
  add({
    id: 'Y6_NC_13.mark-point', topics: ['Y6_NC_13'], level: 2,
    make(R) {
      const mm = R.int(35, 115), L = 130, unit = R.pick(['cm', 'mm', 'm']);
      if (mm % 10 === 0) return null;
      // scale drawing for metres: 1 cm stands for 1 m
      const say = unit === 'cm' ? `${F.n(mm / 10)} cm` : unit === 'mm' ? `${mm} mm` : `${F.n(mm / 10)} m`;
      return {
        marks: 1, answer: `B marked ${F.n(mm / 10)} cm from A`, guide: 'Accept 2 mm either way. The paper must be printed at 100% (actual size).',
        check: () => mm > 0 && mm < L,
        body: A => `<p>${unit === 'm' ? 'This is a scale drawing of a path. <b>1 cm</b> on the drawing stands for <b>1 m</b>.</p><p>' : ''}Mark point <b>B</b> on the line so that it is exactly <b>${say}</b> from point A.</p>${D.svg(150, 18, D.line(8, 9, 8 + L, 9, 'arm') + D.line(8, 6, 8, 12) + D.txt(8, 4.5, 'A', { size: 3.8, bold: true }) + (A.show ? D.line(8 + mm, 5, 8 + mm, 13, 'ansl') + D.txt(8 + mm, 17.5, 'B', { size: 3.8, bold: true, cls: 'ans' }) : ''))}`,
      };
    },
  });
  add({
    id: 'Y6_015.construct-triangle', topics: ['Y6_015'], level: 3,
    make(R) {
      const L = R.int(6, 9) * 10 + R.pick([0, 5]), a = R.int(6, 15) * 5, b = R.int(6, 15) * 5;
      if (a + b > 140 || a === b) return null;
      const ta = Math.tan(a * Math.PI / 180), tb = Math.tan(b * Math.PI / 180);
      const x = L * tb / (ta + tb), y = x * ta;
      if (y > 62) return null;
      const AC = Math.hypot(x, y), law = L * Math.sin(b * Math.PI / 180) / Math.sin((a + b) * Math.PI / 180);
      const ox = 10, oy = y + 10;
      let s = D.line(ox, oy, ox + L, oy, 'arm') + D.txt(ox - 3, oy + 1.5, 'A', { size: 3.8, bold: true }) + D.txt(ox + L + 3, oy + 1.5, 'B', { size: 3.8, bold: true });
      return {
        marks: 2, answer: `angle A ${a}°, angle B ${b}° (AC ≈ ${F.n(Math.round(AC) / 10)} cm)`,
        guide: 'Award 2 marks for a triangle with both angles within 2° of the size given. Award 1 mark for one angle correct. The paper must be printed at 100%.',
        check: () => Math.abs(AC - law) < 1e-6,
        body: A => `<p>Here is the line AB.</p><p>Complete the triangle ABC so that angle A is <b>${a}°</b> and angle B is <b>${b}°</b>.</p>${D.svg(L + 22, oy + 8, s + (A.show ? D.line(ox, oy, ox + x, oy - y, 'ansl') + D.line(ox + L, oy, ox + x, oy - y, 'ansl') + D.txt(ox + x, oy - y - 2.5, 'C', { size: 3.8, bold: true, cls: 'ans' }) : ''))}`,
      };
    },
  });

  /* ---------- 3-mark questions ---------- */
  add({
    id: 'Y5_NC_19.three-mark', topics: ['Y5_NC_19'], level: 3,
    make(R) {
      const k = R.int(45, 180), a = R.int(3, 12) * 50, m = R.int(20, 90), b = R.int(2, 9) * 25 + 100, c = R.int(150, 600) * 100;
      const income = k * a + m * b, profit = income - c;
      if (profit <= 0 || profit % 100 === 0) return null;
      const what = R.pick(['school show', 'summer fair', 'charity concert', 'talent show']);
      return {
        marks: 3, method: true, answer: gbp(profit),
        guide: `Award 3 marks for the correct answer. Award 2 marks for the total money taken (${gbp(income)}) or a complete method with one arithmetic error. Award 1 mark for one correct step: ${gbp(k * a)} or ${gbp(m * b)}.`,
        check: () => profit + c - m * b === k * a,
        body: A => `<p>At the ${what}, <b>${k}</b> tickets were sold at <b>${gbp(a)}</b> each and <b>${m}</b> programmes at <b>${gbp(b)}</b> each.</p><p>It cost <b>${gbp(c)}</b> to put on the ${what}.</p><p>How much money did the ${what} make after paying the costs?</p>${A.work(`${k} ${T} ${gbp(a)} = ${gbp(k * a)}<br>${m} ${T} ${gbp(b)} = ${gbp(m * b)}<br>${gbp(k * a)} + ${gbp(m * b)} ${M} ${gbp(c)} = ${gbp(profit)}`, 40)}${A.box(F.n(profit / 100, 2), { pre: '£' })}`,
      };
    },
  });
  add({
    id: 'Y6_010.three-mark', topics: ['Y6_010'], level: 3,
    make(R) {
      const [p, q] = R.pick([[2, 3], [1, 4], [3, 5], [2, 5], [1, 3], [3, 4]]), n = R.int(4, 9) * (p + q);
      const blue = n / (p + q) * p, white = n - blue, cb = R.int(35, 90) * 10, cw = R.int(25, 80) * 10;
      const total = blue * cb + white * cw;
      if (cb === cw) return null;
      return {
        marks: 3, method: true, answer: gbp(total),
        guide: `Award 3 marks for the correct answer. Award 2 marks for ${blue} blue and ${white} white tins with one error in the costs. Award 1 mark for ${blue} blue tins or ${white} white tins.`,
        check: () => blue * q === white * p && blue + white === n,
        body: A => `<p>A painter mixes <b>${p}</b> ${F.pl(p, 'tin').replace(/^\d+ /, '')} of blue paint for every <b>${q}</b> ${F.pl(q, 'tin').replace(/^\d+ /, '')} of white paint.</p><p>The painter uses <b>${n}</b> tins altogether. Blue paint costs <b>${gbp(cb)}</b> a tin and white paint costs <b>${gbp(cw)}</b> a tin.</p><p>What is the total cost of the paint?</p>${A.work(`${n} ${F.div} ${p + q} = ${n / (p + q)}; blue ${blue}, white ${white}<br>${blue} ${T} ${gbp(cb)} = ${gbp(blue * cb)}, ${white} ${T} ${gbp(cw)} = ${gbp(white * cw)}<br>total ${gbp(total)}`, 40)}${A.box(F.n(total / 100, 2), { pre: '£' })}`,
      };
    },
  });
  add({
    id: 'Y4_NC_16.three-mark', topics: ['Y4_NC_16'], level: 3,
    make(R) {
      const m = R.int(3, 8), k = R.int(4, 12), p = R.int(15, 45);
      const left = m * 100 - k * p;
      if (left <= 0) return null;
      const who = R.name(), what = R.pick(['ribbon', 'rope', 'string', 'wool']);
      return {
        marks: 3, method: true, answer: `${left} cm`,
        guide: `Award 3 marks for the correct answer. Award 2 marks for ${k * p} cm used with one later error, or a complete method with one arithmetic error. Award 1 mark for changing ${m} m to ${m * 100} cm.`,
        check: () => left + k * p === m * 100,
        body: A => `<p>${who} has <b>${m} m</b> of ${what}.</p><p>${who} cuts <b>${k}</b> pieces, each <b>${p} cm</b> long.</p><p>How many centimetres of ${what} are left?</p>${A.work(`${m} m = ${m * 100} cm<br>${k} ${T} ${p} = ${k * p} cm<br>${m * 100} ${M} ${k * p} = ${left} cm`, 36)}${A.box(F.n(left), { unit: 'cm' })}`,
      };
    },
  });

  /* ---------- best buy / who pays more ---------- */
  add({
    id: 'Y5_NC_09.best-buy', topics: ['Y5_NC_09'], level: 3,
    make(R) {
      const n1 = R.int(3, 6), n2 = R.intNot(3, 8, [n1]), N = F.lcm(n1, n2) * R.pick([1, 2]);
      const p1 = R.int(8, 30) * 5 * n1 / R.pick([1]), p2 = Math.round((p1 / n1) * n2 * (R.pick([0.8, 0.9, 1.1, 1.2]))) ;
      if (p2 % 5 !== 0 || N > 30) return null;
      const c1 = N / n1 * p1, c2 = N / n2 * p2, diff = Math.abs(c1 - c2);
      if (!diff) return null;
      const [a, b] = ['Shop A', 'Shop B'], cheap = c1 < c2 ? 0 : 1;
      const item = R.pick(['stickers', 'pencils', 'bread rolls', 'party bags']);
      return {
        marks: 2, answer: `${[a, b][cheap]}, ${gbp(diff)} cheaper`,
        guide: `Award 2 marks for the right shop and ${gbp(diff)}. Award 1 mark for both costs (${gbp(c1)} and ${gbp(c2)}) or the right shop with one error.`,
        check: () => c1 * n1 === N * p1 && c2 * n2 === N * p2 && (c1 < c2) === (cheap === 0),
        body: A => `<table class="qt"><tr><th>${a}</th><th>${b}</th></tr><tr><td>${n1} ${item} for ${gbp(p1)}</td><td>${n2} ${item} for ${gbp(p2)}</td></tr></table><p>Sam needs <b>${N}</b> ${item}. Which shop is cheaper for ${N} ${item}, and by how much?</p>${A.circle([a, b], cheap)}${A.box(F.n(diff / 100, 2), { pre: '£', label: 'cheaper by' })}`,
      };
    },
  });
  add({
    id: 'Y4_NC_18.best-buy', topics: ['Y4_NC_18'], level: 3,
    make(R) {
      const k = R.pick([3, 4, 5, 6]), single = R.int(9, 30) * 5, pack = k * single - R.int(2, 8) * 5, packs = R.int(2, 4), n = k * packs;
      if (pack <= single) return null;
      const save = n * single - packs * pack, who = R.name(), item = R.pick(['pens', 'yoghurts', 'tennis balls', 'cakes']);
      return {
        marks: 2, method: true, answer: gbp(save),
        guide: `Award 1 mark for ${gbp(n * single)} (singles) or ${gbp(packs * pack)} (packs).`,
        check: () => save === packs * (k * single - pack),
        body: A => `<p>${item[0].toUpperCase() + item.slice(1)} cost <b>${gbp(single)}</b> each, or <b>${gbp(pack)}</b> for a pack of <b>${k}</b>.</p><p>${who} needs <b>${n}</b> ${item}. How much does ${who} save by buying packs instead of single ${item}?</p>${A.work(`${n} ${T} ${gbp(single)} = ${gbp(n * single)}; ${packs} ${T} ${gbp(pack)} = ${gbp(packs * pack)}; difference ${gbp(save)}`, 26)}${A.box(F.n(save / 100, 2), { pre: '£' })}`,
      };
    },
  });
})();
