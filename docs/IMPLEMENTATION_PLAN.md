# Implementation Plan — Neuvi Investigation Studio

- **Project:** Neuvi Investigation Studio (`/home/helbawi/projects/neuvi-investigation-studio/`)
- **Status:** Planning Artifact Only (Application implementation will execute in subsequent phases)
- **Inputs:** [`docs/ENVIRONMENT_READINESS.md`](./ENVIRONMENT_READINESS.md), [`docs/RESEARCH.md`](./RESEARCH.md), [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md)
- **Read-Only Guardrail:** `/home/helbawi/projects/neuvi-platform/` must remain strictly unmodified throughout every phase.

---

## 1. Multi-Agent Execution Model

Implementation follows [`.agents/multi-agent-workflow.json`](../.agents/multi-agent-workflow.json) and [`docs/MULTI_AGENT_WORKFLOW.md`](./MULTI_AGENT_WORKFLOW.md):

- **Hard Concurrency Cap:** Never exceed **2 active subagents** simultaneously.
- **Contract-First Parallel Worktree Discipline:** Before every 2-worktree split (Phases 1, 2, and 3), the **Lead Agent** executes a short sequential contract step (`1A`, `2A`, `3A`) establishing shared types, enums, store signatures, and layout slots on `main`. Each parallel **Frontend Specialist** then runs via T3 `delegate_task` with `isolation: "worktree"` and strictly disjoint file ownership. Manual `git worktree add` is forbidden for delegated children. The **Lead Agent** owns post-merge integration and cross-slice E2E specs.
- **Documentation Verification:** Before writing code against any framework API (Tailwind v4, `@xyflow/react` v13 `fitView` signature, Vitest 5, Playwright 1.66, Motion 15), query Context7 (`context7-mcp`) for exact version-matched docs (`source-driven-development`).
- **Independent Review Gate:** Every phase concludes with:
  1. Lead Agent integration & direct local command verification (`typecheck`, `lint`, `test`, `build`, browser checks).
  2. A fresh-context **Independent Reviewer** (`codex` `gpt-6.3-astra` with `reasoningEffort: "high"`, or fresh `antigravity` `claude-opus-5-5` with `thought_level: "high"` if Codex quota is unavailable).
  3. Direct Lead remediation of minor findings + re-verification before moving to the next phase.

---

## 2. Phased Delivery Roadmap

### Phase 0: Project Scaffold, Tooling, Security Baseline & Token Contrast Gate

**Goal:** Install **all** runtime and dev dependencies upfront (eliminating `package-lock.json` merge conflicts in later parallel worktrees), lock toolchain versions, configure strict CSP, layer-boundary linting, AST determinism guard, self-hosted fonts, and automated WCAG 2.2 AA token contrast testing.

**Execution Mode:** Single writer (Lead Agent or 1 Frontend Specialist).

**File Ownership & Deliverables:**
- `package.json`, `package-lock.json` — Install all dependencies upfront (`react`, `react-dom`, `@xyflow/react`, `zustand`, `motion`, `@dagrejs/dagre`, `zod`, `lucide-react`, `@fontsource/dm-sans`, `@fontsource/space-mono`, `tailwindcss`, `@tailwindcss/vite`, `vite`, `@vitejs/plugin-react`, `typescript`, `vitest`, `@playwright/test`, `@biomejs/biome` pinned to exact version e.g. `2.6.11`). Run `npm audit --audit-level=high` and disable unnecessary postinstall scripts in `.npmrc` (`ignore-scripts=true` where compatible, or explicit audit).
- `docs/adr/0001-stack-versions.md` — Document verified peer-dependency compatibility (`typescript` `~5.9` vs. `7.0.2` with Vite 8 / Vitest 5 / React Flow 13).
- `vite.config.ts` — Dev & preview bound strictly to `host: "127.0.0.1"` (`port: 5173` / `4173`).
- `index.html` — Strict Content Security Policy (`default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self'`) and self-hosted font imports (zero external CDN requests).
- `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` — `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`.
- `biome.json` — Formatting + per-path `noRestrictedImports` enforcing `domain/` -> nothing external (except `zod`), `simulation/` -> `domain/` only, `state/` -> no `ui/` imports.
- `scripts/check-determinism-ast.ts` (or dedicated Vitest TypeScript-AST test) — Scans `src/domain/` and `src/simulation/` to forbid `Math.random`, `Date.now`, `new Date(`, `performance.now`, `crypto.randomUUID`, `window`, `document`, `setTimeout`, and `setInterval` while explicitly permitting `Math.imul` for Mulberry32.
- `vitest.config.ts`, `playwright.config.ts` — Dual Playwright projects (`reduced-motion` with `reducedMotion: "reduce"` AND `full-motion` with `reducedMotion: "no-preference"`), pinned to `/usr/bin/google-chrome`, `TMPDIR=/tmp`, `127.0.0.1:4173`.
- `src/ui/tokens/tokens.css` & `src/ui/tokens/__tests__/contrast.test.ts` — Complete Obsidian Dark and Editorial Light WCAG 2.2 AA token tables + automated luminance contrast ratio unit test (`>= 4.5:1` text, `>= 3.0:1` UI borders).
- `src/main.tsx`, `src/App.tsx` (minimal health-check shell), `tests/smoke.spec.ts`.

