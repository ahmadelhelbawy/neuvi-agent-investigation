# Neuvi Investigation Agent — Agent Guidance

This file is the canonical operating contract for all agents working in `/home/helbawi/projects/neuvi-investigation-studio/` (Antigravity, Codex, Claude Code, and T3 delegated subagents).

## 1. Scope & Non-Negotiable Safety Boundaries

- **Standalone workspace:** Write only inside `/home/helbawi/projects/neuvi-investigation-studio/` (or its T3-managed Git worktrees).
- **Read-only reference repository:** `/home/helbawi/projects/neuvi-platform/` is strictly **read-only**. Never modify files, Git state, Docker services, databases, credentials, `.env*` files, runtime data, or model assets in `neuvi-platform`.
- **No data exfiltration or unapproved exposure:** Never print, copy, commit, or upload secrets, tokens, RTSP URLs, credentials, or private operational data. Never install paid services or expose local development servers publicly (bind local servers to `127.0.0.1` only).
- **Native WSL Linux execution:** Use native Linux binaries inside WSL Ubuntu (`/home/helbawi/.local/bin/node`, `/usr/bin/git`, `/usr/bin/python3`, `/usr/bin/google-chrome`, Playwright Linux Chromium). Do not invoke Windows `/mnt/c/...` executables for development workflows.
- **Evidence-first product honesty:** Neuvi Investigation Agent must preserve evidence traceability, clearly separate deterministic/synthetic simulation data from live operational claims, and treat loading, empty, degraded, and uncertain states as first-class UI states.

## 2. Shared Skills Routing (`.agents/skills/`)

Load only the skill(s) matching the task from `.agents/skills/`:

| Domain | Skill(s) |
| :--- | :--- |
| Software architecture & contracts | `software-architecture`, `api-and-interface-design` |
| Enterprise frontend & UI quality | `enterprise-frontend-design`, `web-design-guidelines` |
| Design systems & tokens | `design-systems` |
| React & TypeScript engineering | `vercel-react-best-practices`, `vercel-composition-patterns` |
| Node-graph canvases (not used by the current simulation) | `react-flow-architecture` |
| Motion & transitions | `investigation-motion` |
| Recorded footage, privacy & video sync | `cctv-footage-pipeline` |
| Deterministic simulation engine | `deterministic-simulation` |
| Technical research & official docs | `source-driven-development`, `context7-mcp` |
| Playwright E2E & visual testing | `playwright-testing` |
| Browser inspection & accessibility | `chrome-devtools`, `a11y-debugging`, `accessibility` |
| Code review | `code-review-and-quality` |
| Security & hardening | `security-and-hardening` |
| Multi-agent orchestration | `multi-agent-orchestration` |

## 3. Project-Scoped MCP Connectors

Three MCP servers are configured at project scope (Antigravity plugin `.agents/plugins/studio/mcp_config.json`, `.mcp.json`, and `.codex/config.toml`):

1. **`context7`** (`https://mcp.context7.com/mcp`) — Fetch current, version-accurate official library docs before writing framework-specific code (React, TypeScript, Vite, `@xyflow/react`, Playwright, Tailwind, etc.).
2. **`playwright`** (`npx -y @playwright/mcp@latest --headless --isolated --executable-path /usr/bin/google-chrome`) — Automated headless browser navigation, interaction, DOM snapshots, and E2E verification.
3. **`devtools` / `chrome-devtools`** (`npx -y chrome-devtools-mcp@latest --headless --isolated --executablePath /usr/bin/google-chrome`) — Deep browser debugging, computed CSS inspection, network/console diagnostics, performance traces, and accessibility audits.

See [`docs/MCP_SETUP.md`](./docs/MCP_SETUP.md) for verification commands and troubleshooting.

## 4. Multi-Agent Workflow Contract

Follow `.agents/multi-agent-workflow.json` and [`docs/MULTI_AGENT_WORKFLOW.md`](./docs/MULTI_AGENT_WORKFLOW.md):

- **Roles:**
  1. **Lead Agent** (`.agents/agents/lead-agent.md`) — Planning, task decomposition, integration, final verification, and user communication.
  2. **Research Specialist** (`.agents/agents/research-specialist.md`) — Read-only codebase/reference exploration and Context7 documentation verification.
  3. **Frontend Specialist** (`.agents/agents/frontend-specialist.md`) — Scoped UI, design-system, React Flow, animation, and simulation implementation.
  4. **Independent Reviewer** (`.agents/agents/independent-reviewer.md`) — Fresh-context adversarial review (code quality, architecture, security, determinism, accessibility).
- **Concurrency cap:** Maximum **2 active subagents** at any time.
- **Worktree isolation:** Use isolated Git worktrees (`isolation: "worktree"` in `delegate_task`, or `Workspace: "branch"`/`"share"` in native subagents when supported) whenever two writers edit code in parallel or when isolating risky changes. Never create child worktrees manually via shell commands when using T3 `delegate_task`.
- **No nested delegation:** Delegated children do their own assigned work and do not spawn further subagents unless explicitly instructed by the Lead Agent.

## 5. Verification Standards

- Report what actually executed vs. what was only inspected statically.
- Never claim passing tests, builds, browser checks, or MCP tool calls without direct command/tool output from the current workspace.
- Keep commits atomic, scoped, and free of generated artifacts or secrets.
