/* Year 5 Fractions (including decimals and percentages): more question types, so every topic has at least six
 * different formats. See src/GENERATORS.md for the rules.
 * Fractions are kept as whole-number top and bottom; decimals as whole hundredths or thousandths.
 */
(function () {
  const { F, D } = RP;
  const add = RP.add;
  const M = F.minus, T = F.times, DV = F.div;

  /* ---------- helpers ---------- */
  const dec = (k, dp) => F.n(k / Math.pow(10, dp));
  const num = s => +String(s).replace(/,/g, '').replace('−', '-');
  const simp = (n, d) => { const g = F.gcd(n, d); return [n / g, d / g]; };
  // n/d as HTML: simplified, improper shown as a mixed number, whole numbers plain
  function fr(n, d) {
    [n, d] = simp(n, d);
    if (n % d === 0) return F.n(n / d);
    const w = Math.floor(n / d), r = n % d;
    return w ? F.mixed(w, r, d) : F.frac(r, d);
  }
  const same = (a, b, c, d) => a * d === b * c;
  const EQUIV = 'Accept an equivalent mixed number, improper fraction or equivalent fraction.';
  const coprime = (n, d) => F.gcd(n, d) === 1;
  const yesNo = (A, yes) => A.circle(['Yes', 'No'], yes ? 0 : 1);
  const mx = (w, n, d) => w ? F.mixed(w, n, d) : F.frac(n, d);
  const gap = '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;';
  // a centred number sentence or quotation that flows as ordinary text, so spaces are kept
  const mid = html => `<div style="text-align:center;font-size:13pt;line-height:2;margin:2mm 0">${html}</div>`;

  // a box inside a number sentence that is tall enough to write a fraction in
  const fbox = (A, x, w) => `<span class="ab in" style="min-width:${w}mm;min-height:13mm">${A.red(x)}</span>`;

  // a stacked mixed number drawn in SVG, centred on (x, y)
  function svgMixed(x, y, w, n, d, cls) {
    const o = { size: 4.6, cls: cls || '' };
    let s = '';
    const fx = w ? x + 2.8 : x;
    if (w) s += D.txt(x - 2.8, y + 1.6, w, { size: 5.4, cls: cls || '' });
    if (n) {
      s += D.txt(fx, y - 1.3, n, o) + D.line(fx - 2.4, y, fx + 2.4, y, cls ? 'ansl' : '') + D.txt(fx, y + 4.8, d, o);
    }
    return s;
  }
  // a bar of `parts` equal sections; `shaded` printed grey, `ans` shaded red on the scheme only
  function bar(A, parts, shaded, ans, width = 110, height = 9) {
    const w = width / parts;
    let s = '';
    for (let i = 0; i < parts; i++) s += D.box(1 + i * w, 1, w, height, i < shaded ? 'shaded' : (A.show && i < ans ? 'ansf' : 'bx'));
    return D.svg(width + 2, height + 2, s);
  }

  /* =============== Y5_015 non-unit fractions of amounts =============== */
  add({
    id: 'Y5_015.measures', topics: ['Y5_015'], level: 2,
    make(R) {
      const who = R.name();
      const c = R.pick([
        { f: 100, big: Q => F.pl(Q, 'metre'), unit: 'cm', dens: [4, 5, 10, 20], q: [1, 4], t: x => `A ribbon is ${x.frac} of ${x.big} long.</p><p>How long is the ribbon in <b>centimetres</b>?` },
        { f: 1000, big: Q => F.pl(Q, 'kilogram'), unit: 'g', dens: [4, 5, 8, 10], q: [1, 4], t: x => `A parcel has a mass of ${x.frac} of ${x.big}.</p><p>What is its mass in <b>grams</b>?` },
        { f: 1000, big: Q => F.pl(Q, 'litre'), unit: 'ml', dens: [4, 5, 8, 10], q: [1, 3], t: x => `${who} pours out ${x.frac} of ${x.big} of squash.</p><p>How many <b>millilitres</b> is that?` },
        { f: 1000, big: Q => F.pl(Q, 'kilometre'), unit: 'm', dens: [4, 5, 8, 10], q: [1, 5], t: x => `${who} cycles ${x.frac} of ${x.big}.</p><p>How many <b>metres</b> is that?` },
        { f: 60, big: Q => Q === 1 ? 'an hour' : F.pl(Q, 'hour'), unit: 'minutes', dens: [3, 4, 5, 6, 10, 12], q: [1, 3], t: x => `A film club lasts for ${x.frac} of ${x.big}.</p><p>How many <b>minutes</b> is that?` },
        { f: 60, big: Q => F.pl(Q, 'minute'), unit: 'seconds', dens: [3, 4, 5, 6, 10, 12], q: [2, 5], t: x => `A song lasts for ${x.frac} of ${x.big}.</p><p>How many <b>seconds</b> is that?` },
      ]);
      const d = R.pick(c.dens), n = R.int(2, d - 1), Q = R.int(c.q[0], c.q[1]), total = Q * c.f;
      if (!coprime(n, d) || total % d !== 0) return null;
      const ans = total / d * n;
      const big = c.big(Q), frac = F.frac(n, d);
      return {
        marks: 1, answer: `${F.n(ans)} ${c.unit}`,
        check: () => ans * d === n * Q * c.f && ans < total,
        body: A => `<p>${c.t({ frac, big })}</p>${A.box(ans, { unit: c.unit })}`,
      };
    },
  });
  add({
    id: 'Y5_015.table', topics: ['Y5_015'], level: 2,
    make(R) {
      const d = R.pick([3, 4, 5, 6, 8, 9]), n = R.int(2, d - 1);
      if (!coprime(n, d)) return null;
      const ks = R.ints(3, 3, 12);
      const rows = ks.map((k, i) => {
        const vals = [d * k, k, n * k];
        return vals.map((v, j) => j === i ? F.n(v) : { a: F.n(v) });
      });
      const answers = ks.map((k, i) => [d * k, k, n * k].filter((v, j) => j !== i).map(v => F.n(v)).join(' and '));
      return {
        marks: 2, answer: answers.join('; '),
        guide: 'Answers are listed row by row. 2 marks for all six correct; 1 mark for four or five correct.',
        check: () => ks.every(k => (d * k) / d === k && (d * k) * n === (n * k) * d),
        body: A => `<p>Complete the table.</p>${A.table(rows, { head: ['Number', `${F.frac(1, d)} of the number`, `${F.frac(n, d)} of the number`] })}`,
      };
    },
  });
  add({
    id: 'Y5_015.mistake', topics: ['Y5_015'], level: 2,
    make(R) {
      const who = R.name();
      const d = R.pick([3, 4, 5, 6, 8]), n = R.int(2, d - 1);
      if (!coprime(n, d)) return null;
      const kind = R.int(0, 2);
      // for the swapped method the amount must divide by both numbers
      const amt = kind === 0 ? n * d * R.int(1, n * d > 20 ? 3 : 5) : d * R.int(3, 12);
      if (amt < 12 || amt > 120) return null;
      const right = amt / d * n;
      const [work, wrong, why] = [
        [`${amt} ${DV} ${n} = ${amt / n} and then ${amt / n} ${T} ${d} = ${amt / n * d}`, amt / n * d, `${who} should divide by the denominator, ${d}, and multiply by the numerator, ${n}.`],
        [`${amt} ${DV} ${d} = ${amt / d}`, amt / d, `${who} has only found ${F.frac(1, d)}. This must be multiplied by ${n}.`],
        [`${amt} ${T} ${n} = ${amt * n}`, amt * n, `${who} multiplied by ${n} but did not divide by ${d}.`],
      ][kind];
      return {
        marks: 1, answer: F.n(right), guide: 'The mark needs both a correct explanation of the mistake and the correct answer.',
        check: () => right * d === amt * n && wrong !== right,
        body: A => `<p>${who} is finding ${F.frac(n, d)} of ${amt}. ${who} writes:</p>${mid(work)}<p>Explain the mistake.</p>${A.explain(why, 2)}${mid(`${F.frac(n, d)} of ${amt} = ${A.blank(right, 18)}`)}`,
      };
    },
  });

  /* =============== Y5_016 equivalent fractions =============== */
  add({
    id: 'Y5_016.pictures', topics: ['Y5_016'], level: 2,
    make(R) {
      const b = R.int(2, 5), a = R.int(1, b - 1);
      if (!coprime(a, b)) return null;
      const m = () => R.pick(b <= 3 ? [2, 3, 4] : [2, 3]);
      const good = [m(), m()].map(k => ({ parts: b * k, shaded: a * k, good: true }));
      const bad = [m(), m()].map(k => ({ parts: b * k, shaded: a * k + R.pick([-1, 1, 2]), good: false }));
      const figs = R.shuffle([...good, ...bad]);
      if (figs.some(f => f.shaded < 1 || f.shaded >= f.parts || (!f.good && f.shaded * b === a * f.parts))) return null;
      if (new Set(figs.map(f => f.parts + '/' + f.shaded)).size < 4) return null;
      for (const f of figs) {
        const pairs = [];
        for (let r = 2; r <= 4; r++) if (f.parts % r === 0 && f.parts / r >= 2 && f.parts / r <= 5) pairs.push([r, f.parts / r]);
        f.circle = f.parts <= 10 && (!pairs.length || R.chance(0.4));
        if (!f.circle) {
          if (!pairs.length) return null;
          [f.rows, f.cols] = R.pick(pairs);
          f.cells = R.chance(0.5) ? R.sample([...Array(f.parts).keys()], f.shaded) : [...Array(f.shaded).keys()];
        }
      }
      const L = 'ABCD';
      const rightIdx = figs.map((f, i) => f.good ? i : -1).filter(i => i >= 0);
      return {
        marks: 1, answer: rightIdx.map(i => L[i]).join(' and '), guide: 'Both correct diagrams must be ticked, and no others.',
        check: () => figs.filter(f => same(f.circle ? f.shaded : f.cells.length, f.parts, a, b)).length === 2 && rightIdx.every(i => figs[i].shaded * b === figs[i].parts * a),
        body: A => {
          const items = figs.map((f, i) => ({
            fig: `<div style="height:29mm;display:flex;align-items:center">${f.circle ? D.fractionCircle({ parts: f.parts, shaded: f.shaded, r: 13.5 }) : D.rectParts({ rows: f.rows, cols: f.cols, cell: 6, shaded: f.cells })}</div>`,
            cap: `<span class="tk">${L[i]} <span class="tb">${A.show && f.good ? '<span class="av">✓</span>' : ''}</span></span>`,
          }));
          return `<p>Tick the <b>two</b> diagrams where the shaded fraction is equivalent to ${F.frac(a, b)}.</p>${D.row(items, 5)}`;
        },
      };
    },
  });
  add({
    id: 'Y5_016.match', topics: ['Y5_016'], level: 1,
    make(R) {
      const base = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 8], [5, 8]];
      const ps = R.sample(base, 4);
      const eq = ps.map(([n, d]) => { const m = R.int(2, d <= 4 ? 6 : 4); return [n * m, d * m]; });
      const order = R.shuffle([0, 1, 2, 3]);
      if (order.every((v, i) => v === i)) return null;
      const right = order.map(i => eq[i]);
      const pairs = ps.map((p, i) => [i, order.indexOf(i)]);
      return {
        marks: 1, answer: ps.map((p, i) => `${p[0]}/${p[1]} = ${eq[i][0]}/${eq[i][1]}`).join(', '),
        guide: 'All four lines correct for the mark.',
        check: () => ps.every((p, i) => right.filter(q => same(p[0], p[1], q[0], q[1])).length === 1 && same(p[0], p[1], right[pairs[i][1]][0], right[pairs[i][1]][1])),
        body: A => `<p>Draw lines to match the equivalent fractions.</p>${A.match(ps.map(p => F.frac(...p)), right.map(p => F.frac(...p)), pairs)}`,
      };
    },
  });
  add({
    id: 'Y5_016.claim', topics: ['Y5_016'], level: 2,
    make(R) {
      const who = R.name();
      const b = R.int(3, 8), a = R.int(1, b - 1), k = R.int(2, 5);
      if (!coprime(a, b)) return null;
      const kind = R.pick(['add', 'add', 'times', 'top', 'divide']);
      let f1 = [a, b], f2, how, why;
      if (kind === 'add') {
        f2 = [a + k, b + k]; how = `I added ${k} to the numerator and to the denominator`;
        why = `No. Adding the same number changes the value. The numerator and denominator must be multiplied or divided by the same number.`;
      } else if (kind === 'times') {
        f2 = [a * k, b * k]; how = `I multiplied the numerator and the denominator by ${k}`;
        why = `Yes. Each part has been split into ${k} equal parts, so the fractions are equal.`;
      } else if (kind === 'top') {
        if (a * k >= b) return null;
        f2 = [a * k, b]; how = `I multiplied only the numerator by ${k}`;
        why = `No. The denominator must be multiplied by ${k} as well.`;
      } else {
        f1 = [a * k, b * k]; f2 = [a, b]; how = `I divided the numerator and the denominator by ${k}`;
        why = `Yes. Dividing both by ${k} gives a fraction with the same value.`;
      }
      const yes = same(...f1, ...f2);
      return {
        marks: 1, answer: yes ? 'Yes' : 'No',
        guide: `Correct choice and a correct reason needed. Accept a clear diagram.`,
        check: () => yes === (kind === 'times' || kind === 'divide') && Math.abs(f1[0] / f1[1] - f2[0] / f2[1]) < 1e-9 === yes,
        body: A => `<p>${who} says,</p>${mid(`&ldquo;${F.frac(...f1)} is equivalent to ${F.frac(...f2)}<br>because ${how}.&rdquo;`)}<p>Is ${who} correct? Circle Yes or No.</p>${yesNo(A, yes)}<p>Explain how you know.</p>${A.explain(why, 2)}`,
      };
    },
  });

  /* =============== Y5_017 decimal equivalents =============== */
  const HQF = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10]];
  add({
    id: 'Y5_017.arrows', topics: ['Y5_017'], level: 2,
    make(R) {
      const [n, d] = R.pick(HQF.filter(p => p[1] !== 10)), h1 = n * 100 / d;
      const h2 = R.int(1, 19) * 5;
      if (Math.abs(h1 - h2) < 20) return null;
      const items = R.shuffle([{ h: h1, t: F.frac(n, d) }, { h: h2, t: dec(h2, 2) }]);
      return {
        marks: 2, answer: `A at ${dec(items[0].h, 2)}, B at ${dec(items[1].h, 2)}`,
        guide: '1 mark for each arrow pointing to the correct mark on the line.',
        check: () => Math.round(num(dec(h2, 2)) * 20) * 5 === h2 && h1 * d === n * 100 && h1 % 5 === 0,
        body: A => `<p>Draw an arrow on the number line to show each of these numbers. Label the arrows <b>A</b> and <b>B</b>.</p><div class="sent c"><b>A</b>&nbsp;&nbsp;${items[0].t}${gap}${gap}<b>B</b>&nbsp;&nbsp;${items[1].t}</div>${D.numberLine({ min: 0, max: 1, minor: 0.05, major: 0.1, labels: 'ends', width: 150, marks: [{ v: items[0].h / 100, ans: true, text: 'A' }, { v: items[1].h / 100, ans: true, text: 'B' }] }, A)}`,
      };
    },
  });
  add({
    id: 'Y5_017.context', topics: ['Y5_017'], level: 3,
    make(R) {
      const [p, q] = R.names(2);
      const [n, d] = R.pick(HQF), h1 = n * 100 / d, h2 = R.int(3, 19) * 5;
      if (h1 === h2 || h2 % 100 === 0) return null;
      const total = R.chance(0.5);
      if (!total && Math.abs(h1 - h2) < 5) return null;
      const c = R.pick([
        { u: 'km', a: `${p} walks ${F.frac(n, d)} km.`, b: `${q} walks ${dec(h2, 2)} km.`, tot: 'How far do they walk altogether?', diff: w => `How much further does ${w} walk?` },
        { u: 'litres', a: `${p} drinks ${F.frac(n, d)} litre of water.`, b: `${q} drinks ${dec(h2, 2)} litres of water.`, tot: 'How much water do they drink altogether?', diff: w => `How much more water does ${w} drink?` },
        { u: 'kg', a: `${p} picks ${F.frac(n, d)} kg of berries.`, b: `${q} picks ${dec(h2, 2)} kg of berries.`, tot: 'What is the total mass of the berries?', diff: w => `How much more does ${w} pick?` },
        { u: 'm', a: `${p} uses ${F.frac(n, d)} m of string.`, b: `${q} uses ${dec(h2, 2)} m of string.`, tot: 'How much string do they use altogether?', diff: w => `How much more string does ${w} use?` },
      ]);
      const more = h1 > h2 ? p : q;
      const ans = total ? h1 + h2 : Math.abs(h1 - h2);
      return {
        marks: 2, method: true, answer: `${dec(ans, 2)} ${c.u}`,
        guide: `Award 1 mark for changing ${F.frac(n, d)} to ${dec(h1, 2)}, or for a correct method with one error.`,
        check: () => total ? ans - h2 === n * 100 / d : ans + Math.min(h1, h2) === Math.max(h1, h2),
        body: A => `<p>${c.a}</p><p>${c.b}</p><p>${total ? c.tot : c.diff(more)} Write your answer as a decimal.</p>${A.work(`${F.frac(n, d)} = ${dec(h1, 2)}; ${total ? `${dec(h1, 2)} + ${dec(h2, 2)}` : `${dec(Math.max(h1, h2), 2)} ${M} ${dec(Math.min(h1, h2), 2)}`} = ${dec(ans, 2)}`, 28)}${A.box(dec(ans, 2), { unit: c.u })}`,
      };
    },
  });
  add({
    id: 'Y5_017.true-false', topics: ['Y5_017'], level: 2,
    make(R) {
      const ps = R.sample(HQF, 4), nTrue = R.int(1, 3), flags = R.shuffle([0, 1, 2, 3].map(i => i < nTrue));
      const rows = ps.map(([n, d], i) => {
        const h = n * 100 / d;
        if (flags[i]) return { n, d, h, t: true };
        // typical wrong decimals: digits of the fraction written after the point, or the wrong size
        const wrong = [n < 10 && d < 10 ? n * 10 + d : null, d < 10 ? d * 10 : null, h >= 10 && h % 10 === 0 ? h / 10 : null, n * 10]
          .filter(w => w !== null && w > 0 && w < 100 && w !== h);
        return { n, d, h: R.pick(wrong), t: false };
      });
      if (rows.some(r => r.h === undefined)) return null;
      return {
        marks: 1, answer: rows.map(r => r.t ? 'True' : 'False').join(', '),
        guide: 'All four rows correct for the mark.',
        check: () => rows.every(r => (r.h * r.d === r.n * 100) === r.t),
        body: A => `<p>Tick <b>True</b> or <b>False</b> for each statement.</p>${A.table(rows.map(r => [`${F.frac(r.n, r.d)} = ${dec(r.h, 2)}`, r.t ? { a: '✓' } : '', r.t ? '' : { a: '✓' }]), { head: ['Statement', 'True', 'False'] })}`,
      };
    },
  });

  /* =============== add and subtract fractions with different denominators =============== */
  const FAS = 'new_d_jfakw8p7_1_mwt91rg3';
  add({
    id: FAS + '.pyramid', topics: [FAS], level: 3,
    make(R) {
      const b = R.pick([2, 3, 4, 5]), d = b * R.pick(b <= 3 ? [2, 3, 4] : [2]);
      // the bottom row, in d-ths; at least one with the small denominator
      const small = R.int(1, b - 1) * (d / b);
      const others = [R.int(1, d - 1), R.int(1, d - 1)];
      if (others.some(x => F.gcd(x, d) !== 1)) return null;
      const low = R.shuffle([small, ...others]);
      const mid = [low[0] + low[1], low[1] + low[2]], top = mid[0] + mid[1];
      const brick = c => `<span style="display:inline-flex;align-items:center;justify-content:center;width:32mm;height:15mm;border:.45mm solid #000;margin-left:-.45mm;font-size:13pt">${c}</span>`;
      const rowH = cs => `<div style="display:flex;justify-content:center;margin-top:-.45mm;padding-left:.45mm">${cs.map(brick).join('')}</div>`;
      return {
        marks: 2, answer: `Middle row: ${fr(mid[0], d)} and ${fr(mid[1], d)}. Top: ${fr(top, d)}`,
        guide: `${EQUIV} 2 marks for all three; 1 mark for two correct, or a correct top box from one wrong middle box.`,
        check: () => top === low[0] + 2 * low[1] + low[2] && mid[0] - low[0] === low[1] && mid[1] - low[2] === low[1],
        body: A => `<p>Each number is the sum of the two numbers below it. Write the missing numbers.</p><div style="margin:3mm 0 1mm">${rowH([A.red(fr(top, d))])}${rowH(mid.map(x => A.red(fr(x, d))))}${rowH(low.map(x => fr(x, d)))}</div>`,
      };
    },
  });
  add({
    id: FAS + '.mistake', topics: [FAS], level: 2,
    make(R) {
      const who = R.name();
      const b = R.int(2, 5), m = R.int(2, b <= 3 ? 4 : 2), d = b * m;
      const a = R.int(1, b - 1), c = R.int(1, d - 1);
      if (!coprime(a, b) || !coprime(c, d)) return null;
      const plus = R.chance(0.6);
      if (!plus && a * m <= c) return null;
      const right = plus ? a * m + c : a * m - c;
      const wn = plus ? a + c : a - c, wd = plus ? b + d : d - b;
      if (wn <= 0 || same(wn, wd, right, d)) return null;
      const op = plus ? '+' : M;
      return {
        marks: 1, answer: fr(right, d),
        guide: `${EQUIV} The mark needs a correct explanation and the correct answer.`,
        check: () => same(right, d, plus ? a * d + c * b : a * d - c * b, b * d),
        body: A => `<p>${who} writes:</p>${mid(`${F.frac(a, b)} ${op} ${F.frac(c, d)} = ${F.frac(wn, wd)}`)}<p>Explain why ${who} is wrong.</p>${A.explain(`The denominators must not be ${plus ? 'added' : 'subtracted'}. First change ${F.frac(a, b)} to ${F.frac(a * m, d)}.`, 2)}<p style="margin-top:4mm">Write the correct answer.</p>${A.box(fr(right, d), { w: 24 })}`,
      };
    },
  });

  /* =============== add mixed numbers =============== */
  const MA = 'new_d_jfakw8p7_2_mwt92zzm';
  function twoMixed(R, dens, mults) {
    const d1 = R.pick(dens), m = R.pick(mults || [1, 2]), D2 = d1 * m;
    if (D2 > 12) return null;
    const n1 = R.int(1, d1 - 1), n2 = R.int(1, D2 - 1);
    if (!coprime(n1, d1) || !coprime(n2, D2)) return null;
    const w1 = R.int(1, 4), w2 = R.int(1, 3);
    return { w1, n1, d1, w2, n2, D: D2, m, top1: (w1 * d1 + n1) * m, top2: w2 * D2 + n2, f: n1 * m + n2 };
  }
  add({
    id: MA + '.picture', topics: [MA], level: 2,
    make(R) {
      const d1 = R.pick([2, 3, 4, 5]), D2 = d1 * 2, n1 = R.int(1, d1 - 1), n2 = R.int(1, D2 - 1);
      if (!coprime(n1, d1) || !coprime(n2, D2)) return null;
      const w1 = R.int(1, 2), w2 = R.int(1, 2);
      const top = (w1 * d1 + n1) * 2 + w2 * D2 + n2;
      const x = F.mixed(w1, n1, d1), y = F.mixed(w2, n2, D2);
      const line = (lab, w, n, d) => `<div style="display:flex;align-items:center;justify-content:flex-start;gap:3mm;margin:1mm 0 1mm 8mm"><b style="width:6mm">${lab}</b>${[...Array(w)].map(() => D.fractionBar({ parts: d, shaded: d, width: 38, height: 8 })).join('')}${D.fractionBar({ parts: d, shaded: n, width: 38, height: 8 })}</div>`;
      return {
        marks: 2, answer: `${x} + ${y} = ${fr(top, D2)}`,
        guide: `${EQUIV} Award 1 mark for both of the mixed numbers in the pictures written correctly.`,
        check: () => same(top, D2, (w1 + w2) * D2 + n1 * 2 + n2, D2) && same(top, D2, (w1 * d1 + n1) * D2 + (w2 * D2 + n2) * d1, d1 * D2),
        body: A => `<p>Each whole bar is worth 1. <b>A</b> and <b>B</b> each show a mixed number.</p>${line('A', w1, n1, d1)}${line('B', w2, n2, D2)}<p>Write the two mixed numbers and their total.</p>${mid(`${fbox(A, x, 22)} + ${fbox(A, y, 22)} = ${fbox(A, fr(top, D2), 22)}`)}`,
      };
    },
  });
  add({
    id: MA + '.pair', topics: [MA], level: 2,
    make(R) {
      const d = R.pick([4, 6, 8, 10]);
      // four mixed numbers counted in d-ths
      const vals = [];
      for (let k = 0; k < 40 && vals.length < 4; k++) {
        const v = R.int(d + 1, 4 * d - 1);
        if (v % d && !vals.includes(v)) vals.push(v);
      }
      if (vals.length < 4) return null;
      const [i, j] = R.sample([0, 1, 2, 3], 2).sort((p, q) => p - q), target = vals[i] + vals[j];
      const pairs = [];
      for (let p = 0; p < 4; p++) for (let q = p + 1; q < 4; q++) if (vals[p] + vals[q] === target) pairs.push([p, q]);
      if (pairs.length !== 1) return null;
      // at least one other pair must come close, so that guessing from the whole numbers is not enough
      let near = false;
      for (let p = 0; p < 4; p++) for (let q = p + 1; q < 4; q++) { const s = vals[p] + vals[q]; if (s !== target && Math.abs(s - target) < d) near = true; }
      if (!near) return null;
      // all four are shown in simplest form, with more than one denominator
      if (new Set(vals.map(v => simp(v % d, d)[1])).size < 2) return null;
      return {
        marks: 1, answer: `${fr(vals[i], d)} and ${fr(vals[j], d)}`, guide: 'Both needed, and no others.',
        check: () => vals[pairs[0][0]] + vals[pairs[0][1]] === target && pairs[0][0] === i && pairs[0][1] === j,
        body: A => `<p>Circle the <b>two</b> mixed numbers that add together to make <b>${fr(target, d)}</b></p>${A.circle(vals.map(v => fr(v, d)), [i, j])}`,
      };
    },
  });
  add({
    id: MA + '.estimate', topics: [MA], level: 2,
    make(R) {
      const who = R.name();
      const q = twoMixed(R, [3, 4, 5, 6], [2]); if (!q) return null;
      if (q.f === q.D) return null;
      const N = q.w1 + q.w2 + 1, more = R.chance(0.5);
      const over = q.f > q.D, yes = more ? over : !over;
      const x = F.mixed(q.w1, q.n1, q.d1), y = F.mixed(q.w2, q.n2, q.D);
      return {
        marks: 1, answer: yes ? 'Yes' : 'No',
        guide: `Correct choice and a correct reason needed, for example the two fractions make ${fr(q.f, q.D)}, which is ${over ? 'more' : 'less'} than 1.`,
        check: () => ((q.top1 + q.top2 > N * q.D) === over) && yes === (more ? q.top1 + q.top2 > N * q.D : q.top1 + q.top2 < N * q.D),
        body: A => `<p>${who} says,</p>${mid(`&ldquo;${x} + ${y} is ${more ? 'greater' : 'less'} than ${N}.&rdquo;`)}<p>Is ${who} correct? Circle Yes or No.</p>${yesNo(A, yes)}<p>Explain how you know.</p>${A.explain(`${q.w1} + ${q.w2} = ${q.w1 + q.w2}, and ${F.frac(q.n1, q.d1)} + ${F.frac(q.n2, q.D)} = ${F.frac(q.f, q.D)}, which is ${over ? 'more' : 'less'} than 1.`, 3)}`,
      };
    },
  });

  /* =============== subtract mixed numbers =============== */
  const MS = 'new_d_n8bvzswy_5_mwtc8jz9';
  add({
    id: MS + '.number-line', topics: [MS], level: 2,
    make(R) {
      const d = R.pick([3, 4, 5, 6, 8]), start = R.int(1, 6);
      const a = R.int(1, 2 * d - 1), b = R.int(a + d - 1, 3 * d - 1);   // positions in d-ths from the start
      if (a % d === 0 || b % d === 0 || b - a < d || (b - a) % d === 0) return null;
      const diff = b - a, va = start * d + a, vb = start * d + b;
      return {
        marks: 1, answer: fr(diff, d), guide: EQUIV,
        check: () => same(va + diff, d, vb, d) && vb <= (start + 3) * d,
        body: A => `<p>What is the difference between the numbers shown by arrows <b>A</b> and <b>B</b>?</p>${D.numberLine({ min: start, max: start + 3, minor: 1 / d, major: 1, width: 150, marks: [{ v: va / d, text: 'A' }, { v: vb / d, text: 'B' }] }, A)}${A.box(fr(diff, d), { w: 24 })}`,
      };
    },
  });
  add({
    id: MS + '.bar-model', topics: [MS], level: 2,
    make(R) {
      const d1 = R.pick([2, 3, 4, 5, 6]), m = R.pick([2, 2, 3]), d = d1 * m;
      if (d > 12) return null;
      const n1 = R.int(1, d1 - 1), n2 = R.int(1, d - 1);
      if (!coprime(n1, d1) || !coprime(n2, d)) return null;
      const W = R.int(3, 7), P = R.int(1, W - 2);
      // either the whole or the known part has the smaller denominator
      const swap = R.chance(0.5);
      const whole = swap ? { w: W, n: n2, d } : { w: W, n: n1, d: d1 };
      const part = swap ? { w: P, n: n1, d: d1 } : { w: P, n: n2, d };
      const wt = (whole.w * whole.d + whole.n) * (d / whole.d), pt = (part.w * part.d + part.n) * (d / part.d);
      const miss = wt - pt;
      if (miss <= d / 2 || miss % d === 0) return null;
      const [mn, md] = simp(miss % d, d), mw = Math.floor(miss / d);
      const first = R.chance(0.5);
      const WD = 130, H = 15, share = Math.min(0.7, Math.max(0.3, pt / wt)), pw = WD * share;
      return {
        marks: 1, answer: fr(miss, d), guide: EQUIV,
        check: () => same(pt + miss, d, whole.w * whole.d + whole.n, whole.d),
        body: A => {
          const kx = first ? 1 : 1 + WD - pw, ux = first ? 1 + pw : 1, uw = WD - pw, uc = ux + uw / 2;
          let s = D.box(1, 1, WD, H) + svgMixed(1 + WD / 2, 8.5, whole.w, whole.n, whole.d);
          s += D.box(kx, 1 + H, pw, H) + svgMixed(kx + pw / 2, 8.5 + H, part.w, part.n, part.d);
          s += D.box(ux, 1 + H, uw, H);
          s += A.show ? svgMixed(uc, 8.5 + H, mw || '', mn, md, 'ans') : D.txt(uc, H + 10.5, '?', { size: 6, bold: true });
          return `<p>The bar model shows a number split into two parts.</p>${D.svg(WD + 2, 2 * H + 2, s)}<p>Write the missing part.</p>${A.box(fr(miss, d), { w: 24 })}`;
        },
      };
    },
  });
  add({
    id: MS + '.mistake', topics: [MS], level: 2,
    make(R) {
      const who = R.name();
      const d = R.pick([4, 5, 6, 7, 8, 9]), n1 = R.int(1, d - 2), n2 = R.int(n1 + 1, d - 1);
      const w2 = R.int(1, 3), w1 = w2 + R.int(2, 4);
      if (!coprime(n1, d) || !coprime(n2, d)) return null;
      const diff = (w1 * d + n1) - (w2 * d + n2), wrong = (w1 - w2) * d + (n2 - n1);
      return {
        marks: 1, answer: fr(diff, d),
        guide: `${EQUIV} The mark needs a correct explanation and the correct answer.`,
        check: () => diff + w2 * d + n2 === w1 * d + n1 && wrong !== diff,
        body: A => `<p>${who} works out ${F.mixed(w1, n1, d)} ${M} ${F.mixed(w2, n2, d)} like this:</p>${mid(`${w1} ${M} ${w2} = ${w1 - w2}${gap}${F.frac(n2, d)} ${M} ${F.frac(n1, d)} = ${F.frac(n2 - n1, d)}${gap}Answer: ${F.mixed(w1 - w2, n2 - n1, d)}`)}<p>Explain the mistake.</p>${A.explain(`${who} swapped the fractions round. It should be ${F.frac(n1, d)} ${M} ${F.frac(n2, d)}, so one whole must be exchanged.`, 2)}<p style="margin-top:4mm">Write the correct answer.</p>${A.box(fr(diff, d), { w: 24 })}`,
      };
    },
  });

  /* =============== Y5_NC_10 compare and order fractions =============== */
  add({
    id: 'Y5_NC_10.tick-greater', topics: ['Y5_NC_10'], level: 2,
    make(R) {
      const [a, b] = R.pick([[1, 2], [1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]);
      const greater = R.chance(0.6);
      const opts = [];
      for (let k = 0; k < 60 && opts.length < 5; k++) {
        const d = b * R.int(2, b === 2 ? 8 : 5), n = Math.max(1, Math.min(d - 1, Math.round(a * d / b) + R.int(-3, 3)));
        if (!opts.some(o => same(o[0], o[1], n, d))) opts.push([n, d]);
      }
      if (opts.length < 5) return null;
      const fits = ([n, d]) => greater ? n * b > a * d : n * b < a * d;
      const right = opts.map((o, i) => fits(o) ? i : -1).filter(i => i >= 0);
      if (right.length < 2 || right.length > 3) return null;
      return {
        marks: 1, answer: right.map(i => `${opts[i][0]}/${opts[i][1]}`).join(', '),
        guide: 'All the correct fractions ticked, and no others.',
        check: () => opts.every((o, i) => (greater ? o[0] / o[1] > a / b + 1e-9 : o[0] / o[1] < a / b - 1e-9) === right.includes(i)),
        body: A => `<p>Tick <b>all</b> the fractions that are <b>${greater ? 'greater' : 'less'}</b> than ${F.frac(a, b)}.</p>${A.tick(opts.map(o => F.frac(...o)), right)}`,
      };
    },
  });
  add({
    id: 'Y5_NC_10.who-more', topics: ['Y5_NC_10'], level: 2,
    make(R) {
      const [p, q] = R.names(2);
      const b = R.int(2, 6), m = R.int(2, 4), d = b * m, a = R.int(1, b - 1);
      const c = a * m + R.pick([-1, 1, -2, 2]);
      if (!coprime(a, b) || c < 1 || c >= d) return null;
      const fracs = R.shuffle([[a, b], [c, d]]);
      const pBig = fracs[0][0] * fracs[1][1] > fracs[1][0] * fracs[0][1];
      const cx = R.pick([
        { s: 'Two bottles are the same size.', v: (w, f) => `${w} drinks ${f} of one bottle.`, q: 'Who drinks <b>more</b>?', less: 'Who drinks <b>less</b>?' },
        { s: 'Two children are reading copies of the same book.', v: (w, f) => `${w} has read ${f} of the book.`, q: 'Who has read <b>more</b>?', less: 'Who has read <b>less</b>?' },
        { s: 'Two children run in the same race.', v: (w, f) => `${w} has run ${f} of the race.`, q: 'Who has run <b>further</b>?', less: 'Who has run the <b>shorter</b> distance?' },
        { s: 'Two pizzas are the same size.', v: (w, f) => `${w} eats ${f} of one pizza.`, q: 'Who eats <b>more</b>?', less: 'Who eats <b>less</b>?' },
        { s: 'Two fences are the same length.', v: (w, f) => `${w} has painted ${f} of one fence.`, q: 'Who has painted <b>more</b>?', less: 'Who has painted <b>less</b>?' },
      ]);
      const askMore = R.chance(0.65);
      const win = (pBig === askMore) ? p : q;
      const eq = `${F.frac(a, b)} = ${F.frac(a * m, d)}`;
      return {
        marks: 1, answer: win,
        guide: `Correct name and a correct reason needed, for example ${a}/${b} = ${a * m}/${d}, compared with ${c}/${d}.`,
        check: () => {
          const x = fracs[0][0] / fracs[0][1], y = fracs[1][0] / fracs[1][1];
          return x !== y && win === ((askMore ? x > y : x < y) ? p : q);
        },
        body: A => `<p>${cx.s}</p><p>${cx.v(p, F.frac(...fracs[0]))}</p><p>${cx.v(q, F.frac(...fracs[1]))}</p><p>${askMore ? cx.q : cx.less} Explain how you know.</p>${A.explain(`${win}. ${eq}, and ${F.frac(a * m, d)} is ${a * m > c ? 'greater' : 'less'} than ${F.frac(c, d)}.`, 3)}`,
      };
    },
  });
  add({
    id: 'Y5_NC_10.shade', topics: ['Y5_NC_10'], level: 2,
    make(R) {
      const b = R.int(3, 6), m = R.int(2, 3), d = b * m, a = R.int(1, b - 1);
      const c = a * m + R.pick([-1, 1, -2, 2]);
      if (!coprime(a, b) || c < 1 || c >= d || !coprime(c, d)) return null;
      const fs = R.shuffle([[a, b], [c, d]]);
      const big = R.chance(0.6);
      const first = fs[0][0] / fs[0][1] > fs[1][0] / fs[1][1];
      const idx = first === big ? 0 : 1;
      return {
        marks: 2, answer: `${F.pl(fs[0][0], 'part')} and ${F.pl(fs[1][0], 'part')} shaded; ${fs[idx][0]}/${fs[idx][1]} circled`,
        guide: `1 mark for both bars shaded correctly (any parts). 1 mark for circling the ${big ? 'greater' : 'smaller'} fraction.`,
        check: () => {
          const x = fs[idx], y = fs[1 - idx];
          return big ? x[0] * y[1] > y[0] * x[1] : x[0] * y[1] < y[0] * x[1];
        },
        body: A => `<p>Shade each bar to show the fraction next to it.</p>${fs.map(f => `<div style="display:flex;align-items:center;justify-content:center;gap:5mm;margin:2.5mm 0"><span style="font-size:13pt;width:10mm;text-align:center">${F.frac(...f)}</span>${bar(A, f[1], 0, f[0])}</div>`).join('')}<p>Now circle the <b>${big ? 'greater' : 'smaller'}</b> fraction.</p>${A.circle(fs.map(f => F.frac(...f)), idx)}`,
      };
    },
  });

  /* =============== Y5_NC_11 multiply fractions and mixed numbers by whole numbers =============== */
  add({
    id: 'Y5_NC_11.picture', topics: ['Y5_NC_11'], level: 1,
    make(R) {
      const d = R.pick([3, 4, 5, 6, 8]), n = R.int(2, d - 1), k = R.int(2, 5);
      if (!coprime(n, d) || n * k <= d || (n * k) % d === 0) return null;
      const top = n * k;
      return {
        marks: 1, answer: `${n}/${d} ${T} ${k} = ${fr(top, d)}`,
        guide: `${EQUIV} Accept the fraction and the whole number in either order. All three boxes needed.`,
        check: () => { let s = 0; for (let i = 0; i < k; i++) s += n; return s === top && top > d; },
        body: A => `<p>Each bar is one whole.</p>${[...Array(k)].map(() => D.fractionBar({ parts: d, shaded: n, width: 80, height: 7 })).join('')}<p>Complete the multiplication shown by the shaded parts. Write the answer as a mixed number.</p>${mid(`${fbox(A, F.frac(n, d), 18)} ${T} ${fbox(A, k, 16)} = ${fbox(A, fr(top, d), 22)}`)}`,
      };
    },
  });
  add({
    id: 'Y5_NC_11.mistake', topics: ['Y5_NC_11'], level: 2,
    make(R) {
      const who = R.name();
      const mixed = R.chance(0.5);
      const d = R.pick([3, 4, 5, 7, 8, 9]), n = R.int(1, d - 1), k = R.int(2, 6), w = mixed ? R.int(1, 4) : 0;
      if (!coprime(n, d)) return null;
      const top = (w * d + n) * k;
      const q = mx(w, n, d);
      const wrong = mixed ? F.mixed(w * k, n, d) : F.frac(n * k, d * k);
      const why = mixed ? `${who} only multiplied the whole number. The ${F.frac(n, d)} must be multiplied by ${k} too.`
        : `${who} multiplied the denominator as well. Only the numerator is multiplied by ${k}.`;
      return {
        marks: 1, answer: fr(top, d),
        guide: `${EQUIV} The mark needs a correct explanation and the correct answer.`,
        check: () => same(top, d, w * d * k + n * k, d) && !same(top, d, mixed ? w * k * d + n : n * k, mixed ? d : d * k),
        body: A => `<p>${who} writes:</p>${mid(`${q} ${T} ${k} = ${wrong}`)}<p>Explain why ${who} is wrong.</p>${A.explain(why, 2)}<p style="margin-top:4mm">Write the correct answer.</p>${A.box(fr(top, d), { w: 24 })}`,
      };
    },
  });
  add({
    id: 'Y5_NC_11.left-over', topics: ['Y5_NC_11'], level: 3,
    make(R) {
      const who = R.name();
      const d = R.pick([2, 3, 4, 5, 8]), n = R.int(1, d - 1), w = R.int(1, 2), k = R.int(3, 6);
      if (!coprime(n, d)) return null;
      const used = (w * d + n) * k, have = Math.floor(used / d) + R.int(1, 3), left = have * d - used;
      if (left <= 0 || used % d === 0) return null;
      const each = F.mixed(w, n, d);
      const c = R.pick([
        { u: 'kg', t: `A baker has ${have} kg of flour. Each batch of bread uses ${each} kg of flour. The baker makes ${k} batches.`, q: 'How much flour is left?' },
        { u: 'm', t: `${who} has ${have} m of fabric. Each costume uses ${each} m. ${who} makes ${k} costumes.`, q: 'How much fabric is left?' },
        { u: 'litres', t: `A painter has ${have} litres of paint. Each room needs ${each} litres. The painter paints ${k} rooms.`, q: 'How much paint is left?' },
        { u: 'litres', t: `A café has ${have} litres of milk. It uses ${each} litres each day for ${k} days.`, q: 'How much milk is left?' },
      ]);
      return {
        marks: 2, method: true, answer: `${fr(left, d)} ${c.u}`,
        guide: `${EQUIV} Award 1 mark for ${each} ${T} ${k} = ${fr(used, d)}, or a correct method with one error.`,
        check: () => same(left + w * k * d + n * k, d, have, 1),
        body: A => `<p>${c.t}</p><p>${c.q}</p>${A.work(`${each} ${T} ${k} = ${fr(used, d)}; ${have} ${M} ${fr(used, d)} = ${fr(left, d)}`, 30)}${A.box(fr(left, d), { unit: c.u, w: 24 })}`,
      };
    },
  });

  /* =============== Y5_NC_12 decimals as fractions, including thousandths =============== */
  add({
    id: 'Y5_NC_12.number-line', topics: ['Y5_NC_12'], level: 2,
    make(R) {
      const thou = R.chance(0.65), den = thou ? 1000 : 100;
      const lo = thou ? R.int(2, 98) : R.int(1, 9);   // hundredths or tenths at the left end
      const step = R.intNot(1, 9, [5]);
      const k = lo * 10 + step;
      const dp = thou ? 3 : 2;
      return {
        marks: 2, answer: `${dec(k, dp)} and ${k}/${F.n(den)}`,
        guide: '1 mark for the decimal, 1 mark for the fraction. Accept an equivalent fraction.',
        check: () => Math.round(num(dec(k, dp)) * den) === k && k > lo * 10 && k < (lo + 1) * 10,
        body: A => `<p>Write the number shown by arrow <b>A</b> as a decimal and as a fraction.</p>${D.numberLine({ min: lo * 10 / den, max: (lo + 1) * 10 / den, minor: 1 / den, major: 5 / den, labels: 'ends', width: 140, marks: [{ v: k / den, text: 'A' }] }, A)}<div class="sent c">Decimal ${A.blank(dec(k, dp), 24)}${gap}${gap}Fraction ${fbox(A, F.frac(k, F.n(den)), 22)}</div>`,
      };
    },
  });
  add({
    id: 'Y5_NC_12.match', topics: ['Y5_NC_12'], level: 1,
    make(R) {
      const a = R.int(1, 9), b = R.intNot(1, 9, [a]);
      // each item in thousandths with the denominator it is written over
      const pool = [[a * 100, 10], [a * 10, 100], [a, 1000], [a * 100 + b, 1000], [a * 100 + b * 10, 100], [a * 10 + b, 1000]];
      const ps = R.sample(pool, 4);
      if (new Set(ps.map(p => p[0])).size < 4) return null;
      const fracs = ps.map(([v, den]) => [v / (1000 / den), den]);
      const order = R.shuffle([0, 1, 2, 3]);
      if (order.every((v, i) => v === i)) return null;
      const decs = order.map(i => dec(ps[i][0], 3));
      const pairs = ps.map((p, i) => [i, order.indexOf(i)]);
      return {
        marks: 1, answer: ps.map((p, i) => `${fracs[i][0]}/${F.n(fracs[i][1])} = ${dec(p[0], 3)}`).join(', '),
        guide: 'All four lines correct for the mark.',
        check: () => pairs.every(([l, r]) => Math.round(num(decs[r]) * fracs[l][1] * 1000) === fracs[l][0] * 1000),
        body: A => `<p>Draw lines to match each fraction to the equal decimal.</p>${A.match(fracs.map(f => F.frac(f[0], F.n(f[1]))), decs, pairs)}`,
      };
    },
  });
  add({
    id: 'Y5_NC_12.who-correct', topics: ['Y5_NC_12'], level: 2,
    make(R) {
      const [p, q] = R.names(2);
      const dp = R.pick([2, 3, 3]), k = R.pick([R.int(11, 99), R.int(1, 9)]);
      if (k % 10 === 0) return null;
      const den = Math.pow(10, dp);
      const otherDen = R.pick([10, 100, 1000].filter(x => x !== den && !(x < k)));
      if (!otherDen) return null;
      const pRight = R.chance(0.5), dp1 = pRight ? den : otherDen, dp2 = pRight ? otherDen : den;
      const win = pRight ? p : q;
      const last = dp === 2 ? 'hundredths' : 'thousandths';
      return {
        marks: 1, answer: win,
        guide: `Correct name and a reason using place value, for example the last digit of ${dec(k, dp)} is in the ${last} column.`,
        check: () => Math.round(num(dec(k, dp)) * (win === p ? dp1 : dp2)) === k && Math.abs(num(dec(k, dp)) - k / (win === p ? dp2 : dp1)) > 1e-9,
        body: A => `<p>${p} says, &ldquo;${dec(k, dp)} is equal to ${F.frac(k, F.n(dp1))}.&rdquo;</p><p>${q} says, &ldquo;${dec(k, dp)} is equal to ${F.frac(k, F.n(dp2))}.&rdquo;</p><p>Who is correct? Explain how you know.</p>${A.explain(`${win}. ${dec(k, dp)} has ${dp} decimal places, so it is ${F.n(k)} ${last}.`, 3)}`,
      };
    },
  });

  /* =============== Y5_NC_13 numbers with up to 3 decimal places =============== */
  add({
    id: 'Y5_NC_13.digit-cards', topics: ['Y5_NC_13'], level: 3,
    make(R) {
      const ds = R.ints(4, 1, 9), target = R.int(2, 8);
      const all = [];
      ds.forEach((a, i) => ds.forEach((b, j) => ds.forEach((c, k) => ds.forEach((e, l) => {
        if (new Set([i, j, k, l]).size === 4) all.push(a * 1000 + b * 100 + c * 10 + e);
      }))));
      const dist = v => Math.abs(v - target * 1000);
      const sorted = all.slice().sort((x, y) => dist(x) - dist(y));
      if (dist(sorted[0]) === dist(sorted[1]) || dist(sorted[0]) > 900) return null;
      const near = sorted[0];
      const big = R.chance(0.5);
      const ext = big ? Math.max(...all) : Math.min(...all);
      if (ext === near) return null;
      const cards = `<div style="display:flex;justify-content:center;gap:5mm;margin:2mm 0 3mm">${ds.map(x => `<span style="display:inline-flex;align-items:center;justify-content:center;width:11mm;height:14mm;border:.45mm solid #000;border-radius:1.5mm;font-size:16pt;font-weight:bold">${x}</span>`).join('')}</div>`;
      const hole = '<span style="display:inline-block;width:7mm;height:8.5mm;border:.4mm solid #000;vertical-align:middle;margin:0 .6mm"></span>';
      return {
        marks: 2, answer: `a ${dec(ext, 3)}; b ${dec(near, 3)}`, guide: '1 mark for each part.',
        check: () => {
          const used = v => String(v).split('').sort().join('') === ds.slice().sort().join('');
          return used(near) && used(ext) && all.every(v => v === near || dist(v) > dist(near)) && all.every(v => big ? v <= ext : v >= ext);
        },
        body: A => `<p>Here are four digit cards.</p>${cards}<p>Use each card once to make a number like this:&nbsp; ${hole}<b>.</b>${hole}${hole}${hole}</p>${A.part('a', `Make the <b>${big ? 'largest' : 'smallest'}</b> possible number.${A.box(dec(ext, 3))}`)}${A.part('b', `Make the number that is <b>closest to ${target}</b>.${A.box(dec(near, 3))}`)}`,
      };
    },
  });
  add({
    id: 'Y5_NC_13.results', topics: ['Y5_NC_13'], level: 2,
    make(R) {
      const names = R.names(4);
      const c = R.pick([
        { t: 'The table shows the times of four runners in a race.', head: 'Time (seconds)', w: [12, 18], low: true, first: 'Who was the <b>fastest</b>?', other: ['second', 'third'], q: o => `Who finished <b>${o}</b>?` },
        { t: 'The table shows how far four children jumped.', head: 'Distance (metres)', w: [1, 3], low: false, first: 'Who jumped the <b>furthest</b>?', other: ['second furthest', 'third furthest'], q: o => `Whose jump was the <b>${o}</b>?` },
        { t: 'The table shows how far four children threw a beanbag.', head: 'Distance (metres)', w: [4, 9], low: false, first: 'Who threw the <b>furthest</b>?', other: ['second furthest', 'third furthest'], q: o => `Whose throw was the <b>${o}</b>?` },
        { t: 'The table shows the times of four swimmers.', head: 'Time (seconds)', w: [25, 40], low: true, first: 'Who was the <b>fastest</b>?', other: ['second', 'third'], q: o => `Who finished <b>${o}</b>?` },
      ]);
      const w = R.int(...c.w), a = R.int(1, 8), b = R.int(a + 1, 9);
      const cand = [a * 100, a * 100 + b * 10, a * 100 + b, a * 10 + b, b * 100, b * 100 + a, a * 100 + a * 10, b * 10 + a].map(x => w * 1000 + x);
      const vals = R.sample([...new Set(cand)], 4);
      if (vals.length < 4) return null;
      const order = [0, 1, 2, 3].sort((i, j) => c.low ? vals[i] - vals[j] : vals[j] - vals[i]);
      const pos = R.int(1, 2);
      const win = names[order[0]], second = names[order[pos]];
      return {
        marks: 2, answer: `${win}; ${second}`, guide: '1 mark for each correct name.',
        check: () => {
          const beats = i => vals.filter(v => c.low ? v < vals[i] : v > vals[i]).length;
          return beats(names.indexOf(win)) === 0 && beats(names.indexOf(second)) === pos;
        },
        body: A => `<p>${c.t}</p>${A.table(names.map((nm, i) => [nm, dec(vals[i], 3)]), { head: ['Name', c.head] })}<p>${c.first}</p>${A.line(win, 50)}<p>${c.q(c.other[pos - 1])}</p>${A.line(second, 50)}`,
      };
    },
  });

  /* =============== Y5_NC_14 per cent =============== */
  add({
    id: 'Y5_NC_14.shade-more', topics: ['Y5_NC_14'], level: 2,
    make(R) {
      const have = R.int(12, 45), more = R.int(7, 38), want = have + more;
      if (have % 10 === 0 || want % 10 === 0 || want > 85) return null;
      const style = R.int(0, 2);
      const wantT = [`<b>${want}%</b> of the grid`, `<b>${dec(want, 2)}</b> of the grid`, `<b>${F.frac(want, 100)}</b> of the grid`][style];
      const pc = style === 0;
      return {
        marks: 1, answer: `${more} more squares shaded`, guide: `Accept any ${more} extra squares shaded.`,
        check: () => 100 - have - more === 100 - want && Math.round(num(dec(want, 2)) * 100) - have === more,
        body: A => {
          const c = 4.8;
          let s = '';
          for (let i = 0; i < 100; i++) s += D.box(1 + (i % 10) * c, 1 + Math.floor(i / 10) * c, c, c, i < have ? 'shaded' : (A.show && i < want ? 'ansf' : 'bx'));
          return `<p>This grid has 100 squares. ${pc ? `${have}% of it is` : `Some squares are`} already shaded.</p>${D.svg(10 * c + 2, 10 * c + 2, s)}<p>Shade <b>more</b> squares so that ${wantT} is shaded altogether.</p>`;
        },
      };
    },
  });
  add({
    id: 'Y5_NC_14.claim', topics: ['Y5_NC_14'], level: 2,
    make(R) {
      const who = R.name();
      const yes = R.chance(0.4), form = R.pick(['dec', 'frac']);
      const t = R.int(1, 9);
      const single = R.chance(0.5);
      let h, claimed;
      // the number is h hundredths; the claim says it is `claimed` per cent
      if (yes) { h = single ? t : t * 10; claimed = h; } else if (single) { h = t; claimed = t * 10; } else { h = t * 10; claimed = t; }
      const shown = form === 'dec' ? dec(h, 2) : (h % 10 === 0 && R.chance(0.5) ? F.frac(h / 10, 10) : F.frac(h, 100));
      const reverse = R.chance(0.5);
      const claim = reverse ? `${claimed}% is the same as ${shown}` : `${shown} is the same as ${claimed}%`;
      return {
        marks: 1, answer: yes ? 'Yes' : 'No',
        guide: `Correct choice and a reason using hundredths, for example ${dec(h, 2)} is ${h} out of 100, which is ${h}%.`,
        check: () => (Math.round(num(dec(h, 2)) * 100) === claimed) === yes,
        body: A => `<p>${who} says,</p>${mid(`&ldquo;${claim}.&rdquo;`)}<p>Is ${who} correct? Circle Yes or No.</p>${yesNo(A, yes)}<p>Explain how you know.</p>${A.explain(`${yes ? 'Yes' : 'No'}. Per cent means out of 100. The number is ${F.frac(h, 100)}, which is ${h}%${yes ? '' : `, not ${claimed}%`}.`, 3)}`,
      };
    },
  });
  add({
    id: 'Y5_NC_14.order', topics: ['Y5_NC_14'], level: 2,
    make(R) {
      const a = R.int(1, 9), b = R.intNot(1, 9, [a]);
      const vals = R.sample([a, a * 10, a * 10 + b, b * 10 + a, b, b * 10], 4);
      const kinds = R.shuffle(['pc', 'dec', 'frac', R.pick(['pc', 'dec'])]);
      const items = vals.map((v, i) => ({ v, k: kinds[i], t: kinds[i] === 'pc' ? v + '%' : kinds[i] === 'dec' ? dec(v, 2) : F.frac(v, 100) }));
      const sorted = items.slice().sort((x, y) => x.v - y.v);
      if (items.every((it, i) => it === sorted[i])) return null;
      const ans = sorted.map(i => i.t).join(', ');
      return {
        marks: 1, answer: ans,
        check: () => {
          const value = i => i.k === 'pc' ? num(i.t.replace('%', '')) / 100 : i.k === 'dec' ? num(i.t) : i.v / 100;
          return sorted.every((it, j) => j === 0 || value(sorted[j - 1]) < value(it));
        },
        body: A => `<p>Write these in order, starting with the smallest.</p><div class="sent c">${items.map(i => i.t).join(gap + gap)}</div>${A.line(ans, 100)}`,
      };
    },
  });

  /* =============== Y5_NC_15 percentage and fraction problems =============== */
  add({
    id: 'Y5_NC_15.the-rest', topics: ['Y5_NC_15'], level: 3,
    make(R) {
      const total = R.pick([40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 300]);
      const [n, d] = R.pick([[1, 2], [1, 4], [1, 5], [2, 5], [3, 10], [1, 10]]);
      const p = R.pick([10, 20, 25, 30, 40, 50, 60]);
      const x = total * n / d, y = total * p / 100, rest = total - x - y;
      if (!Number.isInteger(x) || !Number.isInteger(y) || x === y || rest <= 0 || n * 100 / d + p >= 95) return null;
      const c = R.pick([
        { start: `There are <b>${total}</b> children in a school.`, a: 'walk to school', b: 'come by car', z: 'come by bus', q: 'How many children come by bus?', unit: 'children' },
        { start: `A library lends <b>${total}</b> books in one week.`, a: 'are story books', b: 'are comics', z: 'are fact books', q: 'How many fact books does it lend?', unit: 'books' },
        { start: `A farm shop sells <b>${total}</b> pieces of fruit.`, a: 'are apples', b: 'are pears', z: 'are plums', q: 'How many plums does it sell?', unit: 'plums' },
        { start: `A zoo sells <b>${total}</b> tickets.`, a: 'are for adults', b: 'are for children', z: 'are family tickets', q: 'How many family tickets does it sell?', unit: 'tickets' },
      ]);
      return {
        marks: 2, method: true, answer: F.n(rest),
        guide: `Award 1 mark for finding both ${x} and ${y}, or a correct method with one error.`,
        check: () => (total - rest) * 100 * d === total * (n * 100 + p * d),
        body: A => `<p>${c.start}</p><p>${F.frac(n, d)} of them ${c.a}. ${p}% of them ${c.b}. The rest ${c.z}.</p><p>${c.q}</p>${A.work(`${F.frac(n, d)} of ${total} = ${x}; ${p}% of ${total} = ${y}; ${total} ${M} ${x} ${M} ${y} = ${rest}`, 32)}${A.box(rest, { unit: c.unit })}`,
      };
    },
  });
  add({
    id: 'Y5_NC_15.tick-greater', topics: ['Y5_NC_15'], level: 2,
    make(R) {
      const pool = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [3, 25], [6, 25], [9, 25], [12, 25], [16, 25], [18, 25], [22, 25]];
      const pct = R.pick([20, 25, 30, 40, 50, 60, 70, 75]), greater = R.chance(0.6);
      const opts = R.sample(pool, 5);
      const vals = opts.map(([n, d]) => n * 100 / d);
      if (new Set(vals).size < 5) return null;
      const right = vals.map((v, i) => (greater ? v > pct : v < pct) ? i : -1).filter(i => i >= 0);
      if (right.length < 2 || right.length > 3) return null;
      // at least one fraction must be fairly close to the percentage
      if (!vals.some(v => Math.abs(v - pct) <= 12)) return null;
      return {
        marks: 1, answer: right.map(i => `${opts[i][0]}/${opts[i][1]}`).join(', '),
        guide: 'All the correct fractions ticked, and no others.',
        check: () => opts.every(([n, d], i) => (greater ? n * 100 > pct * d : n * 100 < pct * d) === right.includes(i)),
        body: A => `<p>Tick <b>all</b> the fractions that are <b>${greater ? 'greater' : 'less'}</b> than <b>${pct}%</b>.</p>${A.tick(opts.map(o => F.frac(...o)), right)}`,
      };
    },
  });
})();
