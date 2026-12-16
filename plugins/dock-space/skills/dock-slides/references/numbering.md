# Page numbers

Load when slides show page numbers.

A page number is the slide-number field, never typed digits: not in a text box, and not as text in the
placeholder. The engine re-counts the field after every add, delete and move, so a deck is never
renumbered by hand.

- **Turn it on after the last slide is added,** with one `SetHeaderFooter`, `slide: "deck"` and
  `sldNum: true`. It numbers the slides that exist: one added later by `AddSlideOnLayout` or
  `AddSlideWithLayout` needs the op again. The op states the whole
  dialog: a flag sent false REMOVES that box. Send `dt`, `dtFormat`, `dtText`, `ftr` and `ftrText` as the
  slides have them; where slides differ, send one op per slide.
- **A bare cover.** `skipTitle: true` removes date, footer and number from every slide whose layout type
  is `title`. A section slide on that layout loses its number too, and a cover on another layout keeps
  its own. To spare one slide, send it a second op with `sldNum: false` and its own date and footer.
- **`n / N` and `01`.** `SetSlideNumberTotal` (`on: true`) and `SetSlideNumberMinDigits`
  (`minDigits: 2`), sent after it. Both set the whole deck.
- **No number appeared.** A slide whose layout has no slide-number slot is skipped while the op still
  answers `committed`. An atomic batch that ends with the numbering ops can answer `slideNumberSkipped`,
  the slides and the `fix`; its absence proves nothing, so a render says whether the numbers are there.

## Typed page numbers already on the slides

`dock_slides_lint` reports them as `typed-page-number`, by box and slide. Leave
them as they are and tell the person which slides carry typed numbers and that those numbers go wrong
when slides are added, moved or deleted. Converting them is not decided yet: change them only when the
person asks, and then one slide at a time, reading each slide back before touching the next.
