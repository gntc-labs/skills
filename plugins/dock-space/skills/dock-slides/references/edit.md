# Change an existing deck

Load when you change slides that already exist, or read a write's answer beyond its `outcome`.

Write a deck's words with tools that write many things at once: `dock_slides_compose`,
`dock_slides_fill`, `dock_slides_replace_text`,
`dock_slides_manage`, `dock_slides_arrange` to move (a group whole), align, distribute, group, ungroup or restack objects,
and `dock_slides_add_flowchart`. Later changes (a
font size, a position, a colour, a single word, a picture: `dock-slides/pictures`) are ops you `emit` from
ONE `dock_slides_script` for every slide (CLI: `dock slides apply <deck-id>`, `ops`/`execution`/`summary`
as flags or in `--args`; a missing `idempotency_key` is minted, printed on stderr). At most 100 ops a
call: split a larger edit by slide, each its own atomic call. An op that names a slide, a run, a table cell or a chart series by its number takes the
`asOfSeq` of the read that number came from, beside `script` (CLI: `--as-of-seq`). Never type a slide's words shape
by shape (`SetText` per box).

Slide background: `SetSlideBg` (a colour) or `SetSlideBgFill` (gradient, picture, pattern), never
a full-slide picture; `dock_slides_get` `geometry: true` reads it. `DelShape` on a group's id deletes it
with its children; `SetGroupBox` resizes it.

**Added to a deck that exists, a slide, chart or table wears its look:** read a neighbour's fonts
and colours (`dock_slides_read`, `facets:["text"]`) and use them; recolour a chart
(`dock_slides_upsert_chart` `style`) and a table (`SetTableCell`).

A chart's numbers or data labels in a deck that exists change as `dock-slides/charts` says.

A longer text in a card's box with no `autofit` `norm`:
send `SetBodyPr` `attr: "autofit"`, `val: "norm"` in the same write as the text. The grown text
is drawn smaller than its siblings', which lint does not flag: render the slide and fix what shows (a
run smaller than its neighbours', a number broken across two lines) by shortening the text or widening
the box and its siblings.

`dock_slides_get` answers in two shapes, and a script checks which: with no `slides`, JSON whose `markdown` holds the outline (`asOfSeq`, `slideIds` beside it); with `slides` alone, plain text, `geometry:"boxes"` lines, one per shape, under an `asOfSeq …` header. A hidden slide's heading ends ` (hidden)` in both.

`dock_slides_read` reads a deck by facet when `dock_slides_get` prints too little. An edit a person should adopt or reject goes through `dock_slides_propose`; `dock_slides_render_proposal` pictures it.

A script's own op count is an op index, never a shape id: it is `"@<n>"` inside that script, and a later
call addresses the shape by the `address` its `minted` entry gives. To clear a slide, send one `DelShape`
per shape in one script (`shape` is the `id` `outline()` gives), or `DelSlide` it and add it again on its
layout. When the clear is refused, fix it before writing that slide.

Addresses and epochs: a slide's address is what `dock_slides_get` lists: `sl3` for a slide
the file came with, `sid_…` for one added in the live room. `sl3` is an address, not a place: a
slide added in the room has no `sl<n>`. To name a
slide by its place, pass its 1-based number (`3`, `"3"`; get also takes `2-4`, render and lint
`"1,2"`); a write, render or check given the read's `asOfSeq` refuses a moved one. An `accept` key takes an address only; one on a slide the deck lacks absorbs nothing and
is listed under `unmatchedAccept` with why. Pass the read's `sinceSeq` as `base` (lint) or `base_seq`
(render), so a stale address is refused instead of resolving to another slide. After a write, pass
its answer's `nextBase` there; a write's `seq` and
an `asOfSeq` are never a base.

Answers: a write answers with a receipt — `outcome`, `committed`/`of`, `snapshot`/`seq`, `nextBase`,
`key`, the ids it `minted`, and only what went wrong or needs you (`warnings`, failing `checks`,
`notObservable`, `failed`, `notSent`, `fix`, `resume`). Every writing intent tool also answers
`verified`; `dock_slides_apply` reads nothing back unless you pass `verify: "lint"`. `verified` is the read-back plus the
layout: `true` means what you sent reads back and lint found no error on the objects the call
wrote; `"partial"` means a layout error is listed in `warnings` or `notObservable` names what could not be measured; `false` means a
`checks` entry failed and the layout was not measured.