**Verification Commands:**
```bash
npm ci && npm audit --audit-level=high
npm run typecheck && npm run lint && npm run test && npm run build
TMPDIR=/tmp npx playwright test tests/smoke.spec.ts
```

**Phase 0 Acceptance Criteria:**
- [ ] All runtime/dev dependencies installed upfront; `npm audit --audit-level=high` clean; `docs/adr/0001-stack-versions.md` committed.
- [ ] `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` pass with zero errors/warnings.
- [ ] Automated WCAG token contrast test passes `>= 4.5:1` (text) and `>= 3.0:1` (borders) for every semantic & lane token in both Obsidian Dark and Editorial Light themes.
- [ ] AST determinism guard catches injected `Math.random()` / `Date.now()` while allowing `Math.imul()`, and Biome `noRestrictedImports` blocks `ui/` imports inside `domain/` or `simulation/`.
- [ ] Playwright smoke test passes on `127.0.0.1` in both `reduced-motion` and `full-motion` projects with zero console errors and zero external network requests.

---

### Phase 1: Domain Contracts, Deterministic Simulation Engine & 10 Scenarios

**Goal:** Build and exhaustively test the pure, framework-free `src/domain/` and `src/simulation/` core covering all **8 operational mechanisms** in both **Current** and **Proposed** modes.

**Execution Mode:** Lead contract step (`1A`), followed by 2 parallel worktrees (`1B`), followed by Lead integration & end-to-end scenario tests (`1C`):

- **Step 1A (Lead Agent — Sequential Contract Step):**
  - Author `src/domain/schemas/` (`provenance.ts`, `topology.ts` with canonical `NodeId`/`EdgeId`/`SwimlaneId` enums, `case.ts`, `evidence.ts`, `provider.ts`, `investigation.ts` with separated Provider/Persisted/Public/AdminTrace schemas, `policy.ts`, `events.ts` with same-timestamp priority table, `scenario.ts`), `src/domain/invariants.ts`, `src/domain/capabilitiesMatrix.ts` (single source derived from `docs/RESEARCH.md` §4), and ADRs `0003-action-log-branching.md` & `0004-provenance-model.md`.
- **Step 1B (2 Parallel Worktrees, max concurrency = 2):**
  - **Worktree A (`Frontend Specialist — Simulation Engine`):** Owns `src/simulation/*` (`prng.ts`, `clock.ts`, `circuitBreaker.ts`, `workerMachine.ts`, `deliveryLane.ts`, `evidencePipeline.ts`, `providerSimulator.ts`, `reducer.ts`, `checkpoints.ts`, `serializer.ts`) + engine unit tests in `src/simulation/__tests__/*.test.ts`.
  - **Worktree B (`Frontend Specialist — Scenarios & Synthetic Fixtures`):** Owns `src/domain/fixtures/*` (all 10 `ScenarioManifest` files `S01..S10`, synthetic schematic frame descriptors + synthetic SHA-256 metadata + QA-01 provenance table) + schema/provenance validation tests in `src/domain/__tests__/*.test.ts`. *(Note: Presentation script is intentionally deferred to Phase 4.)*
