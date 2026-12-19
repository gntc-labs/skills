# Faces the server render draws

Load when you choose the deck's faces, or a slide needs one the theme does not carry.

A Google Fonts family by its name when its file is under 2 MB: nearly every Latin face and a few
small CJK ones (Anton, Bebas Neue, Oswald, Playfair Display, Lobster, Noto Sans, Gelasio, IBM Plex
Mono, VT323, Press Start 2P, DotGothic16 were drawn on staging), and Courier New. Full CJK families
draw only as Dock bundles them: Noto Sans TC and its Thin, Light, Medium and Black weights, Chiron Hei HK H (heavy 黑體), Noto Serif TC (明體; its
Black and Source Han Serif TC Heavy draw the Bold, 粗明), and Dock Ink Ming Heavy or GenYoMin2 TW
(特黑明體). A CJK name Dock does not bundle draws a stand-in (PMingLiU and Zen Old Mincho both draw a
plain Ming), so a test line in the right style is not proof of the face. Before you build on a face
not named here, render a line in it beside the same line, script and weight in a made-up name with
the same hint (`Zz Mincho` beside a Mincho, `Zz Ming` beside a Ming): the made-up one shows the
stand-in. To confirm the face itself, compare a glyph against its specimen. A face the render lacks
goes in with `EmbedFont` ([`dock-slides-visual/effects-and-diagrams`](../../dock-slides-visual/references/effects-and-diagrams.md)).

## Heavy CJK and bold on a one-weight face

- **Heavy CJK:** `SetFont {which:"all", typeface:"Chiron Hei HK H"}`, no `b`. It is a 900 weight of the
  Source Han design (昭源黑體 Heavy), and the render, the editor, Play and the .pptx export (the face is
  embedded) all draw it. `Noto Sans TC Black` is Dock's own Noto Sans TC Black, embedded under that name.
  `Source Han Sans TC Heavy` draws Chiron Hei HK H in Dock, but an export does not embed it under that name, so
  PowerPoint draws its own fallback for it.
- **Bold on a one-weight face:** `b` thickens the face itself, as PowerPoint does, and each glyph keeps its
  width: Dock Ink Ming Medium, Dock Round Light, Dock Hand Kai Medium, GenYoGothic2 TW and the other CJK
  families that ship one weight. The weights from 550 up draw `b` as plain, in PowerPoint too: Chiron Hei HK H,
  Chiron GoRound TC, Dock Han Sans JP W560, Dock Han Serif CN W560, Dock Han Serif JP W590, Dock Han Serif TW W580,
  Dock Ink Ming Heavy, Dock Ink Ming SemiBold, Dock Round Heavy, GenYoMin2 TW, Noto Sans TC Black. For more
  weight than those, raise the size.
