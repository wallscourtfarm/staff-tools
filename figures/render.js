#!/usr/bin/env node
/* WFA shared maths figures: render any Reasoning Papers picture (or a whole question) to PNG or SVG.
 *
 *   node figures/render.js specs.json [--out DIR]      specs.json: one spec or a list of specs
 *   echo '<json>' | node figures/render.js - --out DIR
 *   node figures/render.js --list                        every figure name
 *   node figures/render.js --find "fraction" [--year Y5]  question generators whose id or curriculum statement matches
 *
 * A spec:
 *   { "name": "tape1",                 output file name (no extension)
 *     "figure": "tape",                D.<name>, or "FIG.<name>" for the helpers registered by generator files
 *     "args": [ {...options...} ],     positional arguments; the answer kit goes where "$A" is, or is added
 *                                       at the end when the function takes one more argument than given
 *     "answers": false,                true draws the mark-scheme version (answers in red)
 *     "format": "png",                 "png" (needs Playwright) or "svg" (pure Node; SVG-only figures)
 *     "scale": 4,                      PNG pixels per CSS pixel (4 = about 380 dpi at true size)
 *     "transparent": false }
 *   "$R" in args stands for a random-number source (seeded by "seed"), for helpers such as FIG.netFig.
 *   { "name": "q1", "question": "y5_frac_bar_whole", "seed": 7, "answers": false, "part": "whole" | "figure" }
 *       renders a generated question: its whole body, or just its first picture ("figure").
 *   { "name": "raw", "html": "<div>...</div>" }  any HTML using the figure CSS (to compose a row of pictures).
 *
 * Prints one JSON line per output: {name, file, widthMM, heightMM, widthPx, heightPx, answer?}, or {name, error}
 * for a spec that failed (the others still render; exit code 2).
 * The drawing code lives in reasoning-papers/src (draw.js and gens/*.js); wfa-figures.js is built from it by
 * reasoning-papers/build.py. Never draw a figure a second way somewhere else.
 */
const fs = require('fs');
const path = require('path');

const HERE = __dirname;
const BUNDLE = path.join(HERE, 'wfa-figures.js');

function loadRP() {
  // run the bundle in this Node process (it has no DOM, so the CSS is not injected)
  delete global.RP;
  const code = fs.readFileSync(BUNDLE, 'utf8').replace(/^var RP = .*$/m, 'var RP = global.RP = {};');
  new Function('global', 'require', 'module', code)(global, require, { exports: {} });
  return global.RP;
}

function resolveFn(RP, name) {
  if (name.startsWith('FIG.')) return RP.FIG[name.slice(4)];
  return RP.D[name.replace(/^D\./, '')];
}

function callFigure(RP, spec) {
  const fn = resolveFn(RP, spec.figure);
  if (typeof fn !== 'function') throw new Error('unknown figure: ' + spec.figure + ' (try --list)');
  const A = RP.answerKit(!!spec.answers);
  let args = (spec.args || []).map(a => a === '$A' ? A : a === '$R' ? RP.rng(spec.seed || 1) : a);
  if (!(spec.args || []).includes('$A') && fn.length > args.length) { while (args.length < fn.length - 1) args.push(undefined); args.push(A); }
  if (spec.figure.endsWith('netFig') && args.length < 2) args.push(RP.rng(spec.seed || 1));
  return fn(...args);
}

function questionHtml(RP, spec) {
  const gen = RP.byId[spec.question];
  if (!gen) throw new Error('unknown question generator: ' + spec.question);
  const q = RP.make(gen, spec.seed || 1);
  return { html: q.html(!!spec.answers), answer: q.answer, marks: q.marks };
}

function svgStandalone(RP, html) {
  // SVG-only figures: add the figure CSS inside the SVG so it renders anywhere (PowerPoint, rsvg, cairosvg)
  if (!/^\s*<svg[\s\S]*<\/svg>\s*$/.test(html) || (html.match(/<svg /g) || []).length > 1) return null;
  const css = RP.FIG_CSS.replace(/var\(--red\)/g, '#d0021b').replace(/var\(--ink\)/g, '#0a0101').replace(/var\(--blue\)/g, '#1798d3')
    .split('\n').filter(l => /\.fig\b|\.av\b|\.ans\b/.test(l)).join('\n') + '\n.fig text.ans, .fig .ans { fill: #d0021b; }';
  const m = html.match(/style="width:([\d.]+)mm;height:([\d.]+)mm"/);
  return {
    svg: html.replace('<svg ', `<svg width="${m[1]}mm" height="${m[2]}mm" `).replace(/(<svg[^>]*>)/, `$1<style>${css}</style>`),
    w: +m[1], h: +m[2],
  };
}

