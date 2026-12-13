# Research Brief — Neuvi Investigation Agent, QA-01 Baseline & Industry Video Intelligence Architectures

- **Project:** Neuvi Investigation Agent (`/home/helbawi/projects/neuvi-investigation-studio/`)
- **Read-Only Reference Repository:** `/home/helbawi/projects/neuvi-platform/` (inspected strictly read-only; zero files, services, credentials, or assets modified)
- **Date:** 2026-12-13
- **Purpose:** Ground the engineering simulator design in Neuvi's actual M3/M3D/QA-01 codebase and reports, benchmark against SAI Group and leading enterprise video intelligence architectures, and draw an unambiguous boundary between **Current Implemented Architecture** and **Proposed Advanced Capabilities**.

---

## 1. Executive Summary

Neuvi's current Investigation Agent (M3 / M3D / INT-01 / QA-01) is **not** a generic autonomous LLM agent. It is a tightly bounded, fail-closed, **strictly advisory** background investigation lane built around PostgreSQL advisory locks, cryptographic frame provenance, metadata stripping, deadline-fenced writes, and non-accusatory output guardrails. Critically, **real-time alert admission, SSE delivery, push notifications, and the Armed Robbery response ladder execute completely independently of investigation**.

Benchmarking against **SAI Group (*Store-wide Active Intelligence*)**, **NVIDIA AI Blueprint for Video Search & Summarization (VSS)**, and retail loss-prevention peers (**Veesion**, **Verkada**, **Solink**, **Scylla**) shows two clear conclusions:

1. **Where Neuvi's Current Architecture Leads:** Operational safety, fail-closed tenant/product isolation, zero-mutation advisory boundaries, cryptographic SHA-256 citation verification, zero-retry billable call fencing, and Armed Robbery critical-path independence.
2. **Where Proposed Advanced Capabilities Close the Industry Gap:** Active on-demand evidence retrieval (NVR/ring-buffer/multi-camera), cross-camera episode stitching, POS/transaction correlation, non-biometric behavioral Incident Memory (`pgvector`), deterministic `case_trace` explainability, local VLM serving, bounded per-store calibration (L1–L8 self-learning ladder), and a dedicated Administration Center investigation console.

Neuvi Investigation Agent will make **both** layers explorable in a single deterministic engineering simulator — always labeling **Current (M3/QA-01)** vs. **Proposed (V2+)** unmistakably.

---

## 2. Actual Neuvi Investigation Agent Implementation (`neuvi-platform`)

### 2.1 Primary Codebase & Report References Audited

| Artifact (Read-Only in `/home/helbawi/projects/neuvi-platform/`) | Role in System |
| :--- | :--- |
| `backend-pwa-controlcenter/backend/app/investigation/service.py` | Eligibility checks, bounded JPEG frame selection, SHA-256 verification, case budgets, citation freshness |
| `backend-pwa-controlcenter/backend/app/investigation/worker.py` | Single-slot `InvestigationWorker` (PG advisory lock `1490876844`), discovery, park/resume, circuit breaker, fenced writes |
| `backend-pwa-controlcenter/backend/app/investigation/provider.py` | OpenRouter/OpenAI/Gemini/local-coverage adapters, JPEG metadata stripping, strict Pydantic schemas, guardrails |
| `backend-pwa-controlcenter/backend/app/investigation/policy.py` | Control modes (`shadow`/`disabled`/`lab_filter`), audit log resolution, shadow suppression & Lab SSE rewriting |
| `backend-pwa-controlcenter/backend/app/investigation/lab_approval.py` | Expiring (120s TTL) single-use revocable staff grant binding OpenRouter requests to exact frame digests |
| `backend-pwa-controlcenter/backend/app/schemas/investigation.py` | Shared read-only API contract (`GET /incidents/{alert_id}/investigation`, `schema_version: 1`) |
| `backend-pwa-controlcenter/backend/app/runtime/runtime_service.py` & `robbery_ingest.py` | Independent Case admission, `CaseEventBroker`, Armed Robbery ingest |
| `backend-pwa-controlcenter/backend/app/robbery/response.py` & `alerts/push.py` | Independent Armed Robbery response ladder & Web Push gating |
| `backend-pwa-controlcenter/backend/app/db/case_authority.py` & `review_state.py` | Human-only final decisions, atomic `Review` + `AuditLog` writes |
| `backend-pwa-controlcenter/backend/app/api/admin_routes.py` | Ops-only `GET/PUT /admin/investigation/control` & `GET /admin/investigation/traces/{store_id}` |
| `backend-pwa-controlcenter/pwa/components/InvestigationsScreen.tsx` & `EvidenceDetailScreen.tsx` | Shoplifting PWA advisory investigation views |
| `backend-pwa-controlcenter/robbery_app/src/lib/investigation.ts` & `InvestigationFindingsCard.tsx` | Armed Robbery PWA defense-in-depth parser & separated Detector vs. Advisory UI |
| `docs/architecture/NEUVI_INVESTIGATION_AGENT_ARCHITECTURE.md` & `NEUVI_INVESTIGATION_AGENT_V1_PLAN.md` | Canonical M3/QA-01 architecture & V1 design plan |
| `docs/release/NEUVI_QA01_FUNCTIONAL_ACCEPTANCE_REPORT.md` | Latest QA-01 functional acceptance report (from INT-01 `3439aa1`) |
| `docs/release/NEUVI_M3D_SEMANTIC_INVESTIGATION_REPORT.md`, `NEUVI_M3_INVESTIGATION_IMPLEMENTATION_REPORT.md`, `NEUVI_M3_INVESTIGATION_READINESS_AUDIT.md` | M3 / M3D semantic acceptance, implementation, and readiness records |
| `docs/NEUVI_PRODUCTION_ARCHITECTURE_AND_AI_ROADMAP.md` & `ROADMAP.md` | Multi-milestone platform & AI programme roadmap (L1–L8, Incident Memory, `case_trace`) |