- **Step 1C (Lead Agent — Integration & Scenario Verification):**
  - Merge Worktrees A & B, add `src/simulation/__tests__/scenarios.integration.test.ts` running all 10 scenarios (`S01..S10`) to terminal states, commit golden `stateHash` vectors for Node-vs-Chromium verification, and run Independent Review Gate.

**Phase 1 Acceptance Criteria:**
- [ ] Zero framework/DOM/nondeterministic imports in `src/domain/` and `src/simulation/`.
- [ ] **Provenance & Honesty test:** Every `qa01_measured` parameter matches the canonical table derived from `docs/RESEARCH.md` §2.4; `S02` and `S08` carry `CURRENT · IMPLEMENTED` (never false `QA-01 VERIFIED`); `S09`/`S10` carry `PROPOSED · V2+`; `isSynthetic: true` enforced on all manifests.
- [ ] **Determinism & Branching tests:**
  - Double-run identical `stateHash()` for `S01..S10` and published Mulberry32 golden vectors.
  - Scrub equivalence (`0 -> T` === `0 -> T_max -> K -> T`) **with** injected faults and operator actions.
  - Historical action insertion at `t_edit < lastAction` truncates later actions, invalidates checkpoints `>= t_edit`, and matches a fresh replay from `0`.
  - Serialization round-trip (`deserialize(serialize(state))`) preserves continuation hashes and rejects oversized (`> 256 KiB`), deep (`> 12`), or `__proto__`-polluted JSON.
- [ ] **Exact M3/QA-01 Fidelity & Edge-Case tests:**
  - Collection-wait park retains PG advisory lock (`1490876844`), releases `20s` job lease, keeps `assessed_hashes` empty, wakes via `250 ms` poll, and selects **3 frames** on resume; semantic follow-up with non-empty `assessed_hashes` selects `<=1` new + `<=1` seen frame.
  - Timing races: deadline expires while parked; human review arrives while parked; human review arrives after finding published (Incident unchanged, findings preserved); late provider return past `deadline_at` discarded; worker crash races human review.
  - Pre-call `reserve_call()` ordering verified; crashes before reservation, after `COMMIT_STARTED`, after send, and before commit tested; ambiguous start settles `provider_outcome_unknown` with **zero** second billable call (even across replay/restore); `20s` lease modeled independently of `10s`/`16s` deadline.
  - `130s` provider-history circuit breaker: `429` or `3` failures in `60s` opens `60s` cooldown from latest reservation timestamp; `1` half-open probe succeeds (closes) or fails (reopens `60s`); `5xx -> provider_http_error` vs. transport `-> provider_outage`; OpenRouter → `local/coverage-v1` fallback vs. OpenAI/Gemini → `unavailable`.
  - Lab suppression (`S02`): `storeContext: "operational"` keeps `operational: "deliver"` even if `lab_filter` requested; negative cases (`uncertain`, `1` distinct frame, `kind: "coverage"`, Armed Robbery, missing approval, exhausted daily cap, open circuit, stale citations) never suppress; `16,000 ms` hold timer expiry **fails open** (`delivered_on_16s_timeout`) and rejects late verdicts.
  - Immediate bypass (`S03`): Armed Robbery delivers independently during occupied Shoplifting worker slot; paid external VLMs blocked; `lab_filter` returns `422`; `_AR_UNSAFE` rejects `"all-clear"` / `"scene is safe"` / `"call 911"`.
  - Human authority (`S05`): Mid-flight review updates authority immediately while in-flight HTTP call finishes holding slot and is rejected at next fenced transaction (`case_or_authority_changed`); `test_footage` confirmation returns `403`; `request_police` is a separate transaction rejecting `REVIEWER` (`403`), `<5`-char reason (`422`), and non-AR Cases.
- [ ] Fresh Independent Reviewer sign-off on Phase 1 diff.

---

### Phase 2: State Store, Design-System Primitives, Workbench Shell & React Flow Canvas

