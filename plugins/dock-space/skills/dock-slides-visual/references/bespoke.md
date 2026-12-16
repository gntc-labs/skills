# A bespoke Polished deck

Load when Dock's instructions name `dock-slides-visual/bespoke` for a 精緻 / Polished deck. It replaces
the art direction of `dock-slides/plan` and the kit at the end of `dock-slides-visual` section 4 for
this deck; the rest of `dock-slides` (numbers, writing, rubric, traps) still holds. No template: the
deck is designed from its subject. Test every slide against three questions: cover the text, is the subject still recognisable?
Is every title a conclusion? Swap the subject, how many slides must be redrawn? (The more, the better.)

## The plan turn: write the brief

Write the brief into the plan's ```dock-plan block: after the slides, as its last key, an `"art"`
object with the deck fields below, `scale` (`title`, `body`, `caption`) and `margin` in points; on every
slide row, after `"composition"`, the slide fields below and `"bg"`: `"light"` or `"dark"`. No tool
takes the brief; the block is its record. Every text: one sentence of at most 300 characters.

**Deck (`art`).**

- `world`: the subject's own story and material, in one sentence ("a 1,800 m cloud forest: fog, moss,
  wet stone, cypress"; "a camera body and its viewfinder"; "a monolith sawn along its seams"). Take
  it from the subject, never from a genre.
- `signature`: 1–2 elements that carry information on every slide that has them: a specimen label that
  records each slide's sample or condition; an LCD readout that gives each slide's own settings; a
  seam that marks what gets cut. Decoration that only looks like the trade (a ruler, a colour bar)
  is not one.
- `accents`: 2–3 colours used only on objects and data; text stays ink or muted. `palette` holds `ink`
  and `paper`; `backgrounds` holds `light` and `dark`, each a `fill` with `ink` and `muted` at 4.5:1.
- `faces`: display and body, the Latin faces the render draws: Noto Sans, Gelasio, IBM Plex Mono
  (Inter and the Garamonds fall back). A CJK face (Noto Sans TC, Noto Serif TC, Chiron Hei HK H) fills
  them only on Chinese, Japanese or Korean slides; elsewhere it goes in `majorEa` / `minorEa`.
- `motherImage`: `shows` (the subject, geometric and simple), `material` (colour, finish, edges),
  `parts` (the parts list every later picture must match), `light` (one hard window light, its
  side), `background` (stone, plaster, wood). No text, logo or real brand in it.

**Each slide.** First its data's `shape`, then the `diagram` that draws that shape:

- `proves`: the one claim the slide makes; the title says it as a conclusion.
- `shape`: comparison, composition, trend, distribution, relationship, process, geography,
  hierarchy, timeline, before-after or quote. A cover or close leaves it out.
- `diagram`: a catalogue number and name from the list below (`#76 stacked arrow`), its variant
  in a few words, or `chart <kind>` for a native chart (bar, line, area, doughnut, scatter, radar).
  A comparison, trend or composition with sourced numbers is a native chart.
