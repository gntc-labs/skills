# Your own textures, pictures and .pptx files

Load when a recipe needs picture bytes you supply (a seamless tile, a tape strip, scanlines), when you upload a
file, or when a whole .pptx comes in.

## 2. Getting your own textures and pictures in

Image slots (`AddImage.image`, `SetShapePictureFill.imgB64`, `SetSlideBgFill.imgB64`) take either
raw base64 bytes or a `dock-asset://asset_…`. Pick the path by what you are running in:

| You are                                                           | Path                                                                                    |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| An agent with a code sandbox behind Dock's remote MCP (EntryDesk) | **A**: generate in the sandbox, hand Dock its `ed://` uri                               |
| An agent on the local Dock MCP server (stdio)                     | `dock_asset_upload` with `file_path`                                                    |
| An agent with a shell and the `dock` CLI (`dock mcp call`)        | `dock file upload <path>`; its `id` is the `asset_…`                                    |
| Any agent that can produce a few KB of PNG bytes                  | **B**: base64 straight into the slot                                                    |
| No code at all                                                    | **C**: native-only texture |

`file_path` exists only on the stdio server, where the file is on your own machine. Dock's remote
MCP, which `dock mcp call` also talks to, takes `url` alone and refuses `file_path`.

**A: sandbox → `ed://` uri → asset.** EntryDesk's sandbox has Python with pillow and numpy
(python-pptx too; EntryDesk's own pptx skill sets it up).

1. Write the PNG (a 128–256 px seamless paper tile, a tape strip with alpha, a scanline background)
   or a whole .pptx to a file in the sandbox.
2. Call `sandbox__get_file_download_url` on it. It answers with an `ed://assets/<id>` uri.
3. Call `dock_asset_upload` with that uri as `url`, unchanged and as the whole value (a list of
   uris in one call is fine). EntryDesk swaps it for a fresh https URL before Dock fetches it. A
   file the user attached arrives as `ed://uploads/<fileId>` and goes in the same way.
4. Use the returned `dock-asset://asset_…` in the image slot, or bring a .pptx in (2.1).
   The `ed://` uri is not a picture address: keep it out of slides and pages.

**B: inline base64.** Send the PNG bytes as base64 (no `data:` prefix). Measured on staging: a
3.5 KB kraft tile and a 57 KB paper tile both filled shapes and a background; anything over 32 KiB
is staged out of the op log for you. Every base64 character is output you write, so keep tiles to a
few KB (64–128 px, few colours) and reuse one tile on many shapes.

**C: no bytes.** Paper and light from native fills only: `SetShapeGradient` (stops `"0:F3EFE6,1:E7E1D4"`,
positions 0–1), `SetFillAlpha` over a solid fill, a background gradient
(`SetSlideBgFill kind:"grad", opts:"stops=0:F3EFE6|1:E7E1D4,type=linear,angle=90"`), and torn
custom geometry (3.1), which carries most of the paper look. An icon or illustration you lack:
`dock_library_search` then `dock_slides_library_place` (`dock-slides/pictures`). A real picture you lack:
`dock_image_search` for a named person, brand, place, product or event (`dock-slides/pictures`),
else leave a labelled frame and say so in the handover.

### 2.1 Bringing in a whole .pptx

| Entry point                                                                                      | Use it for                         | What arrives                                                   |
| ------------------------------------------------------------------------------------------------ | ---------------------------------- | -------------------------------------------------------------- |
| `dock_slides_create {from_asset}`                                                                | a NEW deck from the file           | everything: masters, theme fonts, backgrounds, objects, motion |
| `dock_slides_insert_from_asset {asset_id, after, slides?}`                                       | pages merged into an existing deck | the pages on the DESTINATION's master, layout and theme        |
| `dock slides replace <id> <file> --base-generation <n> --base-seq <s>` (CLI / REST, no MCP tool) | swapping the whole file of a deck  | the file as is                                                 |

Insert, measured on staging: custGeom, tile fills, blend, shadow and glow, rotation, a slide's own
background, `!!` names, animations and transitions all arrive; the source's THEME FONTS and MASTER
BACKGROUND do not. Text that followed the source theme takes the destination's theme face; text
with an explicit `SetFont` keeps its face. So before inserting, give the destination the same
`SetMasterThemeFonts` and `SetMasterBgFill`, or put the background on each slide in the source.
Pages over 30 go in slices of `slides`, and the slide size is not reconciled.

Replace is conditional: `--base-generation` and `--base-seq` are the generation and seq
`dock slides export` printed, and a replace or a room edit (anyone's, yours included) made since
answers 409 with nothing replaced. Export again and redo the change, or make it with verbs instead,
which merge with other people's edits.
