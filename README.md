# Caelo

**By Irth Labs**

[Install Caelo](https://github.com/arthi-arumugam-git/caelo-plugins#readme) for scanning, Quick Fix and Guard together. [Choose a tier on caelo.sh](https://caelo.sh/#pricing). You only need one install.

This repository keeps the original Quick Fix integration available for existing installations. Skip the commands below if you already have the unified plugin.

Preview a local repair plan, apply approved changes with a matching Caelo grant, verify the result and undo the last repair.

## Compatibility install

Use the command for your client. This is direct distribution from Irth Labs. Installation does not start a transaction. Review local permissions before enabling the plugin. Node.js 18 or newer and Git are required.

### Claude Code

~~~
/plugin marketplace add arthi-arumugam-git/caelo-quick-fix
/plugin install caelo-quick-fix@caelo-quick-fix
~~~

### Codex and the ChatGPT desktop local marketplace

~~~sh
codex plugin marketplace add arthi-arumugam-git/caelo-quick-fix
codex plugin add caelo-quick-fix@caelo-quick-fix
~~~

Restart supported desktop clients to refresh local marketplaces. This is separate from public directory review.

### GitHub Copilot CLI

~~~sh
copilot plugin marketplace add arthi-arumugam-git/caelo-quick-fix
copilot plugin install caelo-quick-fix@caelo-quick-fix
~~~

### Gemini CLI

~~~sh
gemini extensions install https://github.com/arthi-arumugam-git/caelo-quick-fix
~~~

### Other skill-capable agents

Install the entire [skill folder](skills/quick-fix) with its resources in a trusted skills location. A chat client without local execution cannot perform this workflow.

## Try it

- Show me the repair plan without making edits.
- Check whether my approved repairs worked.
- Help me undo the last Caelo repair without losing later edits.

Use an existing Caelo Quick Fix entitlement to preview, apply and verify supported repairs in one local project. The plugin combines read-only MCP tools with a local runner and a private terminal fallback for file changes. It does not turn the MCP server into an unrestricted editing service.

Quick Fix costs **US$39 once for every supported change in one repair plan for one project**. The same plan can be applied in parts and reapplied after undo. Scanning, repair previews and undo are free. Installing this plugin does not create a purchase or confer a repair entitlement. The included skill serves existing customers and does not initiate transactions.

## What it does

1. Establishes the intended project and existing uncommitted changes.
2. Scans locally and previews numbered, masked repairs.
3. Separates safe, review and manual work, then obtains consent for the actual edits.
4. Uses the published Caelo 0.1.7 host CLI and its real signed entitlement checks.
5. Reviews the apply result, rescans, checks the diff and reports remaining work.
6. Supports an explicitly authorized undo of Caelo's last application.

The connected server exposes `roast_project`, `plan_fixes`, `verify_fixes` and `passport_summary`. These tools do not edit project files. The Quick Fix skill uses the host shell for `--apply` and `--undo`.

## Requirements

- A local project, Git, Node.js 18+ and a trusted host terminal with writable project access.
- Persistent private Caelo state under the same operating-system user and project identity used for the plan.
- A valid Quick Fix grant for that plan. Existing-account authentication is completed by the customer in their browser. Credentials never belong in chat.
- The included runner supports existing signed-in accounts without an interactive prompt. The standalone CLI fallback needs a genuine interactive terminal for automatic grant retrieval. In version 0.1.7, a piped/noninteractive invocation does not retrieve the signed-in customer's grant automatically.
- A host environment capable of calling the fixed `caelo@0.1.7` package from outside the untrusted project. The package's initial download requires network access. Local scanning does not send project code to an AI model.

If the plugin's MCP process runs in a different filesystem or private-state context, its plan identifier is not interchangeable with the host CLI's plan. The skill uses a host preview and the CLI's verified result when that separation prevents an MCP comparison.

## Important limits

Caelo checks fixed patterns in local files. A finding that disappears is **no longer detected**, not a certified security repair. Caelo does not run application tests, revoke exposed credentials, execute production SQL or deploy changes. Review changes can alter behavior and require an explicit item selection. An apply includes eligible safe changes as well as explicitly included review items.

Grants are bound to a saved plan and project identity. A new clone, another project or a move to another disk is not silently interchangeable. Failed entitlement checks remain blocked. The plugin never manufactures a grant or changes enforcement. Undo covers the last application only and protects subsequent user edits by refusing conflicts unless the customer explicitly selects the keep-edits mode.

Caelo's private recovery store can contain original file bytes and secrets. Keep it private. The plugin must not copy credentials into chat, source files, logs, command arguments or environment variables.

## What the runner checks

The Node runner uses the original Caelo 0.1.7 repair engine. It checks the preview ID again under the project lock and asks caelo.sh for a signed grant using saved plan identifiers and the existing local account session. No code or repair diffs are sent to that endpoint. A missing, invalid or mismatched grant stops the operation. The application result is a counts-only repair receipt. Local undo state can contain original file contents. Keep it private.

A synthetic test used an isolated test authority to verify grant matching, repair, rescan and restoration. No real purchase or live customer grant was used.

## Privacy and support

Your host may send tool output and changes to its model provider under its own settings. Keep credentials out of prompts, reports and issue trackers. For private security reports contact arthi@caelo.sh. [Privacy](https://www.irthlabs.com/privacy) | [Terms](https://www.irthlabs.com/terms) | [Support](https://github.com/arthi-arumugam-git/caelo-quick-fix/issues)
