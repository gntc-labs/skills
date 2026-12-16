# Pictures in a deck

Load when the plan decides pictures, and before placing one.

An icon, illustration or emoji comes from the built-in library, never drawn from lines:
`dock_library_search`, then `dock_slides_library_place` by id (theme-coloured shapes, or a picture with alt text).

Every other picture is a Dock asset first: `dock_asset_upload` for one you were given (several in one call
with `url: [...]`); `dock_image_search` for real photos of named places, products, events and things, brand logos, public
figures and named works, picked by looking at its contact sheet; `dock_image_generate` to draw the rest (every picture
when the turn's pictures setting is `ai`): still lifes, textures, swatches and light, each abstract or
of objects so it claims no fact, person or brand. Generation spends the user's AI credits: ask once.
Pass the `asset_…` id (`dock_slides_fill` also
imports an https URL); never transcribe a source picture as base64. A few-KB texture tile you
generated yourself is the one exception (`dock-slides-visual/assets`).

Place a picture with the tool that writes its slide, which fits it without stretching:

- On a slide you compose, `dock_slides_compose`' `image` (`source` the `asset_…` id, `fit`
  `cover` or `contain`, `face` to keep a face inside a crop). It takes the layout's one empty
  `role: picture` slot (Picture with Caption, with `body` as the caption), else the body's place, so
  it places ONE picture per slide; on a layout with no picture slot the slide takes no `body`.
- On a template page, `dock_slides_fill` with the picture's slot (`dock-slides/templates`).
- Only what neither reaches goes through `dock_slides_script` after the slide exists: `ReplaceImage` to
  swap a picture already there, `AddImage` for a second picture on one slide. `ReplaceImage` keeps
  the frame and by default crops a picture of another shape centred to fill it (one of the same
  shape keeps the old crop); `fit: contain` shows all of it padded inside the frame, `fit: stretch`
  drops any crop and squeezes it. Give `AddImage` a box of the picture's aspect ratio.

An SVG picture (a vector) comes from `dock_slides_svg_picture_generate`; never write or upload one
yourself. If it answers `png: none`, say thumbnails show a grey box until the deck is opened in the editor.

Generate at whatever aspect suits the picture; the fit is a crop PowerPoint can adjust. Place it,
then render and look: no stretch, a face never cropped, the
same size and position on every sibling slide. If a source picture cannot be made an asset, name
it in the handover; never drop one silently. Never hotlink or invent a picture
source.

`dock_image_search` searches the web and imports nothing. Each slot's `query` is what its slide shows
plus what tells it apart: name, place, year or date, what is happening (`台北國際書展 2025 世貿一館
人潮`, `京都 嵐山 竹林`, `Notion logo`); never a bare role or a generic word. Give each the frame's `aspect` (0.1–9) and the call the slide
`background`, one call per background with all its slots, at most 8 slots a call; a logo wall of
more, in further calls of 8. Each slot answers up to 8 candidates (`url`, `width`, `height`,
`aspect_ratio`, `title`, `source_url`, `host`) or `empty` with a reason, and the call one contact sheet:
a row per slot, each tile drawn on that background and numbered with its candidate's `tile`.

Look at the sheet and pick, for each slot, the candidate that shows the slide's own subject: the
event itself, the named person, place or thing, a logo that reads on the background. None fits when none shows it: search
again with other words, or leave the slide without. Import the picks with `dock_asset_upload`
(`url: [...]`), and place each at its `aspect_ratio` (a frame of that shape, or `fit: cover`); never
stretch it, and a small one stays small.

Every licence is unknown and never rules a picture out: the person decides.
Each placed picture gets its own line in that slide's notes, `<title>: <source_url> · licence
unknown`, and on the slide a small credit `圖片來源：<host>` beside it; the
handover says in one line that their licences are unknown and sources are in the notes. A slot that comes back `empty`, or whose candidates do not show its
subject, gets no picture: draw a diagram or place a library icon for an abstract idea, and set a name
in type when its logo or portrait is missing — never another picture in its place.
