# Technical Architecture — Neuvi Investigation Studio

- **Project:** Neuvi Investigation Studio (`/home/helbawi/projects/neuvi-investigation-studio/`)
- **Status:** Architecture Specification (Pre-Implementation — all performance, accessibility, and determinism sections define mandatory verification targets to be proved during implementation)
- **Grounded In:** [`docs/RESEARCH.md`](./RESEARCH.md) (Neuvi M3/M3D/QA-01 codebase & reports + SAI Group / NVIDIA VSS industry analysis) and [`docs/ENVIRONMENT_READINESS.md`](./ENVIRONMENT_READINESS.md)
- **Non-Negotiable Boundary:** Standalone client-side engineering simulator using validated synthetic fixtures; **zero** runtime or build-time coupling to `/home/helbawi/projects/neuvi-platform/`.

---

## 1. Product Purpose, Honesty Boundaries & Provenance Model

**Neuvi Investigation Studio** is an interactive, animated, deterministic engineering simulator that makes Neuvi's Investigation Agent pipeline legible, inspectable, and stress-testable for engineers, security architects, QA reviewers, and executive stakeholders.

### Core Product Invariants

1. **Unambiguous Synthetic Boundary:** A persistent, high-contrast status badge (`SYNTHETIC SIMULATION · DETERMINISTIC FIXTURES`, `>= 14 px`, WCAG AA contrast) signals that all frames, digests, latencies, and provider responses are locally simulated — never live store telemetry or real customer footage. Studio's synthetic marker is strictly independent of a simulated Case's `caseClassification` (`operational_eligible` vs. `test_footage`).
2. **Three-Tier Maturity & Provenance Model (`provenance`):** Every simulated behavior, scenario, node, edge, and numeric parameter carries both a maturity tier and explicit provenance (`"qa01_measured" | "code_verified" | "unit_test_only" | "simulation_assumption"`):
   - **`CURRENT · QA-01 VERIFIED`** — Behavior and timings directly verified in `NEUVI_QA01_FUNCTIONAL_ACCEPTANCE_REPORT.md` (with exact experimental condition cited; composite timelines combining separate QA-01 experiments are explicitly labeled *illustrative*).
   - **`CURRENT · IMPLEMENTED`** — Implemented in `neuvi-platform` source code and/or pytest suites, but not live-clip E2E verified in QA-01 (e.g., `would_suppress` / `lab_filter` verified via pytest fault injection, wired-but-disabled OpenAI/Gemini adapters whose simulated latency is marked `simulation_assumption`, and `overloaded` / `agent_disabled` / `semantic_approval_missing` fault paths).
   - **`PROPOSED · V2+`** — Opt-in roadmap capabilities not yet built in `neuvi-platform` (active bounded NVR/multi-camera evidence retrieval, POS transaction fusion, local GPU/CPU VLM tier, non-biometric behavioral Incident Memory, deterministic `case_trace`, and L1–L8 calibration).
   - **QA-01 Caveats Surfaced Directly:** The Scenario Brief panel and Presentation Chapter 8 always render the relevant QA-01 caveats (synthetic-only semantic proof, pytest-only benign suppression, sandboxed external comms, Control Center UI pending).
3. **Human-Only Authority & Honest Degraded States:** AI findings are strictly advisory, operational alerts never block on investigation, Armed Robbery cannot be suppressed or cleared by AI, and unavailable/inconclusive/degraded/empty states render as first-class UI states.

---

## 2. Layered Software Architecture

Following `.agents/skills/software-architecture/SKILL.md`, the codebase enforces strict **one-way dependencies** via per-path Biome `noRestrictedImports` rules and an AST/Vitest determinism guard so `domain/` and `simulation/` execute headlessly under pure Node/Vitest without React, DOM, or browser mocks:

