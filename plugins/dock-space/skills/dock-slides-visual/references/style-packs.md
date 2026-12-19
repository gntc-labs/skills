# Style packs and the recipes behind them

Load when the user names a style, mood or look (拼貼, 撕紙, 動態字, 復古, 像素, 視覺化說明, "video-like"), or the
deck uses torn paper, tape, stamps or an overlay on multiply. Section 4 of `dock-slides-visual` keeps the intro
and your own art direction; this page holds the five packs and recipes 3.1 and 3.2.

### 3.1 Torn-paper card

Emit every card of the deck from one `dock_slides_script`: each step below names its shape by `"@<index>"`,
and the script sends the face's picture fill bare. The rim's fill, outline, shadow and rotation can ride
its `DrawShape` instead of steps 3, 4 and 6.

1. `AddShape {x,y,w,h, geom:"rect"}` twice: the rim, and the face inset 6 pt each side.
2. `SetCustGeom {x,y,w,h, path}` on each, with the same box as the shape. `path` is integer EMU
   (12700 per pt) from the box's top-left: `"M x,y L x,y … Z"`; `C` curves and several `M…Z`
   subpaths are allowed, and a 300-point path is fine. Keep points no denser than the look needs:
   every vertex adds slide XML, and the heavier the deck, the slower it renders.
   Torn outline for a w×h box: depth `d = clamp(min(w,h)·0.032, 4.5, 11)` pt. Walk the four edges
   clockwise; put `round(edge/23)` points evenly on each edge, each pushed inward by a random
   0..d; between neighbours add a midpoint jittered by ±0.3·d. Use a different seed per layer.
3. `SetShapeLine {hex:"", widthPt:0}` on both.
4. Rim: `SetShapeFill "#FFFDF7"` and
   `SetShapeEffect {effect:"shadow", opts:"color=000000,alpha=28,blur=14,dist=7,angle=90,rotWithShape=0"}`.
   The direction key is `angle`; `dir` is refused.
5. Face: `SetShapePictureFill {opts:"fit=tile,sx=100,sy=100,algn=tl", imgB64:<tile>}`.
6. `SetRot` the same −1° to −3.5° on rim, face and every text on the card. Text on a rotated card is
   its own `AddText` with the same rotation, placed by rotating its card-local centre about the
   card's centre.
   A second, harder shadow is another shape with the same path, `SetShapeFill "#000000"`,
   `SetFillAlpha 22`, 1.5 pt lower, behind the card (one shape holds one outer shadow).

### 3.2 Tape, stamps, overlays

- **Tape:** a custGeom strip torn only at its two ends, `SetShapeFill "#ECE2C4"`, `SetFillAlpha 82`,
  `SetBlend multiply`, `SetRot` −4 to −6 (−38 to −40 on a corner). A transparent tape PNG through
  `AddImage` reads more like real tape.
- **Corners and adjust handles:** `SetRectRadius {pct}` is a fraction 0–0.5 of the shorter side
  (0.25, not 25); `SetAdj {name, value}` takes the ratio `dock_slides_get` lists under `adj`. A
  percentage is clamped or refused.
- **Stamp:** `roundRect`, `SetShapeFill "none"`, `SetShapeLine {hex:"#FF4A1C", widthPt:4}`, `SetText`,
  `StyleShape` colour/size 22–26/`b "1"`, `SetParaAlign center`, `SetAnchor middle`, `SetRot −9..−12`,
  `SetBlend multiply`.
