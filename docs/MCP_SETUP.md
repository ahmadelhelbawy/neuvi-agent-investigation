# MCP Setup — Neuvi Investigation Studio

Neuvi Investigation Studio uses **project-scoped** Model Context Protocol (MCP) configurations so browser verification, Chrome DevTools diagnostics, and live official documentation retrieval work consistently across Antigravity, Codex, and MCP-compatible clients without mutating global machine settings.

## Configured Servers

| Server | Official Package / Endpoint | Transport | Purpose |
| :--- | :--- | :--- | :--- |
| `playwright` | `@playwright/mcp@latest` (`0.0.87`) | `stdio` | Headless Chromium navigation, accessibility snapshots, E2E verification, console/network capture. |
| `chrome-devtools` | `chrome-devtools-mcp@latest` (`1.16.0`) | `stdio` | Computed CSS & cascade inspection, DevTools performance traces, network/console inspection, a11y debugging. |
| `context7` | `https://mcp.context7.com/mcp` (`Context7 4.9.9`) | Streamable HTTP | Up-to-date, version-aware official documentation for React, TypeScript, Vite, `@xyflow/react`, Playwright, Tailwind, etc. |

### Why Only These Three Servers?

- File I/O, search, and Git operations are built natively into Antigravity, Codex, and T3 Code, so adding separate filesystem/git MCP servers would add process overhead without functional gain.
- Cloud/deployment or paid-auth connectors (Sentry, Vercel, Figma, GitHub Copilot MCP) are intentionally omitted during environment preparation to keep the workspace local-first, offline-tolerant, and free of unnecessary credentials.

## Project-Scoped Configuration Files

- **Antigravity (T3 Code & `agy`):** [`.agents/plugins/studio/plugin.json`](../.agents/plugins/studio/plugin.json) + [`.agents/plugins/studio/mcp_config.json`](../.agents/plugins/studio/mcp_config.json) (uses short plugin name `studio` and server key `devtools` so all namespaced MCP tool names stay well under Antigravity's 64-character limit)
- **Standard MCP / Claude Code:** [`.mcp.json`](../.mcp.json)
- **Codex CLI:** [`.codex/config.toml`](../.codex/config.toml)

### Key WSL Ubuntu Flags

- `--headless` and `--isolated`: Run clean ephemeral Linux headless Chrome profiles without requiring an X11/WSLg display or polluting user browser data.
- `--executable-path /usr/bin/google-chrome` (Playwright MCP) / `--executablePath /usr/bin/google-chrome` (Chrome DevTools MCP): Pin execution to the native Linux Chrome binary inside WSL Ubuntu.
- `--viewport-size 1440x900` / `--viewport 1440x900`: Standardize desktop investigation workbench screenshots and layout checks.
- `CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS=1`: Disable telemetry collection in `chrome-devtools-mcp`.
- Context7 works over Streamable HTTP (`2025-03-26`) without an API key on the free rate-limited tier. If higher rate limits are ever needed later, inject `CONTEXT7_API_KEY` through a local untracked environment mechanism rather than committing credentials.

## Verification

1. **Validate Antigravity plugin manifest:**
   ```bash
   agy plugin validate .agents/plugins/studio --strict --json
   ```
2. **Verify Context7 live MCP tool calls** (`initialize` -> `tools/list` -> `resolve-library-id` -> `query-docs`) against `https://mcp.context7.com/mcp`.
3. **Verify Playwright MCP and Chrome DevTools MCP live tool calls** by starting a temporary loopback HTTP server on `127.0.0.1`, invoking `browser_navigate` + `browser_snapshot` (Playwright MCP) and `new_page` + `take_snapshot` + `evaluate_script` (Chrome DevTools MCP), and verifying rendered content from the local test page.
4. **Activation note for T3 / Antigravity sessions:** Antigravity discovers `.agents/plugins/studio` when a session starts with `/home/helbawi/projects/neuvi-investigation-studio` as its workspace root. New threads opened after repointing the T3 project will automatically discover and mount these three project-scoped MCP servers.
5. **Codex CLI note:** Project-scoped `.codex/config.toml` applies once `/home/helbawi/projects/neuvi-investigation-studio` is marked trusted in Codex; global `~/.codex/config.toml` already provides `playwright` and `context7` as well.
