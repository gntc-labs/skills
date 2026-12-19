# Filling template slides

Load for a template or a new look, or when you fill designed pages.

**New look.** 換範本、風格、配色或字型 on a built deck: [`dock-slides-visual/new-look`](../../dock-slides-visual/references/new-look.md), before any
rebuild.

**Finding one.** None named: pick with `dock_slides_templates`, then pass its
`template` to `dock_slides_create`, or to `dock_slides_insert_from_asset` with `keep_source_formatting`
and `clear_samples` true for a deck you have. Name it in the hand-over.

A designed template page (from `dock_slides_create` with `template`, or `dock_slides_insert_from_asset`)
keeps its text in named shapes, not layout placeholders, so `dock_slides_compose` cannot reach
it. The path is four calls, not one per run:

1. Bring the pages in: `dock_slides_create` with `template`, or `dock_slides_insert_from_asset` (an
   uploaded .pptx, or `template` for a template's pages in a deck you already have). A deck
   already holding the template's pages (one opened from a template) skips this step.
2. `dock_slides_get` — each shape line is `{#id name} text` (`name` printed when the shape has its own;
   a name two shapes share prints on both and fills by `#id`; a name ending in a space and digits,
   `Rectangle 3` or `control 2`, reads as PowerPoint's default and is not printed, though it is stored:
   `geometry: true` shows it as `name`, so name a shape you will read back `control-2`). A paragraph whose runs look different — a big number and a small unit —
   prints as a JSON array of display segments: `- {#8} [["NT$ 12.40","M"],"較計畫 +1.6%"]`. With page
   cards, also read `dock_slides_template_pages` twice: once with no `scenes` (what each page is for, its
   `needs` and slot names), then with `scenes` set to the pages you keep, for their slots.
3. `dock_slides_fill` with `asOfSeq` from that read and every slide in one call:
   `slides: [{slide, slots: {headline: "…", "#8": [["NT$ 13.10","M"],"較計畫 +2.0%"], hero: {image: "https://…"}, scorecard: {table: [[…],…]}}, delete: ["#15"]}]`.
   `null` keeps a segment (a slide number). A picture may be an
   `asset_…` or an https URL (imported for you). Another copy of a
   page is `{dup: "sl3", after?: …, slots}` — no separate duplicate call; a call with a `dup` names
   every slide by address, not by number (a retry would count against the grown deck). Charts go through
   `dock_slides_upsert_chart`. Text not reading as its slot's sample (scenes `example`), or with no scenes new or changed since your first read, is the person's: keep it out of fill and cleanup; the rest is the deck's.
4. Read the answer: fill or `delete` the `untouched` sample text (勾選短句3), never a `person` slot. A slide another editor changed since your read is `refused`: re-read and re-send the SAME call (same key, new `asOfSeq`) minus, in `slots` and `delete`, its changed text and table slots. The re-send
   answers a slide that key already landed `held` without re-finding its slots (a shape it deleted is no typo), sends only pictures where text landed, fills the first call's `dup` copy, and writes the rest. Then `dock_slides_render`.

5. A deck opened from a template for someone's request hands over none of the template's own content.
   Every slide, not just the cover: fill it or delete it. No sample company, product or person name,
   figure, date or quote; each logo and photo is theirs or its frame is deleted; header and footer
   text (a company name, CONFIDENTIAL) is theirs or deleted; an empty placeholder is deleted (it reads
   as no text, yet shows "Click to add" to a person);
   each slide's notes (`SetNotes`) are rewritten for their talk or cleared. Before hand-over, one
   `dock_slides_verify` with a deck-wide `absent` check per sample name your first read showed.

**Choosing with page cards.** `selection` says what the template fits and must not carry, its mood,
and its photo policy (`no-photos`: add none for looks, though a picture of what the request names is
content, and lands on free space where Dock's instructions say so; `search-or-drop`: a picture
picked from `dock_image_search` or delete the frame, never a generated picture). A page's `needs` is the data it cannot be honest without:
no such data, delete that page rather than invent it. `fixedEncodings` are shapes that draw the
sample data (an axis range, a dot on a matrix, a highlighted column, a status colour): when your data
differs, redraw them as `whenChanged` says or delete them.