- **Blend:** `SetBlend {mode}`, read back as `blend`. Multiply makes a colour band show only over
  dark glyphs and lets tape and halftone pictures sit into the paper. Refused on groups, connectors,
  tables and charts.
  **Today (#23049):** the editor and the server render composite it; Play, video export and the
  server PPTX export draw it normal. Build any effect that must survive Play from solid shapes.
- **Picture opacity:** `SetPicAlpha {opacity:55..85}` on a picture (halftone dots, a coffee ring).
- **Picture corrections:** `SetImageAdjust {spec:"bright=20,contrast=30"}` through `dock_slides_apply`
  (resumable). Send the spec alone and leave out `imgB64` and `origB64`: the room bakes the picture
  from its original, as the editor does. `spec:""` resets the picture.

## 4. Style packs

When the user names a style, pick its pack, write it into the art direction ([`dock-slides/plan`](../../dock-slides/references/plan.md)),
and keep every slide to it. A pack's motion line fills in the motion score (section 0): its transition and entrance verb are the
grammar, and its signature move is the exception that grammar allows. The budget still picks
which slides build: an entrance a pack names plays on those slides only.

**Collage / torn paper.** Paper `#F3EFE6`, shade `#E7E1D4`, ink `#111111`, blue `#0360F0`, hot
`#FF4A1C`, body `#2A2A2A`, kraft `#CBAB7E`, rim `#FFFDF7`. Chiron Hei HK H for heads (cover 112,
heads 38–60), Noto Sans TC body 16–20 (line spacing 1.15–1.3), IBM Plex Mono 12 bold, spc 2, for
kickers (`01 / SECTION` top-left) and folios (`01 / 09`, the slide-number field). Torn cards tilted ±1–3.5°, torn blue strips with
white type at −2.5°, tape, stamps, halftone and coffee-ring pictures on multiply. Motion: paper
placed on a desk. Transition fade; cards floatIn 500–700 ms with smoothEnd; tape wipes from left
300 ms; the signature move is Morph cover → agenda on `!!` names.

**Kinetic typography.** Three colours: ink `#0D0D0D`, paper `#F1EEE6`, lime `#C8FF1A`; greys
`#8C8A84` / `#3A3A38` for 12 pt chrome. Chiron Hei HK H for everything large. Giant words
300–620 pt bleeding off the edge, numerals 150–180, quote 48, titles 28–30, a 12-column grid with
48 pt margins, 1.5 pt rules. Motion: the lime rule is the motif, carried by Morph 900 ms on a `!!` name across
every slide where it keeps its orientation, fade 900 where it turns; presented in Dock, an act
opens by `flow` `l` and the next by `rack` (3.7). Words floatIn 500 ms with
smoothEnd, on click; the rule draws with a wipe from left. Three signature moments: a hard cut to a
one-word slide whose line floats in on click, a 1200 ms Morph that pushes into one giant letter, and
the rule drawing itself across the closing diagram. Colour inside glyphs via a multiply band is editor/render only (3.2); in a presented deck
make the band solid and let layout do the masking.

**Retro CRT (amber phosphor).** One hue in four values: `#FFB000`, hot `#FFD36B`, dim `#B07A12`, faint
`#5C3F0A` on ink `#140C02`; glow colour `FF9A00`. Theme fonts IBM Plex Mono + Noto Sans TC (3.4).
Cover 76 bold, focal number 200, head 34, prompt 15, chrome 12. Scanlines, vignette and noise live
in a full-slide background picture (path A or B), with glow on every large text and solid shape.
`> command` prompt lines, a `C:\ISLAND\2027>` status bar, inverse-video selection bars, a trailing
`▌` written as a character. Motion: transition fade `thruBlk` 300–400; chrome splitIn 450 ms;
the signature move is a prompt line typed by a wipe from left. Use `>` for bullets.

**Board explainer.** Background `#0E1217`, panel `#161C24`, hairline `#2B3440`, data `#3A4452`, text
`#E8ECF1`, muted `#8C96A5`, dim `#76808F` (the darkest grey that passes contrast), and ONE amber
`#F5A524` for the single focal item per slide. Noto Sans TC (captions bold), IBM Plex Mono for
numbers: head 30 bold, focal number 72, caption 16 bold centred near the bottom, chrome 12–13. A
step chip, a nine-segment progress bar (current amber, past dim, future hairline), arrows, a glowing
amber dot, native diagrams. Motion: fade 600 for transitions and entrances; the diagram builds a
step per click, one step per line; the signature move is the click that reveals the amber item,
then `pulse`. Presented in Dock, the one chart whose numbers change between two slides can be a
signature moment by `morphChart`.

**Pixel.** A 320×180 logical grid, so 1 px = 3 pt: snap every coordinate. Palette `#1A1C2C`,
`#29366F`, `#3B5DC9`, `#41A6F6`, `#73EFF7`, `#F4F4F4`, `#94B0C2`, `#566C86`, `#333C57`, `#38B764`,
`#A7F070`, `#FFCD75`, `#EF7D57`, `#B13E53`. IBM Plex Mono (latin) + Noto Sans TC (`eafont`): title 34
bold, label 13 spc 2, HUD 12. Stepped-corner dialog boxes as three custGeom layers (hard shadow +6 pt,
border, fill), HP bars, a dotted HUD rule as one custGeom, `▶` / `▼` cursors; illustrations as
nearest-neighbour upscaled PNGs (path A or B). Motion: transition checker 600–700; dialog boxes enter by checkerboard
400–500; the signature move is a dialog whose lines `appear` with 100–250 ms delays.