### 2.2 End-to-End Execution Path (As Implemented)

```text
Store Connector / Lab Replay
  │  POST /connectors/{c}/cameras/{cam}/stream (memory ingest ~2.01ms mean)
  ▼
Protected Dual Detection Lanes
  ├── Shoplifting Lane (June YOLO26 + ByteTrack + MobileNetV2 + PCA + 60f BiLSTM, 24 FPS)
  │     └── DecisionEngine (14/15 votes, EMA >= 0.93, 90s cooldown) -> Case in PostgreSQL
  │         └── Rolling pre/post evidence (5s post-context, 10s ceiling) -> MinIO
  └── Armed Robbery Lane (Sentinel V4 weapon:gun_knife_v4_ft, 12 FPS, max 2 cams/store)
        └── Full + tiled detection -> clean trigger + <=4 pre + <=3 post (~0.8s, 6s deadline)
            -> Durable outbox -> robbery_ingest.py -> Provisional Case in PostgreSQL

                    ┌──────────────────────────────────────────────┐
                    │   IMMEDIATE OPERATIONAL DELIVERY (BYPASS)    │
                    │  PostgreSQL Case -> CaseEventBroker -> SSE   │
                    │  -> PWA Banner/Audio, Push, AR Ladder        │
                    │  (ZERO dependency on InvestigationWorker)    │
                    └──────────────────────────────────────────────┘
                                           │
                                           │ (Async DB poll every 250ms)
                                           ▼
                    ┌──────────────────────────────────────────────┐
                    │  SINGLE-SLOT INVESTIGATION WORKER (M3/M3D)   │
                    │  PG Advisory Lock 1490876844, 20s lease      │
                    │  1. Discover eligible unreviewed Cases       │
                    │  2. Select & SHA-256 verify clean JPEGs      │
                    │  3. Park once if awaiting_post_context       │
                    │  4. Fence lease + reserve call + assess      │
                    │     (OpenRouter / OpenAI / Gemini / Coverage)│
                    │  5. Validate schema + guardrails + policy    │
                    │  6. Fenced write -> InvestigationFinding     │
                    │  7. Emit investigation_updated wakeup only   │
                    └──────────────────────────────────────────────┘
```

### 2.3 Detailed Mechanics Across the Eight Core Operations

