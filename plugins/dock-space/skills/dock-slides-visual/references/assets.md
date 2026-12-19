# Your own textures, pictures and .pptx files

Load when a recipe needs picture bytes you supply (a seamless tile, a tape strip, scanlines), when you upload a
file, or when a whole .pptx comes in.

## 2. Getting your own textures and pictures in

Image slots (`AddImage.image`, `SetShapePictureFill.imgB64`, `SetSlideBgFill.imgB64`) take either
raw base64 bytes or a `dock-asset://asset_…`. Pick the path by what you are running in:

| You are                                                           | Path                                                                                    |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Any agent that can produce a few KB of PNG bytes                  | **B**: base64 straight into the slot                                                    |
| No code at all                                                    | **C**: native-only texture |

Dock's remote MCP server, the one this plugin declares, takes `url` alone in `dock_asset_upload` and
refuses `file_path`.

**B: inline base64.** Send the PNG bytes as base64 (no `data:` prefix). Measured on staging: a
3.5 KB kraft tile and a 57 KB paper tile both filled shapes and a background; anything over 32 KiB
is staged out of the op log for you. Every base64 character is output you write, so keep tiles to a
few KB (64–128 px, few colours) and reuse one tile on many shapes.

**C: no bytes.** Paper and light from native fills only: `SetShapeGradient` (stops `"0:F3EFE6,1:E7E1D4"`,
positions 0–1), `SetFillAlpha` over a solid fill, a background gradient
(`SetSlideBgFill kind:"grad", opts:"stops=0:F3EFE6|1:E7E1D4,type=linear,angle=90"`), and torn
custom geometry (3.1), which carries most of the paper look. An icon or illustration you lack:
`dock_library_search` then `dock_slides_library_place` ([`dock-slides/pictures`](../../dock-slides/references/pictures.md)). A real picture you lack:
`dock_image_search` for a named person, brand, place, product or event ([`dock-slides/pictures`](../../dock-slides/references/pictures.md)),
else leave a labelled frame and say so in the handover.

### 2.1 Bringing in a whole .pptx

| Entry point                                                                                      | Use it for                         | What arrives                                                   |
| ------------------------------------------------------------------------------------------------ | ---------------------------------- | -------------------------------------------------------------- |
| `dock_slides_create {from_asset}`                                                                | a NEW deck from the file           | everything: masters, theme fonts, backgrounds, objects, motion |
| `dock_slides_insert_from_asset {asset_id, after, slides?}`                                       | pages merged into an existing deck | the pages on the DESTINATION's master, layout and theme        |

Insert, measured on staging: custGeom, tile fills, blend, shadow and glow, rotation, a slide's own
background, `!!` names, animations and transitions all arrive; the source's THEME FONTS and MASTER
BACKGROUND do not. Text that followed the source theme takes the destination's theme face; text
with an explicit `SetFont` keeps its face. So before inserting, give the destination the same
`SetMasterThemeFonts` and `SetMasterBgFill`, or put the background on each slide in the source.
Pages over 30 go in slices of `slides`, and the slide size is not reconciled.
