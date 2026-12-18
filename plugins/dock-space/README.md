# Dock plugin (`dock-space`)

Dock's MCP server plus two skills for [Dock](https://dock.space), GNTC's workspace where people and AI agents make docs and slide decks together:

| Skill | What it does |
| --- | --- |
| `dock-slides` | Make, draft, redo or improve a deck in Dock. The skill's main page covers every deck. Its modules in `references/` cover the plan, building from a document or a website, web research, layouts, charts, templates, fonts, pictures, page numbers, body text, HTML drafts, editing and the check before hand-over, and the agent reads one only when the deck needs it. |
| `dock-slides-visual` | The look of a deck built from native objects: custom shapes, texture fills, shadow and glow, theme fonts, charts and SmartArt, Morph, transitions and builds, live HTML blocks, a new look for a built deck, Dock's own signature moments, and style packs for torn-paper collage, kinetic typography, retro CRT, board explainer and pixel art. Its modules are in `references/`. |

The MCP server is `https://app.dock.space/v1/mcp` (remote, OAuth 2.1 with dynamic client registration, so the plugin carries no token). It signs in the first time it's used: in Claude Code run `/mcp`. Using the skills needs a Dock account.

The plugin is named `dock-space` because "dock" is another company's listing in the Claude plugin directory, and it is shown as "Dock Space". The product is Dock, and the MCP server (`dock`, shown as `plugin:dock-space:dock`) and the skills keep Dock's names.