**Goal:** Deliver the interactive 4-swimlane `@xyflow/react` investigation canvas with zero-jump superset layout, 60fps clock-isolated rendering, Zustand v5 stores, WCAG 2.2 AA primitives, Shortcut Manager, and Accessible Execution Table.

**Execution Mode:** Lead contract step (`2A`), followed by 2 parallel worktrees (`2B`), followed by Lead integration & E2E (`2C`):

- **Step 2A (Lead Agent — Sequential Contract Step):**
  - Check `@xyflow/react` v13 `fitView` / custom-edge APIs via Context7; write `docs/adr/0002-deterministic-layout.md`.
  - Define typed interfaces & stubs in `src/state/contracts.ts` (`SimulationStoreApi`, `WorkbenchStoreApi`, selector signatures) and slot props in `src/ui/layout/slots.ts`.
- **Step 2B (2 Parallel Worktrees, max concurrency = 2):**
  - **Worktree A (`Frontend Specialist — State & Graph Canvas`):** Owns `src/state/*` (`useSimulationStore.ts`, `useWorkbenchStore.ts`, `selectors/*`, `graphMapper.ts`) and `src/ui/canvas/*` (`InvestigationCanvas.tsx`, `CanvasErrorBoundary.tsx`, memoized `nodeTypes`/`edgeTypes`, isolated `<EdgePacketMarker>` leaf, fixed-swimlane superset layout).
  - **Worktree B (`Frontend Specialist — Primitives, Layout & Shortcuts`):** Owns `src/ui/primitives/*`, `src/ui/layout/*` (`WorkbenchShell.tsx`, `TopCommandBar.tsx`, `ShortcutManager.tsx` ignoring editable fields & dialogs with WCAG 2.1.4 disable/remap + deterministic `Escape` stack, `AccessibleExecutionTable.tsx`).
- **Step 2C (Lead Agent — Integration & E2E):**
  - Wire `src/App.tsx`, run `tests/canvas-and-layout.spec.ts` (including Node-vs-Chromium golden `stateHash` check and clock-only 0-rerender test), and run Independent Review Gate.

**Phase 2 Acceptance Criteria:**
- [ ] `nodeTypes` and `edgeTypes` are declared outside render and both custom nodes and custom edges are `React.memo`-wrapped; React Flow sets `panActivationKeyCode={null}`, `deleteKeyCode={null}`, and `nodesDraggable={false}`.
- [ ] **Render isolation test:** Zero re-renders on unrelated nodes, toolbar, and inspector during a clock-only interval containing no discrete events.
- [ ] **Zero-jump layout:** Toggling `Current ↔ Proposed` leaves all existing Current nodes at identical integer coordinates; Proposed nodes render with full-contrast (`>= 3:1`) dashed borders, subtle hatch, and `PROPOSED · V2+` pill.
- [ ] `SYNTHETIC SIMULATION · DETERMINISTIC FIXTURES` pill (`>= 14 px`, AA contrast) and three-tier maturity badges render legibly in both Obsidian Dark and Editorial Light themes.
- [ ] Keyboard shortcuts ignore inputs/textareas/dialogs, support disable/remap, and obey `Escape` priority (`Dialog > Drawer > Presentation`).
- [ ] Canvas wrapped in `ErrorBoundary` with recovery fallback; Accessible Execution Table (`T`) mirrors live state with keyboard navigation.
- [ ] Node-vs-Chromium Playwright test confirms identical `stateHash` for `S01` and `S04`.
- [ ] Fresh Independent Reviewer sign-off on Phase 2 diff.

---

### Phase 3: Synchronized Timeline Scrubber, Evidence/Guardrail/Audit Inspector & Live Controls

**Goal:** Deliver the synchronized multi-lane timeline scrubber (supporting `> 30s` compressed gaps), full 4-tab Inspector, complete Live Controls (100% parity with engine faults, run config, and human actions), and safe JSON manifest import.

**Execution Mode:** Lead contract step (`3A`), followed by 2 parallel worktrees (`3B`), followed by Lead integration & E2E (`3C`):