#### 1. Evidence Collection
- **Stills only (`service.py:select_frames`):** Reads only `keyframe.jpg` and `context-NN.jpg` (`image/jpeg`) owned by the Case from `Evidence.object_store_metadata["media"]` via bounded range reads (`0 < byte_size <= 2 MiB`). Video clips (`clip_path`, `annotated_clip_path`) and annotated keyframes are **never** sent to the agent.
- **Cryptographic integrity & sanitization:** Verifies 64-hex SHA-256 against the manifest, JPEG SOI/EOI markers, and bounded decode (`decode_bounded_jpeg`). Before external VLM egress, `provider.py:_strip_image_metadata` validates dimensions (`<= 4096` side, `<= 4096x2160` area), strips all `APP0..APP15` (`EXIF/ICC/XMP`) and `COM` segments, and truncates trailing bytes past EOI.
- **Zero store/detector metadata leakage:** External VLMs receive only numbered frame labels (`F1..F4`), clamped relative `offset_ms`, and sanitized JPEG bytes — never store IDs, camera names, predicted class, confidence scores, or track IDs.
- **Sufficiency & budgets:**
  - Armed Robbery: `>= 1` verified frame.
  - Shoplifting: `>= 2` verified frames spanning `>= 800 ms` (`800_000_000 ns`).
  - Pass limits: `limit=3` frames initially (`limit=1` new + `limit=1` seen on follow-up), `1 MiB/pass`, `MAX_IMAGES=4`, `MAX_INPUT_BYTES=2 MiB`, `MAX_RESPONSE_BYTES=64 KiB`, `750 ms` media-prep cutoff, `500 ms` final write reserve.
  - Case deadline: `10s` default from `Incident.created_at`; extended to `16s` exclusively for `shoplifting + openrouter + local-lab-*` to accommodate the mandatory 5s post-context window (~`5.7s` observed including MinIO finalization in QA-01).
  - **Worker/DB concurrency & backpressure (`worker.py:85-98, 166-188`):** Single-slot PostgreSQL session advisory lock (`1490876844`, retained across worker polls), `250 ms` idle poll, `20s` per-job lease, `250 ms` DB lock timeout / `500 ms` statement timeout, max `8` active runs/store and `32` global (overflow immediately settles `unavailable / overloaded`).
  - **Explicit status & reason vocabulary:** Shared API `schemas/investigation.py` exposes an optional string `reason_code` (preserving unknown codes safely) alongside 7 statuses (`not_scheduled`, `queued`, `running`, `waiting_for_evidence`, `findings_available`, `inconclusive`, `unavailable`); `InvestigationsScreen.tsx:41-66` maps 24 UI `REASON_COPY` codes including `agent_disabled`, `overloaded`, `semantic_approval_missing`, `evidence_insufficient`, `additional_stored_evidence`, `case_or_authority_changed`, `evidence_changed`, and `provider_*` faults.

#### 2. Semantic Reasoning
- **Four assessor backends (`provider.py`):**
  1. `local/coverage-v1` (`kind="coverage"`): Offline deterministic integrity & temporal-span check; explicitly reports `"No semantic visual assessment."`
  2. `openrouter` (`meta/muse-ember-1.1:free` on Meta endpoint, `kind="semantic"`): Local-only (`NEUVI_ENV="local"`), `approved_non_sensitive`, `0600` key file, `max_price={0,0,0,0}`, `allow_fallbacks=False`, per-frame SHA-256 or single-use 120s Lab approval grant, max `1` call/case, `12` requests/UTC day across DB, post-call verification of `cost == 0` and `is_byok is False`. Supports both Shoplifting and Armed Robbery in local Lab.
  3. `openai` (`gpt-5.4-mini-2026-03-17`, `kind="semantic"`) and `gemini` (`gemini-3.1-flash-lite`, `kind="semantic"`): Wired for **Shoplifting only** (hard-blocked on Armed Robbery), disabled in canonical demo, gated by explicit store allowlist + opt-in + configurable integer microUSD case/daily spend caps (`$0.02`/Case, `$1.00`/store/day are proposed benchmark configuration assumptions from `NEUVI_INVESTIGATION_AGENT_V1_PLAN.md`, not QA-01 measured values), up to 2 calls/case. Base `Assessment` schema only (no `scene_assessment` field).
- **Strict non-accusatory schema (`Assessment` / `ShopliftingAssessment`):**
  - Unlike legacy Phase 6.5 (`vlm/contracts.py` which emitted `verdict`, numeric `confidence`, and `GateDecision`), M3 intentionally removes numeric confidence and guilty verdicts from customer-facing responses (`schemas/investigation.py`).
  - Emits `outcome ∈ {findings_available, inconclusive}`, `observations[]` (max 4, `<=240` chars, 1–4 valid frame citations each), and `limitations[]` (max 4). OpenRouter Shoplifting adds `scene_assessment ∈ {suspicious, uncertain, insufficient, benign_supported}` (stored in `assessor` JSONB, visible only in admin traces).
  - Guardrails (`validate_response_text` + `_AR_UNSAFE`) reject URLs, HTML tags, secrets, biometric/identity claims, theft accusations, emergency-dispatch directives (`911`/`112`/`999`), and Armed Robbery safety clearances (`"all-clear"`, `"scene is safe"`).

