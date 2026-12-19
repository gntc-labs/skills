# Dock plugin (`dock-space`)

Dock's MCP server plus two skills for [Dock](https://dock.space), GNTC's workspace where people and AI agents make docs and slide decks together:

| Skill | What it does |
| --- | --- |
| `dock-slides` | Make, draft, redo or improve a deck in Dock. The skill's main page covers every deck. Its modules in `references/` cover the plan, building from a document or a website, web research, layouts, charts, templates, fonts, pictures, page numbers, body text, when to keep an HTML block, editing and the check before hand-over, and the agent reads one only when the deck needs it. |
| `dock-slides-visual` | The look of a deck built from native objects: custom shapes, texture fills, shadow and glow, theme fonts, charts and SmartArt, Morph, transitions and builds, live HTML blocks, a new look for a built deck, Dock's own signature moments, and style packs for torn-paper collage, kinetic typography, retro CRT, board explainer and pixel art. Its modules are in `references/`. |

The MCP server is `https://app.dock.space/v1/mcp` (remote, OAuth 2.1 with dynamic client registration). It signs in with OAuth the first time it is used. Using the skills needs a Dock account.

The plugin is named `dock-space` because "dock" is another company's listing in the Claude plugin directory, and it is shown as "Dock Space". The product is Dock, and the MCP server (`dock`, shown as `plugin:dock-space:dock`) and the skills keep Dock's names.

Docs: [dock.space/agents](https://dock.space/agents) · Privacy: [dock.space/privacy](https://dock.space/privacy) · Terms: [dock.space/terms](https://dock.space/terms)
