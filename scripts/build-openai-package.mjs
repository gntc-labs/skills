#!/usr/bin/env node
// Build the ZIP for OpenAI's plugin directory (ChatGPT / Codex) from openai/dock/ plus the dock-space skills.
//
//   node scripts/build-openai-package.mjs [out.zip]     (default: ./dock-openai-plugin.zip)
//
// Needs Node 20.11+ and the `zip` command.
//
// The skills are copied from plugins/dock-space/skills at build time, so they have one copy in this repo.
// The script stops when the staged package breaks a rule OpenAI rejects: an `apps` / `.app.json` file, lifecycle
// hooks, a bearer token or `headers` in the MCP file, a symlink, or a missing skill. It never needs a credential:
// reviewer sign-in details go in OpenAI's dashboard, not in the ZIP.

import { execFileSync } from 'node:child_process';
import {
  cpSync,
  lstatSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const out = resolve(process.argv[2] ?? 'dock-openai-plugin.zip');
const stage = mkdtempSync(join(tmpdir(), 'dock-openai-'));

cpSync(join(root, 'openai/dock'), stage, { recursive: true });
cpSync(join(root, 'plugins/dock-space/skills'), join(stage, 'skills'), {
  recursive: true,
});

const problems = [];
const walk = dir =>
  readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const path = join(dir, e.name);
    const rel = path.slice(stage.length + 1);
    if (lstatSync(path).isSymbolicLink()) problems.push(`symlink: ${rel}`);
    return e.isDirectory() ? walk(path) : [rel];
  });
const files = walk(stage);

for (const f of files) {
  if (f === 'apps' || f.endsWith('.app.json') || f.startsWith('apps/'))
    problems.push(`app configuration: ${f}`);
  if (/(^|\/)hooks(\/|\.json$)/u.test(f)) problems.push(`lifecycle hooks: ${f}`);
}
if (files.length > 5000) problems.push('more than 5000 entries');

const plugin = JSON.parse(readFileSync(join(stage, 'plugin.json'), 'utf8'));
const openai = plugin.extensions?.['com.openai'];
const ui = openai?.interface;
const need = (ok, message) => {
  if (!ok) problems.push(message);
};
const short = (value, max) => typeof value === 'string' && value.length > 0 && value.length <= max;
const https = value => typeof value === 'string' && value.startsWith('https://') && !value.includes('@');

need(plugin.$schema === 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json', 'plugin.json $schema');
need(/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/u.test(plugin.name ?? ''), 'plugin.json name');
need(/^\d+\.\d+\.\d+/u.test(plugin.version ?? ''), 'plugin.json version is not semver');
need(short(plugin.description, 1024), 'plugin.json description is empty or over 1024 characters');
need(short(plugin.author?.name, 120), 'plugin.json author.name');
for (const key of ['apps', 'hooks']) need(!(key in plugin), `plugin.json has a ${key} key`);
if (!ui) {
  problems.push('plugin.json has no extensions.com.openai.interface');
} else {
  need(short(ui.displayName, 30), 'displayName is empty or over 30 characters');
  need(short(ui.shortDescription, 30), 'shortDescription is empty or over 30 characters');
  need(short(ui.longDescription, 4000), 'longDescription is empty or over 4000 characters');
  need(short(ui.developerName, 80), 'developerName is empty or over 80 characters');
  need(
    [
      'Productivity', 'Creativity', 'Developer Tools', 'Business & Operations', 'Data & Analytics',
      'Communication', 'Education & Research', 'Security', 'Finance', 'Healthcare', 'Travel',
      'Entertainment', 'Other',
    ].includes(ui.category),
    'category is not one OpenAI lists',
  );
  for (const key of ['websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL'])
    need(https(ui[key]), `${key} must be an https URL`);
  const prompts = ui.defaultPrompt ?? [];
  need(prompts.length <= 3 && new Set(prompts).size === prompts.length, 'defaultPrompt: at most 3, unique');
  for (const prompt of prompts) need(short(prompt, 128), `defaultPrompt over 128 characters: ${prompt}`);
  for (const key of ['composerIcon', 'logo'])
    need(typeof ui[key] === 'string' && files.includes(ui[key].replace(/^\.\//u, '')), `${key} names no file in the package`);
}
const cases = openai?.review?.test_cases;
need(cases?.positive?.length === 5, 'need exactly 5 positive test cases');
need(cases?.negative?.length === 3, 'need exactly 3 negative test cases');

const mcpText = readFileSync(join(stage, 'mcp.json'), 'utf8');
const mcp = JSON.parse(mcpText);
need(!/"(headers|env|apiKey|api_key|token|bearer\w*|authorization|client_?secret)"\s*:/iu.test(mcpText), 'mcp.json carries a header, env or credential key');
for (const [name, server] of Object.entries(mcp.mcpServers ?? {})) {
  need(server.type === 'streamable-http', `${name}: type must be streamable-http`);
  need(https(server.url), `${name}: url must be https`);
  const auth = server.extensions?.['com.openai']?.auth;
  need(['oauth', 'mixed', 'none'].includes(auth?.type), `${name}: auth.type`);
  if (auth?.type !== 'none') {
    need(https(auth?.authorizationUrl) && https(auth?.tokenUrl), `${name}: auth URLs must be https`);
    need(['provided', 'dcr', 'cimd'].includes(auth?.client?.mode), `${name}: auth.client.mode`);
    if (auth?.client?.mode === 'dcr') need(https(auth.registrationUrl), `${name}: dcr needs an https registrationUrl`);
  }
}
const skills = files.filter(f => /^skills\/[^/]+\/SKILL\.md$/u.test(f));
need(skills.length > 0, 'no skills/<name>/SKILL.md');
for (const s of skills) {
  const head = /^---\r?\n([\s\S]*?)\r?\n---/u.exec(readFileSync(join(stage, s), 'utf8'))?.[1] ?? '';
  need(/^name:/mu.test(head) && /^description:/mu.test(head), `${s}: front matter needs name and description`);
}

if (problems.length) {
  rmSync(stage, { recursive: true, force: true });
  console.error(problems.map(p => `✗ ${p}`).join('\n'));
  process.exit(1);
}

rmSync(out, { force: true });
execFileSync('zip', ['-X', '-q', '-r', out, '.'], { cwd: stage });
rmSync(stage, { recursive: true, force: true });
console.log(`✓ ${out} (${files.length} files, ${skills.length} skills)`);