- **Step 3A (Lead Agent — Sequential Contract Step):**
  - Pre-add `seekTo`, `selectEntity`, `setRunConfig`, `dispatchOperatorAction`, `undoLastAction`, and `importScenarioManifest` actions to `src/state/useSimulationStore.ts` and `useWorkbenchStore.ts`.
- **Step 3B (2 Parallel Worktrees, max concurrency = 2):**
  - **Worktree A (`Frontend Specialist — Timeline & Playback`):** Owns `src/ui/timeline/*` (`TimelineStrip.tsx`, 4 synchronized swimlanes, compressed-gap indicator for `> 30s` runs like S04, `>= 24×24 px` event markers, single-pointer step/seek controls, speed `0.25x..2x`, isolated `<ElapsedClock>` & deadline/budget bars).
  - **Worktree B (`Frontend Specialist — Inspector & Live Controls`):** Owns `src/ui/inspector/*` (`InspectorPanel.tsx`, `OverviewTab.tsx` with QA-01 caveats, `EvidenceTab.tsx` with empty-evidence state + synthetic SVG frame cards + labeled synthetic SHA-256/EXIF diff, `SchemaGuardrailsTab.tsx` structurally separating Detector Signal vs. Advisory AI vs. Guardrail Checks, `AuditTraceTab.tsx` showing `InvestigationRun`/`Finding`/`Review`/`AuditLog` & Proposed `case_trace`) and `src/ui/controls/*` (`ScenarioSelector.tsx`, `RunConfigPanel.tsx`, `FaultInjectionPanel.tsx` covering every modeled fault + `"Inject Armed Robbery Now"`, `HumanReviewControls.tsx` with `REVIEWER`/`MANAGER` role selector & police-dispatch modal, `ActionLogDrawer.tsx` with undo, `ManifestImportDialog.tsx`).
- **Step 3C (Lead Agent — Integration & E2E):**
  - Wire into `WorkbenchShell.tsx`, run `tests/workbench-interactions.spec.ts`, and run Independent Review Gate.

**Phase 3 Acceptance Criteria:**
- [ ] Clicking any graph node, timeline marker, or audit-trace row synchronizes selection across all three surfaces.
- [ ] Switching `architectureMode` or `storeContext` cleanly starts a fresh deterministic run re-simulated to `t` (never a hybrid Current+Proposed trace).
- [ ] Inserting an action after rewinding visibly forks the Action Log with working Undo and invalidates stale checkpoints.
- [ ] Every modeled fault and human action in `docs/ARCHITECTURE.md` §7 is drivable from the UI, including `"Inject Armed Robbery Now"` during a Shoplifting scenario, `REVIEWER` vs. `MANAGER` `403` refusal on police dispatch, `<5`-char reason validation, `test_footage` `403` refusal, `lab_filter` `422` refusal on Armed Robbery, and operational-store explanation.
- [ ] Empty evidence (0 frames), invalid JSON import (oversized / malformed / `__proto__`), and muted-by-default audio cue toggle all render cleanly and pass Playwright tests.
- [ ] ARIA live region announces milestones only (assertive for Armed Robbery alarm only, silent while scrubbing).
- [ ] Fresh Independent Reviewer sign-off on Phase 3 diff.

---

### Phase 4: Presentation Mode, Detached Speaker Notes & Architecture Delta Comparison

**Goal:** Deliver the 8-chapter Presentation Mode with smooth camera auto-framing, auto-derived maturity badges, detached `BroadcastChannel` Presenter Notes window, clean `E` Engineering sandbox handoff, and Current-vs-Proposed Delta comparison.

**Execution Mode:** Single Frontend Specialist (or 2 worktrees after Lead adds `usePresentationStore.ts` contract):
- `src/domain/fixtures/presentationScript.ts` (8-chapter beat deck referencing canonical `NodeId` enum; beat `maturityBadge` computed dynamically from focused nodes & scenario provenance; Chapter 8 explicitly presents QA-01 caveats)
- `src/state/usePresentationStore.ts` (chapter/beat navigation, auto-advance with WCAG 2.2.2 pause control, `E` sandbox fork + canonical beat restoration, same-origin `BroadcastChannel` notes sync)
- `src/ui/presentation/*` (`PresentationOverlay.tsx`, `ChapterProgressBar.tsx`, `NarrationCard.tsx` with projector-scale type `>= 16px`/`>= 22px`, `CameraChoreographer.tsx`, `PresenterNotesWindow.tsx` detached route/view)
- `src/ui/controls/ArchitectureDeltaModal.tsx` (rendered directly from `src/domain/capabilitiesMatrix.ts` — single source of truth; plus side-by-side Compare Delta view running two independent Current & Proposed runs)

