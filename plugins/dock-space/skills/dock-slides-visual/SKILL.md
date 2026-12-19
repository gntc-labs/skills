---
name: dock-slides-visual
description: The look of every Dock deck, built from native objects, with style packs for torn-paper collage, kinetic typography, retro CRT, board explainer, pixel art. It applies to every deck, after dock-slides; style-packs covers a style, mood or "video-like" ask (拼貼, 撕紙, 動態字, 復古, 像素, 視覺化說明).
---

# High-design decks in Dock

Load `dock-slides` first: its plan, art direction, numbers, writing rules and rubric all still apply. This page
adds the visual layer. Every recipe below was built through the MCP tools on Dock staging and read
back. A note that starts with **Today** and an issue number describes current behaviour that issue
is changing; check the issue before you work around it.

**Native first** (`dock-slides`) holds for every recipe here, each built from real text, shapes with
custom geometry, picture fills, effects, rotation and blend. A block that stays live is section 3.11.

If your host defers tool schemas, load these in one search:
`dock_slides_apply`, `dock_slides_script`, `dock_slides_verb_search`, `dock_slides_verb_describe`,
`dock_slides_lint`, `dock_slides_render`, `dock_slides_verify`,
`dock_slides_layouts`, `dock_slides_insert_from_asset`, `dock_slides_arrange`, `dock_slides_get`, `dock_slides_read`, `dock_slides_create`,
`dock_slides_export`, `dock_slides_upsert_chart`, `dock_slides_upsert_table`, `dock_brand_kit_apply`, `dock_asset_upload`, `dock_library_search`, `dock_slides_library_place`, `dock_image_search` when the deck needs them.

## Modules

Read a module's file when its trigger is true. A section number this page lacks (2, 3.1, 3.2,
3.6 to 3.8, 3.10, 3.11, 7) names the module that holds it.

- [`dock-slides-visual/style-packs`](references/style-packs.md): a named style or mood (拼貼, 撕紙, 動態字, 復古, 像素, 視覺化說明); torn paper,
  tape, stamps. The five packs of 4; 3.1, 3.2.
- [`dock-slides-visual/motion`](references/motion.md): a Morph, transition, entrance or build, and the motion check. 3.6 to 3.8; the
  motion score's rules; verify 5, 6.
- [`dock-slides-visual/dock-originals`](references/dock-originals.md): Dock's own transitions at a signature moment. 3.7.
- [`dock-slides-visual/effects-and-diagrams`](references/effects-and-diagrams.md): a chart's look or build, a SmartArt diagram, `EmbedFont`, a
  picture inside glyphs, an SVG picture to edit or split. 3.9; 3.10.
- [`dock-slides-visual/html-block`](references/html-block.md): an HTML block's page.
- [`dock-slides-visual/html-block-live`](references/html-block-live.md): a block that stays live. 3.11.
- [`dock-slides-visual/assets`](references/assets.md): picture bytes you supply, or a whole .pptx. 2, 2.1.
- [`dock-slides-visual/verbs-and-checks`](references/verbs-and-checks.md): finding a verb, a run, cell or series by index, read-back, lint keys.
  Verify 1, 3.
- [`dock-slides-visual/new-look`](references/new-look.md): a new template, theme, style, colours or fonts for a built deck. 7.
- [`dock-slides-visual/bespoke`](references/bespoke.md): named by Dock's instructions for a 精緻 / Polished deck.

## 0. Storyboard before the first slide