```text
src/
├── domain/                       # ZERO framework, React, DOM, or I/O imports
│   ├── schemas/                  # Zod v4 schemas + TypeScript types (strictly separated contracts)
│   │   ├── provenance.ts         # MaturityTier, ProvenanceTag, MeasurementMetadata
│   │   ├── topology.ts           # Canonical NodeId, EdgeId, SwimlaneId enums (shared across engine, layout, presentation)
│   │   ├── case.ts               # Incident, ProductLane, StoreContext (operational | local_lab), CaseClassification, ReviewState
│   │   ├── evidence.ts           # Clean JPEG frame stubs, synthetic SHA-256 metadata, EXIF strip diff, manifests
│   │   ├── provider.ts           # ProviderAssessmentSchema (Assessment vs ShopliftingAssessment), provider fault taxonomy
│   │   ├── investigation.ts      # PersistedFindingSchema, PublicInvestigationResponseSchema (no sha256, open reason_code), AdminTraceSchema
│   │   ├── policy.ts             # ControlMode, DecisionOutcome, SoundHoldState
│   │   ├── events.ts             # Discriminated union of discrete-event simulation events + same-timestamp priority table
│   │   └── scenario.ts           # Versioned ScenarioManifest (isSynthetic: true, durationMs, utcEpochMs, dailyRequestCount), OperatorAction
│   ├── invariants.ts             # Guardrails (validateResponseText, _AR_UNSAFE, shadow/lab_filter admission & eligibility rules)
│   ├── capabilitiesMatrix.ts     # Single source of truth for Current vs Proposed matrix (derived from docs/RESEARCH.md §4)
│   └── fixtures/                 # 10 deterministic ScenarioManifests (S01..S10) + synthetic schematic frame cards
│
├── simulation/                   # Pure deterministic discrete-event engine (ZERO React/DOM/Math.random/Date.now/timers)
│   ├── prng.ts                   # UTF-8 FNV-1a 32-bit hash + Math.imul Mulberry32 PRNG (with golden test vectors)
│   ├── clock.ts                  # Integer-ms SimulationClock, UTC epoch tracking, deterministic priority queue
│   ├── circuitBreaker.ts         # Exact M3 circuit_admission (130s provider history across stores, 60s cooldown, 1 half-open probe)
│   ├── workerMachine.ts          # Advisory lock (1490876844), 20s per-job lease, follow_up_used, assessed_hashes, fenced transactions
│   ├── deliveryLane.ts           # Independent CaseEventBroker SSE, Web Push, Armed Robbery ladder, Lab 16s fail-open sound hold
│   ├── evidencePipeline.ts       # Rolling pre/post capture, SHA-256 verification, JPEG stripping, Proposed NVR/POS collector
│   ├── providerSimulator.ts      # Provider-specific fault tables, integer microUSD reservations, reserve_call -> transport -> finish
│   ├── reducer.ts                # Pure applyEvent(state, event) & advanceTo(run, targetMs)
│   ├── checkpoints.ts            # Prefix-keyed immutable checkpoint index with invalidation on historical action edit/fork
│   └── serializer.ts             # Canonical sorted JSON serialization + deterministic stateHash() + safe Zod import parser
│
├── state/                        # Zustand v5 stores + memoized selectors + playback & presentation drivers
│   ├── useSimulationStore.ts     # Run-level inputs, graphRevision, canonical state, Action Log + undo, isolated playbackTimeMs
│   ├── useWorkbenchStore.ts      # Selected node/edge/event, inspector tab, density, theme, reducedMotion, audioMuted, shortcutsEnabled
│   ├── usePresentationStore.ts   # Presentation active flag, chapter/beat index, sandbox fork/restore, BroadcastChannel sync
│   ├── selectors/                # Granular useShallow selectors (structural graph selectors NEVER depend on playbackTimeMs)
│   └── graphMapper.ts            # Pure structural SimulationState -> stable Node[]/Edge[] references + superset layout cache
│
└── ui/                           # React 19 + Tailwind CSS v4 + @xyflow/react + Motion
    ├── tokens/                   # Separate Dark & Light WCAG 2.2 AA token tables + contrast test fixture
    ├── primitives/               # Accessible primitives (Badge, Button, Panel, SplitPane, Tabs, ConfirmDialog, StatusPill, EmptyState)
    ├── canvas/                   # ReactFlowProvider, ErrorBoundary, memoized custom nodes & edges, isolated packet overlay
    ├── timeline/                 # Multi-lane scrubber (compressed-gap labels for >30s runs), transport, single-pointer controls
    ├── inspector/                # Overview, Evidence & SHA-256, Schema & Guardrails, Audit/Trace + separated Detector vs Advisory views
    ├── controls/                 # Scenario picker, Run Config (Mode/Store/Role), Fault Injection, Human Actions, Safe JSON Import
    ├── presentation/             # Full-stage HUD, auto-derived maturity badge, camera choreographer, BroadcastChannel notes window
    └── layout/                   # WorkbenchShell, TopCommandBar, ShortcutManager, AccessibleExecutionTable (Engineering & Presentation)
```

### Mandatory Architecture Decision Records (`docs/adr/`)

Per `.agents/skills/software-architecture/SKILL.md`, Phase 0 and Phase 1 will record four focused ADRs:
- `docs/adr/0001-stack-versions.md` — Toolchain & TypeScript peer-dependency lock decisions.
- `docs/adr/0002-deterministic-layout.md` — Fixed-swimlane superset layout coordinates & zero-jump Current/Proposed policy.
- `docs/adr/0003-action-log-branching.md` — Run-level inputs vs. historical operator-action truncation/forking & checkpoint invalidation.
- `docs/adr/0004-provenance-model.md` — Three-tier maturity badges (`QA-01 VERIFIED`, `IMPLEMENTED`, `PROPOSED`) and schema separation.

---

## 3. Deterministic Simulation Engine Design

### 3.1 PRNG, Logical Clock & Serialization Contract

1. **Cross-Runtime Seeded PRNG (`simulation/prng.ts`):**
   - Seed input `UTF-8(scenarioId + ":" + seed)` hashed with FNV-1a 32-bit unsigned (`>>> 0`) into initial `uint32` state.
   - `Mulberry32` using `Math.imul` and unsigned `>>> 0` shifts returns `[floatIn01, nextUint32]`. Published golden test vectors assert identical outputs across Node/Vitest and Chromium Playwright.
2. **Logical Integer-Millisecond Clock & Variable Scenario Duration (`simulation/clock.ts`):**
   - Scenarios define explicit `durationMs` (no fixed 30s ceiling; e.g., **S04 >= 75,000 ms** to exercise the full 60s circuit cooldown + half-open probe + recovery/re-trip).
   - Every scenario seeds an explicit logical `utcEpochMs` (e.g., `2026-12-13T18:00:00Z`) and initial `dailyRequestCount` so UTC midnight rollover (`policy.py:58-69`, `16s` midnight overlap) and OpenRouter's `12`/UTC-day cap run deterministically with zero `Date.now()`.
   - Fractional `requestAnimationFrame` delta remainder lives exclusively in the UI playback driver — never inside canonical `SimulationState`.
   - Pending events sit in a deterministic priority queue ordered by `(timestampMs ASC, categoryPriority ASC, sequenceNumber ASC, eventId ASC)` with an explicit same-timestamp priority table:
     `1: HumanAuthority / ControlMode` → `2: EvidenceFinalized` → `3: WorkerLease / DiscoverPoll` → `4: ProviderReservation / Transport / Return` → `5: FencedCommit / Publication` → `6: SoundHoldTimeout / Delivery`.
