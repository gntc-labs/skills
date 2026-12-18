---
name: vibehost-deploy
description: Deploy a static site or Next.js app to VibeHost and get a private shareable URL. Use when the user wants to ship, host, preview, or publish a built frontend or Next.js app.
---

# Deploy to VibeHost

Take a built static site or Next.js app and put it live on VibeHost at a private URL in seconds.

## When this skill applies

The user says something like:

- "ship this", "deploy this", "put this live", "host this", "publish this"
- "get me a preview URL for this build"
- "send this to staging / a demo link"

Or you've just produced a static build output (`dist/`, `out/`, `build/`) or a Next.js build, and the natural next step is hosting it.

If the user has no VibeHost account yet, point them at [vibehost.com/signup](https://vibehost.com/signup): deploying requires an authenticated session.

## Setup

This plugin brings VibeHost's MCP server (`vibehost`, `https://api.vibehost.com/mcp`); deploy with its tools ([The MCP server](#the-mcp-server)). When `vibehost --version` works, the CLI is the shorter path ([below](#recommended-path-the-cli)). The CLI keeps its own sign-in: `vibehost login` starts a browser sign-in, and `vibehost whoami` shows the session and the active workspace. On a machine without the CLI, deploy with the MCP tools; setting up the CLI is the user's call, covered by the [CLI guide](https://docs.vibehost.com/guides/cli).

Most CLI commands accept `--json` for scriptable output; prefer it when parsing.

## What VibeHost can host

- **Static sites** (default runtime) — any directory with an `index.html` at its root (`dist/`, `out/`, `build/`, or plain HTML).
- **Next.js apps (private beta)** — opt in with `--runtime nextjs`. App Router, SSR, ISR, server actions, and image optimisation are supported; prerender-only builds are auto-served via the static fast-path (no container). Apps that need a database can use the managed Postgres (`vibehost db`, Neon serverless) instead of an external DB. If `app create --runtime nextjs` returns `NEXTJS_RUNTIME_GATED`, the runtime is currently unavailable to this user/workspace (access can depend on platform, workspace, and user gates) — fall back to a static export (`output: 'export'` + deploy `./out`) or request access from the workspace owner.

## Recommended path: the CLI

The `vibehost` CLI bundles app-creation, file hashing, blob upload, and the deploy into one command with progress output. Prefer it whenever `vibehost --version` works and you can run shell commands.

```bash
vibehost app create my-app                  # once per app; name: 2–40 lowercase letters, digits or hyphens, starting with a letter
vibehost deploy ./dist --app my-app --json  # every time

# Next.js app instead of a static build (private beta — see above; server build by default):
vibehost app create my-app --runtime nextjs --json
vibehost deploy . --app my-app --json       # sandboxed server build; no local next build required
# Or explicitly build on the user's machine:
vibehost deploy . --app my-app --build client --json
```

The `--json` output is `{ ok: true, data: { url, immutableUrl, ... } }`. The command exits 0 only after the deployment is healthy, so a successful exit means the URL is live.

Tip: `vibehost link --app my-app` inside the project records the app for that folder, after which plain `vibehost deploy` works with no flags.

## The MCP server

Use it when you can't run a shell, or when `vibehost --version` fails and the server's tools are in the session (this plugin brings the server). The deploy is a sequence of tool calls. **Read each tool's own `description` for the authoritative parameter schema** — the names and order are below, but don't hardcode argument shapes from this doc.

**Signing in.** Until the user signs in, Claude Code lists only the server's `authenticate` tool. Call it, give the user the URL it returns (sign in, then approve), and the other tools appear once they approve. If their browser ends on a `localhost` page that doesn't load, pass that page's full address to `complete_authentication`. In Codex the user signs in to the server from Codex's MCP login.

1. `list_apps` — find existing apps in the workspace.
2. `create_app` — only if the target doesn't exist (`{ name, workspaceId }`).
3. `check_blobs_missing` — pass the file SHA-256s; learn which the server still needs.
4. `request_upload` — mint pre-signed PUT URLs for the missing SHAs, then PUT the raw bytes to each (`Content-Type: application/octet-stream`) via plain HTTP.
5. `deploy` — `{ appId, channel?, manifest[] }`. Returns `{ deploymentId, status: "starting" }` **immediately** — the site is not live yet.
6. `get_deployment` — poll with `deploymentId` until `status` is `healthy` (live), `failed` (read the error), or `superseded`.

## What to give the user

Always surface **both** URLs from the result:

- **alias URL** (`url`) — tracks the latest deploy on this channel. Share this with people.
- **immutable URL** (`immutableUrl`) — pinned to this exact build. Use for bug reports, review links, archived demos.

## Pitfalls

- **No `index.html` at the root** — static deploys need one. For client-side-routed SPAs (React Router, Vue Router, Remix SPA mode), the edge has to serve `index.html` on path misses; see the [static sites guide](https://docs.vibehost.com/guides/static-sites). Do **not** add a `_redirects` file — VibeHost doesn't parse it (that's a Netlify/Pages convention).
- **Tarball rejected** — oversized or malformed builds raise `TARBALL_INVALID`; `error.details` says why. Trim large assets (videos, prod source maps, stray `node_modules`) or upgrade the plan.
- **Wrong workspace** — a sign-in scoped to workspace A deploying to an app in workspace B returns `TOKEN_WORKSPACE_MISMATCH`. Surface it; don't silently retry elsewhere.
- **Discover ids, don't guess** — `appId` and `workspaceId` come from `list_apps` / `vibehost whoami` (or `list_workspaces`). Hardcoding a stale id fails; resolve it live each time.
- **Read MCP tool schemas first** — when using the MCP path, the parameter shapes vary by tool and evolve over time. Read each tool's own `description` before calling it; don't assume argument shapes from this doc.
- **Branch on `error.code`, not `error.message`** — codes are stable `SCREAMING_SNAKE_CASE`; messages can reword.
- **Raw blob upload blocked by the edge WAF** — the CLI keeps `UPSTREAM_FAILED` but adds `details.kind = "blob_upload_blocked"`, the file path, and a `--no-chunked` hint. Retry with `vibehost deploy --no-chunked`; the gzip tarball path avoids content inspection of raw file bytes.

## Reference

- [Deploy guide](https://docs.vibehost.com/guides/quickstart)
- [CLI reference](https://docs.vibehost.com/guides/cli)
- [MCP server](https://docs.vibehost.com/guides/mcp)
- [Error codes](https://docs.vibehost.com/reference/errors)
