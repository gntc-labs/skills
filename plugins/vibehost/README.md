# VibeHost plugin

VibeHost's MCP server plus a skill for [VibeHost](https://vibehost.com), GNTC's static-site host:

| Skill | What it does |
| --- | --- |
| `vibehost-deploy` | Deploy a static site or Next.js app to VibeHost and get a private shareable URL. |

The MCP server is `https://api.vibehost.com/mcp` (remote, OAuth). It signs in the first time it's used: in Claude Code run `/mcp` or let Claude call its `authenticate` tool. Using the skill needs a VibeHost account.

The two Halloween games that used to come with this plugin (`vibehost-pumpkin-patch`, `vibehost-haunted-farm`) are now the `vibehost-games` plugin in the same marketplace, which brings this plugin with it.

Docs: [docs.vibehost.com/guides/claude-code](https://docs.vibehost.com/guides/claude-code) · Privacy: [vibehost.com/privacy](https://vibehost.com/privacy) · Terms: [vibehost.com/terms](https://vibehost.com/terms)

## Getting the plugin

The [repository README](https://github.com/gntc-labs/skills#readme) says how to add it in Claude Code and Codex.

## Data handling

### What the plugin reads and stores

- **Your VibeHost account.** Signing in to the MCP server with OAuth lets the skill read your workspaces and apps. The skill never asks for or types a password, and reads no sign-in from your machine.
- **The files you deploy.** `vibehost-deploy` uploads the folder you point it at. VibeHost hosts it at a URL in your workspace.
- **Local files.** None, apart from what the VibeHost CLI writes when it is already set up and used: `vibehost link` records the app for a project folder in that folder. The CLI keeps its own sign-in; the skill doesn't read it.

### Services the plugin talks to

Besides the declared MCP server, the skill reaches these services:

| Service | When | What is sent |
| --- | --- | --- |
| VibeHost (`api.vibehost.com`, `app.vibehost.com`) via the `vibehost` CLI | When the CLI is already set up on the machine and used instead of MCP | The same requests as the MCP tools: sign-in, app settings, deploys. |
| VibeHost upload URLs | During a deploy | Each file's bytes, to the pre-signed URLs that VibeHost's `request_upload` returns. |
| Published sites (`*.vibehost.space`, or the app's own domain) | After a deploy | Plain `GET` requests to check the site is live. |

### Retention

VibeHost keeps what you deploy for as long as your workspace is active, subject to the retention rules the workspace sets: deployments stay until you delete them or close the workspace. Deleted deployments are kept in encrypted backups for as long as rollback needs them, then purged. See the [privacy policy](https://vibehost.com/privacy) for the details.

## License

MIT, see [LICENSE](https://github.com/gntc-labs/skills/blob/main/LICENSE).