3. **Run-Level Inputs vs. Operator Action Log & Checkpoint Invalidation (`simulation/checkpoints.ts`):**
   - **Run-Level Inputs (immutable per run):** `scenarioId`, `architectureMode` (`current | proposed`), `storeContext` (`operational | local_lab`), `caseClassification` (`operational_eligible | test_footage`), `seed`, and `initialControlMode`. Switching `architectureMode` or `storeContext` starts a **new deterministic run** re-simulated cleanly to the current `t` — never producing a hybrid Current+Proposed trace.
   - **Operator Actions (timestamped log):** Live actions (fault injections, human reviews, police dispatch, "Inject Armed Robbery Now") carry immutable `actionId`, `timestampMs`, and monotonic `sequenceNumber`.
   - **Historical Edit / Rewind Fork Rule:** Inserting an action at `t_edit < lastLoggedActionTime` **truncates actions after `t_edit`** (creating an explicit branch recorded in a visible **Action Log** with one-click Undo) and **invalidates all checkpoints at `t >= t_edit`** (checkpoints are keyed by `(runInputHash, actionLogPrefixHash, timestampMs)`).
   - **Complete Checkpoint Snapshot:** Captures `timeMs`, `rngState`, `sequenceCounter`, `actionCursor`, `pendingEvents`, `workerState` (advisory lock, active job lease, `follow_up_used`, `assessed_hashes`), `cases`, `evidence`, `budgets` (integer microUSD + daily request count), `reservations`, `circuitHistory`, `soundHoldState`, and `auditLedger`.
   - **Serialization & Safe Import (`simulation/serializer.ts`):** Canonical key-sorted JSON serialization enforces `isSynthetic: true`, `schemaVersion`, max payload `<= 256 KiB`, max nesting depth `<= 12`, prototype-pollution key rejection (`__proto__`, `constructor`, `prototype`), and Zod `safeParse`. Round-trip `deserialize(serialize(state))` MUST deep-equal `state` and continue producing identical hashes.

### 3.2 Faithful State Machine for All Eight Operational Mechanisms

| Mechanism | Current Baseline Model (`architectureMode === "current"`) | Proposed V2+ Extension (`architectureMode === "proposed"`) |
| :--- | :--- | :--- |
| **1. Evidence Collection** | `Ingress` (`2.01 ms` mean, `qa01_measured`) → `Detection` (Shoplifting June `24 FPS` / Armed Robbery Sentinel V4 `12 FPS`) → `EvidenceStore` (`awaiting_post_context` → `evidence_ready` / `insufficient_evidence`). `select_frames` validates 64-hex SHA-256 (synthetic deterministic digests clearly labeled), `<=3` initial / `<=4` total, `<=1 MiB/pass` (`2 MiB` total), `750 ms` media cap, strips JPEG `APP0..APP15`/`COM`, enforces `>=2` frames spanning `>=800 ms` (SL) or `>=1` frame (AR), strips store/camera/confidence metadata before VLM egress. | Adds Connector v2 H.264 ring-buffer segment index, bounded clip keyframe extraction, POS transaction-event snapshots, and S3 Object Lock custody receipt metadata. |
| **2. Semantic Reasoning** | Four explicit assessors with separate schemas: `local/coverage-v1` (`~279 ms` ready-evidence M3 benchmark, `kind="coverage"`, no visual interpretation); `openrouter` (`meta/muse-ember-1.1:free`, `6,053 ms` SL / `4,358 ms` AR `qa01_measured`, `1` call/case, `12`/UTC-day cap, `16s` SL Lab deadline, `ShopliftingAssessment` with `scene_assessment`); `openai` (`gpt-5.4-mini-2026-03-17`) & `gemini` (`gemini-3.1-flash-lite`) (Shoplifting-only, wired but disabled in demo — latencies & `$0.02`/`$1.00` caps marked `simulation_assumption`, `<=2` calls/case, base `Assessment` with **no** `scene_assessment`). Validates `validateResponseText` + `_AR_UNSAFE`. | Adds isolated **Local VLM tier**, CV-track-grounded **Self-Critique pass** (NVIDIA VSS pattern), and deterministic **`case_trace`** explainability ledger (model/SHA-256 provenance + controlled `reason_codes`, zero hidden CoT). |
| **3. Additional Evidence Retrieval** | **Exact M3 park/resume (`worker.py:85-98, 132-141, 274-280, 341-355`):** Worker retains its session-level PostgreSQL advisory lock (`1490876844`) across polls while parking releases the individual **20s job lease**. `discover()` polls every `250 ms` and advances parked jobs when `evidence_ready`/`insufficient_evidence` is observed (or fallback deadline wake). Crucially: if collection-wait park occurred *before* any provider call, `assessed_hashes` is empty → resumed run selects up to **3 frames**; if a prior semantic assessment populated `assessed_hashes`, follow-up selects `<=1` new + `<=1` seen frame. Second insufficiency terminates `inconclusive / evidence_insufficient`. | **Active bounded collector protocol:** Agent issues Case-scoped retrieval requests (pre/post NVR frames, adjacent aisle/checkout cameras for SAI-style stitching, or POS register event) subject to strict per-case quota, expiry, and cryptographic receipt verification. |
| **4. Alert Decisions** | `CaseAuthority` commits `Incident` → `CaseEventBroker` emits `case_created` (`86.5–168.4 ms` SL / `84.3–95.6 ms` AR `qa01_measured`; browser audio scheduling `+36.4 ms` SL / `+69.3 ms` AR measured in separate disabled-agent runs). `InvestigationWorker` emits `investigation_updated` only (zero `Incident` mutation). `policy.effective_mode` resolves `shadow` / `disabled` / `lab_filter`; `decision.operational` is unconditionally `"deliver"`. Queue caps (`8`/store, `32` global) settle overflow as `unavailable / overloaded` (`code_verified`). | Adds Control Center ops control surface preview (`GET/PUT /admin/investigation/control` + trace view), multi-worker queue scaling, and advisory priority hints (never silent deletion). |
| **5. False-Positive Filtering** | **Two-stage Lab suppression & shadow model (`policy.py:31-48, 80-117`, `alertSoundContext.tsx:66-80`):** (a) Operational stores (`storeContext === "operational"`) NEVER suppress (`operational: "deliver"`, `lab_filter` unavailable/explained). (b) Shadow candidacy (`would_suppress`) requires `shoplifting` + `findings_available` + `kind === "semantic"` + `scene_assessment === "benign_supported"` + `>=2` distinct cited frames (`unit_test_only`). (c) Lab sound-hold state machine (`immediate_deliver | holding | delivered_after_eval | delivered_on_16s_timeout | suppressed`) requires `local_lab` + `shoplifting` + `lab_filter` + matching unused approval + valid provider config + remaining quota + closed circuit; if suppression does not resolve before `16,000 ms`, the browser timer **fails open and delivers sound** (late/stale verdicts cannot suppress). | Adds POS-verified benign transaction corroboration, deprioritized low-risk review lane (with immutable audit), and **L1–L8 Safe Self-Learning Calibration** preview showing bounded per-store `DecisionEngine` threshold drift & auto-revert guards. |
| **6. Provider Failures** | **Explicit transaction & transport sequence (`worker.py:373-408`, `provider.py:221-228, 334-357`):** `RESERVE_CHECK` (verify lease → deadline → eligibility → `Evidence.version` → integer microUSD/daily budgets → circuit → approval) → `COMMIT_STARTED` → `HTTP_IN_FLIGHT` → `HTTP_RETURNED` → `FENCED_COMMIT`. Zero HTTP retries; exact provider fault mapping (`429 -> provider_rate_limited`, `5xx -> provider_http_error`, network/transport `-> provider_outage`, wall timeout `-> provider_timeout`, schema/guardrail `-> provider_invalid_response`, citation mismatch `-> provider_invalid_citation`, free-route mismatch `-> provider_free_route_unverified`, pre-send revocation `-> provider_egress_denied`). Worker crash after `COMMIT_STARTED` leaves `20s` lease expiring independently of `10s`/`16s` Case deadline; reclaim/expiry settles `provider_outcome_unknown` with **zero second billable call** (including across replay/restore). Circuit breaker reconstructs provider history across stores over `130s` (`completed` clears streak; `429`, failed probe, or `>=3` failures in `60s` opens `60s` cooldown from latest reservation timestamp → `1` half-open probe). OpenRouter faults fall back to `local/coverage-v1`; OpenAI/Gemini settle `unavailable`. | Adds policy-governed pre-send secondary provider failover (strictly before `COMMIT_STARTED`, e.g., on `circuit_open`) and automatic degradation to isolated Local VLM tier with live SLO/budget gauges. |
| **7. Immediate Bypass** | Architectural critical-path bypass for all operational alerts + Armed Robbery hard protections: dedicated `JobWorkerPool("armed_robbery")` (`priority=10`, `alert` + delayed `call`) runs immediately while `InvestigationWorker` is occupied on a `6s` Shoplifting call; provisional UI/audio fires independently; paid external VLMs (OpenAI/Gemini) hard-blocked; `lab_filter` rejected (`HTTP 422`); single-frame sufficiency; `_AR_UNSAFE` guardrails block `"all-clear"`/`"scene is safe"`/`"call 911"`. | Adds configurable high-urgency policy lanes with live OPS-02 time-to-acknowledge SLO countdown while preserving Armed Robbery's absolute independence invariant. |
| **8. Human Review** | **Delayed authority enforcement & separate transactions (`worker.py:202-227, 425-434`, `robbery/response.py:264-285`):** `record_human_review` (`Role.REVIEWER`, outcomes `confirmed | false_positive | dismissed | needs_review`) locks `Incident` and writes `Review` + `AuditLog` atomically; confirming `test_footage` returns `HTTP 403`. `request_police` is a **separate manager transaction** (`Role.MANAGER`, Armed Robbery only, `confirm=True`, `>=5`-char reason). Mid-flight human review or global `disabled` updates authority immediately, while an already-in-flight HTTP request continues occupying the worker slot until completion/timeout and is then rejected at the next fenced DB transaction (`case_or_authority_changed` / `agent_disabled`), withholding late findings. | Adds explicit `Review -> (InvestigationRun, revision)` FK audit linkage, independent finding-usefulness rating feeding L1–L8 active learning, and **Non-Biometric Behavioral Incident Memory** (`pgvector` advisory-only historical trajectory card with explicit *"Advisory context only — verify current evidence"* caveat). |

