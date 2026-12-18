# VibeHost plugin

VibeHost's MCP server plus a skill for [VibeHost](https://vibehost.com), GNTC's static-site host:

| Skill | What it does |
| --- | --- |
| `vibehost-deploy` | Deploy a static site or Next.js app to VibeHost and get a private shareable URL. |

The MCP server is `https://api.vibehost.com/mcp` (remote, OAuth). It signs in the first time it's used: in Claude Code run `/mcp` or let Claude call its `authenticate` tool. Using the skill needs a VibeHost account.

The two Halloween games that used to come with this plugin (`vibehost-pumpkin-patch`, `vibehost-haunted-farm`) are now the `vibehost-games` plugin in the same marketplace, which brings this plugin with it.

Docs: [docs.vibehost.com/guides/claude-code](https://docs.vibehost.com/guides/claude-code) · Privacy: [vibehost.com/privacy](https://vibehost.com/privacy) · Terms: [vibehost.com/terms](https://vibehost.com/terms)

## What the server's tools can do

The MCP server has 63 tools. 23 of them only read, and two (`request_upload`, `check_blobs_missing`) prepare a deploy's file upload. The other 38 act in your name, limited by the access you approve when you sign in and by your role in each workspace and app. They can publish sites, make an app public, change who has access, and delete apps. None of them can pay or charge for anything.

| What they can do | Tools |
| --- | --- |
| Publish a new version of a site at its URL, or change which version a URL serves | `deploy`, `promote`, `rollback` |
| Change the files the next deploy publishes | `create_file`, `edit_file`, `delete_file` |
| Create an app or a channel (a channel is one more URL for the app) | `create_app`, `create_channel` |
| Make an app public, so anyone with its URL can open it, or make it workspace-only or private again | `set_app_visibility`, and `create_app` when asked for a public app |
| Create a link that lets anyone who has it open an app without signing in, or turn one off | `create_share_link`, `revoke_share_link` |
| Put a password on an app, change it, or remove it | `set_app_password`, `clear_app_password` |
| Give a person (by email) or a team access to an app as viewer, deployer or admin, or take it away | `grant_app_email_access`, `grant_app_team_access`, `revoke_app_email_access`, `revoke_app_team_access` |
| Give, change or take away a person's or a team's access to a folder, or change who can see a folder. Folder access lets people see the folder in their list, not open the apps inside | `grant_folder_email_access`, `update_folder_email_grant`, `remove_folder_email_grant`, `grant_folder_team_access`, `update_folder_team_grant`, `remove_folder_team_grant`, `set_folder_visibility` |
| Move an app into another folder (who can open the app stays the same) | `move_app_to_folder` |
| Invite someone by email to a workspace or a team, or cancel the invitation | `invite_to_workspace`, `invite_to_team`, `revoke_workspace_invitation`, `revoke_team_invitation` |
| Remove someone from a workspace or a team | `remove_workspace_member`, `remove_team_member` |
| Point your own domain at an app, check its DNS, or remove it | `add_custom_domain`, `verify_custom_domain`, `remove_custom_domain` |
| Add or remove the redirects an app's URL serves | `add_redirect_rule`, `bulk_import_redirect_rules`, `remove_redirect_rule` |
| Delete an app | `delete_app` |

A few details:

- A new app is private unless you ask for a public one. The server's tool text tells the agent not to make an app public unless you asked for that in so many words.
- The invitation tools send no email. They return a link that you pass on to the person, who signs in with the invited address to join.
- `delete_app` takes every URL of the app offline, releases its custom domains, and erases the data the app stored in VibeHost. It runs only when the agent repeats the app's exact name, which the tool tells it to confirm with you first. Deployment history stays for audit.
- `verify_custom_domain` makes public DNS lookups for the domain.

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
