# Verbs and checks

Load when you need a verb the core does not name, address a text run, table cell or chart series by index,
read a value back after a write, or lint a deck whose style makes errors on purpose.

## 1. How every verb is sent: lookup, ordinals, read-back

- Find a verb with `dock_slides_verb_search`, read its fields with `dock_slides_verb_describe`
  (`{"methods": ["SetRot"]}`, up to 10 verbs a call), and send
  the NAMED form `{"method":"SetRot","slide":"sl1","shape":4,"deg":-2}`. The values below are the
  ones that worked. Describe gives each field as one line (`name?: type — note`); a field with no `?`
  is required, so send it even when you want nothing there. The note is the first sentence of the
  field's description plus any short later sentence saying what `""` does; it ends in `…` whenever
  anything was left out (a long sentence cut short, or the other sentences), and a note without `…`
  is the whole description.
  `detail: "schema"` on that one verb gives its full ranges and whole notes.
- Search takes plain words ("strikethrough", "rounded corners", "chart text colour"). Describe
  names the keys of a chart's JSON patch (EditChart, EditChartEx, FormatChartEx), says when an op
  needs `asOfSeq`, and answers a verb you cannot send under `withheld` with the reason. A verb neither tool finds is
  not one Dock lacks until you have tried a second wording.
- Ops that address an ordinal (a run's `p`/`r` in `StyleRange` or `SetRunText`, a table cell, a
  chart series or point) are dated by a top-level `asOfSeq` beside `ops`: the seq of the read the indexes
  came from; a script takes the same `asOfSeq` beside `script`. A write since that moved them, your own earlier
  call included, is refused as stale, so read again and count from that read. Straight after `dock_slides_upsert_chart`, its answer's `snapshot.seq`
  dates the series and categories it wrote, so an `EditChart` naming them takes that seq.
- Read-back is in fractions and 0–360: `SetRot -2` reads `rot: 358`, `SetFillAlpha 82` reads
  `fillFmt.alpha: 0.82`, a tile sent as `sx=100` reads `fillFmt.picture.sx: 1`. Send percent
  (`sx=100`) and expect the ratio back.
- `committed` means the room accepted the op. Several verbs commit and then skip (`SetMorphOption`
  on a slide without Morph, `SetAnchor` / `SetLineSpacing` on a shape with no text), so trust the
  read-back and the render.

## 6. Verify: read-back and lint

### Step 1

1. After each write batch, read back: `dock_slides_get {geometry:true}` for ids, `rot`, `fillFmt`,
   `effect`, `blend`, `morphName`; then `dock_slides_get {animations:true}` in a SEPARATE call and
   compare each effect's preset, trigger, `durMs`, `delayMs`, `presetSubtype` and `options`
   (smoothEnd, By Letter). Asking for both in one call is refused, and `slides` narrows only a
   `geometry` or `animations` read. Text styles read back in `runProps`, a text glow as its `glow`
   and a highlight as `hl`; an outline's weight is `line.widthPt`, to 0.1 pt (`0.75` reads `0.8`). **Today
   (#24978):** strike-through set with `StyleShape attr "strike"` does not appear there, so check it
   in the render.

### Step 3

3. Lint, as [`dock-slides/check`](../../dock-slides/references/check.md) runs it (each write's own answer, then one whole-deck lint before
   handover): fix every finding about text you wrote (overflow of a text box, wrap-risk,
   tiny-text, contrast) and every object that leaves the slide by mistake. The errors this style
   makes on purpose are accepted by the objects they name, once you have looked at them in the
   render: a giant word that bleeds off the edge reports `off-slide` and takes
   `accept: ["sl1:off-slide:4"]`; intended layering (shadow under card, tape on card, band on
   glyph) reports `ink-overlap` and takes `"sl3:ink-overlap:4+7"`, every `{#n}` the finding lists.
   Copy each key from the finding's `accept`: it carries the slide's own address (`sid_…` on a
   slide added in the live room).
   Such a key absorbs only a finding with exactly those objects, so a second word that slipped off
   the same slide still stands. A styled deck is done with lint when the whole-deck lint, given
   those keys, is `clean`, except for glow that reports `overflow`, which cannot be accepted: list
   each such slide in the handover. One lint call takes at most 128 `accept` keys; a deck that
   layers more on purpose is linted in groups of slides
   (`slides`), each call with its own slides' keys, and is done when every group is `clean`.