async function main() {
  const argv = process.argv.slice(2);
  const RP = loadRP();
  if (argv.includes('--list')) {
    console.log('D (drawing kit): ' + Object.keys(RP.D).filter(k => typeof RP.D[k] === 'function').join(', '));
    console.log('FIG (helpers from generator files): ' + Object.keys(RP.FIG).join(', '));
    console.log('Questions: ' + RP.gens.length + ' generators (ids: node -e "..." or see CATALOGUE.md)');
    return;
  }
  if (argv.includes('--find')) {
    const words = argv[argv.indexOf('--find') + 1].toLowerCase().split(/\s+/);
    const year = argv.includes('--year') ? argv[argv.indexOf('--year') + 1].toUpperCase() : '';
    const text = {};
    for (const list of Object.values(RP.TOPICS || {})) for (const t of list) text[t.id] = t.year + ' ' + t.area + ': ' + t.text;
    for (const g of RP.gens) {
      if (year && !g.id.startsWith(year)) continue;
      const about = g.topics.map(t => text[t] || t).join(' | ');
      const hay = (g.id + ' ' + about).toLowerCase();
      if (words.every(w => hay.includes(w))) console.log(g.id + '  (level ' + g.level + ')  ' + about);
    }
    return;
  }
  const src = argv.find(a => !a.startsWith('--') && argv[argv.indexOf(a) - 1] !== '--out');
  const outDir = argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : process.cwd();
  fs.mkdirSync(outDir, { recursive: true });
  const raw = src === '-' || !src ? fs.readFileSync(0, 'utf8') : fs.readFileSync(src, 'utf8');
  let specs = JSON.parse(raw); if (!Array.isArray(specs)) specs = [specs];

  const jobs = specs.map((s, i) => {
    const name = s.name || 'figure' + (i + 1);
    let html, extra = {};
    try { return job(s, name); } catch (e) { console.log(JSON.stringify({ name, error: e.message })); process.exitCode = 2; return null; }
  }).filter(Boolean);
  function job(s, name) {
    let html, extra = {};
    if (s.question) { const q = questionHtml(RP, s); html = q.html; extra = { answer: q.answer, marks: q.marks }; }
    else if (s.html) html = s.html;
    else html = callFigure(RP, s);
    return { s, name, html, extra };
  }

  const results = [];
  const needBrowser = [];
  for (const j of jobs) {
    if ((j.s.format || 'png') === 'svg') {
      const sv = !j.s.question && svgStandalone(RP, j.html);
      if (!sv) { console.log(JSON.stringify({ name: j.name, error: 'this figure is HTML, not pure SVG; render it as png' })); process.exitCode = 2; continue; }
      const file = path.join(outDir, j.name + '.svg');
      fs.writeFileSync(file, sv.svg);
      results.push({ name: j.name, file, widthMM: sv.w, heightMM: sv.h, ...j.extra });
    } else needBrowser.push(j);
  }

  if (needBrowser.length) {
    let chromium;
    const tryReq = m => { try { return require(m); } catch (e) { return null; } };
    const pw = tryReq('playwright') || tryReq(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright'));
    if (pw) chromium = pw.chromium; else { throw new Error('PNG needs Playwright (npm i -g playwright). For SVG-only figures use "format":"svg".'); }
    const browser = await chromium.launch();
    try {
      const groups = {};
      for (const j of needBrowser) (groups[j.s.scale || 4] = groups[j.s.scale || 4] || []).push(j);
      for (const [scale, list] of Object.entries(groups)) {
        const page = await browser.newPage({ deviceScaleFactor: +scale, viewport: { width: 1400, height: 1000 } });
        const body = list.map((j, i) => `<div class="wfa-fig item" id="f${i}" data-part="${j.s.part || ''}">${j.html}</div>`).join('');
        await page.setContent(`<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap" rel="stylesheet">
<style>body{margin:0;background:#fff;font-family:'Nunito',system-ui,sans-serif;color:#0a0101}
.item{display:inline-block;padding:1.5mm;margin:0 0 4mm 0;font-size:13pt;vertical-align:top;max-width:180mm}
.item>.fig:first-child{margin-top:0}</style></head><body>${body}</body></html>`, { waitUntil: 'load' });
        await page.addScriptTag({ path: BUNDLE });   // injects the figure CSS
        await page.evaluate(() => document.fonts.ready);
        for (let i = 0; i < list.length; i++) {
          const j = list[i];
          let el = await page.$('#f' + i);
          if (j.s.part === 'figure') {
            const sel = await page.$('#f' + i + ' .figrow, #f' + i + ' svg.fig, #f' + i + ' table.picto, #f' + i + ' .menu, #f' + i + ' .rcpt, #f' + i + ' table.qt, #f' + i + ' table.wmt, #f' + i + ' table.cal');
            if (sel) el = sel;
          }
          const file = path.join(outDir, j.name + '.png');
          await el.screenshot({ path: file, omitBackground: !!j.s.transparent });
          const box = await el.boundingBox();
          results.push({ name: j.name, file, widthMM: +(box.width / 3.7795).toFixed(1), heightMM: +(box.height / 3.7795).toFixed(1), widthPx: Math.round(box.width * scale), heightPx: Math.round(box.height * scale), ...j.extra });
        }
        await page.close();
      }
    } finally { await browser.close(); }
  }
  for (const r of results) console.log(JSON.stringify(r));
}

main().catch(e => { console.error('render.js: ' + e.message); process.exit(1); });
