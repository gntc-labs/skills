# A new look on a deck that exists

Load when asked to change a built deck's template, theme, style, colours or fonts (換範本、換風格、換配色、換字型、換主題),
or when Dock's instructions switch a built deck to another visual direction from its plan's card (section 8).

## 7. A new look on a deck that exists

Asked to change a built deck's template, theme, style, colours or fonts (換範本、換風格、換配色、換字型、換主題),
keep its words, pictures and order and change its look in place, in seconds:

1. The theme: `dock_brand_kit_apply` for a brand the workspace has; otherwise `dock_slides_apply` with
   `SetThemeColorScheme` and `SetMasterThemeFonts` (or `ApplyTheme`).
2. Text and shapes that set their own colour or font keep it through a theme change, and a deck built
   by script mostly does. Read them (`dock_slides_read`, `facets:["text"]`) and move them to the new
   palette and faces in one `dock_slides_script`: fills, lines, text colours and fonts, charts
   (`SetChartSeriesColor`) and tables (`SetTableCell`).
3. Render every slide once (8 per call) and fix only what still shows the old colours or fonts.
4. Tell them in one line they can switch it themselves under 設計 → 佈景主題 (Design → Themes).

The look is the whole task. Change no text, size, position, layout or picture; skip `dock_slides_lint`,
`dock_slides_verify`, the weakest-slides round and the `check` module. A defect you see beyond the look
goes in the hand-over, at most two, one line each, unfixed.

A named template's layouts, backgrounds and art come only by moving the content onto its pages
([`dock-slides/templates`](../../dock-slides/references/templates.md)), which redoes every slide and takes minutes. Say so and ask before doing it;
until they say yes, give them its colours and fonts as above.

## 8. Another visual direction from the plan's card

Dock's instructions name the deck and hand you ART, the direction the person switched to, and often
SAMPLE, its drawn cover and data page. Section 7 changes the look only; here the layout changes too,
and the content is what stays:

- **Kept, word for word:** every text run's words and numbers, every chart's series, categories and
  values, every table's cells, every picture, the speaker notes, and the slide order and count.
- **Changed:** the theme colours and fonts, backgrounds, where each box sits and how big it is, type
  sizes and weights, the motif and decoration shapes, the chrome (header, footer, page number), the
  chapter labels' form, and chart and table styling.

1. The theme: `dock_slides_apply` with `SetThemeColorScheme` from ART's palette, backgrounds and
   accent, and `SetMasterThemeFonts` from ART.faces.
2. Read the deck (`dock_slides_get` with `geometry:"boxes"`, and `dock_slides_read` `facets:["text"]`).
3. Restyle each slide in place in `dock_slides_script`, a few slides a call: move and resize its boxes
   to SAMPLE.cover for the cover and SAMPLE.data for a data slide (no SAMPLE: ART.compositions, else
   ART.motif, ART.scale and ART.chrome); set fills, lines,
   text colours, fonts and sizes; redraw the old direction's motif and decoration shapes as ART's (a
   shape that holds no text, chart, table or picture may be deleted and drawn anew); set the chrome
   and chapter labels to ART.chrome and ART.chapterLabel, keeping each label's own number and name;
   charts by `SetChartSeriesColor`, tables by `SetTableCell`. Text moves inside the box it already
   lives in.
4. Render every slide once (8 per call) and fix what still shows the old direction or overflows.

Skip `dock_slides_lint`, `dock_slides_verify` and the weakest-slides round. The switch is done when
every slide reads as ART and its words and numbers match the read of step 2. Tell them in one line
that the deck now wears that direction and that 回到原版 (Revert to original) under this reply puts the
previous one back.