A deck's look is its art direction ([`dock-slides/plan`](../dock-slides/references/plan.md)) plus a sequence of compositions. The art
direction is a pack from section 4 when the user names a style, and your own at the same detail
when they do not (section 4 ends with a kit to start from); either way it is locked into the theme
once. The compositions are the storyboard, and they are what makes a deck worth looking at. Write
the storyboard into the plan ([`dock-slides/plan`](../dock-slides/references/plan.md), each slide's `composition`) before you build
anything. A roster or catalog is the exception: its items are one pattern repeated on one layout
([`dock-slides/compose`](../dock-slides/references/compose.md)), so it takes the art direction and the motif but no storyboard.

- **A motif** that carries the deck's concept, runs through every slide and changes place: a lime
  rule that crosses the cover, splits two lines on the next slide and becomes the axis of the
  closing diagram; one notebook whose page changes kind. Name it in the art direction.
- **A composition per slide**, drawn from this set and its kin: a giant word cropped off an edge
  (3.4); a full-colour inversion slide; bands that mask the words they carry; a word filled with a
  picture (3.10); a grid of letters, one of them pushed in by Morph; scattered items on one half
  pulled into a grid on the other; a full-bleed picture with text laid on it; comic panels; cards
  or sticky notes at small tilts (3.1); speech bubbles that build in order; a map. A structure in
  the content takes its own diagram rather than a row of cards: a cycle, a Venn, a hub and spokes or
  an org chart (`AddDiagram`, 3.9); levels or a narrowing as a pyramid or funnel of stacked
  trapezoids; a journey as a curved path with stops (custGeom `C` segments, 3.9); dates on a drawn
  axis. Each slide takes a different one from its neighbours, and a deck is not mostly cards, boxes
  and step nodes.
- **A box set apart by its fill, outline or a chip**, never by an accent bar or stripe along one edge.
- **A motion score**: the moves between and within slides, written slide by slide before any
  motion is added. Motion in a keynote is spent like emphasis in a sentence: a deck where every
  slide moves has no moment that stands out.
  Its grammar, signature move, budget, cue, continuity and stillness are in [`dock-slides-visual/motion`](references/motion.md).

The storyboard is done when, read top to bottom, slide N never predicts slide N+1's composition,
every slide names the one thing that reads first, and every animation in the motion score answers
"what does it reveal, on which line". Build slide 1 to its frame and render it once, alone, against
the style: it fixes the art direction. Then build every later slide to its own frame and render
them together, eight per call ([`dock-slides/check`](../dock-slides/references/check.md)).

## 1. How every verb is sent

- **MCP end to end is the default.** Build several slides with ONE `dock_slides_script`
  (`dock-slides`, **Several slides of native objects: one script**): emit each slide's ops together,
  its shapes as one `DrawStyled`, and it sends neighbouring ops as one atomic apply (up to 100); the same
  `idempotency_key` resumes it. It sends each slide's shapes first, then the ops that style them, then
  their picture fills, which the script sends bare, up to 20 a call. A slide of styled
  cards is about four applies and one script sends at most 40: about ten such slides, more with every
  slide added first. Past that the refusal says how to split. Build or fix one slide with ONE `dock_slides_apply` call,
  `execution:"atomic"` (one commit, about a second). A generated .pptx (section 2.1) only saves
  calls, for many repeated pages.
- **One op per element.** A shape, text box or line with its fill (solid, gradient, alpha),
  outline, glow, shadow and styled paragraphs (text glow / shadow too) is ONE `DrawShape` /
  `DrawLine` op; a picture with its crop, opacity, rounded or preset frame, border, glow and shadow
  is ONE `DrawImage` op; each one's arguments are in `dock_slides_verb_describe`. Style with separate verbs only
  what they do not carry: custom geometry, texture and picture fills, blend, 3-D, WordArt, a
  picture's recolour.
- **Shapes that share a look: ONE `DrawStyled` op.** Name each look once in `styles` (every
  `DrawShape` field except `slide`, `x`, `y`, `w`, `h`, `placeholder` and the words), then list each slide's shapes
  as rows `[style, x, y, w, h, paragraphs?, extra?]`. A paragraph is a string, laid over the style's
  `text.paragraphs` entry at its position (or the last entry); write a paragraph object instead for
  runs. `extra` holds `DrawShape` fields for that one row (`name`, `rotation`, a different `fill`).
  A slide's title row carries `{"placeholder": "title"}` (`"ctrTitle"` on a cover) in its `extra`, as
  in the example; a style holding `placeholder` is refused. It takes effect only once the title
  seating hold is released; until then the row lands as the text box. A
  list in x, y, w or h draws one shape per entry. The server expands it into the plain `DrawShape`
  ops, so the result, the undo and the refusals are the same as writing them out, at about half the
  output. Indexes (`@<index>`, `minted`) count the expanded shapes in row order. Use it for every
  title, body, card, label and repeated mark; keep one-off shapes as `DrawShape`.

  ```json
  {
    "method": "DrawStyled",
    "styles": {
      "title": {
        "textBox": true,
        "text": {
          "font": "Inter",
          "eaFont": "Noto Sans TC",
          "color": "0F172A",
          "insets": { "left": 0, "top": 0, "right": 0, "bottom": 0 },
          "paragraphs": [{ "size": 36, "bold": true }]
        }
      },
      "card": {
        "geom": "roundRect",
        "fill": { "color": "1E3A8A" },
        "text": {
          "font": "Inter",
          "eaFont": "Noto Sans TC",
          "color": "FFFFFF",
          "anchor": "top",
          "paragraphs": [{ "size": 40, "bold": true }, { "size": 14 }]
        }
      },
      "dot": { "geom": "ellipse", "fill": { "color": "FBBF24" } }
    },
    "slides": {
      "sl3": [
        ["title", 60, 40, 840, 70, ["三個數字"], { "placeholder": "title" }],
        ["card", 60, 160, 260, 180, ["2.4M", "每月人次"]],
        ["card", 350, 160, 260, 180, ["61%", "一次性餐具"]],
        ["dot", [60, 90, 120, 150], 380, 12, 12]
      ]
    }
  }
  ```

- Find a verb, read a value back, date a run or cell by `asOfSeq`: [`dock-slides-visual/verbs-and-checks`](references/verbs-and-checks.md).
- Send every verb on this page through `dock_slides_apply` (`ops`, `execution`, `idempotency_key`,
  `summary`), or emit it from a script. One apply call carries one slide or a small edit: up to 100
  ops atomic once `DrawStyled` rows are expanded, 20 resumable. Creates, solid and gradient
  backgrounds, theme fonts, transitions, charts, animations and HTML blocks alike. A script sends
  `SetShapePictureFill`, picture backgrounds and `AddImage` bare. A room transaction can carry
  `AddImage` and picture backgrounds (`SetSlideBgFill`), but an older tab can block staged media.
  Atomic apply refuses `SetShapePictureFill`. Send it resumable, or use `DrawImage` to draw a picture
  atomically. A refusal in the atomic pre-check sends nothing, so fix that op and re-send the same call.
- **Build a slide in one script where you can.** Create each element styled (`DrawStyled` /
  `DrawShape` / `DrawLine` / `DrawImage`), and give whatever it does not carry by `"@<index>"`, the index of
  the op that made it: `{"method":"SetShapeName","slide":"sl3","shape":"@0","name":"!!motif"}`. A verb's
  `slide` field takes `"@<index>"`, and so does the `shape` field of most verbs, in a script (`SetCustGeom`,
  picture fills and names included) and in an apply. Where a field cannot (a verb
  that creates a shape itself, such as `DupShape`, or one like `SetFont`), the refusal names the field:
  send that op in a later call, by the number dock_slides_get prints. Effect refs: [`dock-slides-visual/motion`](references/motion.md).
  Read `dock_slides_get {geometry:"boxes"}` only to address shapes an EARLIER call made, and map their
  `{#n}` ids in creation order (on a blank slide of a new deck they run 2, 3, 4…). The `sid_…` handle
  a create returns is not an edit id, except for the four SmartArt verbs the diagram bullet of [`dock-slides-visual/effects-and-diagrams`](references/effects-and-diagrams.md) names.
- New slides: `AddSlideWithLayout {slide:"end", layoutRef}` with the Blank layout's `stableRef` from
  `dock_slides_layouts` gives an empty slide, and `AddSlideOnLayout {slide:"end"}` gives empty
  placeholders; both render blank. A second `"end"` in one call means the slide the first one added,
  so several slides added in one call, atomic or not, land in the order they are written. A
  bare `AddSlide` writes a literal "Click to add title" run (lint reports it as `prompt-text`), so
  write its title or delete it.
- Text: `AddText` and `SetText` take one paragraph. Several lines go through `SetParagraphs` with
  `paras` as a JSON string: `[{"srcP":0,"segs":[{"cid":null,"text":"line 1"}]},{"srcP":0,"segs":[{"cid":null,"text":"line 2"}]}]`.
  Style a whole box with `StyleShape attr ∈ b, sz, color, spc, font, eafont` (values are strings:
  `"1"`, `"64"`, `"#111111"`); `spc` takes −5..20.
- Display text boxes, so the editor and the server render break lines the same way for big words:
  draw them with `DrawShape` `text` `insets` of 0 on every side, `autofit: "none"` and `wrap: false`
  (a boolean). On a box that exists, `SetBodyPr` takes the same as `ins "0,0,0,0"`, `autofit "none"`
  and `wrap "none"`. The vertical anchor is `text.anchor` (`top`, `middle`, `bottom`) or `SetAnchor`.

## 3. Recipes

### 3.3 Glow and text shadow

- Text glow: `SetTextEffect {effect:"glow", opts:"rad=10,color=FF9A00,alpha=38"}` on large type,
  `rad=6,…,alpha=32` on medium. Shape glow: `SetShapeEffect {effect:"glow", opts:"rad=7,color=FF9A00,alpha=45"}`.
- Hard text shadow (cut-paper type): `SetTextEffect {effect:"shadow", opts:"blur=0,dist=4,angle=45,color=000000,alpha=100"}`;
  `opts:""` removes it.
- `SetShapeEffect` with `shadow` or `glow` and no `opts` replaces the whole effect list; with `opts`
  it changes that one effect. The inner shadow is `innerShdw`.

### 3.4 Type

- **Lock the faces in the theme** with `SetMasterThemeFonts {masterRef:"0", fonts:<JSON string>}`:
  `{"name":"Retro","major":{"typeface":"IBM Plex Mono"},"minor":{"typeface":"IBM Plex Mono"},"majorEa":{"typeface":"Noto Sans TC","scripts":[{"script":"Hant","typeface":"Noto Sans TC"}]},"minorEa":{"typeface":"Noto Sans TC","scripts":[{"script":"Hant","typeface":"Noto Sans TC"}]}}`.
  The CJK slots are `majorEa` / `minorEa`. Text you never `SetFont` keeps following the theme.
  `major` / `minor` draw every Latin letter: for slides in a language other than Chinese, Japanese or
  Korean put a Latin face there (Noto Sans, Gelasio, IBM Plex Mono) and the CJK face in the CJK slots only.
- **Faces the server render draws:** the list is the [`dock-slides/type`](../dock-slides/references/type.md) module, pixel faces
  (VT323, Press Start 2P, DotGothic16) included, and it holds when a run names a face on its own too. Render one
  test line beside a made-up name before you build on a face that list does not name; a face the render lacks goes
  in with `EmbedFont` (3.10).
- **Heavy CJK, and bold on a one-weight face:** [`dock-slides/type`](../dock-slides/references/type.md).
- **Giant type:** 300–620 pt, `spc -5`, `wrap none`, boxes allowed to bleed off the slide. For a
  glyph top at `top`, place the box at `y = top − 0.08·size` for CJK and `top − 0.23·size` for
  numerals. A rotated word: `SetRot 90` on a box sized about 640 × 1.2·size, centred.

### 3.5 Backgrounds

`SetSlideBg {hexOrNone:"#0E1217"}` for a flat colour; `SetSlideBgFill` for the rest:
`kind:"grad"` (above), `kind:"pic", opts:"fit=stretch"` for a full-slide picture (1920×1080
scanlines, an illustration), `kind:"pic", opts:"fit=tile,sx=60,sy=60"` for a paper texture.
`imgB64` is `""` for every kind but `pic`. The background cannot be animated; animate the objects
on it. Read it back as the slide's `background.kind`, not as an item.

### 3.9 Charts and diagrams

Charts and SmartArt diagrams: [`dock-slides-visual/effects-and-diagrams`](references/effects-and-diagrams.md).

- Many small blocks (pixel art, LED bars, progress cells, a dotted rule) are ONE custGeom with many
  `M…Z` subpaths. A smooth curve is custGeom with `C` segments, `SetShapeFill "none"` and a
  `SetShapeLine`. Arrows: `AddLine {head:"none", tail:"triangle"}`, `SetLineDash "dash"`.

## 4. Style packs

In a presented deck body text stays at 16 pt or more and labels at 12 pt or more on every card and footer: when text does not fit, make the card larger or say less, keeping the size.

The five packs (Collage, Kinetic, Retro CRT, Board explainer, Pixel): [`dock-slides-visual/style-packs`](references/style-packs.md).

**Your own art direction.** With no named style, write one from the brand and the argument to the
same detail as a pack of [`dock-slides-visual/style-packs`](references/style-packs.md). Where nothing better comes to mind, start from this kit; a better idea
replaces any line of it once the plan says why. A 精緻 / Polished deck whose instructions name
[`dock-slides-visual/bespoke`](references/bespoke.md) never starts from it: that page designs the deck from its subject.

- Background: a gradient (3.5) on most slides, `type=radial` on an inversion slide.
- Cards and bands: `DrawShape` with a two-stop gradient and the soft shadow of 3.1 ([`dock-slides-visual/style-packs`](references/style-packs.md)).
- An overlay on a picture or colour field: alpha 70–85.
- Display type and big numbers: a text gradient (`SetTextRangeFill`) or the hard shadow of 3.3.
- Pictures from `dock_image_search` for named subjects,
  each placed by one `DrawImage` (crop, an ellipse or rounded frame, shadow) and tied to the
  palette with `SetImageEffect` (duotone or tint), except in an upgrade of an old presentation,
  where every picture keeps its own colours.
- A table inside the deck's material (a dark ground or a card with depth), styled by
  `dock_slides_upsert_table`'s `style`: header filled from the palette, total row apart by fill and
  weight, text at body size (16 pt or more when presented). A built-in table style on its own reads
  as a default.
- Motion: fade 500 ms between slides, a Dock Original (3.7) on an act break when the deck is
  presented in Dock (push when it leaves as a .pptx), the motif on Morph 900 ms, numbers
  floatIn with smoothEnd, steps wiped from left, a chart built by category (3.6–3.9).

Keep to effects every surface draws (section 5). Blend, HTML blocks, pageCurl and 3-D bevel fall
outside that set, and glow leaves lint an `overflow` it cannot accept (section 6).

## 5. What shows where

| Effect                                              | Editor | Server render | Play                | PPTX export  |
| --------------------------------------------------- | ------ | ------------- | ------------------- | ------------ |
| custGeom, picture/tile fill, shadow, glow, rotation | ✔      | ✔             | ✔                   | ✔            |
| Theme fonts; the faces in 3.4                       | ✔      | ✔             | ✔                   | ✔            |
| Chiron Hei HK H (heavy CJK)                         | 900    | 900           | 900                 | embedded     |
| Blend                                               | ✔      | ✔             | normal (#23049)     | normal       |
| Morph `!!`                                          | —      | —             | ✔                   | `p159:morph` |
| Morph between two backgrounds (3.6)                 | —      | —             | byObject cross-fade | `p159:morph` |
| Dock Original transitions (3.7)                     | —      | —             | ✔                   | fallback     |
| Slide 1 transition                                  | —      | —             | ✔                   | written      |
| Appear By Letter                                    | —      | —             | whole line (#24908) | written      |
| `▸` / `★` glyphs                                    | ✔      | ✔             | missing             | —            |
| HTML block (3.11)                                   | live   | Fallback      | live                | Fallback     |

## 6. Verify

1. Read back after each write batch ([`dock-slides-visual/verbs-and-checks`](references/verbs-and-checks.md)).
2. `dock_slides_render` the slides you built, up to 8 in one call, and look at each against
   dock-slides's rubric plus one question: does it look like the style asked for?
3. Lint, accepting the errors a style makes on purpose ([`dock-slides-visual/verbs-and-checks`](references/verbs-and-checks.md)).
4. `dock_slides_verify` for slide count, titles and Morph pairs, at most 50 checks a call.
5. Export check, 6. motion check: [`dock-slides-visual/motion`](references/motion.md).
