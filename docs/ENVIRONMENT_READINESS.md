# Environment Readiness Report — Neuvi Investigation Agent

- **Prepared:** 2026-12-13 (local time, WSL2 Ubuntu)
- **Project Workspace:** `/home/helbawi/projects/neuvi-investigation-studio/` (standalone Git repo, branch `main`)
- **Reference Repository:** `/home/helbawi/projects/neuvi-platform/` (**strictly read-only — verified unmodified**)
- **Phase:** Environment preparation and verification only (no application code implemented)
- **Overall Status:** **READY** (all core WSL Linux tools, 19 skills, 3 MCP servers, headless Chromium binaries, and Antigravity native/T3 delegation verified live; minor non-blocking provider notes documented in Section 8)

---

## 1. Native WSL Ubuntu Execution Verification

Verified via `uname -a`, `/etc/os-release`, `t3_environment_read`, `ps aux`, and `file`:

| Check | Observed Value | Status |
| :--- | :--- | :--- |
| Host OS / Kernel | `Linux DESKTOP-ONOBIS1 6.18.58.1-microsoft-standard-WSL2 x86_64` | Pass |
| Distribution | `Ubuntu 24.04.4 LTS (Noble Numbat)` (`WSL_DISTRO_NAME=Ubuntu-24.04`) | Pass |
| T3 Environment | `DESKTOP-ONOBIS1 WSL (Ubuntu-24.04)` — `serverVersion: 0.1.10`, `os: linux`, `arch: x64` | Pass |
| T3 Runtime Binary | `/home/helbawi/.t3/wsl-runtime/sha256-9bea9d.../t3` (`ELF 64-bit LSB executable, x86-64, GNU/Linux`) | Pass |
| Antigravity ACP Binary | `/home/helbawi/.t3/tools/antigravity-acp/linux-x64/versions/de52a5.../antigravity` (`ELF 64-bit LSB pie executable, x86-64, GNU/Linux`) | Pass |
| T3 Project Workspace Root | Updated T3 project `neuvi-investigation-studio` (`22dff3a3-6ef0-4823-9863-5a91bafd057c`) to `/home/helbawi/projects/neuvi-investigation-studio` | Pass |
| Windows `/mnt/c` Executables Used | None (all development, browser, git, and MCP commands resolve to native Linux binaries) | Pass |

---

## 2. Installed Development Tools & Versions

All essential prerequisites are installed natively in WSL Linux; no working tools were reinstalled.

| Category | Tool | Path (Native Linux) | Version | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Node Runtime | `node` | `/home/helbawi/.local/bin/node` -> `/home/helbawi/.hermes/node/bin/node` | `v22.23.1` | Additional NVM versions present: `v22.23.2`, `v24.14.0`, `v26.15.0` |
| Package Managers | `npm` / `npx` | `/home/helbawi/.local/bin/npm` | `10.9.8` | Working; MCP packages cached in `~/.npm/_npx` |
| Package Managers | `pnpm` | `/home/helbawi/.local/bin/pnpm` | `11.20.0` | Working |
| Package Managers | `bun` | `/home/helbawi/.bun/bin/bun` | `1.3.14` | Working |
| Version Control | `git` | `/usr/bin/git` | `2.43.0` | Global `user.name`, `user.email`, `gh` credential helper & `git-lfs` configured |
| GitHub CLI | `gh` | `/usr/bin/gh` | `2.45.0` | Installed natively via Ubuntu package |
| Python | `python3` | `/usr/bin/python3` | `3.12.3` | `pip3` `24.0`, `uv` `0.12.21` (`/home/helbawi/.local/bin/uv`) |
| Utilities | `jq`, `curl` | `/usr/bin/jq`, `/usr/bin/curl` | `jq-1.7`, `curl 8.5.0` | Native Linux binaries |
| Browser (System) | `google-chrome` | `/usr/bin/google-chrome` -> `/opt/google/chrome/google-chrome` | `151.0.7922.169` | Verified headless DOM dump & MCP automation |
| Browser (Playwright) | Chromium (`chromium-1234`) | `~/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome` | `Google Chrome for Testing 151.0.7922.34` | Verified headless DOM dump with `TMPDIR=/tmp` |
| TypeScript & Lint | `typescript`, `@biomejs/biome` | `/home/helbawi/.local/lib` (global npm) | `7.0.2`, `2.5.7` | Also `typescript-language-server@5.3.0` |
| Provider CLIs | `agy` (Antigravity) | `/home/helbawi/.local/bin/agy` | `1.5.29` | Subcommands include `acp`, `agent(s)`, `plugin`, `conversations` |
| Provider CLIs | `codex` | `/home/helbawi/.local/bin/codex` | `0.177.4` | Authenticated; temporarily at usage limit until 7:28 PM local |
| Provider CLIs | `claude` | `/home/helbawi/.local/bin/claude` | `2.1.346` | Installed; unauthenticated for direct `claudeAgent` provider |

