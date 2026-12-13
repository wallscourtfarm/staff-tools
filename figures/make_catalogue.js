#!/usr/bin/env node
/* Rebuild the figure catalogue and gallery from reasoning-papers/src.
 *   node figures/make_catalogue.js          writes figures/catalogue.json, CATALOGUE.md, gallery/*.png
 * Runs every generator (3 seeds), records which figures it draws and the first real arguments for each,
 * then renders one gallery picture per figure from those arguments (or from examples.json when no
 * generator uses the figure yet). Run after adding a figure or generator, then commit the results.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const HERE = __dirname;
const SRC = path.join(HERE, '..', 'reasoning-papers', 'src');
const LOW = new Set(['svg', 'txt', 'line', 'poly', 'pline', 'box', 'row', 'r2', 'regular', 'sym', 'daysIn', 'dow']);

// ---- load the sources with spies on every figure function ----
global.RP = {};
const spy = { cur: null, uses: {}, args: {} };
function wrap(name, fn) {
  return function () {
    if (spy.cur) {
      (spy.uses[name] = spy.uses[name] || new Set()).add(spy.cur);
      if (!spy.args[name]) {
        try {
          const a = [...arguments].map(x => (x && typeof x === 'object' && 'show' in x && typeof x.red === 'function') ? '$A' : (x && typeof x === 'object' && typeof x.int === 'function') ? '$R' : x);
          if (!a.some(x => typeof x === 'function')) spy.args[name] = { gen: spy.cur, args: JSON.parse(JSON.stringify(a)) };
        } catch (e) { /* circular or odd arguments: skip */ }
      }
    }
    return fn.apply(this, arguments);
  };
}
const run = code => new Function('RP', 'module', code)(global.RP, undefined);
run(fs.readFileSync(path.join(SRC, 'engine.js'), 'utf8'));
run(fs.readFileSync(path.join(SRC, 'draw.js'), 'utf8'));
const drawSrc = fs.readFileSync(path.join(SRC, 'draw.js'), 'utf8');
for (const k of Object.keys(RP.D)) if (typeof RP.D[k] === 'function' && !LOW.has(k)) RP.D[k] = wrap(k, RP.D[k]);
RP.FIG = {};
const figSrc = {};
for (const f of fs.readdirSync(path.join(SRC, 'gens')).sort()) {
  let code = fs.readFileSync(path.join(SRC, 'gens', f), 'utf8');
  const m = code.match(/Object\.assign\(RP\.FIG, \{([^}]*)\}\)/);
  if (m) {
    const names = m[1].split(',').map(s => s.trim()).filter(Boolean);
    figSrc[f] = { names, code };
    // rename each helper and put a spy in its place, so calls inside this file are recorded too
    for (const n of names) code = code.replace(new RegExp('function ' + n + '\\('), 'function __raw_' + n + '(').replace(new RegExp('(const|let) ' + n + ' = '), '$1 __raw_' + n + ' = ');
    code = code.replace('(function () {', '(function () {\n' + names.map(n => `var ${n} = RP.__wrap('FIG.${n}', function () { return __raw_${n}.apply(this, arguments); });`).join('\n'));
  }
  RP.__wrap = wrap;
  run(code);
}

for (const g of RP.gens) {
  spy.cur = g.id;
  for (const seed of [1, 2, 3]) {
    try { const q = RP.make(g, seed); q.html(false); q.html(true); } catch (e) { /* check.js reports broken generators */ }
  }
}
spy.cur = null;

