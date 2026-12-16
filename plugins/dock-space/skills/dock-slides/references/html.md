# HTML blocks: when to keep one, and drafting a slide in HTML

Load when a slide needs an HTML block, or you draft a slide in HTML, with a shell.

Keep a block in the deck only for what native objects cannot do: live 3-D, a simulation, data that
moves, a shader (`dock-slides-visual/html-block-live`). A block gives up its text to editing, and
PowerPoint, Keynote, thumbnails and print show only its Fallback picture. Text, pictures and shapes
are native objects in the deck you hand over, animated or not.

A static slide can be faster to draft as one HTML block, and it becomes native objects before the
deck ships. Drafting needs a shell on a machine with Chrome, Chromium or Edge, and
`dock-slides-visual/html-block` covers what the convert keeps and what it gives up:

1. `dock slides html-block insert <deck-id> --slide <sl> --box 0,0,960,540 --html slide.html` inserts
   the block and renders it in that browser, so `dock_slides_render` shows the block instead of a grey
   box. A chart is a `<figure data-dock-chart>` holding its data as JSON; the insert adds the script
   that draws it.
2. Render the slide and check it. To change it, edit the file and send it with
   `dock slides html-block set-source <deck-id> --slide <sl> --shape <id> --html slide.html`. For
   several blocks, send them in one call with `set-source <deck-id> --manifest pages.json`, a JSON array
   of `{"slide","shape","html"}`: it renders the pages side by side, several times faster than one call
   per page.
3. `dock slides html-block convert <deck-id> --slide <sl> --shape <id> --json` replaces the block with
   native objects. 「Revert this run」 takes it back only until the deck is checkpointed past it, so
   keep the file.

The page has no network and lays out at the box's size in CSS px: load `dock-slides-visual/html-block`
before you write it.

Without a shell, as over remote MCP, build the slide from native objects: no Dock server renders a
block, so its Fallback stays a grey box and `dock_slides_render` cannot show what you wrote.

A block that stays live in the deck (3-D, a simulation, data that moves) is a different job, with its
own Fallback and hand-off rules: `dock-slides-visual/html-block-live`.
