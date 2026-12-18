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
// The sync also stops when a copied page names an image file (with a listing icon, the Claude plugin
// directory refuses a plugin whose text does) or holds text that directory reads as a command.
// The commit is written into plugins/dock-space/README.md, and each page is compared with what
// app.dock.space serves now, so a copy taken ahead of production shows up before it ships.

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';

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
const readme = join(root, 'plugins/dock-space/README.md');

const git = (args, encoding = 'utf8') =>
  execFileSync('git', ['-C', dock, ...args], { encoding, maxBuffer: 64 << 20 });

// [page, text or pattern in Dock's page, replacement]
const REWRITES = [
  [
    'dock-slides/SKILL.md',
    "With no `dock_skill`, fetch each link relative to this page's URL; `dock-slides/<module>` on any page is the same address.",
    'With no `dock_skill`, read each linked file; a `<skill>/<module>` name on any page is the file `<skill>/references/<module>.md` in this skills folder.',
  ],
  ['dock-slides/SKILL.md', /\]\(([a-z-]+)\/SKILL\.md\)/gu, '](references/$1.md)'],
  // The Claude plugin directory holds a skill page that names a remote host and reads a credential
  // (MCP_FORWARDS_CREDENTIAL_ENV). It takes "op" then "read" (across punctuation and line breaks) for
  // the 1Password CLI.
  [
    'dock-slides-visual/SKILL.md',
    'op. Read them with `dock_slides_verb_describe`.',
    'op; each one\'s arguments are in `dock_slides_verb_describe`.',
  ],
  // Install words and package-manager names, until app.dock.space serves the Dock fix for
  // gntc-labs/skills#22: drop these then.
  [
    'dock-slides-visual/references/assets.md',
    '(`pip install python-pptx` works too).',
    '(python-pptx can be added from PyPI too).',
  ],
  [
    'dock-slides-visual/references/html-block-live.md',
    'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
    'https://unpkg.com/three@0.160.0/build/three.module.js',
  ],
  ['dock-slides/references/link.md', 'the nearest installed face', 'the nearest face the deck can use'],
];
// What that check reads as a credential. A match left in a copied page needs a rewrite above.
const CREDENTIAL_READS = [
  ['shell variable', /\$\{?[A-Z_][A-Z0-9_]*\b/gu],
  ['1Password `op read`', /\bop\W+read\b/giu],
  ['1Password `op` with a command substitution', /\bop[.;,:]?\s+[`$]/giu],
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
const pages = [...copy].filter(([file]) => file.endsWith('.md')).map(([file, bytes]) => [file, bytes.toString('utf8')]);

const credentials = pages.flatMap(([file, text]) =>
  CREDENTIAL_READS.flatMap(([kind, pattern]) =>
    (text.match(pattern) ?? []).map(found => `${file}: ${kind}: ${JSON.stringify(found)}`),
  ),
);
if (credentials.length) throw new Error(`credential-looking text in copied pages:\n  ${credentials.join('\n  ')}`);

const IMAGE_FILE = /\.(?:png|jpe?g|gif|webp|svg|ico)\b/iu;
const images = [...copy].flatMap(([file, bytes]) => [
  ...(IMAGE_FILE.test(file) ? [file] : []),
  ...bytes
    .toString('utf8')
    .split('\n')
    .flatMap((line, i) => (IMAGE_FILE.test(line) ? [`${file}:${i + 1}: ${line.trim()}`] : [])),
]);
if (images.length) throw new Error(`image file names in copied pages (add a rewrite above):\n  ${images.join('\n  ')}`);

// What the directory reads as a command (gntc-labs/skills#22): install steps, package managers,
// agent and settings file names, Claude Code hooks and flags, character codes, window.top, and links
// other than [text](target). Shell variables are CREDENTIAL_READS above.
const COMMANDS = [
  ['install word', /\binstall(?:s|ed|er|ing)?\b/giu],
  ['package manager', /\b(?:npm|npx|pnpm|yarn|pip3?|brew|curl|wget|sudo|apt-get)\b/giu],
  ['user_config variable', /\$\{user_config\./gu],
  ['agent or settings file', /\.mcp\.json|\bsettings(?:\.local)?\.json|\b(?:CLAUDE|AGENTS)\.md\b/gu],
  ['hook name', /\b(?:SessionStart|PreToolUse|PostToolUse|UserPromptSubmit)\b/gu],
  ['Claude Code option', /--(?:allowedTools|disallowedTools|dangerously-skip-permissions)\b/gu],
  ['character code', /&#x?[0-9a-f]+;/giu],
  ['window.top', /\bwindow\.top\b/gu],
  ['link not written [text](target)', /<https?:\/\/[^>\s]*>?|^\s*\[[^\]]+\]:\s|<a\s+href/gmu],
];
const commands = pages.flatMap(([file, text]) =>
  COMMANDS.flatMap(([kind, pattern]) =>
    (text.match(pattern) ?? []).map(found => `${file}: ${kind}: ${JSON.stringify(found)}`),
  ),
);
if (commands.length) throw new Error(`text the directory reads as a command (add a rewrite above):\n  ${commands.join('\n  ')}`);

// Fenced code is skipped: the examples hold `](` that are not links.
const broken = pages.flatMap(([file, text]) =>
  [...text.replace(/^```[\s\S]*?^```/gmu, '').matchAll(/\]\(([^)\s]+)\)/gu)]
    .map(([, target]) => target)
    .filter(target => !/^(?:[a-z]+:|#)/u.test(target))
    .filter(target => !copy.has(posix.normalize(posix.join(posix.dirname(file), target.split('#')[0]))))
    .map(target => `${file} -> ${target}`),
);
if (broken.length) throw new Error(`links that reach no copied file:\n  ${broken.join('\n  ')}`);

const marker = /(Dcard\/Dock commit `)[0-9a-f]{40}(`)/u;
const text = readFileSync(readme, 'utf8');
if (!marker.test(text)) throw new Error('plugins/dock-space/README.md has no "Dcard/Dock commit `<40-hex sha>`" line');

rmSync(out, { recursive: true, force: true });
for (const [file, bytes] of copy) {
  mkdirSync(dirname(join(out, file)), { recursive: true });
  writeFileSync(join(out, file), bytes);
}
writeFileSync(readme, text.replace(marker, `$1${sha}$2`));
console.log(`copied ${copy.size} files from Dcard/Dock ${sha}`);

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