**Verification Commands:**
```bash
npm run typecheck && npm run lint && npm run test && npm run build
TMPDIR=/tmp npx playwright test tests/presentation-mode.spec.ts
```

**Phase 4 Acceptance Criteria:**
- [ ] Pressing `P` enters Presentation Mode, moves focus cleanly to the HUD, keeps `>= 14 px` AA-contrast `SYNTHETIC SIMULATION` pill and chapter/time progress bar visible, and supports `←`/`→`/`PageUp`/`PageDown`/`Space`/`T`/`E`/`Esc`.
- [ ] Advancing all 8 chapters updates scenario/mode/timestamp deterministically, frames focused nodes cleanly (instant in Reduced Motion), and computes `maturityBadge` dynamically (verified by unit test against focused node maturities).
- [ ] Detached Presenter Notes window syncs live over same-origin `BroadcastChannel` without exposing notes on the main projector stage.
- [ ] Pressing `E` forks an Engineering sandbox at the exact beat timestamp; returning to Presentation Mode restores the canonical beat with zero leaked edits/faults.
- [ ] Accessible Execution Table (`T`) works seamlessly inside Presentation Mode.
- [ ] Playwright verifies Presentation Mode across `1920×1080`, `1440×900`, `1280×720`, and `1024×768`.
- [ ] Fresh Independent Reviewer sign-off on Phase 4 diff.

---

### Phase 5: Comprehensive Verification, Performance/A11y Audit & Final Release Sign-Off

**Goal:** Execute full verification across all scenarios, viewports, motion modes, Chrome DevTools performance/accessibility audits, and final parallel fresh-context Independent Reviews.

**Execution Mode:** Lead Agent verification + **2 parallel Independent Reviewers** (max concurrency = 2: Reviewer A on Architecture/Determinism/Security; Reviewer B on Enterprise UX/Accessibility/Domain Fidelity).

**Verification Suite:**
1. **Unit, Determinism & Contrast Suite:** `npm run test` (100% pass, zero skipped determinism/contrast/provenance tests).
2. **Static, Security & Build Gates:** `npm run typecheck && npm run lint && npm audit --audit-level=high && npm run build`.
3. **Full Dual-Project Playwright E2E (`TMPDIR=/tmp npx playwright test --repeat-each=2`):**
   - Runs BOTH `reduced-motion` (`reducedMotion: "reduce"`) and `full-motion` (`reducedMotion: "no-preference"`) projects across all 10 scenarios (`S01..S10`), live fault injection, mid-flight preemption, Presentation Mode, Accessible Execution Table, Dark & Light themes, error/empty states, and viewports (`1920×1080`, `1440×900`, `1280×800`, `1280×720`, `1024×768` + 200% zoom).
   - Asserts **zero** console errors, **zero** uncaught page errors, **zero** external network requests (verified via Playwright route/request listeners), and golden `stateHash` parity with Node.
4. **Chrome DevTools MCP Audit (`devtools`):**
   - Performance trace during continuous playback + scrubbing verifying **zero long tasks `> 50 ms`**, React commit duration `< 8 ms`, and zero forced-reflow thrashing.
   - `a11y-debugging` + `get_css_styles` verifying WCAG 2.2 AA contrast in Dark & Light themes, `>= 24×24 px` targets, non-obscured focus (`2.4.11`), and milestone-only ARIA live regions.
5. **Read-Only Reference Repo Check:** Confirm `git -C /home/helbawi/projects/neuvi-platform status -s` is completely unchanged.

---

## 3. Master Acceptance Criteria (Release Definition of Done)

