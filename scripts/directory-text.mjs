#!/usr/bin/env node
// What the Claude plugin directory refuses in a plugin folder, as far as gntc-labs/skills#20, #22 and #26 name
// it: file types and size for an organisation that is not Verified, image file names (the plugins have a
// listing icon), text it reads as reading a credential, and text it reads as a command. It is a copy of
// the directory's reasons, not its scan: a clean run here is not the directory's verdict.
//
//   node scripts/directory-text.mjs <plugin folder>...
//
// Exits 1 and lists every hit when a folder breaks a rule. sync-dock-skills.mjs runs the same rules.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join, relative } from 'node:path';

const TEXT_TYPES = new Set(['.md', '.txt', '.json', '.yaml', '.yml']);
const IMAGE_TYPES = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico']);
const NON_IMAGE_LIMIT = 500 * 1024;
// The products' own CLIs, which a skill runs to do its job. Any other program in a shell block is a hit.
const PRODUCT_CLIS = new Set(['dock', 'vibehost']);

export const IMAGE_FILE = /\.(?:png|jpe?g|gif|webp|svg|ico)\b/iu;

export const CREDENTIAL_READS = [
  ['shell variable', /\$\{?[A-Z_][A-Z0-9_]*\b/gu],
  ['secret-named variable', /\b[A-Z][A-Z0-9]*_(?:TOKEN|KEY|SECRET|PASSWORD)\b/gu],
  ['environment read', /\bprocess\.env\b/gu],
  ['file in the home folder', /~\/\.?[\w-]/gu],
  // It takes "op" then "read" (across punctuation and line breaks), or "op" then a code span, for the
  // 1Password CLI.
  ['1Password `op read`', /\bop\W+read\b/giu],
  ['1Password `op` with a command substitution', /\bop[.;,:]?\s+[`$]/giu],
];

export const COMMANDS = [
  ['install word', /\binstall(?:s|ed|er|ing)?\b/giu],
  ['download word', /\bdownload\w*/giu],
  // A maintainer's steps in a plugin's text (#26): how to run a script, a version bump, a script's path.
  // A narrow tripwire for the sentences the directory refused, not its rule.
  [
    'maintainer step',
    /\bhow to run (?:the|this|it)\b|\b(?:re-?)?run (?:the|this) (?:script|sync)\b|\bafter each sync\b|\bbump(?:s|ed|ing)?\s+(?:the\s+|its\s+)?(?:plugin(?:'s)?\s+)?version\b|\bscripts\/[\w.-]+\.(?:mjs|js|ts|sh|py)\b/giu,
  ],
  ['package manager', /\b(?:npm|npx|pnpm|yarn|pip3?|brew|curl|wget|sudo|apt-get)\b/giu],
  ['command substitution', /\$\(/gu],
  ['user_config variable', /\$\{user_config\./gu],
  [
    'agent or settings file',
    /\.mcp\.json|\bsettings(?:\.local)?\.json|\b(?:CLAUDE|AGENTS)\.md\b|\.[a-z][\w-]*\/[\w.-]+\.(?:json|ya?ml|toml)\b/gu,
  ],
  ['hook name', /\b(?:SessionStart|PreToolUse|PostToolUse|UserPromptSubmit)\b/gu],
  ['Claude Code option', /--(?:allowedTools|disallowedTools|dangerously-skip-permissions)\b/gu],
  ['agent start', /\bsubagent__spawn\b|\bclaude\s+(?:-p|--print)\b|\bcodex\s+exec\b/gu],
  ['character code', /&#x?[0-9a-f]+;/giu],
  ['window.top', /\bwindow\.top\b/gu],
  ['link not written [text](target)', /<https?:\/\/[^>\s]*>?|^\s*\[[^\]]+\]:\s|<a\s+href/gmu],
];

/** A line in a sh/bash/shell/zsh/console block that runs a program other than PRODUCT_CLIS. */
function shellLines(text) {
  const hits = [];
  let inShell = false;
  let continued = false;
  text.split('\n').forEach((line, i) => {
    const fence = /^\s*```\s*(\w*)/u.exec(line);
    if (fence) {
      inShell = !inShell && /^(?:sh|bash|shell|zsh|console)$/u.test(fence[1]);
      continued = false;
      return;
    }
    if (!inShell) return;
    const command = line.trim().replace(/^\$\s+/u, '');
    const program = command.split(/\s+/u)[0];
    if (command && !command.startsWith('#') && !continued && !PRODUCT_CLIS.has(program))
      hits.push(`line ${i + 1}: ${JSON.stringify(command.slice(0, 80))}`);
    continued = command.endsWith('\\');
  });
  return hits;
}

/** Each match of `[kind, pattern]` rules in text, as `<kind>: <match>` strings. */
export const ruleHits = (rules, text) =>
  rules.flatMap(([kind, pattern]) => (text.match(pattern) ?? []).map(found => `${kind}: ${JSON.stringify(found)}`));

/** Every rule hit in one file's text, as `<kind>: <match>` strings. */
export function textHits(text) {
  return [
    ...ruleHits([...CREDENTIAL_READS, ...COMMANDS], text),
    ...shellLines(text).map(hit => `shell command, ${hit}`),
    ...text
      .split('\n')
      .flatMap((line, i) => (IMAGE_FILE.test(line) ? [`image file name, line ${i + 1}: ${JSON.stringify(line.trim())}`] : [])),
  ];
}

// What the directory read as "install steps in plain words" (gntc-labs/skills#26): setup steps in a
// plugin's README (dock-space 0.1.8, with no install word left), and text where someone turns on, adds
// or installs a skill, plugin or connector (dock-space 0.1.9: "a skill that people who can read it can
// switch on"). These are guesses from the refusals: vibehost 0.4.1 passed with the README setup steps,
// so for it they are printed and do not fail the run.
// The bisect of dock-space 0.1.11–0.1.13 pinned the last refusal on one README paragraph: why the plugin
// is named dock-space, with the server's `plugin:dock-space:dock` name, which reads like a reference to
// install.
export const LISTING_NOTES = [
  ['plugin identifier', /\bplugin:[\w-]+:[\w-]+/gu],
  ['listing-name note', /\b(?:plugin|it) (?:is|was) named\b[^.\n]{0,80}\bbecause\b/giu],
];
export const SETUP_STEPS = [
  ['setup step', /\bhow to (?:add|install|set up|enable|connect|sign in)\b|\b(?:run|type) `?\/[\w-]+|\bin (?:Claude Code|Codex),? run\b/giu],
];
const ADDON = String.raw`(?:skill|plugin|connector|extension)s?`;
// "add" leaves out connector: Dock's deck pages add connector shapes between boxes.
const ADDABLE = String.raw`(?:skill|plugin|extension)s?`;
const TURN_ON = String.raw`(?:switch|turn)(?:es|s|ed|ing)? on|enabl\w*|install\w*|activat\w*`;
export const ENABLE_STEPS = [
  [
    'enabling a skill, plugin or connector',
    new RegExp(
      String.raw`\b(?:${TURN_ON})\b[^.\n|]{0,40}\b${ADDON}\b|\badd(?:s|ed|ing)?\b[^.\n|]{0,40}\b${ADDABLE}\b|` +
        String.raw`\b${ADDON}\b[^.\n|]{0,40}\b(?:${TURN_ON})\b|\b(?:switch|turn)\w*\s+(?:the|a|this|that|your)\s+${ADDON}\s+on\b`,
      'giu',
    ),
  ],
];
const GUESS_REPORT_ONLY = new Set(['vibehost']);

const pluginFiles = folder => {
  const files = [];
  const walk = dir => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else files.push(path);
    }
  };
  walk(folder);
  return files;
};

/** Hits of the guessed rules above, as `<file>: <kind>: <match>` strings. */
export function guessedHits(folder) {
  return pluginFiles(folder)
    .filter(path => TEXT_TYPES.has(extname(path).toLowerCase()))
    .flatMap(path => {
      const file = relative(folder, path);
      const rules = file === 'README.md' ? [...SETUP_STEPS, ...LISTING_NOTES, ...ENABLE_STEPS] : ENABLE_STEPS;
      return ruleHits(rules, readFileSync(path, 'utf8')).map(hit => `${file}: ${hit}`);
    });
}

/** Every rule a plugin folder breaks, as `<file>: <reason>` strings. */
export function scanPlugin(folder) {
  const hits = [];
  let nonImage = 0;
  for (const path of pluginFiles(folder)) {
    const file = relative(folder, path);
    const type = extname(path).toLowerCase();
    if (IMAGE_TYPES.has(type)) continue;
    nonImage += statSync(path).size;
    if (!TEXT_TYPES.has(type)) hits.push(`${file}: file type ${type || '(none)'} is refused`);
    else hits.push(...textHits(readFileSync(path, 'utf8')).map(hit => `${file}: ${hit}`));
  }
  if (nonImage > NON_IMAGE_LIMIT)
    hits.push(`${(nonImage / 1024).toFixed(1)} KiB of non-image files, over ${NON_IMAGE_LIMIT / 1024} KiB`);
  if (!GUESS_REPORT_ONLY.has(basename(folder))) hits.push(...guessedHits(folder));
  return hits;
}

if (import.meta.filename === process.argv[1]) {
  const folders = process.argv.slice(2);
  if (!folders.length) {
    console.error('usage: node scripts/directory-text.mjs <plugin folder>...');
    process.exit(2);
  }
  let failed = false;
  for (const folder of folders) {
    const hits = scanPlugin(folder);
    console.log(hits.length ? `${folder}: ${hits.length} hits\n  ${hits.join('\n  ')}` : `${folder}: clean`);
    failed ||= hits.length > 0;
    if (GUESS_REPORT_ONLY.has(basename(folder)))
      for (const hit of guessedHits(folder)) console.log(`  report only (passed the directory): ${hit}`);
  }
  process.exit(failed ? 1 : 0);
}
