#!/usr/bin/env node
// Copy Dock's deck skills (Dcard/Dock packages/dock-mcp-core/skills/, the SKILLS below) into
// plugins/dock-space/skills/.
//
//   node scripts/sync-dock-skills.mjs <path to a Dcard/Dock clone> <commit or ref>
//
// Dock's MCP server serves the same pages through its `dock_skill` tool and at
// https://app.dock.space/.well-known/agent-skills/. The server answers `dock-slides/plan` from
// `dock-slides/references/plan.md`, so dock-slides/SKILL.md links its modules as `plan/SKILL.md`.
// On disk those links have to name the file, so this rewrites them to `references/plan.md`.
// Each rewrite in REWRITES stops the sync when Dock's page no longer has the text it replaces.
// The sync stops when the plugin folder, the copied pages and the hand-written README and plugin.json
// included, breaks a rule in directory-text.mjs: what the Claude plugin directory refuses.
// The commit is written into this repo's README.md, and each page is compared with what
// app.dock.space serves now, so a copy taken ahead of production shows up before it ships.

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { ENABLE_STEPS, IMAGE_FILE, ruleHits, scanPlugin, textHits } from './directory-text.mjs';

const [dock, ref] = process.argv.slice(2);
if (!dock || !ref) {
  console.error('usage: node scripts/sync-dock-skills.mjs <Dcard/Dock clone> <commit or ref>');
  process.exit(2);
}

const ORIGIN = 'https://app.dock.space';
const SOURCE = 'packages/dock-mcp-core/skills/';
// Dock's other skills (dock-apps) are not about decks and are not in the plugin.
const SKILLS = ['dock-slides', 'dock-slides-visual'];
const root = resolve(import.meta.dirname, '..');
const out = join(root, 'plugins/dock-space/skills');
const plugin = join(root, 'plugins/dock-space');
const readme = join(plugin, 'README.md');
const repoReadme = join(root, 'README.md');

const git = (args, encoding = 'utf8') =>
  execFileSync('git', ['-C', dock, ...args], { encoding, maxBuffer: 64 << 20 });

// The text from `start` through `end`, both written as Dock writes them.
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
const span = (start, end) => new RegExp(`${escape(start)}[\\s\\S]*?${escape(end)}`, 'gu');