### 3.3 Separated API & Persistence Contracts (`src/domain/schemas/`)

To match `neuvi-platform` faithfully without collapsing internal vs. public boundaries:
1. **`ProviderAssessmentSchema`**: `Assessment` (max 4 observations, max 4 limitations) and `ShopliftingAssessment` (OpenRouter Shoplifting only, adding `scene_assessment`).
2. **`PersistedFindingSchema`**: Internal DB record (`InvestigationFinding`) carrying `revision`, `evidenceVersion`, `assessor` JSONB (including `promptDigest`, `sceneAssessment`, `decision`), `citations` with internal `sha256`.
3. **`PublicInvestigationResponseSchema`** (`GET /incidents/{alert_id}/investigation`, `schema_version: 1`): Strictly strips internal `sha256` and `scene_assessment`/`decision`; accepts up to 6 observations/limitations and preserves unknown optional `reason_code` strings safely without throwing.
4. **`AdminTraceSchema`** (`GET /admin/investigation/traces/{store_id}`): Ops-only read view exposing `scene_assessment`, `decision` (`operational` / `lab_signal` / `shadow`), call ledger, and stale-citation (`evidence_changed`) markers with zero image bytes.

---

## 4. Verified Technology Stack

Registry versions checked via `npm view` on 2026-12-13; Context7 live documentation queries executed for `@xyflow/react` (`/xyflow/xyflow`), `zustand` (`/pmndrs/zustand`), `motion` (`/websites/motion_dev`), and `zod` (`/colinhacks/zod`). Additional library APIs (Tailwind v4, Vitest 5, Playwright 1.66) will be queried via Context7 before Phase 0 coding begins.