Docs: [dock.space/agents](https://dock.space/agents) (it sets up the same server with a personal access token; the plugin signs in with OAuth instead) · Privacy: [dock.space/privacy](https://dock.space/privacy) · Terms: [dock.space/terms](https://dock.space/terms)

## What the server's tools can do

The MCP server has over 170 tools. Many only read. The others act in your name, limited by the scopes you approve when you sign in and by your access to each item. Besides writing docs, decks, sheets and pages, they can publish, share by moving, send comments and proposals, delete, spend AI credits, and send page images to an OCR service:

| What they can do | Tools |
| --- | --- |
| Publish an HTML page, live at once for everyone who can open it | `dock_app_upload_html` |
| Publish a database form so people can fill it in, including anyone with the link and no sign-in, or close it | `dock_pagebase_form_access_set` |
| Change who can see an item: a moved, copied or imported item takes the visibility and access of the folder it lands in, and a move to a narrower audience turns off the public links and publications under it | `dock_move`, `dock_node_copy`, `dock_import`, and the create tools when given a folder |
| Let every workspace member read an uploaded picture or file | `dock_asset_upload` with `shared` |
| Turn a page into a skill that people who can read it can switch on | `dock_skill_convert` |
| Restrict editing of a Word document for every editor, or lift it | `dock_doc_protect` |
| Post a comment that others in the workspace see, or resolve a thread | `dock_comment_create`, `dock_comment_resolve` |
| Send a proposed change for a person to accept | `dock_page_propose`, `dock_slides_propose`, `dock_text_propose`, `dock_slides_fact_check_fix` |
| Edit a doc, deck or sheet while others have it open, so they see each change at once | `dock_doc_edit`, `dock_slides_edit`, `dock_sheet_edit` and the other edit tools |
| Move items to the trash, where every member stops seeing them until someone restores them | `dock_node_trash` (it needs your agreement in the conversation) |
| Delete slides, shapes, or parts of a document, or rearrange and remove PDF pages and annotations | `dock_slides_edit_destructive`, `dock_slides_manage`, `dock_doc_edit_destructive`, `dock_pdf_edit_pages`, `dock_pdf_edit_annotations` |
| Delete a database property, or change its type and clear the values that do not convert (only when told to accept that loss) | `dock_pagebase_property_update` |
| Replace a page, deck or document with an earlier version | `dock_page_restore_version`, `dock_slides_restore_version`, `dock_slides_revert_turn` |
| Archive a saved memory | `dock_memory_delete` |
| Spend your Dock AI credits or quota | `dock_image_generate` (an outside image provider draws the picture from the prompt), `dock_image_cutout`, `dock_slides_svg_picture_generate` |
| Send pages to an outside service | `dock_slides_convert_from_images` sends the page images to the workspace's OCR provider (Google Vision, when configured) and uses OCR quota |
| Fetch from the web | `dock_image_search` searches the web for pictures; `dock_asset_upload` given a URL makes Dock's server download it |

No tool grants a named person access to an item, and none pays for anything outside your Dock credits.

## Getting the plugin

The [repository README](https://github.com/gntc-labs/skills#readme) says how to add it in Claude Code and Codex. Codex lists the skills as `dock-space:dock-slides` and `dock-space:dock-slides-visual`.

## Where the skills come from

The skills are Dock's own pages, the same text the server's `dock_skill` tool returns and app.dock.space publishes at `/.well-known/agent-skills/`. They are copied from `packages/dock-mcp-core/skills/` at Dcard/Dock commit `b278062cdb4765d93b888f3145119bed16d306e0` by [`scripts/sync-dock-skills.mjs`](https://github.com/gntc-labs/skills/blob/main/scripts/sync-dock-skills.mjs). Dock has other skills (`dock-apps`, for apps hosted in Dock); the script copies only `dock-slides` and `dock-slides-visual`. The script's edits to Dock's text, and how to run it, are in the [repository README](https://github.com/gntc-labs/skills#dock-space-sync). Bump the plugin's version after each sync, as for any other skill change.

## Data handling

### What the plugin reads and stores

- **Your Dock account.** Signing in with OAuth lets the MCP tools read and write the workspaces your account can open, within the scopes you approve. The skills never ask for or type a password.
- **Decks and sources.** The skills read the decks, pages and PDFs you point them at, and write the decks they build into your Dock workspace, where every member who can open a deck sees it.
- **Speaker notes.** Each number on a slide gets the URL or document name it came from in that slide's speaker notes.
- **Pictures and files.** `dock_asset_upload` stores the pictures and files you give it as Dock assets. Given a URL, Dock's server downloads it. `dock_image_search` imports photos and logos it finds.
- **Local files.** Only when the agent has a shell and drafts a slide in HTML: it writes the page (`slide.html`, or a folder with `index.html`) and a fallback screenshot of it in your current directory. Nothing else is written to disk.

### Services the plugin talks to

Besides the declared MCP server, the skills reach these services:

| Service | When | What is sent |
| --- | --- | --- |
| Dock (`app.dock.space`) via the `dock` CLI | When the agent has a shell and drafts a slide in HTML (`dock slides html-block insert`, `set-source`, `convert`) | The HTML page, the files it loads and its fallback picture, to the deck. The CLI uses its own sign-in (`dock login`). The skills use the CLI only where it is already set up. |
| Chrome, Chromium or Edge on your machine | Same HTML path | The CLI opens the page in a local headless browser to render it. |
| `cdn.jsdelivr.net`, `unpkg.com` | A live HTML block (3-D, a simulation) that loads a pinned library, as the three.js example does | Requests for the library files. The CLI bundles them into the deck, so the block plays with no network afterwards. |
| EntryDesk's code sandbox | Only when the agent runs in EntryDesk behind Dock's remote MCP and a style needs picture bytes it draws (a paper texture, a tape strip) | The agent writes the picture or a .pptx in the sandbox, and Dock fetches it from EntryDesk through the `ed://` link the sandbox gives. |
| PyPI, reached from EntryDesk's sandbox | Same sandbox path, when EntryDesk sets up python-pptx for a .pptx | EntryDesk's sandbox fetches the python-pptx library. Nothing is sent from your machine. |
| The agent's own web search | A deck that needs facts from the web | Search queries about the deck's topic, and requests for the pages read. The skills name the search tools of Dock's in-app agent; another agent uses its own. |

### Retention

Dock keeps what a workspace holds for as long as it is in the workspace. Deleted pages and decks go to the trash, which Dock does not empty automatically; a deleted upload is deleted permanently. Database backups are kept for 14 days and sign-in sessions until 30 days after their last use. See the [privacy policy](https://dock.space/privacy), section 9, for the details.

## License

MIT, see [LICENSE](https://github.com/gntc-labs/skills/blob/main/LICENSE).