// Dock's own agent loads modules with `dock_skill`, renders and converts HTML blocks with the `dock`
// command line and a local browser, takes files from EntryDesk's sandbox, and its live-block example
// loads three.js from a CDN. The Claude plugin directory refuses a plugin whose skills fetch
// instructions from a server or reach anything besides the declared MCP server (gntc-labs/skills#26),
// so the copy reads its bundled files and keeps only what that server does. OUTSIDE_PATHS below stops
// the sync when Dock adds such text again.
// [page, text or pattern in Dock's page, replacement]
const REWRITES = [
  [
    'dock-slides/SKILL.md',
    'Load what the turn needs with `dock_skill`, name `dock-slides/<module>`, all in ONE response, before the\n' +
      "call it is for. With no `dock_skill`, fetch each link relative to this page's URL; `dock-slides/<module>` on any page is the same address.",
    'Read the files the turn needs, all in ONE response, before the\n' +
      'call it is for: each module below links its file, and a `<skill>/<module>` name on any page is the file `<skill>/references/<module>.md` in this skills folder.',
  ],
  ['dock-slides/SKILL.md', /\]\(([a-z-]+)\/SKILL\.md\)/gu, '](references/$1.md)'],
  ['dock-slides/SKILL.md', 'a slide needs an HTML block, or you draft one in HTML, with a shell.', 'a slide needs an HTML block.'],
  [
    'dock-slides/SKILL.md',
    'The look is a skill of its own: `dock_skill` with name `"dock-slides-visual"`. Load it',
    'The look is a skill of its own: [`dock-slides-visual`](../dock-slides-visual/SKILL.md). Read it',
  ],
  ['dock-slides/SKILL.md', " (CLI: `--args '{\"motion\":{}}'`)", ''],
  [
    'dock-slides/references/html.md',
    '# HTML blocks: when to keep one, and drafting a slide in HTML\n\n' +
      'Load when a slide needs an HTML block, or you draft a slide in HTML, with a shell.',
    '# HTML blocks: when to keep one\n\nLoad when a slide needs an HTML block.',
  ],
  [
    'dock-slides/references/html.md',
    span('A static slide can be faster to draft as one HTML block', 'cannot show what you wrote.\n'),
    "Build a static slide from native objects. No Dock server renders a block's page: its Fallback stays a\n" +
      'grey box until someone opens the deck in the editor, and `dock_slides_render` cannot show what you\n' +
      'wrote.\n',
  ],
  [
    'dock-slides/references/edit.md',
    ' (CLI: `dock slides apply <deck-id>`, `ops`/`execution`/`summary`\n' +
      'as flags or in `--args`; a missing `idempotency_key` is minted, printed on stderr)',
    '',
  ],
  ['dock-slides/references/edit.md', ' (CLI: `--as-of-seq`)', ''],
  ['dock-slides/references/check.md', 'a tool gave (`ed://assets/…`) into your reply', 'a tool gave into your reply'],
  [
    'dock-slides/references/sources.md',
    'A file attached to the conversation (`ed://uploads/<fileId>`) is first\n' +
      '`dock_asset_upload`ed; pass the `asset_…` id it returns. ',
    '',
  ],
  [
    'dock-slides/references/sources.md',
    '`dock-slides-visual/assets` path A says.',
    '`dock-slides-visual/assets` path B says, or,\nwith no way to make the PNG, leave a labelled frame and say so in the handover.',
  ],
  ['dock-slides/references/link.md', 'the nearest installed face', 'the nearest face the deck can use'],
  // Dock's in-app agent hands web research to `subagent__spawn`, which the directory reads as a step
  // that starts another agent. A Claude client has no such tool and takes the page's "missing" branch,
  // so the copy keeps only that branch. Dock keeps the paragraph: its agent's prompts name the tool.
  [
    'dock-slides/references/research.md',
    /\*\*Web research\.\*\* With `subagent__spawn`[\s\S]*?Refused or missing: search yourself\.\n/gu,
    '**Web research.** Search yourself, with your own web search tool, and read only the pages you need: a\n' +
      'page you read stays here and every later step pays for it. Keep one row per number,\n' +
      '`{claim, number+unit, quote, url, title, publisher, date}`, `quote` one sentence word for word, from\n' +
      'pages you opened, and a "not found" list of the questions that have no number.\n',
  ],
  [
    'dock-slides-visual/SKILL.md',
    'A block that stays live is section 3.11;\n' +
      'an HTML draft is converted to native objects (3.10, **Draft in HTML, then convert**).',
    'A block that stays live is section 3.11.',
  ],
  ['dock-slides-visual/SKILL.md', 'Load a module with `dock_skill` when its trigger is true.', "Read a module's file when its trigger is true."],
  [
    'dock-slides-visual/SKILL.md',
    "an HTML block's page, or a slide drafted in HTML and converted.",
    "an HTML block's page.",
  ],
  [
    'dock-slides-visual/SKILL.md',
    ' A generated .pptx (section 2.1) only saves\n  calls, for a sandbox agent or many repeated pages.',
    '',
  ],
  // The Claude plugin directory holds a skill page that names a remote host and reads a credential
  // (MCP_FORWARDS_CREDENTIAL_ENV). It takes "op" then "read" (across punctuation and line breaks) for
  // the 1Password CLI.
  [
    'dock-slides-visual/SKILL.md',
    'op. Read them with `dock_slides_verb_describe`.',
    'op; each one\'s arguments are in `dock_slides_verb_describe`.',
  ],
  [
    'dock-slides-visual/references/assets.md',
    '| An agent with a code sandbox behind Dock\'s remote MCP (EntryDesk) | **A**: generate in the sandbox, hand Dock its `ed://` uri                               |\n' +
      '| An agent on the local Dock MCP server (stdio)                     | `dock_asset_upload` with `file_path`                                                    |\n' +
      '| An agent with a shell and the `dock` CLI (`dock mcp call`)        | `dock file upload <path>`; its `id` is the `asset_…`                                    |\n',
    '',
  ],
  [
    'dock-slides-visual/references/assets.md',
    '`file_path` exists only on the stdio server, where the file is on your own machine. Dock\'s remote\n' +
      'MCP, which `dock mcp call` also talks to, takes `url` alone and refuses `file_path`.',
    "Dock's remote MCP server, the one this plugin declares, takes `url` alone in `dock_asset_upload` and\n" +
      'refuses `file_path`.',
  ],
  ['dock-slides-visual/references/assets.md', span('**A: sandbox → `ed://` uri → asset.**', 'keep it out of slides and pages.\n\n'), ''],
  ['dock-slides-visual/references/assets.md', /^\| `dock slides replace [^\n]*\n/gmu, ''],
  ['dock-slides-visual/references/assets.md', span('\nReplace is conditional:', "which merge with other people's edits.\n"), ''],
  [
    'dock-slides-visual/references/html-block.md',
    '`SetHtmlBlockSource`,\n`dock_slides_edit_html_block`, `dock slides html-block insert` or `set-source`.',
    '`SetHtmlBlockSource`\nor `dock_slides_edit_html_block`.',
  ],
  [
    'dock-slides-visual/references/html-block.md',
    ' It ends with drafting a slide in HTML and\nconverting it to native objects (3.10).',
    '',
  ],
  [
    'dock-slides-visual/references/html-block.md',
    span('console. Only a route that draws the Fallback on your machine', 'with no console. So:'),
    "console. A page sent as base64 `html`, the only way through Dock's remote MCP, gets the commit and a\n" +
      'placeholder Fallback, with no console. So:',
  ],
  [
    'dock-slides-visual/references/html-block.md',
    'or as a file the insert bundles (`dock-slides-visual/html-block-live`):\n' +
      '  a bundled file is served to the page as `blob:`, and over remote MCP it is an `AddHtmlBlockAsset`\n' +
      '  the page names `dock-media:<id>`;',
    'or as a bundled file: an `AddHtmlBlockAsset`\n' +
      '  the page names `dock-media:<id>` (`dock-slides-visual/html-block-live`), served to it as `blob:`;',
  ],
  [
    'dock-slides-visual/references/html-block.md',
    'from `dock slides html-block insert`, `set-source`,\n`html_path` over stdio or the editor after an edit,',
    'from the editor after an edit,',
  ],
  [
    'dock-slides-visual/references/html-block.md',
    'photograph the page yourself and pass `--render` (',
    "write it as the block's `png` if you can render the page to a PNG (",
  ],
  ['dock-slides-visual/references/html-block.md', "the author's `--render` included", "the author's own `png` included"],
  [
    'dock-slides-visual/references/html-block.md',
    '**Pass the first frame as `--render`**',
    "**Write the first frame as the block's `png`**, if you can render the page to a PNG,",
  ],
  [
    'dock-slides-visual/references/html-block.md',
    'its first frame passed as `--render`.',
    "its first frame written as the block's `png`, or the slide named in the handover.",
  ],
  [
    'dock-slides-visual/references/html-block.md',
    span('- **Draft in HTML, then convert:** a slide', 'say so in the handover.\n'),
    '- **Draft in HTML, then convert** needs tools this plugin does not use: build the slide from native\n' +
      "  objects. A block already in a deck turns into native objects with the editor's 「轉成原生物件」.\n",
  ],
  [
    'dock-slides-visual/references/html-block-live.md',
    'the bundling insert, the Fallback',
    'the files it bundles, the Fallback',
  ],
  [
    'dock-slides-visual/references/html-block-live.md',
    span('**What goes in.** A directory holding', "replaces a block's\npage the same way."),
    "**What goes in.** The page, as `InsertHtmlBlock`'s `html`, and each file it loads, sent first as an\n" +
      '`AddHtmlBlockAsset` (`dock_slides_verb_describe` gives its form) that the page names\n' +
      '`dock-media:<id>`. Write every file yourself: the page loads nothing from another host. A file can be\n' +
      'at most 10 MiB, and the page itself stays under 256 KiB, so data goes in a file beside it. The frame\n' +
      'has no network when it plays. The block keeps a 64×64 placeholder until `SetHtmlBlockSource` writes a\n' +
      '`png` (pass that call a fresh top-level `asOfSeq` or it is refused `stale_ordinal`).',
  ],
  [
    'dock-slides-visual/references/html-block-live.md',
    span('Photograph the page yourself and pass it as `--render`', '(#27038).'),
    "When a script draws its first frame, as a simulation does, and you can render the page to a PNG, write\n" +
      "that picture as the block's `png`; otherwise name the slide in the handover.",
  ],
  [
    'dock-slides-visual/references/html-block-live.md',
    'Bundle what the slide uses: `three.module.js` and the addons it imports, not a\nwhole package.',
    'Bundle only the files the slide uses.',
  ],
  [
    'dock-slides-visual/references/html-block-live.md',
    span('**Worked example**, one full-slide three.js block', 'check the Fallback\nwith `dock_slides_render`.\n'),
    [
      '**Worked example**, one full-slide block that draws its stars on a canvas, with no library:',
      '',
      '<!-- prettier-ignore -->',
      '```html',
      '<!doctype html><html><head><meta charset="utf-8"><style>',
      'body{margin:0;height:100vh;overflow:hidden;background:#05060c}',
      'canvas{position:absolute;inset:0;width:100%;height:100%}',
      'h1{position:absolute;left:6%;bottom:10%;margin:0;color:#fff;font:800 4.6vw/1.1 sans-serif}',
      '</style></head><body><canvas></canvas><h1>兩萬顆星，一張投影片</h1><script>',
      'let s = 7; // seeded: the Fallback and the live page draw the same stars',
      'const rnd = () => { let t = (s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };',
      'const stars = Array.from({ length: 20000 }, () => [rnd() * Math.PI * 2, 1 + 3 * Math.sqrt(rnd()), (rnd() - 0.5) * 0.3]);',
      "const c = document.querySelector('canvas'), g = c.getContext('2d');",
      'const fit = () => { c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; };',
      "fit(); addEventListener('resize', fit);",
      "const still = location.hash === '#still'; // the Fallback: the clock stays at t = 0",
      'let t0 = null, told = false;',
      'const frame = ms => {',
      '  const turn = t0 === null ? 0 : (ms - t0) / 8000, w = c.width, h = c.height;',
      '  // Star size and the orbit follow the frame height, so they look the same at every zoom and on the projector.',
      '  const dot = (1.5 * devicePixelRatio * innerHeight) / 720, scale = 0.6 * h;',
      "  g.fillStyle = '#05060c'; g.fillRect(0, 0, w, h); g.fillStyle = '#9db4ff';",
      '  for (const [a, d, y] of stars) {',
      '    const x = Math.cos(a + turn) * d, z = Math.sin(a + turn) * d, depth = 7 - z; // seen from 7 units away',
      '    g.fillRect(w / 2 + (x / depth) * scale, h / 2 + ((0.35 * z - y) / depth) * scale, dot, dot);',
      '  }',
      '  // First frame drawn: start the clock and tell Dock to swap the Fallback for the live page.',
      "  if (!still && !told) { told = true; requestAnimationFrame(now => { t0 = now; parent.postMessage({ type: 'dock:html-block-ready' }, '*'); }); }",
      '  requestAnimationFrame(frame);',
      '};',
      'requestAnimationFrame(frame);',
      '</script></body></html>',
      '```',
      '',
      "Send it as `InsertHtmlBlock`'s `html` on `sl1` with the full-slide box. A picture of the page opened at `#still`, 1280×720 CSS px",
      "at device scale 2, goes in as the block's `png`; without one the block shows its placeholder until an",
      'editor with the deck open renders it. Check the Fallback with `dock_slides_render`.',
      '',
    ].join('\n'),
  ],
  [
    'dock-slides-visual/references/motion.md',
    " (CLI:\n`dock slides render <deck> --slides 2,3 --args '{\"motion\":{}}'`)",
    '',
  ],
  ['dock-slides-visual/references/motion.md', span(' With a shell and Chrome, record\n', 'top-left\n   800×600.'), ''],
  [
    'dock-slides-visual/references/effects-and-diagrams.md',
    ' (CLI: `dock slides svg-picture get` / `set-source --svg <file>`)',
    '',
  ],
  [
    'dock-slides-visual/references/effects-and-diagrams.md',
    span("To make an SVG picture editable, split it, as the editor's 拆成圖層 does:", 'checkpointed past it.\n'),
    "To make an SVG picture editable, ask for the editor's 拆成圖層: it replaces the picture, in place, with\n" +
      'the shapes, paths and text boxes its SVG draws. No tool on this MCP server splits one.\n',
  ],
  ['dock-slides-visual/references/style-packs.md', 'CLI/server PPTX export', 'server PPTX export'],
  ['dock-slides-visual/references/style-packs.md', '(path A or B)', '(path B)'],
  // The directory reads "download" as a download step, and may read a word that starts with a dash as a
  // command option (no rule in directory-text.mjs covers that one).
  ['dock-slides-visual/references/dock-originals.md', 'with `-nofade` the', 'with a `<curve>-nofade` option the'],
  ['dock-slides-visual/references/dock-originals.md', 'Download as Keynote keeps both.', 'A Keynote export keeps both.'],
  ['dock-slides/references/check.md', 'never a `downloadUrl`,', "never the export's file link,"],
  [
    'dock-slides/references/check.md',
    'otherwise it gives a `downloadUrl` that needs the same Dock credential.',
    'otherwise it gives a link to the file that needs the same Dock sign-in.',
  ],
];