| Layer | Package | Verified Registry Version | Architectural Role & Notes |
| :--- | :--- | :--- | :--- |
| **UI Framework** | `react`, `react-dom` | `19.3.1` | Ref-as-prop compound components (`vercel-composition-patterns`). |
| **Language** | `typescript` | `~5.9` or `7.0.2` (ADR-0001 in Phase 0) | `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`. Pin TS `~5.9` if Vite/Vitest plugins lack TS 7 peer support. |
| **Build & Dev** | `vite`, `@vitejs/plugin-react` | `vite 8.4.2` | Loopback-only (`host: "127.0.0.1"`), static client bundle, strict CSP. |
| **Investigation Graph** | `@xyflow/react` | `13.1.0` (Context7 verified) | `ReactFlowProvider`, module-level memoized `nodeTypes` & `edgeTypes`, `panActivationKeyCode={null}`, `deleteKeyCode={null}`, `nodesDraggable={false}`. Check `fitView` v13 signature via Context7 in Phase 2. |
| **Deterministic Layout** | Fixed-swimlane superset coordinates (with optional `@dagrejs/dagre 3.1.5` within-lane verification) | `3.1.5` | Fixed canonical node dimensions + 4 swimlane Y-bands computed once over the **full ~20-node superset** so toggling Current ↔ Proposed **never jumps or shifts** existing nodes (ADR-0002). |
| **State Management** | `zustand` | `5.1.0` (Context7 verified) | `useShallow` + `subscribeWithSelector`; strict separation between `graphRevision` (structural) and `playbackTimeMs` (60fps clock). |
| **Styling & Tokens** | `tailwindcss`, `@tailwindcss/vite` | `4.3.5` | CSS-first `@theme` tokens bound to separate Dark & Light WCAG 2.2 AA custom property tables. |
| **Motion** | `motion` (`motion/react`) | `15.0.2` (Context7 verified) | `<MotionConfig reducedMotion="user">` + in-app override toggle; GPU-composited `transform`/`opacity` only; alert pulses `<= 3 Hz` (WCAG 2.3.1). |
| **Validation** | `zod` | `4.6.7` (Context7 verified) | Boundary `safeParse` for manifests, simulated VLM payloads, and safe JSON import. |
| **Icons** | `lucide-react` | `1.91.0` | Matches Neuvi `pwa/` & `robbery_app/` operational icon system. |
| **Testing** | `vitest`, `@playwright/test` | `5.1.2`, `1.66.0` | Headless Node determinism/unit tests + dual-project Playwright E2E (`reducedMotion: "reduce"` AND `no-preference`) on WSL `/usr/bin/google-chrome` with `TMPDIR=/tmp`. |
| **Lint & Format** | `@biomejs/biome` | `2.6.11` (pin exact version in Phase 0; `2.5.7` currently global) | Formatting, per-path `noRestrictedImports` layer enforcement. Determinism ban on `Math.random`/`Date.now`/`new Date`/`performance.now` enforced via dedicated TypeScript AST / Vitest guard (preserving `Math.imul` in Mulberry32). |

---

## 5. Interactive Investigation Graph & Zero-Rerender 60fps Architecture

### 5.1 Four Horizontal Swimlanes & Superset Geometry

All ~20 pipeline nodes occupy fixed canonical coordinates across four horizontal swimlanes (computed once over the full superset, integer-rounded, with versioned topology cache key; user viewport pan/zoom stays outside simulation hashes):

- **Lane 1 · Ingest & Critical Path (Immediate Bypass — Never Blocks):** `Camera/Connector` → `Detection (June 24 FPS | Sentinel V4 12 FPS)` → `CaseAuthority (PG)` → `CaseEventBroker (SSE)` → `PWA Alarm / Push / AR Response Ladder`.
- **Lane 2 · Evidence & Single-Slot Investigation Worker:** `EvidenceStore (MinIO)` ↔ `Worker Discovery + PG Advisory Lock 1490876844 (250ms poll)` → `Evidence Prep & SHA-256 Strip` ↔ `Waiting For Evidence (1x Job Lease Park)`.
- **Lane 3 · Assessment, Guardrails & Policy:** `Assessor Gate (Reserve Call + 130s Circuit Breaker + Budgets)` → `{External VLM (OpenRouter / OpenAI / Gemini), Offline Coverage (local/coverage-v1), Proposed V2+ Nodes (Active NVR/POS Collector, Local VLM, Incident Memory, case_trace)}` → `Schema + Guardrails (_AR_UNSAFE) + Policy (shadow / lab_filter / disabled)`.
- **Lane 4 · Human Authority & Immutable Audit:** `Human Reviewer / Manager` → `Review & Police Authority (Separate Atomic PG Tx)` → `Immutable Ledger (InvestigationRun + Finding + Review + AuditLog)`.

### 5.2 Strict Isolation of 60fps Playback Ticks from React Flow Re-Renders

To prevent React Flow jank during playback:
1. **`graphRevision` vs. `playbackTimeMs` Split:** `graphMapper` runs **only** when `graphRevision` increments (discrete state transitions — typically 8–25 times per scenario), reusing identical object references for every unchanged `Node`, `Edge`, and `node.data`.
2. **Memoized Custom Nodes & Edges:** Both `nodeTypes` and `edgeTypes` are declared at module scope and wrapped in `React.memo`. Unrelated nodes, inspector panels, and toolbars NEVER subscribe to `playbackTimeMs`.
3. **Isolated Packet & Clock Leaves:** Only active `<EdgePacketMarker>` SVG leaves and `<ElapsedClock>` / `<DeadlineBar>` components subscribe to `playbackTimeMs`. Zero-duration events render as crisp, brief milestone badges (`<= 240 ms` fade or static badge in Reduced Motion).
4. **Enforceable Render Test:** Automated unit/integration test asserts **0 re-renders** on unrelated nodes, toolbar, and inspector during a clock-only interval containing no discrete events.

---

## 6. Enterprise UI/UX, WCAG 2.2 AA Token System & Accessibility

