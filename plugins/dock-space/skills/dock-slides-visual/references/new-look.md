# A new look on a deck that exists

Load when asked to change a built deck's template, theme, style, colours or fonts (換範本、換風格、換配色、換字型、換主題).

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
(`dock-slides/templates`), which redoes every slide and takes minutes. Say so and ask before doing it;
until they say yes, give them its colours and fonts as above.
