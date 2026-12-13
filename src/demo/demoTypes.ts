export type DemoStageId =
  | "camera"
  | "detection"
  | "agent"
  | "evidence"
  | "decision"
  | "team_alert"
  | "human_review"
  | "filtered"
  | "escalation";

export type DemoTone = "neutral" | "active" | "verified" | "warning" | "urgent" | "filtered" | "proposed";

export type SceneIllustrationKind =
  | "aisle_pickup"
  | "aisle_conceal"
  | "aisle_exit"
  | "benign_inspect"
  | "benign_phone"
  | "benign_return"
  | "occluded_shelf"
  | "missing_frame"
  | "counter_threat"
  | "counter_alarm"
  | "provider_timeout"
  | "offline_verified";

export interface DemoEvidenceCard {
  id: string;
  slotLabel: string;
  timeLabel: string;
  illustration: SceneIllustrationKind;
  caption: string;
  badge: string;
  badgeTone: "verified" | "cited" | "warning" | "urgent" | "proposed";
}

export interface DemoStageStep {
  id: string;
  activeStage: DemoStageId;
  /** Edges illuminated as the living pulse travels into activeStage */
  activePaths: string[];
  /** Whether the sweeping Immediate Bypass / Fail-Open arc is active */
  bypassArc?: "urgent" | "fail_open";
  /** Stages already completed before this step */
  completedStages: DemoStageId[];
  /** Optional secondary active stage (e.g., Team Alert fires while Agent also investigates) */
  parallelStage?: DemoStageId;
  stageStatusLabel: Partial<Record<DemoStageId, { text: string; tone: DemoTone }>>;
  headline: string;
  narration: string;
  agentThoughts: string[];
  outcomeBadge: { label: string; tone: DemoTone };
  valueCallout: string;
  proposedEvolutionNote?: string;
  evidenceCards: DemoEvidenceCard[];
  /** Base calm dwell duration in milliseconds before smoothly advancing */
  dwellMs: number;
}

export interface DemoScenario {
  id: string;
  shortLabel: string;
  title: string;
  tagline: string;
  categoryBadge: string;
  categoryTone: DemoTone;
  maturityLabel: "CURRENT · QA-01 VERIFIED" | "CURRENT · SHADOW & LAB" | "CURRENT · IMPLEMENTED";
  maturityNote: string;
  outcomeStage: "team_alert" | "human_review" | "filtered" | "escalation";
  businessImpact: {
    headline: string;
    detail: string;
  };
  steps: DemoStageStep[];
}
