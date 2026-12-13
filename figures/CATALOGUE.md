# WFA maths figures: catalogue

Built by `node figures/make_catalogue.js` on 2026-12-13. 55 figures, 1070 question generators.
Each entry: what it draws, its options, how many Reasoning Papers questions use it, and a working example (the arguments that drew the gallery picture).
Render with `figures/render.js` or `wfa_figures.py` (see README.md). Any question id below also renders as a whole question.

| Figure | Questions using it | Works as SVG (no browser) | Picture |
|---|---|---|---|
| [D.numberLine](#dnumberline) | 39 | yes | <img src="gallery/D_numberLine.png" height="60"> |
| [D.scale](#dscale) | 9 | yes | <img src="gallery/D_scale.png" height="60"> |
| [D.grid](#dgrid) | 43 | yes | <img src="gallery/D_grid.png" height="60"> |
| [D.clock](#dclock) | 16 | yes | <img src="gallery/D_clock.png" height="60"> |
| [D.barChart](#dbarchart) | 14 | yes | <img src="gallery/D_barChart.png" height="60"> |
| [D.lineGraph](#dlinegraph) | 9 | yes | <img src="gallery/D_lineGraph.png" height="60"> |
| [D.pictogram](#dpictogram) | 3 | no, PNG only | <img src="gallery/D_pictogram.png" height="60"> |
| [D.pie](#dpie) | 2 | yes | <img src="gallery/D_pie.png" height="60"> |
| [D.fractionBar](#dfractionbar) | 8 | yes | <img src="gallery/D_fractionBar.png" height="60"> |
| [D.fractionCircle](#dfractioncircle) | 7 | yes | <img src="gallery/D_fractionCircle.png" height="60"> |
| [D.rectParts](#drectparts) | 6 | yes | <img src="gallery/D_rectParts.png" height="60"> |
| [D.shape](#dshape) | 37 | yes | <img src="gallery/D_shape.png" height="60"> |
| [D.angle](#dangle) | 9 | yes | <img src="gallery/D_angle.png" height="60"> |
| [D.array](#darray) | 4 | yes | <img src="gallery/D_array.png" height="60"> |
| [D.groups](#dgroups) | 4 | yes | <img src="gallery/D_groups.png" height="60"> |
| [D.partWhole](#dpartwhole) | 3 | yes | <img src="gallery/D_partWhole.png" height="60"> |
| [D.barModel](#dbarmodel) | 3 | yes | <img src="gallery/D_barModel.png" height="60"> |
| [D.coins](#dcoins) | 7 | yes | <img src="gallery/D_coins.png" height="60"> |
| [D.ruler](#druler) | 4 | yes | <img src="gallery/D_ruler.png" height="60"> |
| [D.solid](#dsolid) | 11 | yes | <img src="gallery/D_solid.png" height="60"> |
| [D.convGraph](#dconvgraph) | 2 | yes | <img src="gallery/D_convGraph.png" height="60"> |
| [D.cubes](#dcubes) | 5 | yes | <img src="gallery/D_cubes.png" height="60"> |
| [D.protractor](#dprotractor) | 2 | yes | <img src="gallery/D_protractor.png" height="60"> |
| [D.priceList](#dpricelist) | 2 | no, PNG only | <img src="gallery/D_priceList.png" height="60"> |
| [D.receipt](#dreceipt) | 2 | no, PNG only | <img src="gallery/D_receipt.png" height="60"> |
| [D.digital](#ddigital) | 4 | yes | <img src="gallery/D_digital.png" height="60"> |
| [D.calendar](#dcalendar) | 3 | no, PNG only | <img src="gallery/D_calendar.png" height="60"> |
| [D.venn](#dvenn) | 4 | yes | <img src="gallery/D_venn.png" height="60"> |
| [D.carroll](#dcarroll) | 3 | no, PNG only | <img src="gallery/D_carroll.png" height="60"> |
| [D.dial](#ddial) | 5 | yes | <img src="gallery/D_dial.png" height="60"> |
| [D.tape](#dtape) | 0 | yes | <img src="gallery/D_tape.png" height="60"> |
| [D.venn3](#dvenn3) | 0 | yes | <img src="gallery/D_venn3.png" height="60"> |
| [D.similar](#dsimilar) | 0 | no, PNG only | <img src="gallery/D_similar.png" height="60"> |
| [D.unitBox](#dunitbox) | 0 | yes | <img src="gallery/D_unitBox.png" height="60"> |
| [FIG.grid4](#figgrid4) | 4 | yes | <img src="gallery/FIG_grid4.png" height="60"> |
| [FIG.heightFig](#figheightfig) | 2 | yes | <img src="gallery/FIG_heightFig.png" height="60"> |
| [FIG.cuboidFig](#figcuboidfig) | 2 | yes | <img src="gallery/FIG_cuboidFig.png" height="60"> |
| [FIG.netFig](#fignetfig) | 1 | yes | <img src="gallery/FIG_netFig.png" height="60"> |
| [FIG.cellFig](#figcellfig) | 1 | yes | <img src="gallery/FIG_cellFig.png" height="60"> |
| [FIG.crossFig](#figcrossfig) | 1 | yes | <img src="gallery/FIG_crossFig.png" height="60"> |
| [FIG.numTri](#fignumtri) | 1 | yes | <img src="gallery/FIG_numTri.png" height="60"> |
| [FIG.mapSvg](#figmapsvg) | 2 | yes | <img src="gallery/FIG_mapSvg.png" height="60"> |
| [FIG.viewGrid](#figviewgrid) | 1 | yes | <img src="gallery/FIG_viewGrid.png" height="60"> |
| [FIG.patternSvg](#figpatternsvg) | 2 | yes | <img src="gallery/FIG_patternSvg.png" height="60"> |
| [FIG.balance](#figbalance) | 2 | yes | <img src="gallery/FIG_balance.png" height="60"> |
| [FIG.strips](#figstrips) | 1 | yes | <img src="gallery/FIG_strips.png" height="60"> |
| [FIG.dice](#figdice) | 2 | yes | <img src="gallery/FIG_dice.png" height="60"> |
| [FIG.bars](#figbars) | 2 | yes | <img src="gallery/FIG_bars.png" height="60"> |
| [FIG.pvChart](#figpvchart) | 1 | no, PNG only | <img src="gallery/FIG_pvChart.png" height="60"> |
| [FIG.blocks](#figblocks) | 2 | yes | <img src="gallery/FIG_blocks.png" height="60"> |
| [FIG.counters](#figcounters) | 1 | yes | <img src="gallery/FIG_counters.png" height="60"> |
| [FIG.gattegno](#figgattegno) | 2 | no, PNG only | <img src="gallery/FIG_gattegno.png" height="60"> |
| [FIG.grid](#figgrid) | 2 | no, PNG only | <img src="gallery/FIG_grid.png" height="60"> |
| [FIG.beads](#figbeads) | 1 | yes | <img src="gallery/FIG_beads.png" height="60"> |
| [FIG.rekenrek](#figrekenrek) | 1 | yes | <img src="gallery/FIG_rekenrek.png" height="60"> |

## D.numberLine

Number line. o = {min, max, minor, major, labels:'major'|'ends'|[values], width, fmt,. marks:[{v, box:true|false, text, ans:true, below:true}] }. mark with box: an arrow points at v with an empty box above it (answer v in red on the scheme). mark with text: an arrow and a printed label. mark with ans:true and no box: an arrow drawn only on the scheme ("draw an arrow to show .."). labelBoxes:[values]: a tick label replaced by an empty box (the answer goes in it)

`function numberLine(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_numberLine.png" height="140">

Example (from Y1_006.arrow):

```json
{"figure":"D.numberLine","args":[{"min":0,"max":20,"minor":1,"major":5,"labels":"major","width":140,"marks":[{"v":12,"box":true}]},"$A"]}
```

Used by 39 questions, e.g. `Y1_006.arrow`, `Y1_006.order`, `Y3_006.arrow`, `Y3_007.scale`, `Y3_007.parts`

## D.scale

Vertical scale (jug, thermometer, measuring cylinder). o = {max, min=0, major, minor, level, unit, fmt, height=60, kind:'jug'|'thermo', ansLevel:bool}. level is the liquid level (or reading). ansLevel: level drawn only on the scheme (pupil draws it).

`function scale(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_scale.png" height="140">

Example (from Y2_NC_10.scale):

```json
{"figure":"D.scale","args":[{"max":500,"major":100,"minor":50,"level":250,"unit":"ml","height":60},"$A"]}
```

Used by 9 questions, e.g. `Y2_NC_10.scale`, `Y3_007.scale`, `Y3_007.draw-level`, `Y4_007.scale`, `Y4_007.fill-jug`

## D.grid

Squared grid / coordinate grid. o = {cols, rows, cell=6, axes:false, numbers:true, polys:[{pts, cls, label, ans}],. pts:[{x,y,label,ans}], mirror:{x1,y1,x2,y2}, dots:false (dotty paper), segs:[{a:[x,y],b:[x,y],ans}]}. Grid units, origin bottom-left, y upwards.

`function grid(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_grid.png" height="140">

Example (from Y3_019.how-many):

```json
{"figure":"D.grid","args":[{"cols":7,"rows":6,"cell":6,"dots":true,"polys":[{"pts":[[1,1],[4,1],[4,4],[1,5]]}]},"$A"]}
```

Used by 43 questions, e.g. `Y3_019.how-many`, `Y3_020.complete`, `Y3_NC_16.draw-lines`, `Y3_NC_08.draw`, `Y3_019.tick-shape`

## D.clock

Analogue clock. o = {h, m, roman:false, hands:true, ans:false (hands only on scheme), size=40}

`function clock(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_clock.png" height="140">

Example (from Y1_NC_12.read):

```json
{"figure":"D.clock","args":[{"h":8,"m":0,"size":38},"$A"]}
```

Used by 16 questions, e.g. `Y1_NC_12.read`, `Y1_NC_12.draw`, `Y1_NC_12.tick`, `Y2_NC_14.read`, `Y2_NC_14.draw`

## D.barChart

Bar chart. o = {cats, vals, step, max, ylab, xlab, title, ans:[i] (bars drawn only on scheme),. horizontal:false, width=130, height=60, gridEvery:step}

`function barChart(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_barChart.png" height="140">

Example (from Y2_NC_16.block):

```json
{"figure":"D.barChart","args":[{"cats":["Football","Tennis","Netball","Running"],"vals":[1,5,9,3],"step":1,"max":10,"width":110,"height":50}]}
```

Used by 14 questions, e.g. `Y2_NC_16.block`, `Y2_NC_17.more`, `Y3_NC_14.bar`, `Y3_007.chart`, `Y3_NC_13.wrong-bar`

## D.lineGraph

Line graph. o = {xs (labels), ys, max, step, ylab, xlab, title, width, height}

`function lineGraph(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_lineGraph.png" height="140">

Example (from Y4_NC_21.time-graph):

```json
{"figure":"D.lineGraph","args":[{"xs":["9:00","10:00","11:00","12:00","13:00","14:00","15:00"],"ys":[8,11,15,19,18,16,14],"min":0,"max":20,"step":5,"minor":1,"ylab":"Temperature (°C)","xlab":"Time","width":130,"height":44}]}
```

Used by 9 questions, e.g. `Y4_NC_21.time-graph`, `Y4_NC_22.graph-diff`, `Y5_NC_21.difference`, `Y5_NC_21.biggest-rise`, `Y5_NC_21.sum`

## D.pictogram

Pictogram (HTML). o = {rows:[[label, count]], per (value of one symbol), unit, sym:'●'|'circle'}

`function pictogram(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_pictogram.png" height="140">

Example (from Y2_NC_16.picto):

```json
{"figure":"D.pictogram","args":[{"rows":[["football",2,false],["tennis",12,true],["netball",20,false],["running",6,false]],"per":2,"unit":"child"},"$A"]}
```

Used by 3 questions, e.g. `Y2_NC_16.picto`, `Y3_NC_13.pictogram`, `Y3_NC_14.pictogram`

## D.pie

Pie chart. o = {parts:[[label, value]], r=22, ans:false}

`function pie(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_pie.png" height="140">

Example (from Y6_NC_21.pie-percent):

```json
{"figure":"D.pie","args":[{"parts":[["Dog 30%",30],["Cat 45%",45],["Fish 25%",25]],"r":28}]}
```

Used by 2 questions, e.g. `Y6_NC_21.pie-percent`, `Y6_NC_21.pie-angle`

## D.fractionBar

Fraction bar: parts equal sections, `shaded` count (or array of indexes).

`function fractionBar(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_fractionBar.png" height="140">

Example (from new_d_n8bvzswy_8_mwuwda97.name):

```json
{"figure":"D.fractionBar","args":[{"parts":3,"shaded":[1],"width":80}]}
```

Used by 8 questions, e.g. `new_d_n8bvzswy_8_mwuwda97.name`, `Y2_NC_08.shaded`, `Y2_NC_09.tick-half`, `Y3_NC_04.tenths`, `Y4_NC_10.bars`

## D.fractionCircle

Fraction circle: parts equal sectors, shaded count

`function fractionCircle(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_fractionCircle.png" height="140">

Example (from Y1_NC_06.shapes):

```json
{"figure":"D.fractionCircle","args":[{"parts":4,"shaded":1}]}
```

Used by 7 questions, e.g. `Y1_NC_06.shapes`, `new_d_n8bvzswy_8_mwuwda97.equal`, `Y2_NC_09.tick-half`, `Y3_015.which-shapes`, `Y3_015.name`

## D.rectParts

Shape split into equal parts: rectangle grid rows×cols, shaded count

`function rectParts(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_rectParts.png" height="140">

Example (from new_d_n8bvzswy_8_mwuwda97.equal):

```json
{"figure":"D.rectParts","args":[{"rows":2,"cols":2,"shaded":0,"cell":9}]}
```

Used by 6 questions, e.g. `new_d_n8bvzswy_8_mwuwda97.equal`, `Y2_NC_09.tick-half`, `Y4_NC_11.grid`, `Y5_NC_14.hundred-square`, `Y5_004.hundred-square`

## D.shape

Polygon with optional side labels, right-angle marks and equal-side ticks. o = {pts:[[x,y] mm, y down], labels:[text per side i (pts[i]->pts[i+1])], right:[vertex idx], ticks:[count per side],. angles:[{i, text}], cls, scale=1, pad=8}

`function shape(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_shape.png" height="140">

Example (examples.json):

```json
{"figure":"D.shape","args":[{"pts":[[0,0],[40,0],[50,25],[10,25]],"parallel":[1,2,1,2],"labels":["8 cm","","8 cm",""]}]}
```

Used by 37 questions, e.g. `Y3_NC_08.measure`, `Y3_NC_08.ribbon`, `Y3_NC_08.labelled`, `Y3_NC_08.missing-side`, `Y4_018.name`

## D.angle

Angle: two arms from a vertex. o = {deg, rot=0 (direction of first arm, degrees anticlockwise from east),. len=30, label, arc:true} Printed at true size, so it can be measured with a protractor.

`function angle(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_angle.png" height="140">

Example (from Y3_NC_16.compare):

```json
{"figure":"D.angle","args":[{"deg":110,"rot":180,"len":22}]}
```

Used by 9 questions, e.g. `Y3_NC_16.compare`, `Y4_NC_24.classify`, `Y4_NC_24.order`, `Y4_NC_24.longer-lines`, `Y5_018.estimate`

## D.array

Array of dots rows × cols

`function array(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_array.png" height="140">

Example (from Y1_NC_05.array):

```json
{"figure":"D.array","args":[{"rows":3,"cols":2,"gap":7}]}
```

Used by 4 questions, e.g. `Y1_NC_05.array`, `Y2_NC_07.array`, `new_d_gyjsomge_2_mwtavua1.array`, `Y4_012.array`

## D.groups

Groups of objects (e.g. 4 groups of 3 dots in circles)

`function groups(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_groups.png" height="140">

Example (from Y1_008.groups):

```json
{"figure":"D.groups","args":[{"groups":3,"per":5}]}
```

Used by 4 questions, e.g. `Y1_008.groups`, `Y1_NC_05.groups`, `Y2_010.repeat`, `Y3_014.picture`

## D.partWhole

Part-whole model: whole on top, parts below. Values or {a: answer} for an answer box.

`function partWhole(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_partWhole.png" height="140">

Example (from Y1_009.partwhole):

```json
{"figure":"D.partWhole","args":[{"whole":8,"parts":[{"a":1},7]},"$A"]}
```

Used by 3 questions, e.g. `Y1_009.partwhole`, `Y3_013.part-whole`, `Y3_013.true-false`

## D.barModel

Bar model. o = {whole: value|'?'|{a}, parts:[value|'?'|{a}], widths:[relative], width=120}

`function barModel(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_barModel.png" height="140">

Example (from Y3_013.fact-family):

```json
{"figure":"D.barModel","args":[{"whole":520,"parts":[400,120],"widths":[400,120],"width":130}]}
```

Used by 3 questions, e.g. `Y3_013.fact-family`, `Y4_010.bar`, `Y3_016.bar-fraction`

## D.coins

Coins and notes. list of pence values.

`function coins(list)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_coins.png" height="140">

Example (from Y1_NC_09.total):

```json
{"figure":"D.coins","args":[[2,2]]}
```

Used by 7 questions, e.g. `Y1_NC_09.total`, `Y1_NC_09.most`, `Y2_NC_12.total`, `Y2_NC_12.which`, `Y3_NC_09.who-more`

## D.ruler

Ruler with an object above it. o = {cm=10, from=0, len (cm, to 0.1), mm:true}

`function ruler(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_ruler.png" height="140">

Example (from Y1_NC_08.ruler):

```json
{"figure":"D.ruler","args":[{"cm":12,"from":0,"len":8},"$A"]}
```

Used by 4 questions, e.g. `Y1_NC_08.ruler`, `Y2_NC_10.ruler`, `Y3_NC_07.ruler`, `Y5_NC_16.ruler`

## D.solid

3D shapes (line drawings). name: cube, cuboid, cylinder, cone, sphere, sqpyramid, tripyramid, triprism

`function solid(name, size = 28)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_solid.png" height="140">

Example (from Y1_012.name3d):

```json
{"figure":"D.solid","args":["sphere",26]}
```

Used by 11 questions, e.g. `Y1_012.name3d`, `Y2_012.solid`, `Y2_NC_18.faces`, `Y2_NC_18.which`, `Y3_NC_15.sort`

## D.convGraph

place several figures side by side with captions. Conversion graph: a straight line through 0 (y = x * k). o = {xmax, ymax, xstep, ystep, xminor, yminor, k, xlab, ylab, width, height,. reads:[{x}|{y}] } — each read is drawn (on the scheme only) as red dashed guide lines. from the given axis value to the line and across to the other axis.

`function convGraph(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_convGraph.png" height="140">

Example (from Y6_NC_13.convgraph):

```json
{"figure":"D.convGraph","args":[{"xmax":50,"ymax":60,"xstep":10,"ystep":10,"xminor":5,"yminor":2,"k":1.2,"xlab":"pounds (£)","ylab":"euros (€)","reads":[{"x":5}]},"$A"]}
```

Used by 2 questions, e.g. `Y6_NC_13.convgraph`, `Y6_NC_21.convgraph-beyond`

## D.cubes

Model made of unit cubes, drawn on isometric dotty paper. o = {cubes:[[x, y, z], ..] (whole numbers, z up), s (mm per cube edge), dots (true: iso dot paper),. ans:[[x,y,z]] cubes drawn only on the scheme, in red outline}

`function cubes(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_cubes.png" height="140">

Example (from Y4_NC_08.cuboid):

```json
{"figure":"D.cubes","args":[{"cubes":[[0,0,0],[0,0,1],[0,0,2],[0,1,0],[0,1,1],[0,1,2],[1,0,0],[1,0,1],[1,0,2],[1,1,0],[1,1,1],[1,1,2],[2,0,0],[2,0,1],[2,0,2],[2,1,0],[2,1,1],[2,1,2],[3,0,0],[3,0,1],[3,0,2],[3,1,0],[3,1,1],[3,1,2],[4,0,0],[4,0,1],[4,0,2],[4,1,0],[4,1,1],[4,1,2]],"s":5.5,"dots":false},"$A"]}
```

Used by 5 questions, e.g. `Y4_NC_08.cuboid`, `Y6_NC_16.cubes-cuboid`, `Y5_NC_18.cubes-complete`, `Y5_NC_23.cubes-count`, `Y5_NC_23.views`

## D.protractor

Protractor laid over an angle, centre on the vertex. o = {deg, side:'right'|'left', r}. side 'right': one arm along the right-hand baseline (read the inner scale, 0 on the right);. side 'left': one arm along the left-hand baseline (read the outer scale, 0 on the left).

`function protractor(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_protractor.png" height="140">

Example (from new_d_n8bvzswy_4_mwtc1a4g.protractor):

```json
{"figure":"D.protractor","args":[{"deg":110,"side":"right"}]}
```

Used by 2 questions, e.g. `new_d_n8bvzswy_4_mwtc1a4g.protractor`, `Y5_018.protractor-mistake`

## D.priceList

Price list / menu card (HTML). o = {title, items:[[name, pence]], note}

`function priceList(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_priceList.png" height="140">

Example (from Y3_NC_09.menu-change):

```json
{"figure":"D.priceList","args":[{"title":"School café","items":[["Flapjack",120],["Banana",35],["Juice",75],["Cookie",40],["Apple",40]]}]}
```

Used by 2 questions, e.g. `Y3_NC_09.menu-change`, `Y5_NC_19.receipt-complete`

## D.receipt

Shop receipt (HTML). o = {shop, rows:[[name, qty, pence|{a}]], total: pence|{a}, paid, change: pence|{a}}; {a: pence} = answer box

`function receipt(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_receipt.png" height="140">

Example (from Y4_NC_18.receipt-missing):

```json
{"figure":"D.receipt","args":[{"shop":"Corner Shop","rows":[["Rubber",1,60],["Ruler",1,{"a":100}],["Sharpener",1,120]],"total":280},"$A"]}
```

Used by 2 questions, e.g. `Y4_NC_18.receipt-missing`, `Y5_NC_19.receipt-complete`

## D.digital

Digital clock (seven-segment). o = {h, m, mode:'24'|'12', ampm:true (12-hour: show am/pm), ans:true (digits only on the scheme), size}. mode '24': 07:05 · mode '12': 7:05 with optional am/pm.

`function digital(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_digital.png" height="140">

Example (from Y4_NC_19.draw-hands):

```json
{"figure":"D.digital","args":[{"h":19,"m":0,"mode":"24"}]}
```

Used by 4 questions, e.g. `Y4_NC_19.draw-hands`, `Y4_NC_19.digital-write`, `Y3_NC_11.digital-duration`, `new_d_afe4i7p9_5_mwt9fuwx.digital-fast`

## D.calendar

month calendar: {year, month (0-11), ring:[days to circle], title}

`function calendar(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_calendar.png" height="140">

Example (from Y1_NC_11.calendar-day):

```json
{"figure":"D.calendar","args":[{"year":2028,"month":0,"ring":[17]}]}
```

Used by 3 questions, e.g. `Y1_NC_11.calendar-day`, `Y3_NC_12.calendar-month`, `Y4_NC_20.calendar-weeks`

## D.venn

Venn diagram with two circles inside a box. o = {labels:[a, b], a:[], both:[], b:[], none:[], ans:true (all items are answers)}. Items listed per region; when o.ans, the items show only on the scheme, in red.

`function venn(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_venn.png" height="140">

Example (from Y3_009.sort):

```json
{"figure":"D.venn","args":[{"labels":["Multiples of 2","Multiples of 5"],"a":[4,16],"both":[40],"b":[55],"none":[59],"ans":true},"$A"]}
```

Used by 4 questions, e.g. `Y3_009.sort`, `Y4_008.venn`, `Y5_012.venn-multiples`, `Y6_NC_04.venn-factors`

## D.carroll

Carroll diagram (HTML). o = {cols:[c1, c2], rows:[r1, r2], cells:[[[.],[.]],[[.],[.]]], ans:true}

`function carroll(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_carroll.png" height="140">

Example (from Y5_NC_26.sort):

```json
{"figure":"D.carroll","args":[{"cols":["Regular","Irregular"],"rows":["3 or 4 sides","More than 4 sides"],"cells":[[["B"],["D","E"]],[["F"],["A","C"]]],"ans":true},"$A"]}
```

Used by 3 questions, e.g. `Y5_NC_26.sort`, `Y2_NC_06.carroll-numbers`, `Y4_018.carroll-shapes`

## D.dial

Weighing scales with a round dial (a 300° gauge, min at bottom left, max at bottom right). o = {max, min=0, major, minor, value, unit, fmt, ans:true (pointer only on the scheme: "draw the pointer"), r}

`function dial(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_dial.png" height="140">

Example (from Y2_NC_10.dial):

```json
{"figure":"D.dial","args":[{"max":20,"major":2,"minor":1,"value":1,"unit":"kg"},"$A"]}
```

Used by 5 questions, e.g. `Y2_NC_10.dial`, `Y3_007.dial`, `Y4_007.dial`, `Y5_007.dial`, `Y3_NC_07.dial-difference`

## D.tape

Tape diagram (bar model) with one or more bars. o = { rows: [ {label, parts:[{w=1, text, shade}]} | {label, n, each, text, shade} ],. width=130 (or unit = mm per w), braces:[{row=0, from=0, to=last, side:'above'|'below'|'right', text}] }. text: number, string, '?' or {a: value} (shown in red only on the mark scheme). shade: 'grey' | 'dark' | 'hatch' | 'dots' | 'blue' | 'yellow' | 'green' | 'pink'. A right brace spans rows `from` to `to` (row indexes).

`function tape(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_tape.png" height="140">

Example (examples.json):

```json
{"figure":"D.tape","args":[{"rows":[{"label":"Sam","n":3,"each":"?"},{"label":"Ali","n":1,"text":"?"}],"braces":[{"side":"right","from":0,"to":1,"text":"£48"}]}]}
```

Not used by a Reasoning Papers question yet.

## D.venn3

Venn diagram with three sets. o = {labels:[A,B,C], a, b, c, ab, ac, bc, abc, none: arrays of items, ans:true (items shown only on the scheme)}

`function venn3(o, A)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_venn3.png" height="140">

Example (examples.json):

```json
{"figure":"D.venn3","args":[{"labels":["Even","Multiple of 3","Less than 10"],"a":[14],"b":[15,21],"c":[1,5],"ab":[12],"ac":[2,4],"bc":[3,9],"abc":[6],"none":[25]}]}
```

Not used by a Reasoning Papers question yet.

## D.similar

Two similar shapes side by side. o = {pts (first shape, mm, y down), k (scale factor), labels, labels2 (side labels. for each shape), names:['A','B'], arrow:true ("× k" arrow between), ticks, right, parallel, angles, angles2}

`function similar(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_similar.png" height="140">

Example (examples.json):

```json
{"figure":"D.similar","args":[{"pts":[[0,0],[20,0],[20,12]],"k":2,"labels":["4 cm","3 cm","5 cm"],"labels2":["8 cm","?",""],"names":["A","B"],"arrow":true,"right":[1]}]}
```

Not used by a Reasoning Papers question yet.

## D.unitBox

Box of unit cubes for volume. o = {l, w, h, fill:'full'|'layer'|'edges'|'none'|[[x,y,z]..], s (cube edge mm, default 6),. labels:true (l, w, h written beside the edges), unit:'cm'}

`function unitBox(o)` (in reasoning-papers/src/draw.js)

<img src="gallery/D_unitBox.png" height="140">

Example (examples.json):

```json
{"figure":"D.unitBox","args":[{"l":5,"w":3,"h":4,"fill":"layer","labels":true,"unit":"cm"}]}
```

Not used by a Reasoning Papers question yet.

## FIG.grid4

Four-quadrant coordinate grid (D.grid only draws the first quadrant). o = {min, max (same for x and y), cell, pts:[{x,y,label,ans}], polys:[{pts, label, ans}], every}

`function grid4(o, A)` (in reasoning-papers/src/gens/y6.js)

<img src="gallery/FIG_grid4.png" height="140">

Example (from new_d_afe4i7p9_4_mwt9atwl.reflect-axis):

```json
{"figure":"FIG.grid4","args":[{"min":-6,"max":6,"cell":4.5,"polys":[{"pts":[[3,1],[5,1],[4,4]]},{"pts":[[3,-1],[5,-1],[4,-4]],"ans":true}],"pts":[{"x":3,"y":1,"label":"A"}]},"$A"]}
```

Used by 4 questions, e.g. `new_d_afe4i7p9_4_mwt9atwl.reflect-axis`, `new_d_afe4i7p9_4_mwt9atwl.translate`, `Y6_NC_20.read`, `Y6_NC_20.plot`

## FIG.heightFig

Y6_NC_15 area of parallelograms and triangles. figure with a dashed perpendicular height. kind 'tri' or 'para'; units in cm, drawn to fit

`function heightFig(kind, b, h, off, lab)` (in reasoning-papers/src/gens/y6.js)

<img src="gallery/FIG_heightFig.png" height="140">

Example (from Y6_NC_15.triangle):

```json
{"figure":"FIG.heightFig","args":["tri",12,3,6,{"b":"12 cm","h":"3 cm"}]}
```

Used by 2 questions, e.g. `Y6_NC_15.triangle`, `Y6_NC_15.parallelogram`

## FIG.cuboidFig

Y6_NC_16 volume of cubes and cuboids

`function cuboidFig(l, w, h, o = {})` (in reasoning-papers/src/gens/y6.js)

<img src="gallery/FIG_cuboidFig.png" height="140">

Example (from Y6_NC_16.cuboid):

```json
{"figure":"FIG.cuboidFig","args":[9,2,6,{"lab":["11 m","2 m","6 m"]}]}
```

Used by 2 questions, e.g. `Y6_NC_16.cuboid`, `Y6_NC_16.cubes`

## FIG.netFig

net drawings (mm, y down)

`function netFig(kind, R)` (in reasoning-papers/src/gens/y6.js)

<img src="gallery/FIG_netFig.png" height="140">

Example (from Y6_NC_17.net-name):

```json
{"figure":"FIG.netFig","args":["sqpyramid","$R"]}
```

Used by 1 question, e.g. `Y6_NC_17.net-name`

## FIG.cellFig

squares on a grid (nets, polyominoes): cells [[col,row], ..]

`const cellFig = cells =>` (in reasoning-papers/src/gens/y6.js)

<img src="gallery/FIG_cellFig.png" height="140">

Example (from Y6_NC_17.cube-net):

```json
{"figure":"FIG.cellFig","args":[[[4,0],[3,0],[2,0],[1,0],[0,0],[2,1]]]}
```

Used by 1 question, e.g. `Y6_NC_17.cube-net`

## FIG.crossFig

two crossing straight lines: angle a between them, rot = turn of the first line, labs = angle labels

`function crossFig(a, rot, labs)` (in reasoning-papers/src/gens/y6.js)

<img src="gallery/FIG_crossFig.png" height="140">

Example (from Y6_NC_18.lines):

```json
{"figure":"FIG.crossFig","args":[76,0,["<tspan font-style=\"italic\">x</tspan>","","","104°"]]}
```

Used by 1 question, e.g. `Y6_NC_18.lines`

## FIG.numTri

number triangle: three circles at the corners, three on the sides; each side adds to S

`function numTri(vals, A, blankIdx)` (in reasoning-papers/src/gens/z_pics4.js)

<img src="gallery/FIG_numTri.png" height="140">

Example (from Y3_008.number-triangle):

```json
{"figure":"FIG.numTri","args":[[13,3,11,24,26,16],"$A",[3,4,5]]}
```

Used by 1 question, e.g. `Y3_008.number-triangle`

## FIG.mapSvg

squared map with places and compass: {cols, rows, cell, places, scale, path, ansPath (path drawn on the mark scheme)}

`function mapSvg(o, A)` (in reasoning-papers/src/gens/z_pics4.js)

<img src="gallery/FIG_mapSvg.png" height="140">

Example (from Y2_NC_19.map-directions):

```json
{"figure":"FIG.mapSvg","args":[{"cols":9,"rows":6,"places":[{"name":"Library","x":2,"y":0},{"name":"Farm","x":7,"y":4},{"name":"Shop","x":0,"y":4},{"name":"School","x":3,"y":2},{"name":"Pond","x":4,"y":1},{"name":"Church","x":2,"y":3}],"ansPath":[[2,0],[3,0],[3,2]]},"$A"]}
```

Used by 2 questions, e.g. `Y2_NC_19.map-directions`, `Y6_010.map-scale`

## FIG.viewGrid

views of a cube model

`function viewGrid(h, A, ans) {   // h = column heights left to right, drawn as a front/side view` (in reasoning-papers/src/gens/z_pics4.js)

<img src="gallery/FIG_viewGrid.png" height="140">

Example (from Y5_NC_23.views):

```json
{"figure":"FIG.viewGrid","args":[[1,3]]}
```

Used by 1 question, e.g. `Y5_NC_23.views`

## FIG.patternSvg

matchstick or tile pattern p ({name: squares, triangles, border..} from PATTERNS) at step n

`function patternSvg(p, n)` (in reasoning-papers/src/gens/z_pics4.js)

<img src="gallery/FIG_patternSvg.png" height="140">

Example (from Y6_NC_10.pattern-term):

```json
{"figure":"FIG.patternSvg","args":[{"name":"triangles","rule":["2","1"],"unit":"matchsticks"},1]}
```

Used by 2 questions, e.g. `Y6_NC_10.pattern-term`, `Y6_NC_10.pattern-formula`

## FIG.balance

balance scale with labelled weights in each pan: left/right are lists of labels

`function balance(left, right)` (in reasoning-papers/src/gens/z_pics4.js)

<img src="gallery/FIG_balance.png" height="140">

Example (from Y5_NC_09.balance-bricks):

```json
{"figure":"FIG.balance","args":[[{"kind":"big"},{"kind":"big"},{"kind":"big"}],[{"kind":"small"},{"kind":"small"},{"kind":"small"},{"kind":"small"}]]}
```

Used by 2 questions, e.g. `Y5_NC_09.balance-bricks`, `Y6_011.balance-two`

## FIG.strips

overlapping strips

`function strips(n, Lmm, Omm, labelL, labelO)` (in reasoning-papers/src/gens/z_pics4.js)

<img src="gallery/FIG_strips.png" height="140">

Example (from Y5_NC_06.strips):

```json
{"figure":"FIG.strips","args":[5,33,8.8,"15 cm","4 cm"]}
```

Used by 1 question, e.g. `Y5_NC_06.strips`

## FIG.dice

3D dice showing three faces (pip counts top, left, right); arrow shows a roll direction

`function dice(top, left, right, arrow)` (in reasoning-papers/src/gens/z_pics4.js)

<img src="gallery/FIG_dice.png" height="140">

Example (from Y5_NC_23.dice-hidden):

```json
{"figure":"FIG.dice","args":[4,1,2]}
```

Used by 2 questions, e.g. `Y5_NC_23.dice-hidden`, `Y6_NC_17.dice-roll`

## FIG.bars

bar models. comparison bars: rows [{label, units, unitW, text}], one row may carry {a} text

`function bars(rows, o, A)` (in reasoning-papers/src/gens/z_pics5.js)

<img src="gallery/FIG_bars.png" height="140">

Example (from Y2_007.bar-compare):

```json
{"figure":"FIG.bars","args":[[{"label":"Omar","len":8.875,"text":"71"},{"label":"Grace","len":7.5,"text":"60"}],{"unitW":8,"brace":[7.5,8.875,"11",true]},"$A"]}
```

Used by 2 questions, e.g. `Y2_007.bar-compare`, `Y6_010.bar-ratio`

## FIG.pvChart

place value chart: heads ["Th","H","T","O"], cells (HTML per column, e.g. dots or digits)

`function pvChart(heads, cells)` (in reasoning-papers/src/gens/z_pics5.js)

<img src="gallery/FIG_pvChart.png" height="140">

Example (from Y4_005.pv-chart):

```json
{"figure":"FIG.pvChart","args":[["Th","H","T","O"],["<svg viewBox=\"0 0 18 18\" style=\"width:18mm;height:18mm\"><circle cx=\"3.5\" cy=\"3.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"8.5\" cy=\"3.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"13.5\" cy=\"3.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"3.5\" cy=\"8.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"8.5\" cy=\"8.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"13.5\" cy=\"8.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"3.5\" cy=\"13.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"8.5\" cy=\"13.5\" r=\"1.9\" class=\"pvdot\"/></svg>","<svg viewBox=\"0 0 18 18\" style=\"width:18mm;height:18mm\"><circle cx=\"3.5\" cy=\"3.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"8.5\" cy=\"3.5\" r=\"1.9\" class=\"pvdot\"/></svg>","<svg viewBox=\"0 0 18 18\" style=\"width:18mm;height:18mm\"><circle cx=\"3.5\" cy=\"3.5\" r=\"1.9\" class=\"pvdot\"/></svg>","<svg viewBox=\"0 0 18 18\" style=\"width:18mm;height:18mm\"><circle cx=\"3.5\" cy=\"3.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"8.5\" cy=\"3.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"13.5\" cy=\"3.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"3.5\" cy=\"8.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"8.5\" cy=\"8.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"13.5\" cy=\"8.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"3.5\" cy=\"13.5\" r=\"1.9\" class=\"pvdot\"/><circle cx=\"8.5\" cy=\"13.5\" r=\"1.9\" class=\"pvdot\"/></svg>"]]}
```

Used by 1 question, e.g. `Y4_005.pv-chart`

## FIG.blocks

base-10 blocks and counters. base-10 blocks: h hundreds, t tens, o ones

`function blocks(h, t, o)` (in reasoning-papers/src/gens/z_pics5.js)

<img src="gallery/FIG_blocks.png" height="140">

Example (from Y3_005.blocks):

```json
{"figure":"FIG.blocks","args":[3,0,5]}
```

Used by 2 questions, e.g. `Y3_005.blocks`, `Y3_005.blocks-exchange`

## FIG.counters

place value counters: list of [value, count], e.g. [[100,3],[10,4],[1,7]]

`function counters(list) {   // list of [value, count]` (in reasoning-papers/src/gens/z_pics5.js)

<img src="gallery/FIG_counters.png" height="140">

Example (from Y4_005.counters):

```json
{"figure":"FIG.counters","args":[[[1000,1],[100,12],[10,3],[1,1]]]}
```

Used by 1 question, e.g. `Y4_005.counters`

## FIG.gattegno

Gattegno chart: rows (place values, e.g. [100,10,1]), rings ["k@row"] circled, ansRings circled on the mark scheme

`function gattegno(rows, rings, ansRings, A)` (in reasoning-papers/src/gens/z_pics5.js)

<img src="gallery/FIG_gattegno.png" height="140">

Example (from Y6_005.gattegno):

```json
{"figure":"FIG.gattegno","args":[[100,10,1,0.1,0.01],["3@0.01","6@10","7@0.1"],[],"$A"]}
```

Used by 2 questions, e.g. `Y6_005.gattegno`, `new_d_n8bvzswy_11_mwux59o2.gattegno`

## FIG.grid

written-method layouts. digit grid: rows of strings/arrays right-aligned into W columns; cell value {a:d} = answer box; lines under rows in `rules`

`function grid(rows, W, A, o = {})` (in reasoning-papers/src/gens/z_pics5.js)

<img src="gallery/FIG_grid.png" height="140">

Example (from Y5_013.short-mult-layout):

```json
{"figure":"FIG.grid","args":[[{"cells":[6,6,4,{"a":3}]},{"cells":[3],"op":"×"},{"cells":[1,{"a":9},9,{"a":2},9],"rule":true,"double":true}],6,"$A"]}
```

Used by 2 questions, e.g. `Y5_013.short-mult-layout`, `new_d_n8bvzswy_3_mwtbupcg.long-mult-layout`

## FIG.beads

bead string of n beads, colours change every colourEvery; cover [a,b] hides beads a to b under a cloth

`function beads(n, cover, colourEvery = 5)` (in reasoning-papers/src/gens/z_pics5.js)

<img src="gallery/FIG_beads.png" height="140">

Example (from Y1_011.bead-string):

```json
{"figure":"FIG.beads","args":[10,[0,6],5]}
```

Used by 1 question, e.g. `Y1_011.bead-string`

## FIG.rekenrek

rekenrek (two rows of 10 beads): top and bottom = beads pushed left

`function rekenrek(top, bottom)` (in reasoning-papers/src/gens/z_pics5.js)

<img src="gallery/FIG_rekenrek.png" height="140">

Example (from Y2_006.rekenrek):

```json
{"figure":"FIG.rekenrek","args":[8,3]}
```

Used by 1 question, e.g. `Y2_006.rekenrek`