- `picture`: `none`, `generated` (derived from the mother image) or `searched` (a real, named thing).
- `motion`: what it re-enacts ("bars grow from the axis", "the layers appear in the order the
  serum sinks in"), or `none`. A slide whose motion you cannot say that way has none.

**Variety.** At least min(6, slides − 2) distinct diagrams; concentric circles, a 2×2, three big
numbers and a plain timeline once each at most; motion on 60% of the slides at most (and builds within
the Build's own limit). At least 5 slides that make no sense for another subject. One set of photos as
evidence: the same subject, one variable changed, 2–3 side by side (one picture cropped into three
works).

**Diagram catalogue.** Process: #03 chevrons, #04 node line, #23 five chevrons, #33 six icons,
#38 chevrons with %, #42 ten-step rings, #72 four stages on an arrow, #87 layered arrows. Timeline:
#08 five-year line, #18 vertical stages, #21 winding path, #30 vertical line, #44 wave, #53 alternating
list, #57 icon timeline, #62 S-curve years, #63 U-turn, #69 roadmap, #74 five points, #75 S-curve,
#90 linked rings. Schedule: #09 quarter Gantt, #16 year Gantt, #41 project Gantt, #61 Gantt with
cards, #70 ring Gantt, #71 swimlane. Dashboard: #10, #17, #40 three small charts, #45, #50 bars with a
line, #59, #65, #79, #81, #86 paired bars. Share: #25 four-part dial, #49 gauge, #64 concentric target,
#67 doughnut. Hierarchy and funnel: #01 funnel, #06 descending bars, #12 and #29 pyramids, #52
descending bars with values, #54 inverted pyramid, #58 five-layer pyramid, #76 stacked arrow.
Contrast: #02 hourglass, #14 halves, #15 problem → solution, #26 challenge vs answer, #27 two circles,
#34 symmetric, #73 two columns, #88 before → after circles. Matrix: #32 four quadrants, #37 four
cards, #39 RACI, #77 SWOT. Relation: #20 three-circle Venn, #60 bubbles, #78 fan-in, #80 two-way loop,
#83 wheel, #85 core with four corners. Cards: #07, #13, #22, #31, #46, #47, #48, #82, #84, #89. People:
#19, #35, each with a portrait. Close: #68. Draw them in the deck's colours with native shapes.

## The Build, in this order

**Mother image, then the cover alone.** Generate the mother image first with `dock_image_generate`,
the prompt written from `motherImage` part by part. Build the cover alone in one `dock_slides_script`,
render it, and redo it once if, its text covered, the subject is not recognisable. No see-through panel, band or scrim behind the cover's text: type on the photo's calm side or a solid block off an edge (half-slide field, accent bar, palette tint ≤60%); darken it (SetImageEffect lum) only while its subject stays clear, else recrop, swap it or go type-only. Ask for the `size` nearest the frame (`2048x1152`,
`1152x2048`, `1536x1024`, `1024x1536` or square) and crop the rest with `DrawImage` crop, never
stretch it. If `dock_image_generate` is unavailable or refused, take the cover picture from `dock_image_search` or draw the subject natively.

**A Chinese title may stand vertical.** A cover title is set horizontally, except when slide 1's title as it ends (the person's edits in) is all Chinese (no Latin letter or half-width digit: ２０％, 二〇二六) in 4–12 characters and the presentation_id ends in 0, 1, 2, 3 or 4, Dock's coin for about one Chinese cover in three: then the cover is composed for a standing title, a split (photo on one side, a solid text area at most 2/3 wide run off the other edge, the one block behind text a cover may have) or a full-bleed photo with a calm side, never a framed photo or a band, and the title stands vertical in the solid area or the calm side, 2 or 3 phrase columns. Decide before the mother image: a
full-bleed one asks it for a calm side. Set it as written (`SetBodyPr` `vert`
`eaVert`, bold, 96–112 pt), one paragraph per column, each ending where a phrase ends (夜市， /
台灣人的 / 晚餐桌), never one character alone; the box the longest column × size + 16 pt tall, other
text off it. A subtitle takes a thinner column beside it; the rest goes
horizontal, 18 pt, in the corners.

**A master and named layouts of the deck's own.** In one `dock_slides_script` before the slides:
`SetThemeColorScheme` with the brief's colours, `SetMasterThemeFonts` with its faces (the CJK slots
too), the master's background and text styles with no bullet on body text, and the master chrome: a
kicker, the slide-number slot (numbers go on after the slides: `dock-slides/numbering`) and a mark. Then
4–8 layouts by `InsertLayout`, each named for its job and carrying the signature element, their
slots made with `InsertPlaceholderOfKind`. Slides then go on those layouts (`AddSlideWithLayout`,
pictures and charts bound with `SetPlaceholderIdx`); only a custom diagram is drawn on the slide
itself, natively. Ask `dock_slides_verb_describe` for each verb's arguments once.

- **Today (#14595):** a layout made in this session refuses `AddLayoutShape` and
  `InsertPlaceholderOfKind` until one `AddLayoutImage` lands on any new layout: send that first, as a
  bare op in `dock_slides_apply` with `execution: "resumable"`, as every op carrying a picture goes.
- **Today (#30489):** `AddMasterText` takes no size: draw the mark as a picture (`AddMasterImage`),
  or put it on each layout.
- **Today (#30491):** `dock_slides_fill` cannot put a picture into an empty picture slot: `DrawImage`
  in the slot's frame, delete the slot, bind the picture with `SetPlaceholderIdx`, then send it back
  behind the title.

**Pictures.** Up to 3 more `dock_image_generate` pictures, each prompt the mother image's
description with one change, so every picture shows the same parts; one `dock_image_search` for
real, named things. Each picture's source goes in its slide's notes.

**Content fact check, before hand-over.** Recompute every derived number on the slides (percentages,
ratios, sums, growth) from the slide's own inputs, and check every concept term against its
definition. Fix or remove what does not hold.

**Weakest three.** Render every slide (at most 8 per call), name the three weakest, fix them, and
render what the fix touched again. Then hand over: Dock lints the whole deck then, and a host that does not runs one `dock_slides_lint` of it first.