// ---- doc comments: the comment lines straight above each function ----
function docFor(src, name) {
  const lines = src.split('\n');
  const i = lines.findIndex(l => new RegExp('^\\s*(function ' + name + '\\(|(const|let) ' + name + ' = )').test(l));
  if (i < 0) return { doc: '', sig: '' };
  const out = [];
  for (let j = i - 1; j >= 0; j--) {
    const t = lines[j].trim();
    if (t.startsWith('//')) out.unshift(t.replace(/^\/\/\s?/, ''));
    else if (t.startsWith('*') || t.startsWith('/*')) out.unshift(t.replace(/^\/?\*+\/?\s?/, '').replace(/\*\/$/, ''));
    else break;
  }
  return { doc: out.map(s => s.replace(/^[-=\s]+|[-=\s]+$/g, '')).filter(Boolean).join('. ').replace(/\.\./g, '.').trim(), sig: lines[i].trim().replace(/\s*\{$/, '') };
}

const examples = JSON.parse(fs.readFileSync(path.join(HERE, 'examples.json'), 'utf8'));
const cat = [];
for (const k of Object.keys(RP.D)) {
  if (typeof RP.D[k] !== 'function' || LOW.has(k)) continue;
  cat.push({ name: k, call: 'D.' + k, ...docFor(drawSrc, k) });
}
for (const [f, { names, code }] of Object.entries(figSrc)) for (const n of names) cat.push({ name: 'FIG.' + n, call: 'FIG.' + n, file: 'gens/' + f, ...docFor(code, n) });
for (const c of cat) {
  const key = c.call.startsWith('D.') ? c.name : c.call;
  const used = [...(spy.uses[key] || [])];
  c.generators = used.length;
  c.exampleQuestions = used.slice(0, 5);
  const ex = examples[c.call];
  if (ex) c.example = { args: ex.args, answers: !!ex.answers, from: 'examples.json' };
  else if (spy.args[key]) c.example = { args: spy.args[key].args, from: spy.args[key].gen };
}

// ---- gallery ----
const gal = path.join(HERE, 'gallery');
fs.mkdirSync(gal, { recursive: true });
for (const f of fs.readdirSync(gal)) if (f.endsWith('.png')) fs.unlinkSync(path.join(gal, f));
const specs = cat.filter(c => c.example).map(c => ({ name: c.call.replace('.', '_'), figure: c.call, args: c.example.args, answers: c.example.answers, scale: 2 }));
let out; try { out = execFileSync('node', [path.join(HERE, 'render.js'), '-', '--out', gal], { input: JSON.stringify(specs), maxBuffer: 1 << 26 }).toString(); } catch (e) { out = e.stdout.toString(); }
const sizes = {};
for (const l of out.split('\n')) if (l.startsWith('{')) { const r = JSON.parse(l); if (r.error) console.log('gallery: ' + r.name + ': ' + r.error); else sizes[r.name] = r; }
for (const c of cat) { const r = sizes[c.call.replace('.', '_')]; if (r) { c.image = 'gallery/' + path.basename(r.file); c.sizeMM = [r.widthMM, r.heightMM]; } }

// which figures also work as standalone SVG (no browser: claude.ai sandbox route)
let svgOut = ''; const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'wfa-svg-'));
try { svgOut = execFileSync('node', [path.join(HERE, 'render.js'), '-', '--out', tmp], { input: JSON.stringify(specs.map(s => ({ ...s, format: 'svg' }))), maxBuffer: 1 << 26 }).toString(); } catch (e) { svgOut = e.stdout.toString(); }
const svgOK = new Set(svgOut.split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l)).filter(r => !r.error).map(r => r.name));
for (const c of cat) c.svg = svgOK.has(c.call.replace('.', '_'));
fs.rmSync(tmp, { recursive: true, force: true });

fs.writeFileSync(path.join(HERE, 'catalogue.json'), JSON.stringify({ version: RP.VERSION || '', built: new Date().toISOString().slice(0, 10), questions: RP.gens.length, figures: cat }, null, 1));

// ---- CATALOGUE.md ----
let md = `# WFA maths figures: catalogue\n\nBuilt by \`node figures/make_catalogue.js\` on ${new Date().toISOString().slice(0, 10)}. ${cat.length} figures, ${RP.gens.length} question generators.\n` +
  `Each entry: what it draws, its options, how many Reasoning Papers questions use it, and a working example (the arguments that drew the gallery picture).\n` +
  `Render with \`figures/render.js\` or \`wfa_figures.py\` (see README.md). Any question id below also renders as a whole question.\n\n`;
md += '| Figure | Questions using it | Works as SVG (no browser) | Picture |\n|---|---|---|---|\n' + cat.map(c => `| [${c.call}](#${c.call.toLowerCase().replace(/\./g, '')}) | ${c.generators} | ${c.svg ? 'yes' : 'no, PNG only'} | ${c.image ? `![](${c.image})`.replace(/\)$/, ')') : ''} |`).join('\n').replace(/!\[\]\(([^)]+)\)/g, '<img src="$1" height="60">') + '\n\n';
for (const c of cat) {
  md += `## ${c.call}\n\n`;
  if (c.doc) md += c.doc + '\n\n';
  md += '`' + c.sig + '`' + (c.file ? ` (in reasoning-papers/src/${c.file})` : ' (in reasoning-papers/src/draw.js)') + '\n\n';
  if (c.image) md += `<img src="${c.image}" height="140">\n\n`;
  if (c.example) md += 'Example (' + (c.example.from === 'examples.json' ? 'examples.json' : 'from ' + c.example.from) + '):\n\n```json\n' + JSON.stringify({ figure: c.call, args: c.example.args, ...(c.example.answers ? { answers: true } : {}) }) + '\n```\n\n';
  if (c.exampleQuestions.length) md += `Used by ${c.generators} question${c.generators === 1 ? '' : 's'}, e.g. ${c.exampleQuestions.map(x => '`' + x + '`').join(', ')}\n\n`;
  else md += 'Not used by a Reasoning Papers question yet.\n\n';
}
fs.writeFileSync(path.join(HERE, 'CATALOGUE.md'), md);
console.log(cat.length + ' figures, ' + Object.keys(sizes).length + ' gallery pictures, ' + cat.filter(c => !c.example).map(c => c.call).join(' ') + ' have no example');