#### 3. Additional Evidence Retrieval
- **Implemented:** Strictly a **single bounded park/resume re-read** (`follow_up_used`, `status="waiting_for_evidence"`, `reason_code="additional_stored_evidence"`). When `Evidence.collection_state == "awaiting_post_context"` (or first pass is insufficient), the worker parks the `Job` without consuming a retry — releasing the individual **job lease** while retaining its session-level PostgreSQL advisory lock (`worker.py:85-98, 341-355, 410-420`). On subsequent `250 ms` polling cycles, `worker.discover()` (`worker.py:132-141`) advances parked jobs once it observes `evidence_ready` or `insufficient_evidence` (or fallback deadline wake). Crucially, if the park occurred during collection wait *before* any provider call, `assessed_hashes` remains empty so resumed execution selects up to **3 frames** (`worker.py:274-280`); the `<=1` new + `<=1` previously seen frame cap applies only when a prior semantic assessment populated `assessed_hashes`. Second insufficiency settles `inconclusive / evidence_insufficient`.
- **Not Implemented:** No active tool-calling loop, no camera/NVR pull requests, no clip decoding, no cross-camera retrieval, and OpenRouter is strictly limited to 1 call/case.

#### 4. Alert Decisions
- **Zero mutation & decoupled delivery:** `RuntimeService.create_alert_record` publishes `case_created` immediately to `CaseEventBroker`, Web Push (`alerts/push.py`), and Armed Robbery escalation (`robbery/response.py`). `InvestigationWorker` completion publishes only `investigation_updated` (view refresh) and never modifies `Incident`.
- **Policy modes (`policy.py`):** Global/store modes `{disabled, shadow, lab_filter}` stored in append-only `AuditLog`. Operational stores unconditionally evaluate `decision.operational = "deliver"`. Only isolated `local-lab-*` Shoplifting stores in `lab_filter` mode rewrite SSE `notification_reason` (`lab_case_admitted` -> `lab_signal_suppressed` / `lab_signal_delivered`) — and only when sound-hold admission gates pass (`policy.py:80-117`, `lab_approval.py:60-95`: matching unused approval grant, eligible demo Case, valid provider config, remaining OpenRouter quota, and available circuit). In the browser (`alertSoundContext.tsx:66-80`), a `16,000 ms` hold timer **fails open and delivers sound** if suppression does not resolve cleanly before timeout (stale/late verdicts cannot suppress an already-timed-out sound).

#### 5. False-Positive Filtering
- **Operational auto-suppression is permanently disabled (shadow-only).**
- Suppression candidacy (`shadow: "would_suppress"`) requires **all** of: `product == "shoplifting"`, `status == "findings_available"`, `assessor.kind == "semantic"`, `scene_assessment == "benign_supported"` (currently emitted only by OpenRouter `ShopliftingAssessment`), and `>= 2` distinct cited frames across observations.
- Prompts enforce conservatism: a merely plausible benign story must return `uncertain`, never `benign_supported`.

