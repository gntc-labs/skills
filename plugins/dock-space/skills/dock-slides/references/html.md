# HTML blocks: when to keep one

Load when a slide needs an HTML block.

Keep a block in the deck only for what native objects cannot do: live 3-D, a simulation, data that
moves, a shader ([`dock-slides-visual/html-block-live`](../../dock-slides-visual/references/html-block-live.md)). A block gives up its text to editing, and
PowerPoint, Keynote, thumbnails and print show only its Fallback picture. Text, pictures and shapes
are native objects in the deck you hand over, animated or not.

Build a static slide from native objects. No Dock server renders a block's page: its Fallback stays a
grey box until someone opens the deck in the editor, and `dock_slides_render` cannot show what you
wrote.

A block that stays live in the deck (3-D, a simulation, data that moves) is a different job, with its
own Fallback and hand-off rules: [`dock-slides-visual/html-block-live`](../../dock-slides-visual/references/html-block-live.md).
