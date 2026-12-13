# Neuvi Investigation Studio

Standalone workspace for **Neuvi Investigation Studio**, an interactive, presentation-grade simulation of Neuvi's Investigation Agent built with strict separation from the production Neuvi platform repository.

> **Two Modes in One SPA:**
> - **Demo View (Default):** Executive & operator presentation flow — 5–7 large visual stages, bespoke dual-tone emblems, visual evidence scenes, continuous calm living animation (no short video scrubber), 5 real-world scenarios (Suspicious Behavior, False Positive Filtered, Insufficient Evidence / Human Review, Serious Threat Immediate Bypass, Agent Unavailable Fail-Open), optional Proposed V2+ roadmap toggle, and Fullscreen Presentation (`P`).
> - **Technical View (Optional):** Deep engineering architecture view powered by `@xyflow/react` — 4 swimlanes, 6 deterministic technical scenarios + edge-case variants, interactive step scrubber, and evidence/audit inspector.

## Quick Start (Loopback Only)

```bash
npm install
npm run dev          # http://127.0.0.1:5173
npm run test         # Vitest unit & WCAG AA contrast tests
npm run build        # Production build (dist/)
npm run test:e2e     # Playwright headless WSL Chromium E2E (reduced + full motion)
```

## Workspace Boundaries

| Path | Access | Purpose |
| :--- | :--- | :--- |
| `/home/helbawi/projects/neuvi-investigation-studio/` | Read / Write | Standalone project workspace, Git repository (`main`), skills, MCP configuration, multi-agent workflow, and documentation. |
| `/home/helbawi/projects/neuvi-platform/` | **Read-Only** | Reference repository for Neuvi product principles, domain language, and existing conventions. Never modify files, Docker services, credentials, model assets, or databases there. |

## Environment Requirements (Native WSL Ubuntu)

All tooling runs natively inside WSL2 Ubuntu (`Ubuntu 24.04.4 LTS`) using Linux executables (`/home/helbawi/.local/bin`, `/usr/bin`) rather than Windows `/mnt/c` binaries:

- **Runtime & Package Managers:** Node.js `v22.23.1`, npm `10.9.8`, pnpm `11.20.0`, Bun `1.3.14`
- **Version Control & CLI:** Git `2.43.0`, GitHub CLI `2.45.0`, Python `3.12.3`, uv `0.12.21`
- **Browser Tooling:** Google Chrome (`/usr/bin/google-chrome`, Linux x64) and Playwright Chromium (`~/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome`)
- **Agent Harnesses:** T3 Code (`t3` native WSL Linux x64), Antigravity (`antigravity` ACP Linux x64 + `agy`), Codex CLI (`codex`)

See [`docs/ENVIRONMENT_READINESS.md`](./docs/ENVIRONMENT_READINESS.md) for the complete audited inventory, versions, and verification results.

## Workspace Structure

```text
neuvi-investigation-studio/
├── AGENTS.md                         # Canonical agent rules, boundaries, skill routing, and workflow contract
├── CLAUDE.md                         # Pointer to AGENTS.md for Claude Code compatibility
├── README.md                         # Workspace overview and navigation
├── .gitignore                        # Git ignore rules for future app, test, and secret files
├── .mcp.json                         # Project-scoped MCP config (Playwright, Chrome DevTools, Context7)
├── .codex/
│   └── config.toml                   # Project-scoped Codex CLI MCP & workspace config
├── .agents/
│   ├── skills/                       # 19 curated project skills (shared discovery directory)
│   ├── plugins/
│   │   └── studio/                   # Project-scoped Antigravity MCP plugin (Playwright, Chrome DevTools, Context7)
│   ├── agents/                       # Role contracts: Lead, Research, Frontend, Independent Reviewer
│   └── multi-agent-workflow.json     # Machine-readable multi-agent policy (max concurrency = 2, worktrees)
├── src/
│   ├── demo/                         # Default executive Demo View (5 scenarios, living animation, custom SVG scenes)
│   ├── components/                   # Optional Technical View (@xyflow/react 4-swimlane graph & inspector)
│   ├── engine/                       # Deterministic technical scenarios & timeline resolver
│   └── styles/                       # Dark & Editorial Light WCAG AA tokens + reduced-motion CSS
├── tests/                            # Playwright headless E2E suite (Demo + Technical views)
└── docs/
    ├── screenshots/                  # Verified presentation screenshots (Dark, Light, Fullscreen, Technical)
    ├── RESEARCH.md                   # Platform & enterprise investigation architecture research
    ├── ARCHITECTURE.md               # Studio architectural specification
    ├── IMPLEMENTATION_PLAN.md        # Phased delivery blueprint
    ├── ENVIRONMENT_READINESS.md      # Full environment audit, verification results, and blockers
    ├── MCP_SETUP.md                  # Official MCP configuration and verification reference
    └── MULTI_AGENT_WORKFLOW.md       # Multi-agent orchestration guide for T3 Code
```

## Key Documents

- [`AGENTS.md`](./AGENTS.md) — Rules, safety guardrails, skill routing, and multi-agent operating contract.
- [`docs/ENVIRONMENT_READINESS.md`](./docs/ENVIRONMENT_READINESS.md) — Verified tool versions, skills inventory, live MCP checks, provider capabilities, and blockers.
- [`docs/MCP_SETUP.md`](./docs/MCP_SETUP.md) — Project-scoped setup for Playwright MCP, Chrome DevTools MCP, and Context7.
- [`docs/MULTI_AGENT_WORKFLOW.md`](./docs/MULTI_AGENT_WORKFLOW.md) — Four-role workflow, concurrency cap (2), and isolated worktree guidelines.
