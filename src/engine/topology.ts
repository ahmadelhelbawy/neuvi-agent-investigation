import type { EdgeSpec, NodeSpec, SwimlaneId } from "./types";

export const NODE_WIDTH = 208;
export const NODE_HEIGHT = 86;

export interface SwimlaneBand {
  id: SwimlaneId;
  label: string;
  sublabel: string;
  y: number;
  height: number;
  accentVar: string;
}

export const SWIMLANE_BANDS: SwimlaneBand[] = [
  {
    id: "lane_bypass",
    label: "LANE 1 · INGEST & IMMEDIATE BYPASS",
    sublabel: "Critical path never waits on investigation",
    y: 10,
    height: 152,
    accentVar: "var(--status-verified)",
  },
  {
    id: "lane_worker",
    label: "LANE 2 · EVIDENCE & SINGLE-SLOT WORKER",
    sublabel: "PG advisory lock 1490876844 · 250ms poll · SHA-256 clean JPEGs",
    y: 196,
    height: 152,
    accentVar: "var(--status-info)",
  },
  {
    id: "lane_reasoning",
    label: "LANE 3 · ASSESSMENT, GUARDRAILS & POLICY",
    sublabel: "Reserve-call fencing · 60s circuit breaker · shadow / lab_filter",
    y: 382,
    height: 152,
    accentVar: "var(--status-warning)",
  },
  {
    id: "lane_human",
    label: "LANE 4 · HUMAN AUTHORITY & IMMUTABLE AUDIT",
    sublabel: "Human-only final decisions · separate manager police dispatch",
    y: 568,
    height: 152,
    accentVar: "var(--lane-shoplifting)",
  },
];

// Generous 96px horizontal & 34px inter-lane corridor so edges & pills never overlap node cards.
const COL_X = [44, 348, 652, 956, 1260] as const;
const ROW_Y = [54, 240, 426, 612] as const;

