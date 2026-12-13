# WFA shared maths figures

Every maths picture Reasoning Papers can draw (bar models, number lines, clocks, shapes, place value counters, Venn diagrams, cuboids, and so on) is available to every other tool from this folder: the PowerPoint lesson builder, learning papers, worksheets, home learning and web tools.

**One source.** The drawing code lives only in `reasoning-papers/src` (`draw.js` for the drawing kit, `gens/*.js` for the helpers and the 1,070 question generators). `python3 reasoning-papers/build.py <version>` builds `figures/wfa-figures.js` from it at the same time as Reasoning Papers itself. Never draw a maths figure a second way somewhere else: add it to `draw.js` and every tool gets it.

| File | What it is |
|---|---|
| `wfa-figures.js` | Built bundle: drawing kit (`RP.D`), helpers (`RP.FIG`), all generators, figure CSS. Do not edit; rebuild. |
| `render.js` | Node command that renders figures or whole questions to PNG (Playwright) or SVG (no browser). |
| `wfa_figures.py` | Python wrapper for the builders: `figure_png`, `figure_svg`, `question_png`, `figures_png`, `svg_to_png`. |
| `CATALOGUE.md`, `catalogue.json` | Every figure: what it draws, its options, a working example and which questions use it. |
| `gallery/` | One picture per figure, drawn from the catalogue example. |
| `examples.json` | Hand-written examples for figures no question uses yet. |
| `make_catalogue.js` | Rebuilds the catalogue and gallery. |

## Python (PowerPoint and learning paper builders)

```python
import sys; sys.path.insert(0, '/Users/innes/projects/staff-tools/figures')
from wfa_figures import figure_png, question_png, figures_png
from pptx.util import Mm

f = figure_png('tape', {'rows': [{'label': 'Sam', 'n': 3, 'each': '?'}, {'label': 'Ali', 'n': 1, 'text': '?'}],
                        'braces': [{'side': 'right', 'from': 0, 'to': 1, 'text': '£48'}]}, name='tape1', out='/tmp/figs')
slide.shapes.add_picture(f['file'], Mm(20), Mm(40), width=Mm(f['widthMM'] * 1.5))

q = question_png('Y6_NC_16.cubes-cuboid', seed=4, out='/tmp/figs')          # whole question, as on the paper
key = question_png('Y6_NC_16.cubes-cuboid', seed=4, out='/tmp/figs', answers=True, name='q_key')  # mark-scheme version
q['answer']                                                                    # '24 cm³'
```

Use `figures_png([...specs])` for many pictures at once: one browser run instead of one per picture. `answers=True` draws the mark-scheme version (answers in red). PNGs come out at 4 pixels per CSS pixel (about 380 dpi at true size), so they stay sharp when enlarged on a slide.

## Command line

```
node figures/render.js specs.json --out /tmp/figs
echo '[{"name":"c","figure":"FIG.counters","args":[[[100,3],[10,4],[1,7]]]}]' | node figures/render.js - --out /tmp/figs
node figures/render.js --list
```

Spec fields are documented at the top of `render.js`. `"figure"` is a drawing-kit name (`"tape"`, `"shape"`) or a helper (`"FIG.counters"`). `"question"` plus `"seed"` renders a generated question (`"part": "figure"` for just its picture). `"html"` renders any HTML using the figure CSS, for example a row of figures.

## Claude.ai skills (sandbox without the Mac)

The repo is public, so a skill can fetch the three files it needs:

```
mkdir -p /home/claude/figures && cd /home/claude/figures
for f in render.js wfa-figures.js wfa_figures.py catalogue.json; do
  curl -sSfLO https://raw.githubusercontent.com/wallscourtfarm/staff-tools/main/figures/$f; done
```

PNG needs Playwright (`npm i -g playwright` and `npx playwright install chromium` if the sandbox allows). Without it, figures that are a single SVG still work: `figure_svg(...)` then `svg_to_png(...)` (cairosvg or rsvg-convert). Tables and HTML figures (place value charts, Gattegno, receipts, whole questions) need the browser.

## Web tools

Staff tools on `staff.*` can load `/figures/wfa-figures.js` with a `<script>` tag. Outside it use `https://cdn.jsdelivr.net/gh/wallscourtfarm/staff-tools@main/figures/wfa-figures.js`. The figure CSS is added to the page automatically. Then:

```js
const A = RP.answerKit(false);
el.innerHTML = RP.D.tape({rows: [{label: 'Sam', n: 3, each: '?'}]}, A);
el.innerHTML = RP.make(RP.byId['Y5_004.convert'], 7).html(false);
```

Wrap the result in an element with class `wfa-fig` if the page's own styles clash. Pupil resources that must work offline should copy the bundle into the page rather than link to it.

## Adding a figure

1. Write it in `reasoning-papers/src/draw.js` (or a helper in a generator file, registered with `Object.assign(RP.FIG, {...})` at the end of that file). Put a comment above it saying what it draws and its options: the catalogue uses it.
2. Add an example to `figures/examples.json` if no question uses it yet.
3. `cd reasoning-papers && node test/check.js && python3 build.py <new version>`
4. `node figures/make_catalogue.js`, look at the new gallery picture, then commit `reasoning-papers/` and `figures/` together.