### 6.1 Separate WCAG 2.2 AA Token Tables & Decoupled Lane vs. Status Hues

To prevent status/lane color collisions and ensure `>= 4.5:1` text contrast and `>= 3:1` UI border contrast in both Obsidian Dark and Editorial Light (projector) themes, **lane identity** uses structural geometric pills (`SL` / `AR` + distinct hue family) completely separate from **operational status colors**:

| Semantic Token | Obsidian Dark (`#0c1426` panel) | Editorial Light (`#ffffff` / `#edf1f7` panel) | Contrast Floor |
| :--- | :--- | :--- | :--- |
| `--surface-canvas` / `--surface-panel` | `#060b16` / `#0c1426` | `#edf1f7` / `#ffffff` | — |
| `--text-primary` / `--text-secondary` | `#edf2f9` / `#a3b4cf` | `#0f172a` / `#475569` | `>= 7:1` / `>= 4.5:1` |
| `--status-verified` (Deliver / OK) | `#34d399` | `#047857` | `>= 4.84:1` (both themes) |
| `--status-info` (Advisory / Running) | `#38bdf8` | `#0369a1` | `>= 5.23:1` (both themes) |
| `--status-warning` (Waiting / Shadow) | `#fbbf24` | `#92400e` | `>= 6.20:1` (both themes) |
| `--status-critical` (Fault / Blocked / 422) | `#f87171` | `#b91c1c` | `>= 5.71:1` (both themes) |
| `--status-neutral` (Disabled / Idle) | `#94a3b8` | `#475569` | `>= 6.68:1` (both themes) |
| `--lane-shoplifting` (`SL` Cobalt/Indigo) | `#818cf8` | `#4338ca` | `>= 6.16:1` (decoupled from `info`) |
| `--lane-armed-robbery` (`AR` Crimson-Rose) | `#fb7185` | `#be123c` | `>= 5.54:1` (decoupled from `warning`/`verified`) |
| `--maturity-proposed` (`PROPOSED · V2+`) | `#c084fc` (full-contrast dashed border + subtle hatch) | `#6d28d9` (full-contrast dashed border + subtle hatch) | `>= 6.27:1` (never low-contrast ghosting) |

- **Automated Contrast Test in Phase 0:** A Vitest utility computes WCAG relative luminance contrast ratios for every foreground/surface and border/surface token pair in both themes and fails CI if any text pair is `< 4.5:1` or UI border pair is `< 3.0:1`.
- **Self-Hosted Typography:** Bundle **DM Sans** and **Space Mono** locally via `@fontsource/dm-sans` and `@fontsource/space-mono` (installed in Phase 0) so the app makes **zero** external font network requests while maintaining identical layout metrics.

### 6.2 Split-Pane Workbench & First-Class Edge States

