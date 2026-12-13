---
name: multi-agent-orchestration
description: >-
  Defines the 4-role multi-agent workflow, T3 Code delegation rules, concurrency cap
  (max 2 active subagents), isolated worktree discipline, and independent review gates
  for Neuvi Investigation Studio. Use when coordinating research, parallel frontend
  implementation, or independent adversarial code review.
---

# Multi-Agent Orchestration — Neuvi Investigation Studio

Follow `.agents/multi-agent-workflow.json` and [`docs/MULTI_AGENT_WORKFLOW.md`](../../../docs/MULTI_AGENT_WORKFLOW.md) whenever orchestrating multiple agents in T3 Code.

## Team Roles

| Role | Contract File | Mode / Access | Primary Responsibility |
| :--- | :--- | :--- | :--- |
| **Lead Agent** | `.agents/agents/lead-agent.md` | Coordinator (workspace root) | Planning, task decomposition, dependency sequencing, integrating diffs, final verification, user reporting. |
| **Research Specialist** | `.agents/agents/research-specialist.md` | Read-only (`inherit` workspace) | Official docs via Context7, read-only inspection of `/home/helbawi/projects/neuvi-platform/`, technical option memos. |
| **Frontend Specialist** | `.agents/agents/frontend-specialist.md` | Writer (isolated Git worktree when parallel) | Scoped implementation of UI, design system, React Flow canvas, motion, simulation, and Playwright tests. |
| **Independent Reviewer** | `.agents/agents/independent-reviewer.md` | Fresh-context read-only reviewer | Adversarial review for architecture, correctness, determinism, security, accessibility, and test completeness. |

## Hard Guardrails

1. **Concurrency limit = 2:** Never run more than **two** active subagents simultaneously.
2. **Provider & tool routing (T3 Code):**
   - Call `orchestrator_capabilities` once per thread before the first `delegate_task`.
   - Use native `invoke_subagent` when running on the parent's own provider/model with default settings (e.g., Antigravity `research` or `self` subagent).
   - Use T3 `delegate_task` when requesting:
     - Isolated Git worktree checkout (`isolation: "worktree"`)
     - Cross-provider delegation (e.g., Codex `gpt-6.3-astra` / `gpt-6.2-astra` for independent review)
     - Explicit model/effort overrides (`target.options`)
   - Never manually create child worktrees via shell `git worktree add` when using `delegate_task`.
   - Never fall back silently if a requested provider/model is unavailable — report it explicitly (e.g., Claude Code is currently unauthenticated in this environment).
3. **Worktree isolation for parallel writers:** If two implementation slices run concurrently, each writer MUST operate in its own isolated worktree with non-overlapping file ownership.
4. **Fresh-context independent review:** Every review or re-review launches a new `delegate_task` (or fresh reviewer subagent) with the exact diff, plan/spec, and verification evidence. Fix minor findings directly in the Lead Agent rather than spawning extra subagents.
5. **No polling & no nested spawning:** Never sleep/poll waiting on subagents; follow each delegate's wakeup/next instruction. Subagents must not spawn sub-subagents unless explicitly authorized.

## Standard Execution Loop

1. **Discover (optional, <= 2 parallel):** Lead dispatches Research Specialist for Context7 doc checks and/or reference-repo inspection.
2. **Plan:** Lead synthesizes findings into an atomic slice plan with explicit file ownership and acceptance gates.
3. **Implement (<= 2 parallel worktrees):** Lead dispatches Frontend Specialist(s) with narrow briefs, target files, and required verification commands.
4. **Integrate & Verify:** Lead merges/cherry-picks clean worktree changes, runs local tests/lint/typecheck/Playwright checks.
5. **Independent Review:** Lead dispatches Independent Reviewer (fresh context, preferably cross-provider Codex when available, or fresh Antigravity reviewer) with the integrated diff.
6. **Close:** Lead fixes minor findings directly, re-verifies, and reports concrete evidence to the user.