| Category | Acceptance Criterion | Verification Method |
| :--- | :--- | :--- |
| **8 Mechanisms Fidelity** | All 8 mechanisms (evidence collection, semantic reasoning, additional evidence retrieval, alert decisions, false-positive filtering, provider failures, immediate bypass, human review) faithfully mirror `neuvi-platform` M3/QA-01 semantics (including 3-frame vs. 1+1 resume, delayed authority enforcement, 130s/60s circuit breaker, Lab 16s fail-open sound hold, and `reserve_call` crash safety). | Vitest fidelity suite + Playwright E2E (`S01..S08`) |
| **Provenance & Honesty** | Three-tier badges (`CURRENT · QA-01 VERIFIED`, `CURRENT · IMPLEMENTED`, `PROPOSED · V2+`) and `SYNTHETIC SIMULATION · DETERMINISTIC FIXTURES` pill are enforced by schema + tests; QA-01 caveats are visible in Scenario Brief & Presentation Ch. 8. | Vitest provenance tests + Playwright DOM checks |
| **Deterministic Replay** | Bit-for-bit identical `stateHash()` across double-runs, historical action truncation/forking, checkpoint scrubs, serialization round-trips, and Node-vs-Chromium execution; AST guard enforces zero ambient nondeterminism. | Vitest determinism suite + AST guard + Playwright golden-hash test |
| **Graph & Motion Discipline** | Fixed-swimlane superset layout with zero Current↔Proposed jump; zero unrelated re-renders on clock-only ticks; long tasks `<= 50 ms` & commit `< 8 ms`; dual Playwright testing for `reduce` and `no-preference`; pulses `<= 2 Hz`; muted-by-default audio. | Render isolation test + Chrome DevTools MCP trace + Playwright |
| **Presentation Mode** | 8-chapter walkthrough with auto-derived maturity badges, smooth camera framing, `BroadcastChannel` detached notes window, projector viewports (`1920×1080`, `1280×720`), clicker keys, and lossless `E` sandbox handoff/restore. | Playwright E2E (`presentation-mode.spec.ts`) |
| **WCAG 2.2 AA Accessibility** | Automated Dark/Light contrast (`>= 4.5:1` / `>= 3:1`), `>= 24×24 px` targets, single-pointer alternatives, safe shortcut manager (WCAG 2.1.4), non-obscured focus, milestone-only live regions, and Accessible Execution Table in both modes. | Phase 0 contrast test + Playwright + Chrome DevTools `a11y-debugging` |
| **Security & Isolation** | Strict CSP (`default-src 'self'`), self-hosted fonts, zero external runtime requests, hardened JSON import (`<= 256 KiB`, depth cap, `__proto__` rejection), `npm audit` clean, `127.0.0.1` only, and `/home/helbawi/projects/neuvi-platform/` untouched. | Playwright network check + `npm audit` + `git status` check |

---

## 4. Risks & Mitigations

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **TypeScript 7.0.2 peer-dep friction** with Vite 8 / Vitest 5 / React Flow 13 | Phase 0 build/typecheck failures | Validate full stack matrix in Phase 0; pin TypeScript `~5.9` and record in `docs/adr/0001-stack-versions.md` if needed. |
| **60fps clock ticks triggering React Flow re-renders** | Jank during playback/scrubbing | Strict `graphRevision` vs. `playbackTimeMs` split; stable node/edge refs; memoized custom nodes & edges; automated 0-rerender test in Phase 2. |
| **Parallel worktree merge conflicts** across Phases 1–3 | Wasted integration cycles | Install all dependencies upfront in Phase 0; Lead executes sequential contract steps (`1A`, `2A`, `3A`) before every 2-worktree split. |
| **WSL Chromium `SingletonSocket` path error** in T3 Antigravity shells | Playwright CLI launch failures | Bake `TMPDIR=/tmp` into `playwright.config.ts`, npm scripts, and project MCP configs. |
| **Codex cross-provider quota exhaustion** during review gates | Temporary pause in cross-provider review | Surface Codex constraint explicitly per `multi-agent-workflow.json`; run fresh-context Antigravity `claude-opus-5-5` Independent Reviewer when approved. |