#### 6. Provider Failures
- **Fail-closed transport (`provider.py:221-228, 334-357`):** `httpx.AsyncClient(follow_redirects=False, trust_env=False)`, **zero HTTP retries**, strict wall-clock stream cancellation (`8s` OpenRouter; `3s`/`2s` OpenAI & Gemini), sanitized provider-specific error taxonomy (`429 -> provider_rate_limited`, `5xx -> provider_http_error`, network/transport `httpx.HTTPError -> provider_outage`, `401/403 -> provider_auth_denied`, `3xx`/other `4xx -> provider_request_denied`, wall timeout `-> provider_timeout`, schema/guardrail/size/encoding failure `-> provider_invalid_response`, non-`stop` finish `-> provider_incomplete_response`, unknown/duplicate citation `-> provider_invalid_citation`, OpenRouter free-route receipt mismatch `-> provider_free_route_unverified`, revoked pre-send gate `-> provider_egress_denied`).
- **Crash-safe call reservation & deadline fencing (`worker.py:373-408`, `jobs/queue.py:201-226`, `service.py:176-181`):** `reserve_call()` atomically verifies lease validity, deadline (`clock_timestamp() < deadline_at`), Case eligibility, `Evidence.version`, budgets, circuit admission, and approval before committing `{"state": "started"}` to `run.calls`. If a worker crashes mid-call, the `20s` job lease may outlive the `10s`/`16s` Case deadline (so reclaim is not instantaneous); on reclaim/expiry, seeing `"started"` settles `unavailable / provider_outcome_unknown` — never double-billing. Late responses past `deadline_at` are discarded; mid-run evidence mutations settle `inconclusive / evidence_changed`.
- **Circuit breaker (`worker.py:47-64, 395-407:circuit_admission`):** Reconstructs provider-specific history across stores from runs admitted within the last `130s`. Completed calls clear consecutive failures; non-completed calls count toward failures. Opens for `60s` (measured from the latest call's reservation timestamp, `circuit_open`) on any `provider_rate_limited`, any failed `circuit_probe`, or `>= 3` consecutive failures within `60s`, then permits 1 half-open probe (a failed probe reopens for `60s`).
- **Asymmetric fallback:** OpenAI/Gemini settle durably as `unavailable` (no fallback). OpenRouter faults (`provider_timeout`, `provider_outage`, `provider_rate_limited`, `request_budget_exhausted`, `circuit_open`, `provider_egress_denied`, `semantic_approval_missing`) fall back to `local/coverage-v1` (`kind="coverage"`, `status="findings_available"`, preserving the fault `reason_code`). Global/store `disabled` mode skips provider calls and settles queued runs as `unavailable / agent_disabled` when processed.

#### 7. Immediate Bypass
- **Architectural bypass:** Both products bypass investigation for Case creation, SSE, push, and escalation.
- **Armed Robbery hard protections:**
  1. Dedicated `JobWorkerPool("armed_robbery")` executes `robbery_response` (`alert` + delayed `call`, priority `10`) immediately on `case_created` (`on_detection`) even if `InvestigationWorker` is blocked on a slow Shoplifting VLM call.
  2. `robbery_app` fires provisional banner + Web Audio alarm immediately on `watchThreats`.
  3. External paid VLMs (OpenAI/Gemini) are hard-blocked (`worker.py:261-262`); production Armed Robbery runs only `local/coverage-v1`.
  4. `lab_filter` is rejected with `HTTP 422` for Armed Robbery at both Lab and backend policy layers; `policy.py` always returns `urgent_provisional_independent` / `"deliver"`.
  5. Single-frame sufficiency (`>= 1` frame, no 800 ms span).
- **Gap:** No generic severity/confidence-based bypass exists for Shoplifting; bypass is product- and architecture-driven.

#### 8. Human Review
- **Human-only authority:** `POST /alerts/{alert_id}/review` requires human identity (`Role.REVIEWER`), store/product match, and blocks confirming marked test footage (`HTTP 403`). `case_authority.py:record_human_review` atomically locks `Incident`, maps `confirmed`/`false_positive`/`dismissed`/`needs_review`, and writes immutable `Review` + `AuditLog(action="case_human_review")` rows in one transaction.
- **Manager-only police dispatch (`robbery/response.py:264-285`):** `POST /robbery/cases/{alert_id}/police-request` is a **separate manager transaction and record** from `record_human_review`; requires `Role.MANAGER`, `confirm=True`, and a `>= 5`-char reason.
- **Human preemption & delayed enforcement (`worker.py:202-227, 425-434`):** Human review immediately changes Case authority (`reviewed_at != None`, `case_status != "investigating"`). It does **not** abort an already-running HTTP request mid-wire: the in-flight HTTP call finishes (occupying the worker slot until completion or timeout), and `worker.load_locked()` / `complete_in_transaction` then rejects publication at the next fenced DB transaction (`unavailable / case_or_authority_changed`), withholding late AI findings. Similarly, global `disabled` (`admin_routes.py:166-176`) records a control change that resolves queued runs when processed while withholding findings from already-authorized in-flight calls.
- **Observed implementation caveats (read-only notes for simulation fidelity):**
  - `Review` rows do not yet store an FK to `InvestigationRun`/`revision` (no independent "rate/dispute finding" action yet).
  - `InvestigationsScreen.tsx` / `Investigations.tsx` listen for SSE reason `"review_recorded"` while backend emits `"review_updated"` (minor UI sync mismatch noted in codebase audit).

### 2.4 QA-01 Verified Benchmarks & Known Limits

From `NEUVI_QA01_FUNCTIONAL_ACCEPTANCE_REPORT.md` (branch `release/qa01-functional-stabilization` from INT-01 `3439aa1`):

- **Test & Security Gates:** SQLite backend + Lab `1,680 passed` (+ `196` targeted post-review), PostgreSQL 16 `727 passed`, Sentinel detector `315 passed`, `5/5` frontend builds passing, Playwright E2E `51/51` (`20` AR + `31` SL), protected asset integrity `290/290`, secret scan `0 findings`.
- **Measured End-to-End Latencies (with exact experimental provenance — do not conflate across runs):**
  - *Ingest fast path (QA-01 replay profiling, in-memory `ConnectorRuntimeIndex` + `TCP_NODELAY`):* **`2.01 ms` mean** (p50 `1.42 ms`, p95 `2.40 ms`) — **30.2× faster** than prior `60.56 ms`.
  - *Case admission → `CaseEventBroker` (QA-01 §Admission-to-delivery):* Shoplifting `86.5–168.4 ms` across runs (`110.5 ms` in semantic run); Armed Robbery `84.3–95.6 ms` across runs (`92.9 ms` in semantic run).
  - *Broker → Chromium Web Audio scheduling (QA-01 §Admission-to-delivery, measured in disabled-agent audio verification runs):* Shoplifting `+36.4 ms` (`123.0 ms` total from admission); Armed Robbery `+69.3 ms` (`153.6 ms` total from admission). Composite timelines combining semantic broker runs with audio runs are therefore **illustrative**.
  - *Genuine `$0` OpenRouter semantic assessment (QA-01 §Acceptance matrix, synthetic clips):* Shoplifting **`6,053 ms`** (4 obs, 3 citations `F1 -8760ms, F2 0ms, F3 +5000ms`), Armed Robbery **`4,358 ms`** (1 obs, 3 citations `F1 -79ms, F2 0ms, F3 +2499ms`).
  - *Offline `local/coverage-v1` worker (earlier M3 Implementation Report §Validation, 36 ready-evidence Cases measured from Case transaction start to terminal persistence):* **`279 ms` p50 / `317 ms` p95** (`137.11 MiB` peak RSS).
- **Documented QA-01 Caveats / Blocked Items:**
  - No live benign semantic video clip was replayed for `would_suppress`/`lab_filter` (verified via pytest fault injection only).
  - External comms (WhatsApp, Telegram, voice, push) remain sandbox/log-only; physical RTSP cameras & signed Windows connector installer await M2/M3 pilot gates.
  - Dedicated Control Center UI for `/admin/investigation/*` is not yet built (backend APIs + Lab controls exist).
  - Synthetic-only semantic validation does not establish production accuracy, false-alert rates, or concurrency SLA.

---

## 3. Industry Research: SAI Group & Enterprise Video Intelligence Architectures

### 3.1 SAI Group (*Store-wide Active Intelligence* / *SAI One*)

SAI Group provides an AI-powered computer-vision and VLM platform built specifically for physical retail loss prevention, safety, and store operations over **existing store CCTV infrastructure**:

- **Temporal VLM Reasoning over Frame Sequences:** Rather than single-frame tripwires or isolated bounding-box heuristics, SAI applies temporal Visual Language Models (*SAI One*) across frame sequences to interpret multi-step behavior (selecting an item in an aisle, concealing it, and bypassing payment zones).
- **Aisle-to-Checkout Correlation & Multi-Vector Coverage:** Correlates in-aisle picks/concealment with Self-Checkout (SCO) and assisted-checkout scan behavior (scan avoidance, item switching, sweethearting, shelf-swiping, trolley push-outs, in-store consumption, and internal fraud).
- **Start-to-End Multi-Camera Video Stitching:** Automates forensic compilation by stitching suspect trajectories across multiple camera angles into continuous incident dossiers and structured logs for LP teams or law enforcement hand-offs.
- **Repeat-Offender ("Revisit") & Cross-Departmental Layer:** Combines loss prevention with store operations (out-of-stock, queue length) and safety (slip-and-fall, aggression) on a single hybrid CPU/GPU edge-or-cloud architecture designed to reduce hardware TCO.
- **Privacy De-Identification:** Incorporates GDPR-oriented privacy controls such as automated facial redaction/pixelation of non-target shoppers while preserving behavioral evidence.

*Key Lesson for Neuvi:* SAI demonstrates the operational value of **temporal aisle-to-checkout correlation** and **multi-camera stitched dossiers**, while reinforcing why Neuvi's strict **non-biometric** stance (avoiding facial recognition / repeat-offender biometrics in favor of behavioral trajectory signatures and human-only determinations) is a major enterprise compliance differentiator.

### 3.2 NVIDIA AI Blueprint for Video Search & Summarization (VSS)

NVIDIA's reference architecture for agentic video intelligence establishes an industry blueprint for scalable hybrid CV + VLM investigation pipelines:

- **Three-Tier Decoupled Pipeline:**
  1. *Real-Time Perception:* DeepStream RT-CV (RT-DETR, Grounding DINO, multi-object tracking) + RT-Embedding (Cosmos-Embed) + Video IO & Storage (VIOS) for rolling chunk retention.
  2. *Downstream Event Bus:* Kafka streams correlating trajectories, spatial metadata, and initial triggers.
  3. *Agentic Orchestrator:* LLM NIM orchestrator (e.g., Nemotron) invoking modular perception, retrieval, and VLM verification microservices over documented REST and **MCP** interfaces.
- **CV-to-VLM Grounding & Critique Loops:** Anchors VLM reasoning to deterministic track IDs and timestamps from RT-CV, and executes a **self-critique verification pass** (comparing retrieved clips against query constraints) plus API-gateway guardrails to mitigate VLM hallucination.
- **Dual Latency Path:** Sub-second edge alerts for real-time intervention paired with asynchronous multi-step forensic search and summarization.

*Key Lesson for Neuvi:* Strongly validates Neuvi's **CV-grounded, dual-path** design and provides a clean target blueprint for Neuvi's **Proposed V2+ Active Evidence Retrieval** (MCP/collector tool calls to VIOS/ring-buffer storage, cross-camera track correlation, and structured self-critique) while keeping guardrails enforced at the gateway boundary.

### 3.3 Retail Loss Prevention Peer Comparison

| Platform | Primary Architectural Pattern | False-Positive Mitigation | Human-in-the-Loop (HITL) Model | Relevance to Neuvi Investigation Agent |
| :--- | :--- | :--- | :--- | :--- |
| **SAI Group** | Temporal VLMs (*SAI One*) over existing CCTV; hybrid CPU/GPU edge/cloud; multi-camera stitching | Sequence-level aisle-to-checkout contextual reasoning | Digital dossiers + LP / law-enforcement hand-off | Inspires Proposed multi-camera trajectory stitching & aisle-to-checkout evidence retrieval |
| **NVIDIA VSS** | DeepStream RT-CV + Vector Embeddings + VIOS + Kafka + Agentic LLM/VLM NIMs via REST/MCP | VLM alert verification + self-critique loop + track-ID grounding | Operator natural-language search, verified alert summaries | Inspires Proposed bounded collector tool calls, hybrid-RAG clip search & deterministic grounding |
| **Veesion** | Plug-and-play gesture-based behavioral CV over existing CCTV | Gesture-specific tuning + short-clip mobile triage | Binary mobile confirm/dismiss + active learning feedback | Highlights why pure gesture alerts suffer alarm fatigue without semantic context |
| **Solink** | Point-of-Sale (POS) transaction stream fused with multi-camera video | Exception-based reporting (voids, no-scans, refunds correlated to video) | Exception queue audit & case export | Inspires Proposed POS/event fusion as a high-precision non-visual evidence signal |
| **Verkada / Scylla** | Edge person/object/weapon CV + centralized cloud console / multi-threat networks | Edge pre-filtering + confidence thresholding + video verification | Centralized cloud review & access/alarm integration | Validates dedicated high-priority weapon lane (Sentinel V4) separate from shrink analytics |
| **Neuvi (Current M3/QA-01)** | Dual protected CV lanes (June 24 FPS + Sentinel V4 12 FPS) + decoupled single-slot advisory PG InvestigationWorker | Bounded SHA-256 clean JPEGs -> structured VLM (`benign_supported` shadow-only) + strict output guardrails | Human-only final decisions (`Review` + `AuditLog`), mid-flight preemption, manager-only police dispatch | Canonical **Current Baseline** shown in the simulation with exact timing, schemas, and fault trees |

---

## 4. Current Implemented vs. Proposed Advanced Capabilities Matrix

This matrix is the **canonical truth table** enforced across Neuvi Investigation Agent's architecture, UI badges (`CURRENT · M3/QA-01` vs. `PROPOSED · V2+`), and interactive scenarios.

| # | Operational Mechanism | Current Implemented Architecture (M3 / M3D / QA-01 Verified) | Proposed Advanced Capabilities (V2+ / Roadmap — Explicitly Badged) |
| :--- | :--- | :--- | :--- |
| **1** | **Evidence Collection** | Case-owned clean JPEGs only (`keyframe.jpg` + `context-NN.jpg`), `<=3` initial / `<=4` total, `<=1 MiB/pass` (`2 MiB` total), `750 ms` prep cap, 64-hex SHA-256 verification, JPEG `APP0..APP15`/`COM` stripping, zero store/detector metadata sent externally. | Connector v2 local H.264 ring-buffer segment indexing, short bounded video-clip keyframe extraction, POS transaction-event snapshots (Solink-style), and S3 Object Lock chain-of-custody receipts. |
| **2** | **Semantic Reasoning** | Single-pass (OpenRouter `meta/muse-ember-1.1:free` local-only) or up to 2-pass (wired OpenAI `gpt-5.4-mini` / Gemini `gemini-3.1-flash-lite`, Shoplifting-only, disabled in demo) emitting non-accusatory cited `observations[]`, `limitations[]`, and `scene_assessment`; offline `local/coverage-v1` integrity fallback. | Verified local GPU/CPU VLM serving (isolated VRAM budget), paid Shoplifting benchmark selection, CV-track-grounded self-critique pass (NVIDIA VSS-style), and deterministic `case_trace` explainability (`model_version`, SHA-256 provenance, controlled `reason_codes`, zero hidden CoT). |
| **3** | **Additional Evidence Retrieval** | **Single bounded park/resume re-read** (`follow_up_used`, `waiting_for_evidence`) while `Evidence.collection_state == awaiting_post_context`, releasing the single worker slot and waking on finalization to read `<=1` new + `<=1` seen frame. | **Active bounded collector protocol:** Agent requests Case-scoped pre/post NVR frames, adjacent aisle/checkout cameras (SAI-style multi-camera stitching), or zoomed ROI crops with strict quotas, expiry, and cryptographic ownership receipts. |
| **4** | **Alert Decisions** | Strictly decoupled from Case creation, SSE, push, and AR ladder. `operational` is unconditionally `"deliver"`. Worker publishes `investigation_updated` view-refresh only. | Dedicated Control Center Investigation Console (`GET/PUT /admin/investigation/control` + trace explorer), store-scoped confidence/priority presentation hints, and multi-instance worker scaling with shared SSE broker. |
| **5** | **False-Positive Filtering** | **Shadow-only operationally** (`would_suppress` logged when Shoplifting semantic `benign_supported` cites `>=2` distinct frames). Scoped foreground-sound suppression exists only in isolated `local-lab-*` Shoplifting stores (`lab_filter`, 16s hold). | Measured shadow-to-low-risk triage routing (never silent Case deletion — deprioritized review lane with immutable audit), POS-confirmed benign payment correlation, and L1–L8 safe self-learning calibration ladder (bounded per-store `DecisionEngine` params). |
| **6** | **Provider Failures** | Zero HTTP retries, strict stream timeouts (`8s` OR / `3s` paid), durable pre-call `reserve_call()` (`provider_outcome_unknown` prevents double-billing), deadline-fenced writes, 60s circuit breaker (429 / 3 failures -> 1 half-open probe); OpenRouter falls back to `local/coverage-v1`, OpenAI/Gemini settle `unavailable`. | Policy-governed automatic secondary provider failover (for non-ambiguous pre-send or circuit-open states only — still never retrying ambiguous billable starts), local-VLM degradation tier, and live SLO/budget telemetry alerts. |
| **7** | **Immediate Bypass** | Architectural critical-path bypass for all operational alerts + Armed Robbery hard protections (dedicated `JobWorkerPool("armed_robbery")`, immediate provisional UI/audio, paid external VLMs hard-blocked, `lab_filter` rejected `422`, single-frame sufficiency, `_AR_UNSAFE` guardrails). | Explicit configurable high-urgency policy lanes (e.g., multi-weapon / panic-button / verified repeat high-harm escalation) with full end-to-end SLO telemetry (OPS-02 time-to-acknowledge) while retaining Armed Robbery's absolute independence invariant. |
| **8** | **Human Review** | Human-only final decisions (`Role.REVIEWER` review, `Role.MANAGER` police dispatch with `confirm=True` + reason), atomic `Review` + `AuditLog` write, mid-flight worker preemption (`case_or_authority_changed`), test-footage confirmation blocked (`403`). | Explicit FK linking `Review` to exact `InvestigationRun` + `revision` viewed, independent finding-usefulness/dispute feedback feeding L1–L8 active learning, non-biometric behavioral **Incident Memory** (`pgvector` advisory panel: *"7 of last 8 similar trajectories at Cam 4 were dismissed"*), and full OIDC/Cognito identity. |

---

## 5. Design Implications for Neuvi Investigation Agent

1. **Honest Dual-Mode Simulation:** Every node, edge, trace panel, and scenario selector must expose a clear mode switch (**Baseline: Current M3/QA-01** vs. **Proposed: V2+ Capabilities**) with unmistakable badges so stakeholders never mistake proposed capabilities (such as active NVR pull, multi-camera stitching, POS fusion, or Incident Memory) for what is already deployed in production.
2. **Faithful Engineering Parameters:** Default latencies, budgets, and thresholds in Baseline mode must mirror QA-01 measured values (`~2 ms` ingest, `~100 ms` Case admission → SSE, `5,000 ms` Shoplifting post-context window, `10s`/`16s` deadlines, `750 ms` media prep, `6,053 ms` SL / `4,358 ms` AR semantic calls, `279 ms` offline coverage, `60s` circuit breaker, `12/day` OpenRouter cap) so engineers can reason about real bottlenecks and failure races.
3. **Harmonized Visual Language:** Adopt Neuvi's calm dark obsidian/navy operational palette (`DM Sans` + `Space Mono` / tabular numerals), distinct product lane accents (**Shoplifting Blue/Cyan** vs. **Armed Robbery Amber/Emerald**), optional crisp editorial light mode (matching `robbery_app/src/sentinel.css`), and strict separation of **Detector Signal**, **Advisory AI Findings**, **Deterministic Coverage**, and **Human Authority**.
4. **Zero Coupling to `neuvi-platform`:** All scenarios, manifests, and frame stubs live locally as validated synthetic fixtures in `/home/helbawi/projects/neuvi-investigation-studio/`, explicitly labeled `SYNTHETIC SIMULATION · DETERMINISTIC FIXTURES`.