*(Note: `yarn` and unversioned `python` symlink are absent and unnecessary given `npm`, `pnpm`, `bun`, and `python3`.)*

---

## 3. Available Skills (`.agents/skills/`)

**19 curated skills** are installed in the shared project directory `.agents/skills/` covering every required domain. Compatible existing skills were reviewed and reused from verified local sources (zero unverified third-party packages installed), and 8 missing domain-specific skills were authored specifically for Neuvi Investigation Agent.

| Domain | Skill Name | Source / Provenance | Path |
| :--- | :--- | :--- | :--- |
| Software Architecture | `software-architecture` | Project-authored | `.agents/skills/software-architecture/SKILL.md` |
| Software Architecture / Contracts | `api-and-interface-design` | Reused (`addyosmani/agent-skills`) | `.agents/skills/api-and-interface-design/SKILL.md` |
| Enterprise Frontend Design | `enterprise-frontend-design` | Project-authored (aligned with Neuvi `PRODUCT.md`) | `.agents/skills/enterprise-frontend-design/SKILL.md` |
| Enterprise Frontend / Web UI | `web-design-guidelines` | Reused (`vercel-labs/agent-skills`) | `.agents/skills/web-design-guidelines/SKILL.md` |
| Design Systems | `design-systems` | Project-authored | `.agents/skills/design-systems/SKILL.md` |
| Design Systems / WCAG 2.2 | `accessibility` | Reused (`addyosmani/web-quality-skills`) | `.agents/skills/accessibility/SKILL.md` |
| React / TypeScript | `vercel-react-best-practices` | Reused (`vercel-labs/agent-skills`) | `.agents/skills/vercel-react-best-practices/SKILL.md` |
| React / TypeScript Composition | `vercel-composition-patterns` | Reused (`vercel-labs/agent-skills`) | `.agents/skills/vercel-composition-patterns/SKILL.md` |
| React Flow | `react-flow-architecture` | Project-authored (`@xyflow/react`) | `.agents/skills/react-flow-architecture/SKILL.md` |
| Animation / Motion | `investigation-motion` | Project-authored | `.agents/skills/investigation-motion/SKILL.md` |
| Recorded Footage / Privacy / Video Sync | `cctv-footage-pipeline` | Project-authored | `.agents/skills/cctv-footage-pipeline/SKILL.md` |
| Deterministic Simulation | `deterministic-simulation` | Project-authored | `.agents/skills/deterministic-simulation/SKILL.md` |
| Technical Research | `source-driven-development` | Reused (`addyosmani/agent-skills`) | `.agents/skills/source-driven-development/SKILL.md` |
| Technical Research / Docs MCP | `context7-mcp` | Reused (`upstash/context7`) | `.agents/skills/context7-mcp/SKILL.md` |
| Playwright Testing | `playwright-testing` | Project-authored | `.agents/skills/playwright-testing/SKILL.md` |
| Browser DevTools | `chrome-devtools` | Reused (`ChromeDevTools/chrome-devtools-mcp`) | `.agents/skills/chrome-devtools/SKILL.md` |
| Accessibility Debugging | `a11y-debugging` | Reused (`ChromeDevTools/chrome-devtools-mcp`) | `.agents/skills/a11y-debugging/SKILL.md` |
| Code Review | `code-review-and-quality` | Reused (`addyosmani/agent-skills`) | `.agents/skills/code-review-and-quality/SKILL.md` |
| Security | `security-and-hardening` | Reused (`addyosmani/agent-skills`) | `.agents/skills/security-and-hardening/SKILL.md` |
| Multi-Agent Orchestration | `multi-agent-orchestration` | Project-authored | `.agents/skills/multi-agent-orchestration/SKILL.md` |

Global machine-level skills also remain available via `~/.gemini/config/skills/` (e.g., `agent-browser`, `frontend-design`, `tdd`, `prototype`, `ui-taste`), with project `.agents/skills/` taking highest precedence per Antigravity's loading order.

---

