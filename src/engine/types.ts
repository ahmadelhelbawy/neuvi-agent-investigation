export type MaturityTier = "qa01_verified" | "implemented" | "proposed";

export type ProductLane = "shoplifting" | "armed_robbery";

export type NodeStatus =
  | "idle"
  | "active"
  | "waiting"
  | "verified"
  | "warning"
  | "error"
  | "bypassed";

export type EdgeTone =
  | "idle"
  | "flow"
  | "bypass"
  | "advisory"
  | "warning"
  | "error"
  | "proposed";

export type NodeId =
  | "camera_ingest"
  | "detection_lanes"
  | "case_authority"
  | "event_broker"
  | "operator_alarm"
  | "proposed_collector"
  | "evidence_store"
  | "worker_slot"
  | "evidence_prep"
  | "evidence_park"
  | "proposed_memory"
  | "assessor_gate"
  | "external_vlm"
  | "offline_coverage"
  | "guardrails_policy"
  | "human_authority"
  | "police_dispatch"
  | "audit_ledger"
  | "proposed_trace";

export type SwimlaneId = "lane_bypass" | "lane_worker" | "lane_reasoning" | "lane_human";

export interface NodeSpec {
  id: NodeId;
  lane: SwimlaneId;
  title: string;
  subtitle: string;
  maturity: MaturityTier;
  x: number;
  y: number;
  icon:
    | "camera"
    | "cpu"
    | "database"
    | "radio"
    | "bell"
    | "hard-drive"
    | "lock"
    | "shield-check"
    | "clock"
    | "gauge"
    | "sparkles"
    | "file-check"
    | "scale"
    | "user-check"
    | "siren"
    | "scroll-text"
    | "layers"
    | "brain"
    | "git-branch";
  detailSummary: string;
  codeReference: string;
}

export interface EdgeSpec {
  id: string;
  source: NodeId;
  target: NodeId;
  label?: string;
  dashed?: boolean;
  proposed?: boolean;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface EvidenceFrame {
  id: string;
  label: string;
  offsetLabel: string;
  sceneTag: "aisle" | "checkout" | "counter" | "exit" | "pos";
  sha256Short: string;
  status: "pending" | "verified" | "tampered" | "cited" | "proposed_receipt";
  exifStripped: boolean;
  caption: string;
}

export interface ActivePacket {
  edgeId: string;
  label: string;
  tone: EdgeTone;
}

export interface DecisionSnapshot {
  detectorSignal: string;
  advisoryKind: "none" | "semantic" | "coverage" | "proposed_semantic";
  investigationStatus:
    | "not_scheduled"
    | "queued"
    | "running"
    | "waiting_for_evidence"
    | "findings_available"
    | "inconclusive"
    | "unavailable";
  reasonCode?: string;
  sceneAssessment?: "suspicious" | "uncertain" | "insufficient" | "benign_supported";
  operationalDelivery: "deliver";
  shadowOutcome?: "deliver" | "would_suppress" | "lab_signal_suppressed" | "lab_16s_timeout_deliver";
  observations: Array<{ text: string; citations: string[] }>;
  limitations: string[];
  humanDecision: string;
  auditEntries: string[];
}

export interface ScenarioBeat {
  id: string;
  timeMs: number;
  durationMs: number;
  title: string;
  summary: string;
  architectureNote: string;
  maturity: MaturityTier;
  focusNodes: NodeId[];
  nodeStates: Partial<Record<NodeId, { status: NodeStatus; badge?: string }>>;
  activeEdges: ActivePacket[];
  evidenceFrames: EvidenceFrame[];
  decision: DecisionSnapshot;
  metrics: Array<{ label: string; value: string; tone?: "neutral" | "ok" | "warn" | "error" | "proposed" }>;
}

export interface ScenarioVariant {
  id: string;
  label: string;
  description: string;
  totalDurationMs?: number;
  compressedGaps?: boolean;
  /** Full replacement beats when a variant diverges into a distinct execution path */
  beats?: ScenarioBeat[];
  /** Targeted patches for variants that share the exact same beat count & timeline */
  overrideBeats?: Partial<Record<string, Partial<ScenarioBeat>>>;
}

export interface ScenarioDefinition {
  id: string;
  shortCode: string;
  title: string;
  subtitle: string;
  productLane: ProductLane;
  maturity: MaturityTier;
  storeContext: "local_lab" | "operational";
  provenanceNote: string;
  qa01Caveat?: string;
  mechanisms: string[];
  totalDurationMs: number;
  compressedGaps?: boolean;
  variants?: ScenarioVariant[];
  beats: ScenarioBeat[];
}
