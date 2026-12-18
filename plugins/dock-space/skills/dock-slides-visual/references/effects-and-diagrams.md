# Charts, diagrams and what native cannot draw

Load when a slide carries a chart whose look or build you set, a SmartArt diagram (`AddDiagram`), a face the
render lacks (`EmbedFont`), a picture inside glyphs, or an SVG picture to edit or split into shapes.

### 3.9 Charts and diagrams: charts and SmartArt

- A chart and its look are one `dock_slides_upsert_chart` call, with the `style` that
  `dock-slides/charts` gives.
- Number formats (`labelNumFmt`, `valAxisNumFmt`) are a closed list: a custom code such as `0.0"%"`
  is refused, so send percentages as fractions (0.488) with `0.0%`. A waterfall's `labelNumFmt` (`EditChartEx`) is its own list: describe that verb.
- Chart build: a `wipe` on the chart with `trigger:"onClick"`, `SetAnimationDirection 4`, then
  `SetAnimationChartBuild {build:"category", animBg:0}`. It needs the chart alone in its click group.
  The build makes one effect per category, each on its own click (10 categories, 10 clicks; read
  their refs from `dock_slides_get {animations:true}`). To play them on one click, send
  `SetAnimationTrigger {trigger:"afterPrev"}` for every effect after the first, one per call.
  **Today (#29074):** the build is refused (`animation_build_refused`) on an effect that is not
  `onClick`, so set the build first and change the triggers after.
  Dock plays a build one element per click only on a 2-D column or bar chart (clustered, stacked or
  percent-stacked; one plot, no trendline or data table; data labels on or off) whose every effect
  is that one Wipe or Fade build, each step `onClick` or `afterPrev` with no Delay, Repeat or other
  option. On horizontal or stacked bars only a Wipe By Series or By Category build counts, with no
  negative values, series lines or reversed axis. Any other chart (line, pie, 3-D, combo, Mekko) plays the whole chart once on the first step and the later
  clicks show nothing new; lint warns `anim-chart-build-whole` with the reason. On such a chart,
  add one whole-chart entrance instead of a build.
- A SmartArt diagram: `AddDiagram {slide, layout, x, y, w, h, nodes, seed}` (its fields:
  `dock_slides_verb_describe`). `layout` is a short id (`process1` Basic Process, `default` Basic
  Block List, `cycle2`, `venn1`, `orgChart1`, `radial1`, `hierarchy1`, `pyramid1`, …); `nodes` is
  the text pane, one line per node and a tab before each level (`"CEO\n\tCTO\n\tCFO"`); `seed` is a
  fresh UUID. `process1`, `default`, `cycle2`, `venn1` and `orgChart1` take any frame and node
  count, short of a count refused by name (`cycle2` with 2 top nodes). The measured layouts draw only
  the trees and frames they were measured on: `radial1` one tree (1 top, 4 around it), `hierarchy1`
  any tree of 1 top node with up to 7 nodes in the two levels under it, both at 720 × 420 pt. Any
  other is refused before sending, naming what draws:
  `radial1 … measured on only as 1 top nodes with 4 child nodes each in 720 x 420 pt`. Give it
  what the refusal names. A few other layouts have a frame or count rule of their own, and their
  refusal names it. These drew in the server render at 720 × 420 pt: `process1` (4 nodes), `default`
  (5), `cycle2` (5), `venn1` (3), `orgChart1` (1 top, 3 under it), `radial1` (1 top, 4 around it). **Today
  (#31204):** `hierarchy1` (1 top, 3 or 7 under it) and `pyramid1` (3) are accepted and show an
  empty frame in the server render, thumbnails and the filmstrip; lint reports `dropped-content`,
  which cannot be accepted, for `hierarchy1` and nothing for `pyramid1`. Render every diagram
  slide; when the diagram is blank, draw it from native shapes.
  Edit a diagram by its `{#n}` frame id from `dock_slides_get`, a diagram made in this session
  included: the text, node format, layout, colour and style verbs all take it, and `node:"*"` (every
  node) takes that id, not `0`. Four verbs on a diagram made in this session take the `sid_…` the
  `AddDiagram` returned in `minted` instead, and their refusal names it: `SetDiagramNodeScale`,
  `SetDiagramNodePicture`, `SetDiagramFrameBox` and `ConvertDiagram`; after a checkpoint every verb
  but `ConvertDiagram` takes that `sid_…` too, and `ConvertDiagram` takes the number. A node's id
  is in `dock_slides_read {facets:["text"]}`, whose `refs` may name the frame id: each node row
  carries the `SetDiagramText` that addresses it. A refusal saying the engine gave no reading wrote
  nothing: send the same op again.

### 3.10 When native cannot draw it

- **A face the render lacks:** `EmbedFont` (named `font`: the plain base64 of a subset file you are
  licensed to embed, with every glyph the deck uses, and `subsetted: true`), then set the runs to the
  family name registered at embed time. Send it in a `resumable` call: an `atomic` one refuses
  EmbedFont. The server render, thumbnails and lint draw the embedded face. A glyph missing from the
  subset falls back silently.
- **A picture inside the glyphs:** `SetTextRangePictureFill` (`fit=stretch`) on short, large text.
- **Live motion or shaders:** an HTML block that stays live (section 3.11).

**An SVG picture** (an SVG file inserted as a picture, or PowerPoint's own) is edited by its SVG, not by a
render: the deck read with `facets: ["source"]` gives the SVG as text, and `SetSvgPictureSource` on
`dock_slides_apply` with the slide, the shape, `svg` as base64 of the whole new SVG and that read's
`asOfSeq` replaces it (CLI: `dock slides svg-picture get` / `set-source --svg <file>`). Leave `png` out:
the edit stage draws the SVG at once, and an editor with the deck open draws the picture thumbnails and
exports show, which keep a grey placeholder until then. Script, `foreignObject`, event handlers and
links out of the document are refused, not stripped.

To make an SVG picture editable, split it, as the editor's 拆成圖層 does:
`dock slides svg-picture split <deck-id> --slide <sl> --shape <id> --json` replaces it, in place, with the
shapes, paths and text boxes its SVG draws, in one group that keeps its alt text. Like `html-block
convert` it needs Chrome, Chromium or Edge on the machine: the shapes are compared with the picture there
before anything is written. It refuses, with nothing written, a flipped, grouped or cropped picture, one
with an outline, effect, link or lock, and an SVG using a filter other than one blur on a filled ellipse or
rectangle, masks, clip paths, patterns, embedded images, text with a dashed outline, a faded group whose shapes
overlap, a marker drawn past its own box, a stylesheet rule beyond type, class and id, or a gradient that
repeats, reflects, colours a line or text, or is round but stretched or off its shape's centre. Markers become
shapes grouped with their line; a shape's other gradients become gradient fills; a blur becomes a soft edge; a
group's opacity fades each shape in it; a text outline becomes the text's own, and `paint-order: stroke` (a halo)
draws it under the letters. 「Revert this run」 takes it back until the deck is checkpointed past it.
