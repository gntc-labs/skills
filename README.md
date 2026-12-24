# GNTC Labs — Agent Skills

Agent skills for [GNTC](https://gntc.com)'s products, packaged as plugins for Claude Code and Codex **and** installable via the open `npx skills` tool — same `SKILL.md` files, multiple distribution channels.

## Install

A plugin installs all of its skills in one step: `vibehost` brings `vibehost-deploy` plus VibeHost's MCP server (`https://api.vibehost.com/mcp`), and `vibehost-games` brings `vibehost-pumpkin-patch` and `vibehost-haunted-farm` and installs `vibehost` with it. The server signs in with OAuth the first time it's used: in Claude Code run `/mcp` (or let Claude call its `authenticate` tool), in Codex run `codex mcp login vibehost`. `dock-space` brings `dock-slides` and `dock-slides-visual` plus Dock's MCP server (`https://app.dock.space/v1/mcp`), which signs in the same way (`codex mcp login dock` in Codex). The `npx skills` install below brings the skills only.

### Claude Code

Inside Claude Code:

```
/plugin marketplace add gntc-labs/skills
/plugin install vibehost@gntc-labs
/plugin install vibehost-games@gntc-labs
/plugin install entrydesk@gntc-labs
/plugin install dock-space@gntc-labs
```

Or from a shell:

```bash
claude plugin marketplace add gntc-labs/skills
claude plugin install vibehost@gntc-labs
claude plugin install vibehost-games@gntc-labs
claude plugin install entrydesk@gntc-labs
claude plugin install dock-space@gntc-labs
```

### Codex

Codex reads the same `.claude-plugin/marketplace.json`, so this repo is a Codex marketplace too:

```bash
codex plugin marketplace add gntc-labs/skills
codex plugin add vibehost@gntc-labs
codex plugin add vibehost-games@gntc-labs
codex plugin add entrydesk@gntc-labs
codex plugin add dock-space@gntc-labs
```

In Codex the skills are prefixed with the plugin name, e.g. `vibehost:vibehost-deploy` or `dock-space:dock-slides`. For the games in Codex, add both `vibehost` and `vibehost-games`.

### Via npx skills (Cursor, Codex, Claude Code, …)

```bash
npx skills add gntc-labs/skills              # list + install
npx skills add gntc-labs/skills --list       # list only
npx skills add gntc-labs/skills --skill vibehost-deploy
npx skills add gntc-labs/skills --skill vibehost-pumpkin-patch
npx skills add gntc-labs/skills --skill vibehost-haunted-farm
npx skills add gntc-labs/skills --skill dock-slides
npx skills add gntc-labs/skills --skill dock-slides-visual
```

The Dock skills work through Dock's MCP tools, so add the server yourself when you install them this way, e.g. `claude mcp add --transport http dock https://app.dock.space/v1/mcp`.

## Update

Claude Code — fetch the marketplace first, then install the newer version and restart Claude Code (`plugin update` on its own can check a stale copy of the marketplace and report "already at the latest version"):

```bash
claude plugin marketplace update gntc-labs
claude plugin update vibehost@gntc-labs
```

Codex — refreshes the marketplace and the installed plugins with it:

```bash
codex plugin marketplace upgrade gntc-labs
```

## Plugins & skills

### `vibehost` — [VibeHost](https://vibehost.com) hosting

| Skill | What it does |
| --- | --- |
| `vibehost-deploy` | Deploy a static site to VibeHost and get a private shareable URL. |

Coming soon: `vibehost-share`, `vibehost-manage-releases`, `vibehost-custom-domains`, `vibehost-logs`.

### `vibehost-games` — Halloween games on VibeHost

| Skill | What it does |
| --- | --- |
| `vibehost-pumpkin-patch` | Roll a one-of-a-kind Halloween pumpkin patch and publish it on VibeHost. Friends who open the link grow a random pumpkin, carve it, light it and send one back. |
| `vibehost-haunted-farm` | Build a pixel-art Halloween village for your VibeHost workspace. Every teammate gets a house and a farm on its own link, grows pumpkins in real time and can steal a neighbour's ripe ones. Uses VibeHost App Data, which is rolling out workspace by workspace. |

The games were part of `vibehost` up to 0.3.7. They build their pages from scripts and templates, which the Claude plugin directory does not accept from this organisation, so they moved to their own plugin and `vibehost` stays submittable (gntc-labs/skills#22). Someone who installed `vibehost` 0.3.x and updates to 0.4.0 loses the two games until they add `vibehost-games`.

### `entrydesk` — [EntryDesk](https://entrydesk.com) AI workspace

| Skill | What it does |
| --- | --- |
| `entrydesk-cli` | Chat with AI models/agents, schedule agents, and call connected SaaS tools (Slack, GitHub, Google Drive, …) from the terminal. |

### `dock-space` — [Dock](https://dock.space) docs and slide decks

| Skill | What it does |
| --- | --- |
| `dock-slides` | Make, draft, redo or improve a deck in Dock, from the plan through the check of the rendered slides. Loads its modules (`references/`) only when a deck needs them. |
| `dock-slides-visual` | The look of a Dock deck built from native objects, with style packs (torn-paper collage, kinetic typography, retro CRT, board explainer, pixel art). |

These are Dock's own skills, copied from Dock by `scripts/sync-dock-skills.mjs`; change them in Dock, not here (see [dock-space sync](#dock-space-sync)). The plugin is named `dock-space` because "dock" is another company's listing in the Claude plugin directory.

#### dock-space sync

The copy in `plugins/dock-space/skills/` is from Dcard/Dock commit `b278062cdb4765d93b888f3145119bed16d306e0`. Keep how to sync and release it here, not in the plugin's README: the Claude plugin directory reads run, sync and version-bump steps in a plugin's text as commands (gntc-labs/skills#26).

Copy the commit that app.dock.space serves (an `api/v*` tag of Dcard/Dock):

```bash
node scripts/sync-dock-skills.mjs <path to a Dcard/Dock clone> <commit>
```

The script prints any page that differs from what app.dock.space serves now. Bump the plugin's version afterwards, as for any other skill change.

The script changes these lines and leaves every other byte as Dock wrote it:

- The skills read their bundled files and work only through the declared MCP server (gntc-labs/skills#26). Dock's own agent loads modules with its `dock_skill` tool, drafts and converts HTML blocks with Dock's command line and a local browser, takes picture bytes from EntryDesk's sandbox, and its live-block example loads a library from a CDN; the Claude plugin directory refuses a plugin whose skills fetch instructions from a server or reach anything else. So the copy:
  - tells the agent to read each module's file, and turns every `dock-slides/<module>` or `dock-slides-visual/<module>` name outside fenced code into a link to `references/<module>.md`;
  - drops the command-line and local-browser paths (HTML drafting and convert, SVG split, whole-file replace, the motion recording) and points at the editor's 「轉成原生物件」 and 拆成圖層 instead;
  - drops the EntryDesk sandbox path for picture bytes, and the live-block example draws on a canvas with no library.
  Dock keeps all of it, because its in-app agent uses it. The script stops when a copied page or the plugin README holds any of that text again (`OUTSIDE_PATHS`).
- Text about AI-made pictures (`dock_image_generate`, `dock_slides_svg_picture_generate`), which Dock marks `<!-- ai-media -->`, is cut: Dock's server gives a Claude client neither tool and cuts the same text from what it serves to one. app.dock.space publishes the pages with that text in, so the script compares them with the markers dropped.
- In `dock-slides-visual/SKILL.md`, the sentence after "ONE `DrawImage` op" names `dock_slides_verb_describe` at its end, because the Claude plugin directory takes the word "op" right before "Read", or right before a code span, for the 1Password CLI.
- In `dock-slides/references/research.md`, the paragraph that hands web research to Dock's in-app agent's `subagent__spawn` keeps only its "tool missing" branch: search with your own tool. A Claude client has no `subagent__spawn`, and the directory reads that step as starting another agent. Dock keeps the paragraph, because its agent's prompts name the tool.
- Words the directory reads as commands (gntc-labs/skills#26): in `dock-slides-visual/references/dock-originals.md` "Download as Keynote" becomes "A Keynote export" and `-nofade` becomes "a `<curve>-nofade` option"; in `dock-slides/references/check.md` the `downloadUrl` field is called a file link.
- `dock-slides/references/link.md` says "the nearest face the deck can use" instead of "installed" (gntc-labs/skills#22). Dock carries the same edit (Dcard/Dock#60239); once app.dock.space serves it, this rewrite no longer matches, the script stops on it, and it is dropped.

Every rewrite stops the script when Dock's page no longer has the text it replaces.

The script stops if a copied page, or the hand-written `plugins/dock-space/README.md` or `plugin.json`, breaks a rule in [`scripts/directory-text.mjs`](scripts/directory-text.mjs) (next section).


## Layout

```
.claude-plugin/
  marketplace.json              # marketplace manifest (plugins: vibehost, vibehost-games, entrydesk, dock-space)
plugins/
  vibehost/
    .claude-plugin/plugin.json
    .claude-plugin/icon.png                  # listing icon in the Claude plugin directory
    .mcp.json                                # VibeHost's MCP server (remote, OAuth)
    README.md                                # what the plugin reads, stores and sends where (the directory's data-handling answers)
    skills/vibehost-deploy/SKILL.md
  vibehost-games/                            # not for the Claude plugin directory: it ships scripts
    .claude-plugin/plugin.json               # depends on vibehost
    .claude-plugin/icon.png
    README.md
    skills/vibehost-pumpkin-patch/SKILL.md   # + the template, art and build scripts it uses
    skills/vibehost-haunted-farm/SKILL.md    # + the template, art, build and check scripts it uses
  entrydesk/
    .claude-plugin/plugin.json
    .claude-plugin/icon.png
    skills/entrydesk-cli/SKILL.md
  dock-space/
    .claude-plugin/plugin.json
    .claude-plugin/icon.png
    .mcp.json                                # Dock's MCP server (remote, OAuth)
    README.md                                # data-handling answers, and where the skills come from
    skills/dock-slides/SKILL.md              # + references/*.md, the modules it loads
    skills/dock-slides-visual/SKILL.md
scripts/
  sync-dock-skills.mjs          # copies the Dock skills from a Dcard/Dock commit
  directory-text.mjs            # checks a plugin folder against what the Claude plugin directory refuses
LICENSE                         # MIT, for every plugin here
```

Each product is one plugin under `plugins/`; each capability is one `skills/<name>/SKILL.md`. Adding a product = a new folder + one entry in `marketplace.json`; users who already ran `/plugin marketplace add gntc-labs/skills` see it automatically. The `skills/<name>/SKILL.md` convention is shared between Claude Code plugins, Codex plugins and `npx skills`, so one repo serves all three.

**Bump `version` in the plugin's `.claude-plugin/plugin.json` with every change to its skills**, and keep its entry in `marketplace.json` in step. Claude Code reads the version from `plugin.json` and `claude plugin update` reports "already at the latest version" while it is unchanged, so a change shipped without a bump never reaches people who already installed the plugin. Codex picks up changes on `marketplace upgrade` either way.

### Claude plugin directory

Before submitting a plugin to the [directory](https://claude.ai/directory/manage), run its checks locally; this runs a subset of what the portal's **Validate** does:

```bash
claude plugin validate --profile directory --strict plugins/vibehost
node scripts/directory-text.mjs plugins/vibehost plugins/dock-space
```

`scripts/directory-text.mjs` checks a plugin folder against the reasons the directory gave in #20 and #22 (the rules below). It is a copy of those reasons, not the directory's own scan, so a clean run is not the directory's verdict.

- The plugin needs a license: the `LICENSE` at the repository root counts for every plugin under `plugins/`, and each `plugin.json` also sets `"license": "MIT"`.
- `.claude-plugin/icon.png` (a square PNG, 512 to 2048 px, under 2 MB) becomes the listing icon only the first time the plugin is saved or submitted in the portal. Changing it later doesn't change the listing.
- A plugin that ships a remote MCP server (`plugins/vibehost/.mcp.json`, `plugins/dock-space/.mcp.json`) needs `privacyPolicyUrl` in its `plugin.json`. The directory also asks for the server itself to be submitted as an MCP connector at the same URL, so people who have both see one set of tools.
- The directory's **Data handling** step asks whether any skill sends data to a service other than the declared connectors; the answer "Yes" points reviewers at the plugin's README. `plugins/vibehost/README.md` and `plugins/dock-space/README.md` list every such service and what the skills store, so update them when a skill starts calling something new (for Dock, check after each sync).
- The directory reads every file that isn't an image or font only up to 256 KiB, and holds any other binary (`.ico`, `.zip`, …) for review. Keep scripts and templates under that size and generate other binaries at build time.
- From an organisation that is not Verified, the directory accepts only Markdown, text, JSON, YAML and PNG/JPEG/GIF/WebP/ICO images, with at most 500 KiB of non-image files in the plugin. `.js`, `.mjs`, `.css` and `.html` are refused, which is why the games live in `vibehost-games`, a plugin installed from this marketplace and not submitted to the directory.
- The directory refuses a plugin whose text it reads as commands or as reading a credential, in every file, README and `plugin.json` included: install steps and package-manager names, shell variables such as `$TOKEN`, settings and credential file names such as `.mcp.json`, agent file names, hook names, Claude Code options, steps that start another agent, `${user_config.…}`, character codes such as `&#39;`, `window.top`, links not written as `[text](target)`, the word "download", a maintainer's steps (how to run a sync script, bumping a version, a `scripts/…` path), in a plugin's README setup steps in plain words ("how to add it", "in Claude Code run `/mcp`"), text where someone switches on, enables, adds or installs a skill, plugin or connector, and in a plugin's README a plugin identifier such as `plugin:<plugin>:<server>` or a note on why the plugin is named as it is. The last three come from refusals of dock-space; a bisect of dock-space 0.1.11 to 0.1.13 pinned the last refusal on the naming note with `plugin:dock-space:dock`. vibehost passed with its README setup steps, so for it these are only reported. A shell block in a skill runs only the product's own CLI (`dock`, `vibehost`). Install commands stay in this README, outside the plugin folders; the plugin READMEs link here. A skill that needs a secret asks for it through a `userConfig` option with `sensitive: true`, and examples use a fake value (`YOUR_API_KEY`).

## License

MIT, see [LICENSE](LICENSE).

## OpenAI plugin package (Dock)

`openai/dock/` holds the manifest, MCP file and icon for Dock's listing in OpenAI's plugin directory (ChatGPT and Codex). It is not a marketplace plugin: `node scripts/build-openai-package.mjs [out.zip]` copies the `dock-space` skills next to it, checks the result against OpenAI's package rules, and writes the ZIP.
