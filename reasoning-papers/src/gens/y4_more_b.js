/* Year 4 Fractions and decimals: more question types, so every topic has at least six different formats.
 * See src/GENERATORS.md for the rules. Fractions are kept as whole-number top and bottom; mixed numbers
 * on number lines as a count of equal parts; decimals as whole hundredths.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const M = F.minus, DV = F.div;

  /* ---------- helpers ---------- */
  const sent = s => `<div class="sent c">${s}</div>`;
  // a centred number sentence or quotation that flows as ordinary text, so spaces are kept
  const mid = html => `<div style="text-align:center;font-size:13pt;line-height:2;margin:2mm 0">${html}</div>`;
  // k hundredths as a decimal, trailing zeros dropped unless fix
  const dec = (k, fix) => fix ? F.n(k / 100, 2) : F.n(+(k / 100).toFixed(2));
  const yesNo = (A, yes) => A.tick(['Yes', 'No'], yes ? 0 : 1);
  // p parts of size 1/d as HTML: mixed number, proper fraction or whole number
  const mx = (p, d) => {
    const w = Math.floor(p / d), n = p % d;
    return !n ? F.n(w) : w ? F.mixed(w, n, d) : F.frac(n, d);
  };
  const mixedBlanks = (A, p, d) => `<span class="mx">${A.blank(Math.floor(p / d), 10)}${F.frac(A.blank(p % d, 9), d)}</span>`;
  const PARTS = { 3: 'thirds', 4: 'quarters', 5: 'fifths', 6: 'sixths', 7: 'sevenths', 8: 'eighths', 10: 'tenths' };
  const range = (lo, hi) => [...Array(Math.max(0, hi - lo + 1)).keys()].map(i => lo + i);

  /* =====================================================================
   * Y4_014 mixed numbers on a number line
   * ===================================================================== */
  add({
    id: 'Y4_014.letters', topics: ['Y4_014'], level: 2,
    make(R) {
      const d = R.pick([4, 5, 8]), span = d === 8 ? 2 : 3, min = R.int(1, 6), max = min + span;
      // four points, never on a whole number, at least two small steps apart
      const pool = range(1, span * d - 1).filter(t => t % d !== 0);
      const ticks = R.sample(pool, 4).sort((a, b) => a - b);
      if (ticks.some((t, i) => i && t - ticks[i - 1] < 2)) return null;
      const L = ['A', 'B', 'C', 'D'];
      const asked = R.sample([0, 1, 2, 3], 3);
      const val = i => min * d + ticks[i];
      return {
        marks: 1, answer: asked.map(i => `${mx(val(i), d)} is ${L[i]}`).join(', '), guide: 'All three letters needed.',
        check: () => asked.every(i => ticks.findIndex(t => Math.abs(min + t / d - (Math.floor(val(i) / d) + (val(i) % d) / d)) < 1e-9) === i),
        body: A => `<p>Which letter shows each mixed number? Write the letters in the table.</p>${D.numberLine({ min, max, minor: 1 / d, major: 1, width: 144, marks: ticks.map((t, i) => ({ v: min + t / d, text: L[i] })) }, A)}${A.table([['Letter', ...asked.map(i => ({ a: L[i] }))]], { head: ['Number', ...asked.map(i => mx(val(i), d))], rowHead: true })}`,
      };
    },
  });
  add({
    id: 'Y4_014.between', topics: ['Y4_014'], level: 2,
    make(R) {
      const d = R.pick([3, 4, 5, 6, 8]), min = R.int(1, 5), max = min + 3;
      const lo = min * d, hi = max * d;
      const p = lo + R.int(1, d + 1), q = p + R.int(d, 2 * d - 2);
      if (q >= hi || p % d === 0 || q % d === 0) return null;
      const all = range(lo + 1, hi - 1).filter(t => t % d !== 0 && t !== p && t !== q);
      const inside = all.filter(t => t > p && t < q), below = all.filter(t => t < p), above = all.filter(t => t > q);
      if (inside.length < 2 || !below.length || !above.length) return null;
      const ins = R.sample(inside, 2), b = R.pick(below), a = R.pick(above);
      const third = R.pick(all.filter(t => (t < p || t > q) && t !== a && t !== b));
      if (third === undefined) return null;
      const opts = R.shuffle([...ins, b, a, third]), right = ins.map(t => opts.indexOf(t)).sort((x, y) => x - y);
      return {
        marks: 1, answer: right.map(i => mx(opts[i], d)).join(' and '), guide: 'Both needed, and no others.',
        check: () => opts.filter(t => t / d > p / d && t / d < q / d).length === 2 && right.every(i => opts[i] > p && opts[i] < q),
        body: A => `<p>Circle the <b>two</b> numbers that belong <b>between P and Q</b> on this number line.</p>${D.numberLine({ min, max, minor: 1 / d, major: 1, width: 144, marks: [{ v: p / d, text: 'P' }, { v: q / d, text: 'Q' }] }, A)}${A.circle(opts.map(t => mx(t, d)), right)}`,
      };
    },
  });
  add({
    id: 'Y4_014.claim', topics: ['Y4_014'], level: 2,
    make(R) {
      const who = R.name(), d = R.pick([4, 5, 6, 8]), min = R.int(1, 6), max = min + 2;
      const w = min + R.int(0, 1), k = R.int(1, d - 2), p = w * d + k;
      const kind = R.chance(0.35) ? 'right' : R.pick(['lines', 'tenths', 'whole']);
      const claimW = kind === 'whole' ? w + 1 : w, claimD = kind === 'lines' ? d - 1 : kind === 'tenths' ? 10 : d;
      const why = {
        right: `Yes. Each whole is split into ${d} equal parts, and the arrow is ${k} of these parts after ${w}.`,
        lines: `No. There are ${d} equal parts between ${w} and ${w + 1}, so each part is 1 out of ${d}, not out of ${d - 1}. The arrow shows ${mx(p, d)}.`,
        tenths: `No. Each whole is split into ${d} equal parts, not 10. The arrow shows ${mx(p, d)}.`,
        whole: `No. The arrow is between ${w} and ${w + 1}, so the whole number is ${w}. The arrow shows ${mx(p, d)}.`,
      }[kind];
      const right = kind === 'right';
      return {
        marks: 1, answer: right ? 'Yes, with a reason' : `No: it shows ${mx(p, d)}`, guide: `The mark needs the right choice and a reason (for example, how many equal parts each whole has, or which whole numbers the arrow is between).`,
        check: () => (Math.abs(claimW + k / claimD - p / d) < 1e-9) === right,
        body: A => `<p>Look at the arrow on this number line.</p>${D.numberLine({ min, max, minor: 1 / d, major: 1, width: 140, marks: [{ v: p / d }] }, A)}<p>${who} says, &lsquo;The arrow shows ${F.mixed(claimW, k, claimD)}.&rsquo;</p><p>Is ${who} correct? Explain how you know.</p>${yesNo(A, right)}${A.explain(why, 2)}`,
      };
    },
  });

  /* =====================================================================
   * Y4_015 mixed numbers and improper fractions
   * ===================================================================== */
  add({
    id: 'Y4_015.portions', topics: ['Y4_015'], level: 2,
    make(R) {
      const who = R.name(), form = R.int(0, 3);
      const d = R.pick(form === 0 ? [2, 4, 5] : form === 1 ? [4, 5, 10] : [4, 6, 8]);
      const w = R.int(2, 5), n = R.int(1, d - 1), p = w * d + n, m = F.mixed(w, n, d), u = F.frac(1, d);
      const reverse = form === 3;
      const text = [
        `<p>A jug holds ${m} litres of juice.</p><p>Each glass holds ${u} of a litre.</p><p>How many glasses can ${who} fill from the jug?</p>`,
        `<p>${who} has a ribbon ${m} metres long.</p><p>${who} cuts it into pieces that are each ${u} of a metre long.</p><p>How many pieces does ${who} cut?</p>`,
        `<p>${who} has ${m} pizzas.</p><p>The pizzas are cut into slices. Each slice is ${u} of a pizza.</p><p>How many slices are there altogether?</p>`,
        `<p>Each slice is ${u} of a cake.</p><p>${who} sells <b>${p}</b> slices.</p><p>How many cakes does ${who} sell? Write your answer as a mixed number.</p>`,
      ][form];
      const unit = ['glasses', 'pieces', 'slices'][form];
      return {
        marks: 1, answer: reverse ? m : `${p} ${unit}`, guide: reverse ? `Accept an equivalent mixed number. Do not accept ${F.frac(p, d)}: a mixed number is asked for.` : '',
        check: () => { let left = p, count = 0; while (left >= d) { left -= d; count++; } return count === w && left === n; },
        body: A => reverse ? `${text}<div class="ar">${mixedBlanks(A, p, d)}<span class="au">cakes</span></div>` : `${text}${A.box(p, { unit })}`,
      };
    },
  });
  add({
    id: 'Y4_015.claim', topics: ['Y4_015'], level: 2,
    make(R) {
      const who = R.name(), d = R.pick([3, 4, 5, 6, 7, 8]), w = R.int(2, 5), n = R.int(1, d - 1), p = w * d + n;
      const right = R.chance(0.35);
      const wrong = R.pick([w * 10 + n, w + n, w * n + d]);
      const claim = right ? p : wrong;
      if (!right && (wrong === p || wrong <= d)) return null;
      const why = `${right ? 'Yes' : 'No'}. 1 whole is ${d} ${PARTS[d]}, so ${w} wholes are ${w * d} ${PARTS[d]}. Adding ${F.frac(n, d)} gives ${F.frac(p, d)}.`;
      return {
        marks: 1, answer: right ? 'Yes, with a reason' : `No: it is ${F.frac(p, d)}`, guide: 'The mark needs the right choice and a reason (a calculation or a picture).',
        check: () => (claim - n === w * d) === right,
        body: A => `<p>${who} says,</p>${mid(`&lsquo;${F.mixed(w, n, d)} is equal to ${F.frac(claim, d)}.&rsquo;`)}<p>Is ${who} correct? Explain how you know.</p>${yesNo(A, right)}${A.explain(why, 2)}`,
      };
    },
  });

  /* =====================================================================
   * Y4_016 add and subtract with the same denominator
   * ===================================================================== */
  add({
    id: 'Y4_016.pair', topics: ['Y4_016'], level: 2,
    make(R) {
      const d = R.pick([4, 5, 6, 7, 8, 10]);
      const a = R.int(1, 2 * d - 1), b = R.int(1, 2 * d - 1), T = a + b;
      if (a === b || a % d === 0 || b % d === 0 || T % d === 0 || (a % d) + (b % d) <= d || Math.max(a, b) < d) return null;
      const opts = [a, b];
      const near = R.shuffle([a - 1, a + 1, b - 1, b + 1, a + 2, b - 2, T - a - 2, a + d, b - d]);
      for (const x of near) {
        if (opts.length === 5) break;
        if (x > 0 && x % d !== 0 && x < T && !opts.includes(x) && !opts.some(y => x + y === T)) opts.push(x);
      }
      if (opts.length < 5) return null;
      const shown = R.shuffle(opts), right = [shown.indexOf(a), shown.indexOf(b)];
      return {
        marks: 1, answer: `${mx(a, d)} and ${mx(b, d)}`, guide: 'Both needed, and no others.',
        check: () => { let n = 0; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (shown[i] === T - shown[j]) n++; return n === 1; },
        body: A => `<p>Circle the <b>two</b> numbers that add together to make ${mx(T, d)}.</p>${A.circle(shown.map(x => mx(x, d)), right)}`,
      };
    },
  });
  add({
    id: 'Y4_016.mistake', topics: ['Y4_016'], level: 2,
    make(R) {
      const who = R.name(), d = R.pick([4, 5, 6, 7, 8, 10]), kind = R.int(0, 2), w = R.int(2, 4);
      let n1 = R.int(1, d - 1), n2 = R.int(1, d - 1);
      if (kind === 1 ? n2 <= n1 : n1 + n2 <= d) return null;
      const p1 = w * d + n1, ans = kind === 1 ? p1 - n2 : p1 + n2;
      const op = kind === 1 ? M : '+';
      const wrong = [F.mixed(w, n1 + n2, 2 * d), F.mixed(w, n2 - n1, d), F.mixed(w, n1 + n2 - d, d)][kind];
      const why = [
        `${who} added the denominators. The parts are still ${PARTS[d]}, so only the numerators are added.`,
        `${who} took ${F.frac(n1, d)} from ${F.frac(n2, d)}, which is the wrong way round. One whole must be changed into ${d} ${PARTS[d]} first.`,
        `${F.frac(n1, d)} + ${F.frac(n2, d)} makes more than 1 whole, so the whole number must go up by 1.`,
      ][kind];
      return {
        marks: 1, answer: mx(ans, d), guide: `The mark needs both a correct explanation of the mistake and the correct answer. Accept ${F.frac(ans, d)} or an equivalent fraction.`,
        check: () => (kind === 1 ? ans + n2 : ans - n2) === p1 && ans % d !== 0,
        body: A => `<p>${who} writes:</p>${mid(`${F.mixed(w, n1, d)} ${op} ${F.frac(n2, d)} = ${wrong}`)}<p>Explain the mistake.</p>${A.explain(why, 2)}<p style="margin-top:3mm">Write the correct answer as a mixed number.</p><div class="ar">${mixedBlanks(A, ans, d)}</div>`,
      };
    },
  });
  add({
    id: 'Y4_016.jump', topics: ['Y4_016'], level: 2,
    make(R) {
      const d = R.pick([3, 4, 5, 6, 8]), min = R.int(0, 4), max = min + 3, back = R.chance(0.4);
      const steps = range(1, 3 * d - 1).filter(t => t % d !== 0);
      const [lo, hi] = R.sample(steps, 2).sort((a, b) => a - b);
      const j = hi - lo;
      // the jump must pass a whole number
      if (Math.floor(lo / d) === Math.floor(hi / d) || j < 3 || j >= 2 * d || j % d === 0) return null;
      const W = 144, pad = 8, L = W - 2 * pad, yl = 24, X = t => pad + t / (3 * d) * L;
      let s = D.line(pad - 3, yl, W - pad + 3, yl, 'nl');
      for (let t = 0; t <= 3 * d; t++) {
        const big = t % d === 0, x = X(t);
        s += D.line(x, yl - (big ? 3 : 1.8), x, yl + (big ? 3 : 1.8));
        if (big) s += D.txt(x, yl + 8, min + t / d, { size: 3.6 });
      }
      const from = back ? X(hi) : X(lo), to = back ? X(lo) : X(hi), cx = (from + to) / 2, cy = 5;
      // the curve comes straight down onto the end mark, so the end is clear
      s += `<path d="M${from.toFixed(2)},${yl} C${from.toFixed(2)},${cy} ${to.toFixed(2)},${cy} ${to.toFixed(2)},${yl - 2}"/>`;
      s += D.poly([[to, yl - 0.6], [to - 1.4, yl - 3.8], [to + 1.4, yl - 3.8]], 'fillk');
      s += `<circle cx="${from.toFixed(2)}" cy="${yl}" r="1.2" class="fillk"/>`;
      s += D.txt(cx, 6.5, '?', { size: 5, bold: true });
      const fig = D.svg(W, yl + 12, s), a = min * d + (back ? hi : lo), b = min * d + (back ? lo : hi);
      return {
        marks: 1, answer: mx(j, d), guide: `${j > d ? `Accept ${F.frac(j, d)} or any equivalent.` : 'Accept any equivalent fraction.'}${back ? ' Accept a minus sign in front, as the jump goes backwards.' : ''}`,
        check: () => Math.abs(a - b) === j && Math.floor(a / d) !== Math.floor(b / d),
        body: A => `<p>The jump starts at the black dot.</p>${fig}<p>How big is the jump? Write a fraction or a mixed number.</p><div class="ar"><span class="ab" style="min-width:30mm;min-height:15mm">${A.red(mx(j, d))}</span></div>`,
      };
    },
  });

  /* =====================================================================
   * Y4_NC_10 families of equivalent fractions
   * ===================================================================== */
  const FAM = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 8], [3, 10], [7, 10]];
  add({
    id: 'Y4_NC_10.chain', topics: ['Y4_NC_10'], level: 2,
    make(R) {
      const [n, d] = R.pick(FAM);
      const ks = [1, ...R.sample(range(2, 10), 4).sort((a, b) => a - b)];
      // one number is missing from each of the last three fractions
      const hideTop = [R.chance(0.5), R.chance(0.5), R.chance(0.5)];
      const answers = [2, 3, 4].map(i => (hideTop[i - 2] ? n : d) * ks[i]);
      return {
        marks: 1, answer: answers.join(', '), guide: 'All three needed, in order from left to right.',
        check: () => answers.every((x, j) => { const k = ks[j + 2]; return hideTop[j] ? x * d === n * (d * k) : (n * k) * d === n * x; }),
        body: A => `<p>All of these fractions are equivalent. Write the missing numbers.</p>${sent(ks.map((k, i) => {
          if (i < 2) return F.frac(n * k, d * k);
          const t = hideTop[i - 2];
          return F.frac(t ? A.blank(n * k, 10) : n * k, t ? d * k : A.blank(d * k, 10));
        }).join('&nbsp;&nbsp;=&nbsp;&nbsp;'))}`,
      };
    },
  });
  add({
    id: 'Y4_NC_10.tick-table', topics: ['Y4_NC_10'], level: 2,
    make(R) {
      const targets = R.sample([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]], 2);
      const val = ([a, b]) => a / b;
      targets.sort((x, y) => val(x) - val(y));
      const made = (t, k) => [t[0] * k, t[1] * k, t];
      const [k1, k2] = R.ints(2, 2, 5), k3 = R.int(2, 5);
      const T0 = R.int(0, 1);
      const rows = [made(targets[T0], k1), made(targets[T0], k2), made(targets[1 - T0], k3)];
      const base = R.pick(targets), k = R.int(2, 5);
      const odd = [base[0] * k + R.pick([-1, 1]), base[1] * k];
      if (odd[0] < 1 || odd[0] >= odd[1] || targets.some(t => odd[0] * t[1] === odd[1] * t[0])) return null;
      rows.push([odd[0], odd[1], null]);
      const shown = R.shuffle(rows);
      const col = r => r[2] === null ? 2 : targets.indexOf(r[2]);
      const heads = [`equal to ${F.frac(...targets[0])}`, `equal to ${F.frac(...targets[1])}`, 'equal to neither'];
      return {
        marks: 2, answer: shown.map(r => `${F.frac(r[0], r[1])}: ${heads[col(r)]}`).join('; '),
        guide: '2 marks for all four rows correct; 1 mark for three rows correct.',
        check: () => shown.every(r => {
          const hits = targets.map((t, i) => r[0] * t[1] === r[1] * t[0] ? i : -1).filter(i => i >= 0);
          return hits.length ? hits.length === 1 && hits[0] === col(r) : col(r) === 2;
        }),
        body: A => `<p>Tick <b>one</b> box in each row.</p>${A.table(shown.map(r => [F.frac(r[0], r[1]), ...[0, 1, 2].map(i => i === col(r) ? { a: '✓' } : '')]), { head: ['Fraction', ...heads], rowHead: true })}`,
      };
    },
  });
  add({
    id: 'Y4_NC_10.claim', topics: ['Y4_NC_10'], level: 2,
    make(R) {
      const who = R.name(), [n, d] = R.pick(FAM), k = R.int(2, 5), right = R.chance(0.4);
      const a = right ? n * k : n + k, b = right ? d * k : d + k;
      const why = right
        ? `Yes. Multiplying the numerator and the denominator by ${k} cuts every part into ${k} smaller parts, so the amount is the same.`
        : `No. Adding the same number does not keep the amount the same. For example, ${F.frac(n * k, d * k)} is equivalent to ${F.frac(n, d)}, found by multiplying both numbers by ${k}.`;
      return {
        marks: 1, answer: right ? 'Yes, with a reason' : 'No, with a reason', guide: 'The mark needs the right choice and a reason. A correct diagram is also a good reason.',
        check: () => (a * d === b * n) === right,
        body: A => `<p>${who} says,</p>${mid(`&lsquo;${F.frac(n, d)} is equivalent to ${F.frac(a, b)} because<br>I ${right ? `multiplied the top and bottom numbers by ${k}` : `added ${k} to the top and bottom numbers`}.&rsquo;`)}<p>Is ${who} correct? Explain how you know.</p>${yesNo(A, right)}${A.explain(why, 2)}`,
      };
    },
  });

  /* =====================================================================
   * Y4_NC_11 hundredths
   * ===================================================================== */
  add({
    id: 'Y4_NC_11.line', topics: ['Y4_NC_11'], level: 2,
    make(R) {
      const t = R.int(0, 59), min = t * 10;                 // in hundredths
      const [a, b] = R.ints(2, 1, 9).sort((x, y) => x - y);
      if (b - a < 2) return null;
      const lab = v => { const h = Math.round(v * 100); return h % 100 === 0 ? F.n(h / 100) : F.n(h / 100, 1); };
      const va = min + a, vb = min + b;
      return {
        marks: 1, answer: `${dec(va, true)} and ${dec(vb, true)}`, guide: 'Both needed. Accept equivalent fractions in hundredths.',
        check: () => va > min && vb < min + 10 && va - min === a && vb - min === b,
        body: A => `<p>This number line counts in hundredths. Write the missing numbers in the boxes.</p>${D.numberLine({ min: min / 100, max: (min + 10) / 100, minor: 0.01, major: 0.1, width: 148, fmt: lab, marks: [{ v: va / 100, box: true, ansText: dec(va, true) }, { v: vb / 100, box: true, ansText: dec(vb, true) }] }, A)}`,
      };
    },
  });
  add({
    id: 'Y4_NC_11.true-false', topics: ['Y4_NC_11'], level: 2,
    make(R) {
      const t = R.int(2, 9), k = R.int(2, 9), h = R.int(11, 99);
      if (h % 10 === 0 || h % 11 === 0) return null;
      // each family gives [statement, true?, check of the same fact worked in hundredths]
      const fam = [
        yes => [`${t} tenths is equal to ${yes ? t * 10 : t} hundredths.`, yes, () => (t * 10 === (yes ? t * 10 : t)) === yes],
        yes => [`1 whole is equal to ${yes ? 100 : 10} hundredths.`, yes, () => ((yes ? 100 : 10) === 100) === yes],
        yes => [`${k} ${DV} 100 is equal to ${F.frac(k, yes ? 100 : 10)}`, yes, () => (k * (100 / (yes ? 100 : 10)) === k) === yes],
        yes => [`${F.frac(1, yes ? 10 : 100)} is greater than ${F.frac(1, yes ? 100 : 10)}`, yes, () => (yes ? 10 > 1 : 1 > 10) === yes],
        yes => [`When one tenth is cut into 10 equal parts, each part is one ${yes ? 'hundredth' : 'twentieth'}.`, yes, () => (100 / 10 === (yes ? 10 : 20 / 10)) === yes],
        yes => [`${h} hundredths is equal to ${yes ? `${Math.floor(h / 10)} tenths and ${h % 10} ${h % 10 === 1 ? 'hundredth' : 'hundredths'}` : `${h % 10} ${h % 10 === 1 ? 'tenth' : 'tenths'} and ${Math.floor(h / 10)} ${Math.floor(h / 10) === 1 ? 'hundredth' : 'hundredths'}`}.`, yes,
          () => ((yes ? Math.floor(h / 10) * 10 + (h % 10) : (h % 10) * 10 + Math.floor(h / 10)) === h) === yes],
      ];
      const pick = R.sample(fam, 4), truth = pick.map(() => R.chance(0.5));
      if (truth.every(x => x) || truth.every(x => !x)) return null;
      const st = pick.map((f, i) => f(truth[i]));
      return {
        marks: 2, answer: 'From the top: ' + st.map(s => s[1] ? 'True' : 'False').join(', '),
        guide: '2 marks for all four correct; 1 mark for three correct.',
        check: () => st.every(s => s[2]()),
        body: A => `<p>Tick <b>True</b> or <b>False</b> for each statement.</p>${A.table(st.map(s => [s[0], s[1] ? { a: '✓' } : '', s[1] ? '' : { a: '✓' }]), { head: ['Statement', 'True', 'False'], rowHead: false })}`,
      };
    },
  });
  add({
    id: 'Y4_NC_11.coins', topics: ['Y4_NC_11'], level: 1,
    make(R) {
      const n = R.int(3, 7), list = [];
      for (let i = 0; i < n; i++) list.push(R.pick([1, 1, 2, 2, 5, 10, 10, 20, 50]));
      list.sort((a, b) => b - a);
      const k = list.reduce((a, b) => a + b, 0);
      if (k >= 100 || k < 11 || k % 10 === 0 || list.filter(c => c === 50).length > 1) return null;
      return {
        marks: 1, answer: `${F.frac(k, 100)} and £${dec(k, true)}`, guide: 'Both needed.',
        check: () => { let left = k; for (const c of list) left -= c; return left === 0 && '0.' + String(k).padStart(2, '0') === dec(k, true); },
        body: A => `<p>There are 100 pennies in £1. A penny is one hundredth of £1.</p>${D.coins(list)}<p>What fraction of £1 is shown? Then write the amount in pounds as a decimal.</p>${sent(`${F.frac(A.blank(k, 12), 100)} <span style="margin:0 6mm">of £1</span> £ ${A.blank(dec(k, true), 20)}`)}`,
      };
    },
  });

  /* =====================================================================
   * Y4_NC_12 decimal equivalents
   * ===================================================================== */
  add({
    id: 'Y4_NC_12.shade', topics: ['Y4_NC_12'], level: 2,
    make(R) {
      const kind = R.pick(['q', 'q', 'h', 't']);
      const v = kind === 'q' ? R.pick([25, 75]) : kind === 'h' ? 50 : R.pick([10, 20, 30, 40, 60, 70, 80, 90]);
      const [rows, cols] = R.pick(kind === 'q' ? [[2, 4], [3, 4], [4, 4], [4, 5], [3, 8], [4, 6]] : kind === 'h' ? [[2, 3], [2, 4], [3, 4], [3, 6], [4, 4], [2, 7]] : [[2, 5], [4, 5], [3, 10], [2, 10], [5, 6]]);
      const N = rows * cols;
      if (N * v % 100 !== 0) return null;
      const need = N * v / 100, c = 9;
      const fig = A => {
        let s = '', i = 0;
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++, i++) s += D.box(1 + x * c, 1 + y * c, c, c, A.show && i < need ? 'ansf' : 'bx');
        return D.svg(cols * c + 2, rows * c + 2, s);
      };
      return {
        marks: 1, answer: `Any ${need} squares shaded`, guide: `Any ${need} of the ${N} squares.`,
        check: () => Math.abs(need / N - v / 100) < 1e-9 && need > 0 && need < N,
        body: A => `<p>Shade <b>${dec(v)}</b> of this shape.</p>${fig(A)}`,
      };
    },
  });
  add({
    id: 'Y4_NC_12.circle-all', topics: ['Y4_NC_12'], level: 2,
    make(R) {
      const v = R.pick([25, 50, 75, 10, 20, 30, 40, 60, 70, 80, 90]), t = v / 10;
      // [html, value in hundredths]
      const fr = (a, b) => [F.frac(a, b), a * 100 / b];
      const dc = (s, x) => [s, x];
      let good, bad;
      if (v === 25) { good = [fr(1, 4), fr(25, 100)]; bad = [fr(1, 25), fr(25, 10), dc('2.5', 250), fr(2, 5)]; }
      else if (v === 75) { good = [fr(3, 4), fr(75, 100)]; bad = [fr(75, 10), dc('7.5', 750), fr(7, 100), fr(3, 5)]; }
      else if (v === 50) { good = [fr(1, 2), fr(5, 10), fr(50, 100)]; bad = [fr(5, 100), dc('0.05', 5), fr(1, 5), dc('5.0', 500)]; }
      else { good = [fr(t, 10), fr(v, 100), dc(dec(v, true), v)]; bad = [fr(t, 100), dc(dec(t, true), t), dc(F.n(t, 1), t * 100), ...(t > 1 ? [fr(1, t)] : [])]; }
      const g = R.sample(good, R.int(2, good.length)), b = R.sample(bad, 5 - g.length);
      const opts = R.shuffle([...g, ...b]);
      if (new Set(opts.map(o => o[0])).size < 5) return null;
      const right = opts.map((o, i) => g.includes(o) ? i : -1).filter(i => i >= 0);
      return {
        marks: 1, answer: right.map(i => opts[i][0]).join(', '), guide: 'All of these circled and no others.',
        check: () => opts.every((o, i) => (Math.abs(o[1] - v) < 1e-9) === right.includes(i)),
        body: A => `<p>Circle <b>all</b> the numbers that are equal to <b>${dec(v)}</b>.</p>${A.circle(opts.map(o => o[0]), right)}`,
      };
    },
  });
  add({
    id: 'Y4_NC_12.claim', topics: ['Y4_NC_12'], level: 2,
    make(R) {
      const who = R.name(), kind = R.int(0, 2), right = R.chance(0.35);
      let n, d, v, wrong, why;
      if (kind === 0) {
        [n, d, v, wrong] = R.pick([[1, 4, 25, ['0.4', '1.4', '0.14']], [3, 4, 75, ['0.34', '3.4', '0.7']], [1, 2, 50, ['0.2', '1.2', '0.12']]]);
        why = `${F.frac(n, d)} is the same as ${F.frac(v, 100)}, which is ${dec(v)}.`;
        wrong = R.pick(wrong);
      } else if (kind === 1) {
        n = R.int(1, 9); d = 100; v = n; wrong = R.pick([`0.${n}`, `${n}.00`]);
        why = `${F.frac(n, 100)} is ${F.pl(n, 'hundredth')}, which is ${dec(v, true)}.`;
      } else {
        n = R.int(1, 9); d = 10; v = n * 10; wrong = R.pick([`0.0${n}`, `${n}.10`]);
        why = `${F.frac(n, 10)} is ${F.pl(n, 'tenth')}, which is ${dec(v)}.`;
      }
      const claim = right ? dec(v) : wrong;
      return {
        marks: 1, answer: right ? 'Yes, with a reason' : `No: it is ${dec(v)}`, guide: 'The mark needs the right choice and a reason.',
        check: () => (Math.abs(parseFloat(claim) - n / d) < 1e-9) === right,
        body: A => `<p>${who} says,</p>${mid(`&lsquo;${F.frac(n, d)} is the same as ${claim}&rsquo;`)}<p>Is ${who} correct? Explain how you know.</p>${yesNo(A, right)}${A.explain(`${right ? 'Yes' : 'No'}. ${why}`, 2)}`,
      };
    },
  });

  /* =====================================================================
   * Y4_NC_13 divide by 10 and 100
   * ===================================================================== */
  add({
    id: 'Y4_NC_13.chart', topics: ['Y4_NC_13'], level: 1,
    make(R) {
      const by = R.pick([10, 100]), n = R.chance(0.25) ? R.int(2, 9) : R.int(11, 99);
      if (n % 10 === 0) return null;
      const q = n * (100 / by);                              // the answer in hundredths
      const dig = h => [Math.floor(h / 1000), Math.floor(h / 100) % 10, Math.floor(h / 10) % 10, h % 10];
      const start = dig(n * 100), end = dig(q);
      const top = [start[0] ? String(start[0]) : '', String(start[1]), '.', '', ''];
      const ansRow = [
        end[0] ? { a: String(end[0]) } : '', { a: String(end[1]) }, '.', { a: String(end[2]) },
        end[3] ? { a: String(end[3]) } : '',
      ];
      return {
        marks: 1, answer: dec(q), guide: `The digits must be in the correct columns. ${end[3] ? 'The Tens column may be left empty or have 0.' : 'The Tens and Hundredths columns may be left empty or have 0.'}`,
        check: () => Math.abs((end[0] * 10 + end[1] + end[2] / 10 + end[3] / 100) * by - n) < 1e-9,
        body: A => `<p>The chart shows the number <b>${n}</b>.</p><p>Divide ${n} by <b>${by}</b>. Write the answer in the empty row of the chart.</p>${A.table([[`${n}`, ...top], [`${n} ${DV} ${by}`, ...ansRow]], { head: ['', 'Tens', 'Ones', '.', 'Tenths', 'Hundredths'], rowHead: true })}`,
      };
    },
  });
  add({
    id: 'Y4_NC_13.table', topics: ['Y4_NC_13'], level: 3,
    make(R) {
      const ns = [R.int(2, 9), ...R.ints(2, 11, 99)];
      if (ns.some(n => n % 10 === 0)) return null;
      const nums = R.shuffle(ns), given = R.shuffle([0, 1, 2]);
      const vals = n => [F.n(n), dec(n * 10), dec(n)];
      const rows = nums.map((n, i) => vals(n).map((v, j) => j === given[i] ? v : { a: v }));
      return {
        marks: 2, answer: nums.map((n, i) => vals(n).filter((v, j) => j !== given[i]).join(' and ')).join('; '),
        guide: 'Answers are listed row by row. 2 marks for all six correct; 1 mark for four or five correct.',
        check: () => nums.every(n => { const [a, b, c] = vals(n).map(Number); return Math.abs(b * 10 - a) < 1e-9 && Math.abs(c * 100 - a) < 1e-9; }),
        body: A => `<p>Complete the table.</p>${A.table(rows, { head: ['Number', `Number ${DV} 10`, `Number ${DV} 100`] })}`,
      };
    },
  });
  add({
    id: 'Y4_NC_13.match', topics: ['Y4_NC_13'], level: 2,
    make(R) {
      const a = R.int(1, 9), b = R.intNot(1, 9, [a]);
      // [calculation, number, divisor, answer in hundredths]
      const items = [[a, 10], [a, 100], [a * 10 + b, 10], [a * 10 + b, 100]];
      const left = R.shuffle(items), right = R.shuffle(items.map(([n, by]) => n * 100 / by));
      return {
        marks: 1, answer: left.map(([n, by]) => `${n} ${DV} ${by} = ${dec(n * 100 / by)}`).join(', '), guide: 'All four lines correct.',
        check: () => new Set(right).size === 4 && left.every(([n, by]) => right.filter(q => q * by === n * 100).length === 1),
        body: A => `<p>Draw lines to match each calculation to its answer.</p>${A.match(left.map(([n, by]) => `${n} ${DV} ${by}`), right.map(q => dec(q)), left.map(([n, by], i) => [i, right.indexOf(n * 100 / by)]))}`,
      };
    },
  });

  /* =====================================================================
   * Y4_NC_14 rounding and comparing decimals
   * ===================================================================== */
  add({
    id: 'Y4_NC_14.range', topics: ['Y4_NC_14'], level: 2,
    make(R) {
      const w = R.int(3, 29), who = R.name();
      const c = R.pick([
        { text: `${who} is thinking of a number with <b>1 decimal place</b>.</p><p>Rounded to the nearest whole number, it is <b>${w}</b>.`, unit: '' },
        { text: `A parcel has a mass in kilograms with <b>1 decimal place</b>.</p><p>Rounded to the nearest whole kilogram, it is <b>${w} kg</b>.`, unit: 'kg' },
        { text: `A rope has a length in metres with <b>1 decimal place</b>.</p><p>Rounded to the nearest whole metre, it is <b>${w} m</b>.`, unit: 'm' },
      ]);
      const lo = w * 10 - 5, hi = w * 10 + 4, show = x => F.n(x / 10, 1);
      const unit = c.unit ? ' ' + c.unit : '';
      return {
        marks: 2, answer: `Smallest ${show(lo)}${unit}, largest ${show(hi)}${unit}`, guide: '1 mark for each correct number.',
        check: () => { const ok = []; for (let x = (w - 2) * 10; x <= (w + 2) * 10; x++) if (Math.floor((x + 5) / 10) === w) ok.push(x); return Math.min(...ok) === lo && Math.max(...ok) === hi; },
        body: A => `<p>${c.text}</p><p>What is the <b>smallest</b> it could be?</p>${A.box(show(lo), { unit: c.unit })}<p>What is the <b>largest</b> it could be?</p>${A.box(show(hi), { unit: c.unit })}`,
      };
    },
  });
  add({
    id: 'Y4_NC_14.race', topics: ['Y4_NC_14'], level: 2,
    make(R) {
      const w = R.int(8, 14), [t, u] = R.ints(2, 1, 8);
      const cand = [...new Set([10 * t, 10 * t + u, 10 * u, 10 * u + t, t, u].map(x => w * 100 + x).concat((w - 1) * 100 + 90 + u))];
      const times = R.sample(cand, 4);
      if (!times.some(x => x % 10 === 0)) return null;
      const who = R.names(4), show = x => x % 10 === 0 ? F.n(x / 100, 1) : F.n(x / 100, 2);
      const order = [0, 1, 2, 3].sort((a, b) => times[a] - times[b]);
      const place = R.pick([[0, 1], [0, 2], [1, 3], [0, 3]]);
      const label = ['came <b>first</b>', 'came <b>second</b>', 'came <b>third</b>', 'came <b>last</b>'];
      const word = ['First', 'Second', 'Third', 'Last'];
      return {
        marks: 1, answer: place.map(i => `${word[i]}: ${who[order[i]]}`).join(', '), guide: 'Both names needed.',
        check: () => place.every(i => times.filter(x => parseFloat(show(x)) < parseFloat(show(times[order[i]]))).length === i),
        body: A => `<p>Four children run a race. The shortest time wins.</p>${A.table(who.map((n, i) => [n, show(times[i])]), { head: ['Name', 'Time in seconds'] })}${place.map(i => `<p style="margin-top:3mm">Who ${label[i]}? ${A.blank(who[order[i]], 36)}</p>`).join('')}`,
      };
    },
  });

  /* =====================================================================
   * Y4_NC_15 fractions of amounts
   * ===================================================================== */
  add({
    id: 'Y4_NC_15.bar', topics: ['Y4_NC_15'], level: 2,
    make(R) {
      const d = R.pick([3, 4, 5, 6, 8, 10]), n = R.int(2, d - 1), k = R.int(3, 12), x = d * k, ans = n * k;
      if (F.gcd(n, d) !== 1) return null;
      const [pre, unit] = R.pick([['£', ''], ['', 'g'], ['', 'cm'], ['', 'ml']]);
      const lab = v => `${pre}${v}${unit ? ' ' + unit : ''}`;
      const W = 128, w = W / d, y = 12, H = 11, x0 = 4;
      const brace = (a, b, yy, dir) => D.pline([[a, yy + 2.5 * dir], [a, yy], [b, yy], [b, yy + 2.5 * dir]], 'thin');
      let s = brace(x0, x0 + W, 7, 1) + D.txt(x0 + W / 2, 5, lab(x), { size: 4.4, bold: true });
      for (let i = 0; i < d; i++) s += D.box(x0 + i * w, y, w, H, i < n ? 'shaded' : 'bx');
      s += brace(x0, x0 + n * w, y + H + 5, -1) + D.txt(x0 + n * w / 2, y + H + 11, '?', { size: 5, bold: true });
      const fig = D.svg(W + 8, y + H + 14, s);
      return {
        marks: 1, answer: lab(ans),
        check: () => { let sum = 0; for (let i = 0; i < n; i++) sum += x / d; return sum === ans; },
        body: A => `<p>The whole bar stands for <b>${lab(x)}</b>. It is split into equal parts.</p>${fig}<p>What does the <b>shaded</b> part of the bar stand for?</p>${A.box(ans, { pre, unit })}`,
      };
    },
  });
  add({
    id: 'Y4_NC_15.compare', topics: ['Y4_NC_15'], level: 2,
    make(R) {
      // every "n/d of x" with x = d times k, in lowest terms
      const all = [];
      for (const d of [3, 4, 5, 6, 8, 10]) for (let n = 1; n < d; n++) if (F.gcd(n, d) === 1) for (let k = 2; k <= 10; k++) all.push({ n, d, x: d * k, v: n * k });
      const same = R.chance(0.25), a = R.pick(all);
      const near = all.filter(b => (a.d !== b.d || a.n !== b.n) && a.x !== b.x && Math.max(a.n, b.n) > 1 && (same ? a.v === b.v : a.v !== b.v && Math.abs(a.v - b.v) <= 4));
      if (!near.length) return null;
      const b = R.pick(near);
      const sym = a.v < b.v ? '&lt;' : a.v > b.v ? '&gt;' : '=';
      return {
        marks: 1, answer: sym,
        check: () => { const l = a.n * a.x * b.d, r = b.n * b.x * a.d; return sym === (l < r ? '&lt;' : l > r ? '&gt;' : '='); },
        body: A => `<p>Write &lt; , &gt; or = in the box.</p>${sent(`<span>${F.frac(a.n, a.d)} of ${a.x}</span>&nbsp;&nbsp;&nbsp;${A.blank(sym, 14)}&nbsp;&nbsp;&nbsp;<span>${F.frac(b.n, b.d)} of ${b.x}</span>`)}`,
      };
    },
  });
  add({
    id: 'Y4_NC_15.counters', topics: ['Y4_NC_15'], level: 1,
    make(R) {
      const d = R.pick([3, 4, 5, 6, 8]), n = R.pick(range(2, d - 1).filter(n => F.gcd(n, d) === 1));
      const sizes = [];
      for (let r = 2; r <= 5; r++) for (let c = 4; c <= 10; c++) if (r * c % d === 0 && r !== d && c !== d && r * c / d >= 2) sizes.push([r, c]);
      const [rows, cols] = R.pick(sizes), N = rows * cols;
      const need = N / d * n, g = 9;
      const fig = A => {
        let s = '', i = 0;
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++, i++) s += `<circle cx="${5 + x * g}" cy="${5 + y * g}" r="3.4" class="${A.show && i < need ? 'ansf' : 'cnt'}"/>`;
        return D.svg(cols * g + 2, rows * g + 2, s);
      };
      return {
        marks: 1, answer: `Any ${need} counters shaded`, guide: `Any ${need} of the ${N} counters.`,
        check: () => need * d === n * N && need < N,
        body: A => `<p>Shade ${F.frac(n, d)} of these counters.</p>${fig(A)}`,
      };
    },
  });
})();