export const ARCHITECTURE_NODES: NodeSpec[] = [
  // Row 1: Ingest & Immediate Bypass
  {
    id: "camera_ingest",
    lane: "lane_bypass",
    title: "Store Cameras & Ingest",
    subtitle: "Memory ingest · 2.01 ms mean",
    maturity: "qa01_verified",
    x: COL_X[0],
    y: ROW_Y[0],
    icon: "camera",
    detailSummary:
      "Store Connector or isolated Lab Replay streams JPEG frames to ConnectorRuntimeIndex with TCP_NODELAY (QA-01 measured 2.01 ms mean).",
    codeReference: "api/runtime_routes.py · ConnectorRuntimeIndex",
  },
  {
    id: "detection_lanes",
    lane: "lane_bypass",
    title: "Dual Detection Lanes",
    subtitle: "June 24 FPS · Sentinel V4 12 FPS",
    maturity: "qa01_verified",
    x: COL_X[1],
    y: ROW_Y[0],
    icon: "cpu",
    detailSummary:
      "Protected dual lanes: Shoplifting (YOLO26 + ByteTrack + BiLSTM, 14/15 votes, EMA >= 0.93) and Armed Robbery (Sentinel V4 weapon detector, max 2 cams/store).",
    codeReference: "inference/gpu_inference_service.py · weapon-detector/worker.py",
  },
  {
    id: "case_authority",
    lane: "lane_bypass",
    title: "Case Authority (PG)",
    subtitle: "Atomic Incident commit",
    maturity: "qa01_verified",
    x: COL_X[2],
    y: ROW_Y[0],
    icon: "database",
    detailSummary:
      "Commits durable Incident row in PostgreSQL and publishes case_created immediately without waiting for any investigation job.",
    codeReference: "db/case_authority.py · runtime_service.py",
  },
  {
    id: "event_broker",
    lane: "lane_bypass",
    title: "CaseEventBroker (SSE)",
    subtitle: "84–168 ms admission → broker",
    maturity: "qa01_verified",
    x: COL_X[3],
    y: ROW_Y[0],
    icon: "radio",
    detailSummary:
      "Streams authenticated SSE events to customer PWAs and triggers Web Push / Armed Robbery response ladder independently of investigation.",
    codeReference: "alerts/event_stream.py · policy.py:lab_case_event",
  },
  {
    id: "operator_alarm",
    lane: "lane_bypass",
    title: "PWA Alarm & AR Ladder",
    subtitle: "Banner · Audio · Dedicated AR Pool",
    maturity: "qa01_verified",
    x: COL_X[4],
    y: ROW_Y[0],
    icon: "bell",
    detailSummary:
      "Immediate provisional alert banner, Web Audio scheduling, and dedicated JobWorkerPool('armed_robbery') response ladder (alert + delayed call).",
    codeReference: "robbery/response.py · pwa/lib/alertSoundContext.tsx",
  },

  // Row 2: Evidence & Single-Slot Worker
  {
    id: "proposed_collector",
    lane: "lane_worker",
    title: "Active NVR & POS Collector",
    subtitle: "Bounded multi-cam & POS pull",
    maturity: "proposed",
    x: COL_X[0],
    y: ROW_Y[1],
    icon: "layers",
    detailSummary:
      "PROPOSED V2+: Bounded Case-scoped retrieval from Connector v2 H.264 ring buffer, adjacent checkout cameras (SAI-style stitching), and POS transaction snapshots.",
    codeReference: "ROADMAP.md S3 · V1_PLAN.md §Deferred",
  },
  {
    id: "evidence_store",
    lane: "lane_worker",
    title: "Evidence Store (MinIO)",
    subtitle: "Clean JPEGs · 5s post-context",
    maturity: "qa01_verified",
    x: COL_X[1],
    y: ROW_Y[1],
    icon: "hard-drive",
    detailSummary:
      "Stores clean keyframe.jpg and context-NN.jpg stills asynchronously (awaiting_post_context -> evidence_ready / insufficient_evidence). Video clips are never sent to the VLM.",
    codeReference: "investigation/service.py:select_frames",
  },
  {
    id: "worker_slot",
    lane: "lane_worker",
    title: "Investigation Worker",
    subtitle: "PG Lock 1490876844 · 250ms poll",
    maturity: "qa01_verified",
    x: COL_X[2],
    y: ROW_Y[1],
    icon: "lock",
    detailSummary:
      "Single-slot PostgreSQL worker holding session advisory lock 1490876844, polling every 250ms with 20s fenced job leases and 8/store · 32 global caps.",
    codeReference: "investigation/worker.py:InvestigationWorker",
  },
  {
    id: "evidence_prep",
    lane: "lane_worker",
    title: "Evidence Prep & SHA-256",
    subtitle: "Verify · Strip EXIF · Zero-Leak",
    maturity: "qa01_verified",
    x: COL_X[3],
    y: ROW_Y[1],
    icon: "shield-check",
    detailSummary:
      "Verifies 64-hex SHA-256 digests, enforces <=4 frames / <=2 MiB / 750ms prep cap, strips JPEG APP0..APP15 & COM metadata, and omits all store/detector metadata.",
    codeReference: "service.py · provider.py:_strip_image_metadata",
  },
  {
    id: "evidence_park",
    lane: "lane_worker",
    title: "Waiting for Evidence",
    subtitle: "1x job-lease park · 3f resume",
    maturity: "qa01_verified",
    x: COL_X[4],
    y: ROW_Y[1],
    icon: "clock",
    detailSummary:
      "Parks the job once (releases 20s lease while worker keeps advisory lock). Empty assessed_hashes allows 3-frame resume when evidence_ready lands; prior semantic pass caps follow-up to 1 new + 1 seen.",
    codeReference: "worker.py:341-355 · jobs/queue.py:park",
  },

  // Row 3: Assessment, Guardrails & Policy
  {
    id: "proposed_memory",
    lane: "lane_reasoning",
    title: "Local VLM & Incident Memory",
    subtitle: "Non-biometric 128d + self-critique",
    maturity: "proposed",
    x: COL_X[0],
    y: ROW_Y[2],
    icon: "brain",
    detailSummary:
      "PROPOSED V2+: Isolated local GPU/CPU VLM tier, CV-grounded self-critique (NVIDIA VSS pattern), and non-biometric 128d behavioral trajectory memory (advisory only).",
    codeReference: "NEUVI_PRODUCTION_ARCHITECTURE_AND_AI_ROADMAP.md §6",
  },
  {
    id: "assessor_gate",
    lane: "lane_reasoning",
    title: "Assessor Gate & Breaker",
    subtitle: "reserve_call() · 60s circuit",
    maturity: "implemented",
    x: COL_X[1],
    y: ROW_Y[2],
    icon: "gauge",
    detailSummary:
      "Fences lease, deadline, eligibility, budgets, 130s cross-store circuit history (60s open + 1 half-open probe), and lab grant before committing 'started' (zero double-billing on crash).",
    codeReference: "worker.py:47-64, 373-408 · lab_approval.py",
  },
  {
    id: "external_vlm",
    lane: "lane_reasoning",
    title: "Semantic VLM Provider",
    subtitle: "OpenRouter $0 · Paid SL-only",
    maturity: "qa01_verified",
    x: COL_X[2],
    y: ROW_Y[2],
    icon: "sparkles",
    detailSummary:
      "Local OpenRouter (meta/muse-ember-1.1:free, 12/UTC-day, 1 call/case, 6.05s SL / 4.36s AR) or wired SL-only OpenAI/Gemini (hard-blocked on Armed Robbery). Zero HTTP retries.",
    codeReference: "investigation/provider.py",
  },
  {
    id: "offline_coverage",
    lane: "lane_reasoning",
    title: "Offline Coverage",
    subtitle: "local/coverage-v1 · 279 ms p50",
    maturity: "qa01_verified",
    x: COL_X[3],
    y: ROW_Y[2],
    icon: "file-check",
    detailSummary:
      "Deterministic fallback verifying frame hashes and temporal span (>=2 frames / >=800ms SL; >=1 AR). Explicitly reports no semantic visual interpretation.",
    codeReference: "provider.py:LOCAL_ASSESSOR",
  },
  {
    id: "guardrails_policy",
    lane: "lane_reasoning",
    title: "Guardrails & Policy Gate",
    subtitle: "_AR_UNSAFE · shadow / lab_filter",
    maturity: "implemented",
    x: COL_X[4],
    y: ROW_Y[2],
    icon: "scale",
    detailSummary:
      "Enforces strict non-accusatory schema, _AR_UNSAFE regexes, operational='deliver' invariant, shadow would_suppress logging, and isolated SL Lab 16s fail-open sound suppression.",
    codeReference: "investigation/policy.py · vlm/guardrails.py",
  },

  // Row 4: Human Authority & Immutable Audit
  {
    id: "human_authority",
    lane: "lane_human",
    title: "Human Reviewer Authority",
    subtitle: "Confirm · FP · Dismiss · Preempts",
    maturity: "qa01_verified",
    x: COL_X[1],
    y: ROW_Y[3],
    icon: "user-check",
    detailSummary:
      "Human-only final Incident decisions (Role.REVIEWER). Mid-flight review changes authority immediately so in-flight AI findings are withheld at the next fenced DB commit; test footage confirm returns 403.",
    codeReference: "db/case_authority.py:record_human_review",
  },
  {
    id: "police_dispatch",
    lane: "lane_human",
    title: "Manager Police Dispatch",
    subtitle: "Separate AR tx · Role.MANAGER",
    maturity: "qa01_verified",
    x: COL_X[2],
    y: ROW_Y[3],
    icon: "siren",
    detailSummary:
      "Separate Armed Robbery manager transaction requiring Role.MANAGER, confirm=true, and >=5-char reason. Never triggered automatically by AI.",
    codeReference: "robbery/response.py:request_police",
  },
  {
    id: "audit_ledger",
    lane: "lane_human",
    title: "Immutable Ledger (PG)",
    subtitle: "Run · Finding · Review · AuditLog",
    maturity: "qa01_verified",
    x: COL_X[3],
    y: ROW_Y[3],
    icon: "scroll-text",
    detailSummary:
      "Append-only revisions of InvestigationRun, InvestigationFinding, Review, and AuditLog. Completion emits only an investigation_updated refresh wakeup.",
    codeReference: "db/models.py · admin_routes.py:/traces",
  },
  {
    id: "proposed_trace",
    lane: "lane_human",
    title: "case_trace & L1–L8 Ladder",
    subtitle: "Review FK · Bounded calibration",
    maturity: "proposed",
    x: COL_X[4],
    y: ROW_Y[3],
    icon: "git-branch",
    detailSummary:
      "PROPOSED V2+: Deterministic non-LLM case_trace provenance, explicit Review -> InvestigationRun FK linkage, and L1–L8 safe per-store calibration with auto-revert.",
    codeReference: "NEUVI_PRODUCTION_ARCHITECTURE_AND_AI_ROADMAP.md §7–§8",
  },
];

