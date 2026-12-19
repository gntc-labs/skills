# Make a deck from sources

Load when the deck is made from a document or data.

**Source inventory.** When the user hands you a document or data (a PDF, a deck, a page, a sheet),
the deck is made FROM it, so read all of it before you plan. Pass a Dock link (`…/k/<id>`) as is for
a node id. A PDF: `dock_file_attach` for the pages as pictures and `dock_pdf_read_text` for the
text. A page: `dock_page_get`. A deck: `dock_slides_get`. A sheet: `dock_sheet_status`, then
`dock_sheet_get` once per worksheet it lists (`sheet`), or `dock_sheet_export` on `none` and every
worksheet in the file; a database: `dock_pagebase_query`; a text file:
`dock_text_get`. A .pptx or .key link: `dock_asset_upload` it, then read the deck it makes. Write
down:

- the facts and numbers, each with where you read it (a title, never a file name). Each is sourced,
  cited or not: a doubt about one goes in your reply, never on the slide in its place;
- the **pictures**. They are content, not decoration: a portrait in a roster IS the slide. List
  each one with what it shows and which item it belongs to;
- the brand: colours (hex), fonts, logo, and the source's own wording for names and taglines.

**Language.** Every slide's text is in the source's language, whatever the request's language: an
English PDF or sheet makes English slides for a request in Chinese. Translate only when asked.
Reply in the user's language.

**Redesign.** Asked to beautify, redesign or restyle a document or deck they handed you (美化, 重新設計,
改版, 重新排版, 升級), redesign it, never summarize: one slide per source page, in order, with its text
word for word and its content pictures; a page too full takes a second slide. Merge, cut or reword
only when asked, and say so. Search for or generate a picture only for a slide no source picture serves.

**A PDF's pictures.** `dock_pdf_extract_images` with `{id}` lists them; with `images: [{page, index}]`
it stores each as an asset: `DrawImage`'s `image` is
`dock-asset://<asset.id>`. A diagram drawn as vectors is not listed:
crop it from a page render and hand it over as [`dock-slides-visual/assets`](../../dock-slides-visual/references/assets.md) path B says, or,
with no way to make the PNG, leave a labelled frame and say so in the handover.
`inForms` counts, per page, pictures inside form XObjects, which the tool cannot store: crop the ones
that matter, and name in your reply the pages whose pictures you left behind. `shadow: true` is
a guess: see it (extract it or the render); keep it if it shows artwork or text or you
can't tell.

**Judge each source picture,** from a PDF, a .pptx or a Dock deck alike, for the slide made from
its page: it stays there, repeated or not, small or full-page, when seeing it explains faster than
describing it (a photo, a portrait, a product, a chart, a repeated map or logo). Leave it off when
it would show blurred, is off topic, or is not seen as a picture (a soft mask, a fragment, a
background your design replaces). The deck's look and the plan's images setting never decide this. Name in your reply each one left off, with its reason, never the work of taking it out.

A deck shorter than its source judges for each slide the pictures of the
pages it condenses; when more are worth showing than it can hold, keep the most telling. Take out
only the pages that feed the slides, at most 8 pictures a call, one call at a time; this step
is never skipped as too heavy or for speed.

**A deck's pictures.** A .pptx or a Dock deck already holds its pictures as slide content, so carry
its pages over and redesign them; a page rebuilt from blank loses its pictures.

- A deck you create: `dock_slides_create` with `from_asset` (the uploaded .pptx) or
  `from_presentation` (the Dock deck), then redesign the copy slide by slide.
- A deck that already exists, such as the one a Build hands you: `dock_slides_insert_from_asset`
  with `after` and the source, the .pptx's `asset_id` or the Dock deck's id as `from_presentation`,
  so its pages land wearing this deck's theme; then remove the empty starter slide.
- The open Dock deck the user asks you to beautify: redesign it in place.

On each carried page, move and size each picture with `SetPos` and swap it with `ReplaceImage`; a
picture stays until you judge it off.
