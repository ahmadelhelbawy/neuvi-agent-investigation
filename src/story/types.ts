export type Product = "shoplifting" | "armed-robbery";

/** How the story ends for the store team. */
export type Verdict = "suspicious" | "benign" | "uncertain" | "urgent" | "unavailable";

export type SceneKind = "aisle" | "fridge" | "display" | "counter";

/** A posed moment in a scene. The live camera and the evidence frames share these. */
export type PoseId =
  | "ambient"
  | "reach"
  | "conceal"
  | "leave"
  | "fridge-take"
  | "fridge-bend"
  | "fridge-basket"
  | "display-reach"
  | "display-hidden"
  | "display-hidden-2"
  | "display-leave"
  | "counter-approach"
  | "counter-threat"
  | "counter-hold";

export type AgentPhase =
  | "standby"
  | "gather"
  | "understand"
  | "check"
  | "request"
  | "findings"
  | "down";

export interface EvidenceFrame {
  /** Label shown above the frame, e.g. "Before". */
  label: string;
  /** Relative time, e.g. "8 seconds earlier". */
  when: string;
  pose: PoseId;
  /** What the agent says it can see in this frame. Non-accusatory by design. */
  observation: string;
  /** Second-pass frames only arrive after the agent asks for more. */
  pass: 1 | 2;
}

export interface StageState {
  /** What the incident camera is showing right now. */
  pose: PoseId;
  /** The detection model has flagged the incident. */
  detected: boolean;
  /** The alert has reached the store team's inbox. Independent of the agent. */
  alert: boolean;
  /** Armed Robbery only: the emergency response is under way. */
  response: boolean;
  agent: AgentPhase;
  /** 0 = nothing gathered, 1 = first pass on the table, 2 = follow-up arrived. */
  evidence: 0 | 1 | 2;
  /** How many frames the agent has described so far. */
  examined: number;
  enough: "unknown" | "no" | "yes" | "limit";
  finding: "none" | "written" | "delivered";
  /** Show this story's proposed (not yet built) extension. */
  proposed: boolean;
}

export interface Beat {
  id: string;
  /** How long the beat stays on screen, in milliseconds, at normal pace. */
  hold: number;
  /** The narration line. One or two short sentences. */
  say: string;
  /** Marks narration that describes the retailer's gain or a proposal. */
  tone?: "gain" | "proposed";
  set?: Partial<StageState>;
}

export interface Finding {
  headline: string;
  summary: string;
  /** What the agent could not see or will not claim. */
  limits: string;
}

export interface Scenario {
  id: string;
  product: Product;
  verdict: Verdict;
  /** Story title used in the narration bar. */
  title: string;
  scene: SceneKind;
  camera: string;
  place: string;
  /** Wall-clock time stamped on the footage. */
  clock: string;
  alertTitle: string;
  /** Label drawn on the detection box. */
  detectionLabel: string;
  frames: EvidenceFrame[];
  finding: Finding;
  /** Proposed extension shown at the end of the story, clearly marked. */
  proposal?: { label: string; detail: string };
  /** Why the agent could not run. Only for the unavailable story. */
  outages?: { status: string; say: string }[];
  beats: Beat[];
}