- **Layout:** Top Command Bar (`48px`), collapsible Left Scenario & Controls Rail (`288px`), fluid `@xyflow/react` Canvas (wrapped in a React `ErrorBoundary` with safe reset fallback), collapsible Right Tabbed Inspector (`368px` — `Overview`, `Evidence & SHA-256`, `Schema & Guardrails` structurally separating **Detector Signal** from **Advisory AI**, `Audit & Trace`), and resizable Bottom Synchronized Timeline Strip (`152px`, supporting compressed-gap markers for `> 30s` scenarios like S04).
- **Explicit Empty, Loading & Error States:** Zero-frame evidence view (`EmptyState` with integrity explanation), canvas error boundary fallback, invalid JSON import error banner, and HTTP `403` / `422` inline refusal feedback cards.
- **Audio & Flashing Safety:** Simulated Web Audio alarm cues are **muted by default** with an explicit topbar mute/unmute toggle (WCAG 1.4.2). All alert pulses are capped at `<= 2 Hz` (strictly below WCAG 2.3.1's `3 Hz` threshold).

### 6.3 Keyboard Safety, WCAG 2.2 AA & Accessible Execution Table

- **Safe Shortcut Manager (owned in Phase 2):** Single-key shortcuts (`Space`, `←`/`→`, `[`/`]`, `F`, `P`, `N`, `E`, `T`, `PageUp`/`PageDown`) are **strictly ignored** whenever focus is inside `<input>`, `<textarea>`, `<select>`, `[contenteditable]`, or `[role="dialog"]`, and can be disabled or remapped in Workbench Settings (WCAG 2.1.4).
- **Deterministic `Escape` Stack:** `Escape` closes the topmost layer only in strict order: `1. Modal Dialog` → `2. Inspector/Controls Drawer` → `3. Presentation Mode`.
- **WCAG 2.2 Targets & Pointer Alternatives:** All timeline markers and toolbar buttons are `>= 24×24 px` (WCAG 2.5.8); scrubber, split-pane resize, and canvas pan/zoom have single-pointer button/stepper alternatives (WCAG 2.5.7); floating HUD and narration cards reserve non-overlapping safe zones so keyboard focus is never obscured (WCAG 2.4.11); ARIA live regions announce **discrete milestones only** (`aria-live="polite"`, `assertive` reserved exclusively for Armed Robbery provisional alarm, silenced while scrubbing); canvas nodes are keyboard-focusable with descriptive `aria-label`s; **Accessible Execution Table (`T`)** operates in **both** Engineering and Presentation modes; reflow verified at `1920×1080`, `1440×900`, `1280×800`, `1280×720`, and `1024×768` + 200% text resize (WCAG 1.4.4 / 1.4.10).

---

## 7. Interactive Scenarios Catalog & Complete Live Controls

All 10 scenarios carry `isSynthetic: true`, deterministic seeds, synthetic schematic SVG frame cards (abstract aisle/counter geometry with deterministic synthetic SHA-256 & EXIF-strip metadata explicitly labeled *Synthetic Digest*), and explicit `provenance` metadata on every timing:

| ID | Scenario Title | Primary Badge | Store / Case Context | Mechanisms & Key Verification Beats |
| :--- | :--- | :--- | :--- | :--- |
| **S01** | **Shoplifting End-to-End Semantic Investigation** | `CURRENT · QA-01 VERIFIED` *(composite timeline illustrative)* | Toggleable: `local_lab` (`test_footage` → permits `false_positive`, `403` on confirm) OR `operational` (`operational_eligible` → permits `confirmed`) | June 24 FPS → Case (`110.5 ms`) → `discover()` poll → `awaiting_post_context` → **1x job-lease park** (retains PG advisory lock; `assessed_hashes` empty) → wakes via 250ms poll after MinIO finalizes (`~5.7s`) → selects **3 frames** (`F1 -8760ms`, `F2 0ms`, `F3 +5000ms`), strips EXIF → `$0` OpenRouter (`6,053 ms`, `16s` Lab budget) → 4 cited non-accusatory observations (`investigation_updated`) → human review (`Review` + `AuditLog`). |
| **S02** | **False-Positive Filtering: Shadow vs. Lab Filter (`benign_supported`)** | `CURRENT · IMPLEMENTED` *(pytest-verified; no live benign clip in QA-01)* | `local_lab` vs. `operational` toggle | Benign shopper returns item. OpenRouter emits `scene_assessment: "benign_supported"` citing `F1` + `F3` (`>=2` distinct frames). Demonstrates: (1) `operational` store keeps `operational: deliver` + `shadow: would_suppress`, (2) `local_lab` + `lab_filter` holds sound only when all admission gates pass and emits `lab_signal_suppressed` if resolved `< 16,000 ms`, (3) **16s timeout fail-open** delivers sound (`delivered_on_16s_timeout`), and (4) negative cases (`uncertain`, `1` frame, `coverage`) never suppress. |
| **S03** | **Armed Robbery Immediate Bypass Under Shoplifting Worker Load** | `CURRENT · QA-01 VERIFIED` | `operational` (`operational_eligible`) | Single-slot `InvestigationWorker` is occupied on a `6s` Shoplifting VLM call. Sentinel V4 (`12 FPS`) detects weapon on Counter Cam 2 → Case admits (`92.9 ms`), provisional alarm fires, dedicated `JobWorkerPool("armed_robbery")` immediately enqueues `alert` + delayed `call` ladder (`priority=10`) with zero blocking. Paid external VLMs hard-blocked; `lab_filter` returns `HTTP 422`; `Role.MANAGER` executes separate `request_police` transaction (`confirm=True` + `>=5`-char reason). |
| **S04** | **Provider Failure Cascade, Crash Fencing & 60s Circuit Breaker** | `CURRENT · IMPLEMENTED` *(75,000 ms duration w/ compressed timeline gaps)* | `local_lab` & `operational` | Multi-case `75s` timeline demonstrating: `5xx -> provider_http_error`, network `-> provider_outage`, `8s` timeout stream cancel, `429` or `3` failures in `60s` tripping `circuit_open` for `60s` (from latest reservation timestamp) → `1` half-open probe (toggle pass vs. fail-reopen), worker crash after `reserve_call()` `COMMIT_STARTED` (`20s` lease vs. `10s`/`16s` deadline → `provider_outcome_unknown`, **zero second billable call**), and asymmetric fallback (OpenRouter → `local/coverage-v1`, OpenAI/Gemini → `unavailable`). |
| **S05** | **Human Review Preemption, Delayed Enforcement & Test-Footage `403`** | `CURRENT · QA-01 VERIFIED` | `operational` (`operational_eligible`) & `local_lab` (`test_footage`) | Reviewer clicks **False Positive** or **Dismiss** at `t = 3.2s` while OpenRouter HTTP call is in flight. Authority updates immediately (`Review` + `AuditLog`), in-flight HTTP call finishes occupying the worker slot, and `complete_in_transaction` rejects publication (`unavailable / case_or_authority_changed`), withholding late AI output. Switching to `test_footage` and clicking **Confirm** demonstrates the `HTTP 403` operational-confirmation refusal. |
| **S06** | **Evidence Integrity Failure, Tampered SHA-256 & Abstention** | `CURRENT · IMPLEMENTED` | `local_lab` | Frame `F2` fails 64-hex SHA-256 check (skipped); remaining single frame violates Shoplifting's `>=2 frames / >=800ms` span → parks once → still insufficient → settles `inconclusive / evidence_insufficient`. Toggles demonstrate mid-run `evidence_changed`, `_AR_UNSAFE` `"all-clear"` guardrail rejection (`provider_invalid_response`), and unknown citation rejection (`provider_invalid_citation`). |
| **S07** | **Offline Deterministic Coverage Mode (`local/coverage-v1`)** | `CURRENT · QA-01 VERIFIED` *(M3 ready-evidence 279 ms p50)* | `operational` | External providers disabled (`semantic_approval_missing` or production Armed Robbery). Worker verifies hashes & temporal span in `~279 ms`, publishes `kind="coverage"` with explicit limitation *"Deterministic evidence check. No semantic visual assessment."* |
| **S08** | **Queue Backpressure (`8`/Store, `32` Global) & Global Kill Switch** | `CURRENT · IMPLEMENTED` *(code-verified `worker.py:166-188`)* | `operational` | Burst of `>8` Cases/store settles excess runs as `unavailable / overloaded` while fast-path Case creation & SSE stay `~100 ms`. Toggling global `disabled` records an `AuditLog` entry and resolves queued runs as `unavailable / agent_disabled` when processed (withholding findings from any authorized in-flight call). |
| **S09** | **Proposed V2+: Active NVR Retrieval, Multi-Camera Stitching & POS Fusion** | `PROPOSED · V2+` | `operational` (`architectureMode: proposed`) | Inspired by SAI Group, Solink, and NVIDIA VSS: occluded aisle frame returns `uncertain`; agent issues bounded Case-scoped collector request for adjacent checkout camera + POS transaction snapshot (quota + cryptographic receipt), runs CV-grounded self-critique, and routes to a low-risk review lane with full deterministic `case_trace`. |
| **S10** | **Proposed V2+: Non-Biometric Incident Memory & L1–L8 Calibration** | `PROPOSED · V2+` | `operational` (`architectureMode: proposed`) | Demonstrates non-biometric 128d behavioral-trajectory retrieval (`pgvector` advisory card: *"7 of last 8 similar trajectory patterns at Cam 4 were dismissed by reviewers — advisory context only, verify current evidence"*), `Review -> (InvestigationRun, revision)` FK audit link, local GPU VLM fallback tier, and bounded per-store L3 calibration with frozen-regression gate & auto-revert. |

### Complete Live Controls Matrix (100% Engine-to-UI Parity)
- **Run Configuration (triggers clean re-run to `t`):** `architectureMode` (`current | proposed`), `storeContext` (`operational | local_lab`), `caseClassification` (`operational_eligible | test_footage`), `policyMode` (`shadow | lab_filter` [blocked on operational/AR with explicit explanation] `| disabled`), `providerProfile` (`openrouter | openai | gemini | local/coverage-v1 | proposed-local-vlm`), `reviewerRole` (`REVIEWER | MANAGER`), `evidenceArrivalTiming` (`normal | delayed_within_budget | late_past_deadline | never_arrives`), `sceneAssessmentOverride` (`suspicious | uncertain | insufficient | benign_supported`).
- **Live Fault Injection & Events (logged as `OperatorAction`):** `HTTP 5xx (provider_http_error)`, `Network/Transport Outage (provider_outage)`, `HTTP 429 (Trip Circuit)`, `Wall Timeout (8s/3s)`, `3 Consecutive Failures`, `Fail Half-Open Probe`, `Worker Crash After Reserve`, `Late Return Past Deadline`, `Invalid Citation`, `Free Route Unverified`, `Budget / Daily Cap Exhausted`, `Tamper Frame SHA-256`, `Guardrail Violation (_AR_UNSAFE)`, `Mutate Evidence Mid-Run`, and **`Inject Armed Robbery Detection Now`** (can be fired inside any Shoplifting scenario to prove real-time bypass live!).
- **Live Human Authority Actions:** `Confirm Incident` (shows `403` on `test_footage`), `Mark False Positive`, `Dismiss`, `Return to Needs Review`, and `Request Police Dispatch` (Armed Robbery only; `Role.MANAGER` required — `403` if `REVIEWER`; confirmation modal enforcing `confirm=True` and `>=5`-char reason).

---

## 8. Presentation Mode Architecture

- **One-Key Toggle (`P`) + Projector Ergonomics:** Collapses sidebars cleanly into a full-bleed stage (moving keyboard focus cleanly to the Presentation HUD), retains a `>= 14 px` AA-contrast `SYNTHETIC SIMULATION` pill + visible chapter/time progress bar, enforces projector-scale narration typography (`>= 16 px` body, `>= 22 px` titles), supports clicker keys (`PageUp`/`PageDown`, `←`/`→`), and allows pausing auto-advance (WCAG 2.2.2) plus toggling the Accessible Execution Table (`T`).
- **Detached Presenter Notes Window (Same-Origin `BroadcastChannel`):** Clicking **"Open Presenter Notes Window"** opens a synchronized secondary window for speaker notes and upcoming-beat previews so mirrored projectors never expose private notes to the audience.
- **8-Chapter Guided Deck:** Covers (1) Real-Time Safety Paradox / Immediate Bypass, (2) Protected Dual Detection & Fast Ingest, (3) Evidence-First Collection & Zero-Leak Sanitization, (4) Single-Slot Worker & Bounded 1x Park/Resume, (5) Semantic Reasoning, Guardrails & Shadow/Lab Suppression, (6) Provider Failure Resilience & Circuit Breaker, (7) Human-Only Authority & Delayed Preemption, and (8) Current M3/QA-01 vs. Proposed V2+ (explicitly surfacing QA-01 caveats).
- **Auto-Derived Maturity Badges & Clean Sandbox Handoff:** Each beat's maturity badge is **computed directly** from the focused nodes/scenario provenance (never hand-typed drift). Pressing **`E`** forks a clean Engineering sandbox at the exact beat timestamp for live Q&A; returning to Presentation Mode restores the canonical beat state and action log with zero leaked edits.

---

## 9. Verification Targets & Security Guardrails (Pre-Implementation Gates)

All gates below are **mandatory acceptance targets** to be verified during implementation (Phases 0–5):

- **Determinism & Scrub Equivalence Gate:** Vitest suite proves identical `stateHash()` across double-runs of `S01..S10`, checkpoint scrub equivalence *with* injected faults and historical action insertions, serialization round-trip continuation, and Playwright golden-hash parity between Node and Chromium.
- **Performance & Render Isolation Gate:** Unit test proves 0 unrelated node/inspector/toolbar re-renders on clock-only ticks; Chrome DevTools MCP trace verifies zero long tasks `> 50 ms`, React commit times `< 8 ms` during playback/scrubbing, and zero forced-reflow thrashing.
- **Security & Isolation Gate:** Strict Content Security Policy (`default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self'`) in `index.html`; `npm ci` + `npm audit --audit-level=high`; zero external runtime network requests; safe Zod manifest import (`<= 256 KiB`, depth cap, `__proto__` rejection); zero `dangerouslySetInnerHTML`; loopback `127.0.0.1` binding only; `/home/helbawi/projects/neuvi-platform/` verified untouched.
- **Accessibility Gate (WCAG 2.2 AA):** Automated Phase 0 token contrast test + Playwright E2E across BOTH `reducedMotion: "reduce"` and `no-preference` projects + Chrome DevTools MCP `a11y-debugging` audit across viewports (`1920×1080`, `1440×900`, `1280×800`, `1280×720`, `1024×768`) and 200% zoom.