export const ARCHITECTURE_EDGES: EdgeSpec[] = [
  // Lane 1 critical path (immediate bypass)
  { id: "e-ingest-detect", source: "camera_ingest", target: "detection_lanes", label: "24 FPS" },
  { id: "e-detect-case", source: "detection_lanes", target: "case_authority", label: "Trigger" },
  { id: "e-case-broker", source: "case_authority", target: "event_broker", label: "case_created" },
  { id: "e-broker-alarm", source: "event_broker", target: "operator_alarm", label: "SSE + Ladder" },

  // Lane 1 -> Lane 2 async handoffs (routed cleanly via bottom -> top handles)
  { id: "e-detect-evidence", source: "detection_lanes", target: "evidence_store", label: "Stills", dashed: true, sourceHandle: "bottom-src", targetHandle: "top-tgt" },
  { id: "e-case-worker", source: "case_authority", target: "worker_slot", label: "250ms poll", dashed: true, sourceHandle: "bottom-src", targetHandle: "top-tgt" },

  // Lane 2 worker & evidence flow (non-overlapping corridor routing)
  { id: "e-evidence-prep", source: "evidence_store", target: "evidence_prep", label: "Clean JPEGs", sourceHandle: "bottom-src", targetHandle: "bottom-tgt" },
  { id: "e-worker-prep", source: "worker_slot", target: "evidence_prep", label: "Lease claim" },
  { id: "e-prep-park", source: "evidence_prep", target: "evidence_park", label: "1x park", dashed: true },
  { id: "e-park-worker", source: "evidence_park", target: "worker_slot", label: "Wake poll", dashed: true, sourceHandle: "top-src", targetHandle: "top-tgt" },

  // Lane 2 -> Lane 3 assessment flow
  { id: "e-prep-gate", source: "evidence_prep", target: "assessor_gate", label: "F1..Fn", sourceHandle: "bottom-src", targetHandle: "top-tgt" },
  { id: "e-gate-vlm", source: "assessor_gate", target: "external_vlm", label: "reserve_call" },
  { id: "e-gate-coverage", source: "assessor_gate", target: "offline_coverage", label: "Fallback", dashed: true, sourceHandle: "bottom-src", targetHandle: "bottom-tgt" },
  { id: "e-vlm-policy", source: "external_vlm", target: "guardrails_policy", label: "$0 JSON", sourceHandle: "top-src", targetHandle: "top-tgt" },
  { id: "e-coverage-policy", source: "offline_coverage", target: "guardrails_policy", label: "Coverage" },

  // Lane 3 -> Lane 4 & refresh wakeup
  { id: "e-policy-audit", source: "guardrails_policy", target: "audit_ledger", label: "Fenced commit", sourceHandle: "bottom-src", targetHandle: "top-tgt" },
  { id: "e-audit-broker", source: "audit_ledger", target: "event_broker", label: "Refresh SSE", dashed: true, sourceHandle: "top-src", targetHandle: "bottom-tgt" },

  // Lane 4 human authority
  { id: "e-alarm-human", source: "operator_alarm", target: "human_authority", label: "Triage", dashed: true, sourceHandle: "bottom-src", targetHandle: "top-tgt" },
  { id: "e-human-audit", source: "human_authority", target: "audit_ledger", label: "Review tx", sourceHandle: "bottom-src", targetHandle: "bottom-tgt" },
  { id: "e-human-police", source: "human_authority", target: "police_dispatch", label: "Manager tx", dashed: true },
  { id: "e-human-worker", source: "human_authority", target: "worker_slot", label: "Preempts", dashed: true, sourceHandle: "top-src", targetHandle: "bottom-tgt" },

  // Proposed V2+ edges (routed cleanly via inter-lane corridors, zero node crossings)
  { id: "e-prep-proposed-collector", source: "evidence_prep", target: "proposed_collector", label: "NVR + POS", dashed: true, proposed: true, sourceHandle: "top-src", targetHandle: "top-tgt" },
  { id: "e-proposed-collector-evidence", source: "proposed_collector", target: "evidence_store", label: "Receipt", dashed: true, proposed: true },
  { id: "e-gate-proposed-memory", source: "assessor_gate", target: "proposed_memory", label: "128d + VLM", dashed: true, proposed: true, sourceHandle: "left-src", targetHandle: "right-tgt" },
  { id: "e-proposed-memory-policy", source: "proposed_memory", target: "guardrails_policy", label: "Self-critique", dashed: true, proposed: true, sourceHandle: "bottom-src", targetHandle: "bottom-tgt" },
  { id: "e-audit-proposed-trace", source: "audit_ledger", target: "proposed_trace", label: "case_trace", dashed: true, proposed: true },
];