// Text that sends the agent somewhere besides the declared MCP server. A copied
// page or the plugin README that holds any of it stops the sync: add a rewrite above.
const OUTSIDE_PATHS = [
  ['`dock_skill` (modules from the server)', /\bdock_skill\b/gu],
  ['CDN', /\b(?:unpkg|jsdelivr|cdnjs|esm\.sh|skypack)\b/giu],
  ['URL outside Dock', /https?:\/\/(?!(?:app\.)?dock\.space(?![\w.-])|github\.com\/gntc-labs\/)[a-z0-9]/giu],
  ['PyPI or python-pptx', /\bpypi\b|\bpython-pptx\b/giu],
  ['EntryDesk sandbox', /ed:\/\/|\bsandbox__|\b[Ss]andbox agent\b|EntryDesk(?:['’]s)? (?:[A-Za-z]+ )?sandbox/gu],
  ['local browser', /\bheadless\b|\bswiftshader\b/giu],
  ['local browser', /\bChrom(?:e|ium)\b|\bEdge\b|\bDOCK_CHROME\b/gu],
  ['`dock` command line', /`dock\s+[a-z]|\bdock\s+(?:slides|file|mcp|login|auth|api)\b|\bCLI\b|--render\b|\bstdio\b|\bhtml_path\b/gu],
];
const sha = git(['rev-parse', '--verify', `${ref}^{commit}`]).trim();
const source = new Map(
  git(['ls-tree', '-r', '--name-only', sha, SOURCE])
    .split('\n')
    .filter(path => SKILLS.some(skill => path.startsWith(`${SOURCE}${skill}/`)))
    .map(path => [path.slice(SOURCE.length), git(['show', `${sha}:${path}`], 'buffer')]),
);
// Dock wraps text about AI-made pictures in <!-- ai-media --> ... <!-- /ai-media -->. app.dock.space
// serves it with the markers dropped; `dock_skill` cuts the spans for a Claude client, which gets no
// AI picture tools. The plugin's server is reached from Claude, so the copy cuts them too.
const AI_MEDIA_SPAN = /<!-- ai-media -->([\s\S]*?)<!-- \/ai-media -->/gu;
const aiMedia = (bytes, keep) => {
  const text = bytes.toString('utf8');
  const out = text.replace(AI_MEDIA_SPAN, (_, span) => (keep ? span : ''));
  if (out.includes('ai-media -->')) throw new Error('an ai-media marker is not closed');
  return Buffer.from(out);
};
const copy = new Map([...source].map(([file, bytes]) => [file, aiMedia(bytes, false)]));
for (const [page, from, to] of REWRITES) {
  if (!copy.has(page)) throw new Error(`${sha} has no ${SOURCE}${page}: update REWRITES`);
  const text = copy.get(page).toString('utf8');
  const rewritten = text.replaceAll(from, to);
  if (rewritten === text) throw new Error(`${page} has nothing matching ${String(from)}: update REWRITES`);
  copy.set(page, Buffer.from(rewritten));
}
// A `<skill>/<module>` name outside fenced code becomes a link to that module's file in the copy.
const MODULE_NAME = /(?<!\[)`(dock-slides(?:-visual)?)\/([a-z-]+)`/gu;
// A fenced code block, indented ones (inside a list item) included.
const FENCED = /(^[ \t]*```[\s\S]*?^[ \t]*```)/gmu;
for (const [file, bytes] of copy) {
  if (!file.endsWith('.md')) continue;
  const parts = bytes.toString('utf8').split(FENCED);
  const linked = parts.map((part, i) =>
    i % 2
      ? part
      : part.replace(MODULE_NAME, (name, skill, module) => {
          const target = `${skill}/references/${module}.md`;
          if (!copy.has(target)) throw new Error(`${file} names ${name}, which is no copied module`);
          if (target === file) return name;
          return `[${name}](${posix.relative(posix.dirname(file), target)})`;
        }),
  );
  copy.set(file, Buffer.from(linked.join('')));
}
const pages = [...copy].filter(([file]) => file.endsWith('.md')).map(([file, bytes]) => [file, bytes.toString('utf8')]);

const flagged = [
  ...[...copy.keys()].filter(file => IMAGE_FILE.test(file)).map(file => `${file}: image file name`),
  ...pages.flatMap(([file, text]) =>
    [...textHits(text), ...ruleHits(OUTSIDE_PATHS, text), ...ruleHits(ENABLE_STEPS, text)].map(hit => `${file}: ${hit}`)),
];
if (flagged.length)
  throw new Error(`copied pages hold text the Claude plugin directory refuses (add a rewrite to REWRITES):\n  ${flagged.join('\n  ')}`);

// Fenced code is skipped: the examples hold `](` that are not links.
const broken = pages.flatMap(([file, text]) =>
  [...text.replace(FENCED, '').matchAll(/\]\(([^)\s]+)\)/gu)]
    .map(([, target]) => target)
    .filter(target => !/^(?:[a-z]+:|#)/u.test(target))
    .filter(target => !copy.has(posix.normalize(posix.join(posix.dirname(file), target.split('#')[0]))))
    .map(target => `${file} -> ${target}`),
);
if (broken.length) throw new Error(`links that reach no copied file:\n  ${broken.join('\n  ')}`);

const marker = /(Dcard\/Dock commit `)[0-9a-f]{40}(`)/u;
const repoText = readFileSync(repoReadme, 'utf8');
if (!marker.test(repoText)) throw new Error('README.md has no "Dcard/Dock commit `<40-hex sha>`" line');
const readmeOutside = ruleHits(OUTSIDE_PATHS, readFileSync(readme, 'utf8'));
if (readmeOutside.length)
  throw new Error(`plugins/dock-space/README.md sends the agent past the MCP server:\n  ${readmeOutside.join('\n  ')}`);

rmSync(out, { recursive: true, force: true });
for (const [file, bytes] of copy) {
  mkdirSync(dirname(join(out, file)), { recursive: true });
  writeFileSync(join(out, file), bytes);
}
writeFileSync(repoReadme, repoText.replace(marker, `$1${sha}$2`));
console.log(`copied ${copy.size} files from Dcard/Dock ${sha}`);

const folderHits = scanPlugin(plugin);
if (folderHits.length) {
  console.error(`plugins/dock-space breaks the directory's rules:\n  ${folderHits.join('\n  ')}`);
  process.exitCode = 1;
}

// app.dock.space serves `<skill>/references/<m>.md` as `<skill>/<m>/SKILL.md`.
const drift = await Promise.all(
  [...source].map(async ([file, bytes]) => {
    const url = `${ORIGIN}/.well-known/agent-skills/${file.replace(/\/references\/([^/]+)\.md$/u, '/$1/SKILL.md')}`;
    try {
      const served = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      if (!served.ok) return `${file}: app.dock.space answers ${served.status}`;
      if (!Buffer.from(await served.arrayBuffer()).equals(aiMedia(bytes, true))) return `${file}: differs from what app.dock.space serves`;
    } catch (error) {
      return `${file}: could not read ${url} (${error.message})`;
    }
  }),
);
const notServed = drift.filter(Boolean);
if (notServed.length) console.log(`not what production serves today:\n  ${notServed.join('\n  ')}`);
else console.log(`every page matches ${ORIGIN}/.well-known/agent-skills/`);