## 4. Working MCP Connections (Project-Scoped)

Configured across three project-scoped config files for full multi-harness compatibility:
- **Antigravity Plugin:** `.agents/plugins/studio/plugin.json` + `.agents/plugins/studio/mcp_config.json` (named `studio` with server key `devtools` so all namespaced tool names stay well below Antigravity's 64-character limit; validated cleanly with `agy plugin validate --strict`).
- **Standard MCP / Claude Code:** `.mcp.json`
- **Codex CLI:** `.codex/config.toml`

| MCP Server | Official Source & Verified Version | Transport | Project Configuration | Live Tool Call Result |
| :--- | :--- | :--- | :--- | :--- |
| **Playwright MCP** (`playwright`) | `@playwright/mcp@latest` (`0.0.87`, Playwright `1.66.0-alpha-2026-12-10`) | `stdio` | `npx -y @playwright/mcp@latest --headless --isolated --executable-path /usr/bin/google-chrome --viewport-size 1440x900` (`TMPDIR=/tmp`) | **PASS** — 25 tools listed; `browser_navigate` + `browser_snapshot` loaded local `127.0.0.1` page and read `"Neuvi Investigation Agent"` & `"WSL Chromium Readiness OK"`. |
| **Chrome DevTools MCP** (`devtools` / `chrome-devtools`) | `chrome-devtools-mcp@latest` (`1.16.0`) | `stdio` | `npx -y chrome-devtools-mcp@latest --headless --isolated --executablePath /usr/bin/google-chrome --viewport 1440x900` (`CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS=1`, `TMPDIR=/tmp`) | **PASS** — 37 tools listed; `new_page` (`pageId: 2`) + `take_snapshot` + `evaluate_script` verified title `"Neuvi Investigation Agent Readiness Check"` at `1440x900`. |
| **Context7** (`context7`) | `https://mcp.context7.com/mcp` (`Context7 4.9.9`) | Streamable HTTP (`2025-03-26`) | Remote URL (no paid key required; free tier verified live) | **PASS** — 2 tools listed (`resolve-library-id`, `query-docs`); resolved `@xyflow/react` and fetched `3,473` chars of documentation. |

**Rationale for omitting extra MCP servers:** File/Git tools are built natively into Antigravity, Codex, and T3 Code. Third-party cloud/OAuth connectors (Figma, Vercel, Sentry, GitHub MCP) are intentionally excluded at this stage to keep the environment local-first, credential-free, and fast.

See [`docs/MCP_SETUP.md`](./MCP_SETUP.md) for full details.

---

## 5. Provider Capabilities (T3 Orchestrator Audit)

Audited live via `orchestrator_capabilities`:

- **Orchestrator Features:** `appOwnedSubagents: true`, `asyncPolling: true`, `cancellation: true`, `batchThreadCreation: true` (`maxBatchThreads: 20`), `threadManagement: true`, `incrementalThreadRead: true`, `scheduledTasks: true`.
- **Current Runtime Mode:** `full-access` (parent thread), `interactionMode: default`.

| Provider (`providerInstanceId`) | Child Tasks (`canRunChildTask`) | Cross-Provider | Key Models & Options | Status / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| **Antigravity** (`antigravity`) | **Yes** | **Yes** | `gemini-4-neon`, `gemini-4-carbon`, `gemini-4-hydrogen`, `gemini-pro-orchestrator-*`, `claude-opus-5-5`, `claude-sonnet-5-5` (`thought_level`: `low`–`xhigh`) | **Active & Verified Live** (both native `invoke_subagent` and T3 `delegate_task`) |
| **Codex** (`codex`) | **Yes** | **Yes** | `gpt-6.3-astra`, `gpt-6.2-sol`, `gpt-6.2-astra`, `gpt-6.1-terra`, `gpt-6.1-sol`, `gpt-6-astra`, `gpt-6-luna` (+2 omitted; `reasoningEffort`: `low`–`persistent`) | **Dispatch Verified**; account temporarily at usage limit until 7:28 PM local |
| **Claude** (`claudeAgent`) | No | No | `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-fable-5-2`, `claude-haiku-5-5` | CLI installed, not authenticated (`claude auth login`) |
| Cursor, Grok, OpenCode, fx, Kiro, Muse Code, Pi | No | No | — | Disabled in T3 settings |

**Global Antigravity plugins detected (`agy plugin list --json`):** `essential-tools` (`1.0.0`, enabled in `~/.gemini/config/plugins/essential-tools`). T3 Antigravity config also enables built-in `swarm`.

---

## 6. Multi-Agent Configuration

Configured in [`.agents/multi-agent-workflow.json`](../.agents/multi-agent-workflow.json), [`.agents/agents/`](../.agents/agents/), and [`docs/MULTI_AGENT_WORKFLOW.md`](./MULTI_AGENT_WORKFLOW.md):

| Role | Contract File | Access | Workspace / Isolation | Default Delegation Target |
| :--- | :--- | :--- | :--- | :--- |
| **Lead Agent** | `.agents/agents/lead-agent.md` | Read / Write | Project root | Antigravity (`gemini-4-neon`, `thought_level: high`) |
| **Research Specialist** | `.agents/agents/research-specialist.md` | Read-only | Inherit workspace | Native Antigravity `research` subagent or `delegate_task` |
| **Frontend Specialist** | `.agents/agents/frontend-specialist.md` | Read / Write | T3 `isolation: "worktree"` (parallel) | Antigravity (`gemini-4-neon`) or Codex (`gpt-6.2-astra`) |
| **Independent Reviewer** | `.agents/agents/independent-reviewer.md` | Read-only (fresh context) | Inherit workspace | Codex (`gpt-6.3-astra`, `reasoningEffort: high`) or fresh Antigravity (`claude-opus-5-5` / `gemini-4-neon`) |

- **Concurrency Limit:** Hard cap of **2 active subagents** (`maxActiveSubagents: 2`, `maxParallelWriters: 2`).
- **Worktree Isolation:** Required whenever two implementation subagents work concurrently (`isolation: "worktree"` via T3 `delegate_task`, never manual shell worktrees).
- **No Nested Spawning:** Delegated subagents complete their scope directly (`allowNestedSubagentSpawning: false`).

---

## 7. Workspace Structure

```text
/home/helbawi/projects/neuvi-investigation-studio/
├── .git/                             # Standalone Git repository (branch: main)
├── .gitignore                        # Ignore rules for Node/Vite/Playwright/secrets/ephemeral files
├── .mcp.json                         # Standard project-scoped MCP config
├── .codex/
│   └── config.toml                   # Project-scoped Codex CLI MCP config
├── AGENTS.md                         # Canonical agent rules, boundaries, skill routing & workflow contract
├── CLAUDE.md                         # Pointer to AGENTS.md for Claude Code
├── README.md                         # Workspace overview & boundaries
├── .agents/
│   ├── multi-agent-workflow.json     # Machine-readable 4-role policy (max concurrency = 2)
│   ├── agents/
│   │   ├── lead-agent.md
│   │   ├── research-specialist.md
│   │   ├── frontend-specialist.md
│   │   └── independent-reviewer.md
│   ├── plugins/
│   │   └── studio/
│   │       ├── plugin.json           # Validated with `agy plugin validate --strict`
│   │       └── mcp_config.json       # Playwright, DevTools, Context7 MCP servers
│   └── skills/                       # 19 curated skills (SKILL.md + references where applicable)
└── docs/
    ├── ENVIRONMENT_READINESS.md      # This report
    ├── MCP_SETUP.md                  # Official MCP configuration & verification reference
    └── MULTI_AGENT_WORKFLOW.md       # Operational multi-agent orchestration guide
```

---

## 8. End-to-End Verification Results

| Verification Check | Method | Result | Evidence Summary |
| :--- | :--- | :--- | :--- |
| Native WSL Linux execution | `uname`, `/etc/os-release`, `file`, `t3_environment_read` | **PASS** | Ubuntu 24.04.4 LTS WSL2; all T3, Antigravity, Node, Git, Python, and Chrome binaries are Linux x64 ELF. |
| Skills discoverability & schema | Frontmatter validator + live `research` subagent read | **PASS** | 19/19 skills in `.agents/skills/` have valid YAML `name`/`description` matching directory names; 0 errors. |
| Antigravity project plugin | `agy plugin validate .agents/plugins/studio --strict --json` | **PASS** | Exit code `0`, 0 errors, 0 warnings, 3 MCP servers recognized (`playwright`, `devtools`, `context7`). |
| Context7 MCP live call | Streamable HTTP `initialize` -> `tools/list` -> `resolve-library-id` -> `query-docs` | **PASS** | Context7 `4.9.9` returned `resolve-library-id` + `query-docs` and `3,473` chars of `@xyflow/react` docs. |
| Playwright MCP live call | Stdio JSON-RPC `initialize` -> `tools/list` -> `browser_navigate` -> `browser_snapshot` | **PASS** | 25 tools; navigated to local `http://127.0.0.1:<port>/` and captured heading + `"WSL Chromium Readiness OK"`. |
| Chrome DevTools MCP live call | Stdio JSON-RPC `initialize` -> `tools/list` -> `new_page` -> `take_snapshot` -> `evaluate_script` | **PASS** | 37 tools; opened `pageId: 2` on local `127.0.0.1` test server; verified title & `1440x900` viewport. |
| Direct headless Chrome & Playwright Chromium | `--headless --disable-gpu --no-sandbox --dump-dom` against loopback test server (`TMPDIR=/tmp`) | **PASS** | Both `/usr/bin/google-chrome` (`151.0.7922.169`) and Playwright `chromium-1234` (`151.0.7922.34`) exited `0` with expected DOM. |
| Native Antigravity subagent delegation | `invoke_subagent` (`research` role, read-only) | **PASS** | Completed cleanly and verified skills, `maxActiveSubagents: 2`, and `AGENTS.md` read-only constraint. |
| T3 `delegate_task` (Antigravity) | `delegate_task` (`antigravity`, `gemini-4-carbon`, `review` role, read-only) | **PASS** | Completed cleanly; independently confirmed MCP configs, `agy plugin validate --strict`, and 0 defects. |
| T3 `delegate_task` (Codex cross-provider) | `delegate_task` (`codex`, `gpt-6.2-astra`, `review` role, read-only) | **PARTIAL / QUOTA** | T3 dispatched to Codex cleanly, but Codex API returned a temporary usage-limit message (resets 7:28 PM local). |
| Reference repo untouched | `git -C /home/helbawi/projects/neuvi-platform status -s` (before & after) | **PASS** | Exact byte-for-byte identical status output; zero files modified in `/home/helbawi/projects/neuvi-platform/`. |

---

## 9. Unresolved Blockers & Operational Notes

No hard blockers prevent starting application planning and implementation on Antigravity. The following non-blocking items are noted for transparency:

1. **Codex Provider Temporary Usage Limit (Transient):** Cross-provider delegation to `codex` (`gpt-6.2-astra` / `gpt-6.3-astra`) is wired and dispatches cleanly from T3, but the Codex account hit its usage cap until **7:28 PM local time**. Until quota resets, run Independent Reviewer sessions on fresh Antigravity `delegate_task` threads (e.g., `claude-opus-5-5` or `gemini-4-neon`).
2. **Direct `claudeAgent` Provider Unauthenticated (Optional):** `claude` CLI (`2.1.346`) is installed, but T3 reports `Claude Code is not authenticated`. Run `claude auth login` if you want direct `claudeAgent` delegation; note that `claude-opus-5-5` and `claude-sonnet-5-5` are already active via the `antigravity` provider.
3. **New T3 Thread Needed to Mount Project Plugin & Skills:** Because this preparation thread started before the T3 project was repointed to `/home/helbawi/projects/neuvi-investigation-studio`, start a fresh T3 thread in the repointed project for the next assignment so Antigravity automatically discovers `.agents/skills/` and mounts `.agents/plugins/studio/` (`playwright`, `devtools`, `context7`) at session startup.
4. **Empty Nested Directory Inside Read-Only `neuvi-platform` (Manual Cleanup Optional):** An empty git-initialized directory previously existed at `/home/helbawi/projects/neuvi-platform/neuvi-investigation-studio/` (showing as untracked in `neuvi-platform`). Per the strict read-only constraint on `neuvi-platform`, it was left untouched; you may safely remove it manually (`rm -rf /home/helbawi/projects/neuvi-platform/neuvi-investigation-studio`) whenever convenient.
5. **Chromium `TMPDIR` Socket-Length Note:** T3 Antigravity sets a deep `TMPDIR` path that can exceed Linux's 108-byte Unix domain socket path limit when launching Chrome for Testing directly (`SingletonSocket`). Project MCP configs already include `"TMPDIR": "/tmp"`, and `.agents/skills/playwright-testing/SKILL.md` documents exporting `TMPDIR=/tmp` for direct Playwright CLI runs.
6. **Codex Project Trust:** `.codex/config.toml` is ready in the workspace and activates in Codex CLI once `/home/helbawi/projects/neuvi-investigation-studio` is marked trusted in Codex (global `~/.codex/config.toml` already configures `playwright` and `context7`).
