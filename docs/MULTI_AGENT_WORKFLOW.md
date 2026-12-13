# Multi-Agent Workflow — Neuvi Investigation Studio

This document defines the operational multi-agent workflow for **Neuvi Investigation Studio** using T3 Code's native orchestration (`orchestrator_capabilities`, `delegate_task`, `task_cancel`) and Antigravity's native subagents (`invoke_subagent`).

## 1. Audited T3 Orchestration Capabilities

Verified via live `orchestrator_capabilities` on `DESKTOP-ONOBIS1 WSL (Ubuntu-24.04)`:

- **App-owned subagents:** Enabled (`appOwnedSubagents: true`, `asyncPolling: true`, `cancellation: true`, `threadManagement: true`, `incrementalThreadRead: true`).
- **Active Delegation Providers:**
  - **Antigravity (`antigravity`)** — `canRunChildTask: true`, `canRunCrossProviderChildTask: true` (models include `gemini-4-neon`, `gemini-4-carbon`, `gemini-4-hydrogen`, `claude-opus-5-5`, `claude-sonnet-5-5`, and orchestrator variants).
  - **Codex (`codex`)** — `canRunChildTask: true`, `canRunCrossProviderChildTask: true` (models include `gpt-6.3-astra`, `gpt-6.2-astra`, `gpt-6.2-sol`, `gpt-6.1-terra`, `gpt-6.1-sol`, `gpt-6-astra`, `gpt-6-luna`).
- **Unavailable Providers:**
  - **Claude (`claudeAgent`)** — CLI `2.1.346` installed, but `canRunChildTask: false` because Claude Code is not authenticated (`claude auth login`). Note: Claude Opus 5.5 and Claude Sonnet 5.5 are already usable via the `antigravity` provider.
  - **Cursor, Grok, OpenCode, fx, Kiro, Muse Code, Pi** — Disabled in T3 settings.

## 2. Four-Role Team Topology

Machine-readable config: [`.agents/multi-agent-workflow.json`](../.agents/multi-agent-workflow.json).

| Role | Contract | Access | Isolation | Default Provider / Model |
| :--- | :--- | :--- | :--- | :--- |
| **Lead Agent** | [lead-agent.md](../.agents/agents/lead-agent.md) | Read / Write | Project root | Antigravity (`gemini-4-neon`, `thought_level: high`) |
| **Research Specialist** | [research-specialist.md](../.agents/agents/research-specialist.md) | Read-only | Inherit workspace | Antigravity (`research` native subagent or `gemini-4-neon`) |
| **Frontend Specialist** | [frontend-specialist.md](../.agents/agents/frontend-specialist.md) | Read / Write | `isolation: "worktree"` (parallel) | Antigravity (`gemini-4-neon`) or Codex (`gpt-6.2-astra`) |
| **Independent Reviewer** | [independent-reviewer.md](../.agents/agents/independent-reviewer.md) | Read-only (fresh context) | Inherit workspace | Codex (`gpt-6.3-astra`, `reasoningEffort: high`) — cross-provider diversity |

## 3. Concurrency & Worktree Rules

- **Hard Concurrency Cap = 2:** At most **two** subagents may run concurrently (for example: Research + Research, Frontend A + Frontend B in two isolated worktrees, or Research + Frontend).
- **Isolated Worktrees for Parallel Writes:**
  - Whenever two Frontend Specialists work in parallel, each MUST be invoked via T3 `delegate_task` with `isolation: "worktree"` and strictly disjoint file ownership.
  - Never run manual `git worktree add` inside shell commands to simulate child checkouts — let T3 own worktree creation and cleanup.
  - After a worktree task completes, the Lead Agent inspects the diff, integrates/merges cleanly into the main workspace, and verifies locally before triggering review.
- **No Nested Delegation:** Subagents complete their assigned scope directly and never spawn additional subagents unless explicitly instructed by the Lead Agent.

## 4. Standard Delivery Pipeline

```text
[1. Research (<=2 read-only)]
          │
          ▼
[2. Lead Plan & Slice Ownership]
          │
          ▼
[3. Frontend Implementation (1 writer, or <=2 writers in isolated worktrees)]
          │
          ▼
[4. Lead Integration + Automated Verification (Typecheck / Unit / Playwright / DevTools)]
          │
          ▼
[5. Independent Reviewer (Fresh cross-provider delegate_task, read-only)]
          │
          ▼
[6. Lead Remediation (fix minor findings directly) & Final Evidence Report]
```

## 5. Escalation & Cancellation Hygiene

- Call `orchestrator_capabilities` once per parent thread before the first `delegate_task`.
- Never poll `task_status` or use `sleep` loops; react to completion notifications.
- Cancel superseded or unneeded delegates cleanly via `task_cancel`.
- Never silently switch providers or fall back if a user-specified provider/model is unavailable; report the exact capability constraint.
