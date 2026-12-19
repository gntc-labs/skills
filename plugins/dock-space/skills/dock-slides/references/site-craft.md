# What a deck from a website stays true to

Load with [`dock-slides/link`](link.md), when the deck is made from a website. These are the site's facts the
deck keeps. How each slide is composed is the plan's choice: the site's own pages are one source of
ideas, and nothing here fixes a layout.

- **Pictures keep their shape.** A site picture is never stretched: place it with `DrawImage` and a
  `fit`. Size the frame from the picture's `size` in `[Dock site pictures]` (e.g. `750×1336 tall`)
  first, then choose the fit. A photo (people, a place, a product shot) may take `fit: "cover"` only
  when its frame is within about 15% of the photo's own aspect ratio: the centred crop then trims an
  edge of background, never a subject. A frame of another shape (a wide photo in a tall half-slide
  panel) cuts a side off, so reshape the frame to the photo instead. An illustration, a mascot or
  character, a logo, a screenshot, a phone screen, a poster, or anything with text or a mark that
  must be seen whole takes `fit: "contain"`: drawn whole at its own aspect ratio inside the frame, so
  size the frame to it. What a picture shows is read from the picture and its `alt`, not from its
  shape. Render and look: a squeezed picture, a cut logo, or a figure, bubble or icon cut off at the
  frame's edge is a wrong fit.
- **The colours are the site's.** `style.colors` gives the deck its colours (the link module's `art`).
  Each product (or section) the site names keeps one colour of its own; the art direction's
  `products` writes the pairing by the name the slides use (`"products":{"廣告投放平台":"#3397CF"}`),
  which `dock_slides_lint` checks each slide about one product against. That colour shows on every slide about the product: its
  name, its numbers and its accents are drawn in it. A slide about one product is never drawn in
  another product's colour, nor only in the deck's primary colour. More products than colours: the
  rest share the deck's text colour.
- **What the site says is in the deck.** Every list the site shows (projects, placements, plans,
  steps, clients) appears in the deck with each item's name, and its numbers and its cases each keep
  a place, grouped or shortened as the plan sees fit. A list cut for length is named in the
  hand-over with how many items it left out; a list missing from the deck and from the hand-over is
  silently dropped.
- **The deck is about what the site is about, not the website,** unless the person asked about the
  site itself (a tour of it, a UX review, a redesign proposal). The subject is the one the person
  named, else the page's own: the company, the issue, the article. No slide describes the site (its
  home page, links or layout), draws a page of it, or lists its links.
- **A menu is not a list of the site's.** Its navigation and category menus become a slide saying
  what each category is, one line each, or the few that matter most; never the menu's words copied
  as columns.
- **A chart is drawn, not pasted.** A picture of a chart, diagram, table or roadmap whose labels are
  small text is never placed whole: draw its numbers as a native chart or table, or leave it out.
  Photos are not affected.
- **Slides fill their canvas.** Content that covers less than two thirds of a slide takes bigger
  pictures or type, or the slide is composed another way.

Motion: a website deck at Standard of more than one slide moves between its slides by fade. In the
build's last batch, after its last `AddSlideOnLayout` and before that batch's render, the script
sends `SetMasterTransition {masterRef:"0", type:"fade"}`. Polished keeps its own motion rule; Quick
sends the fade only for a Morph (below).

Whether an object moves between two slides by Morph is the plan's choice. Standard and Quick build
without `dock-slides-visual`, so when a deck does, these are the ops, in that same batch after the
fade (it overwrites every slide's transition, so it goes first):
`SetShapeName {name:"!!motif"}` on the object on both slides, the same kind of object (shape to
shape, picture to picture), never a group; then on the later slide `SetSlideTransition {type:"morph"}`
and `SetMorphOption {option:"byObject"}`, in that order.
