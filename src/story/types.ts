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

/** A recorded CCTV clip, prepared by tools/footage/prepare_footage.py. */
export interface Clip {
  id: string;
  src: string;
  poster: string;
  width: number;
  height: number;
  /** Seconds. */
  duration: number;
  fps: number;
  /**
   * "recorded": a detection model's boxes and labels are burned into the
   * footage and shown untouched. "none": the clip carries no detector output,
   * so the simulation draws none either.
   */
  detectorOverlay: "recorded" | "none";
}

/** A frame taken from a clip: the image file and where in the clip it sits. */
export interface ClipStill {
  src: string;
  /** Seconds into the clip. A seek to this time shows exactly this frame. */
  time: number;
}

/**
 * What the incident camera's recording does during a beat. The director is the
 * clock; the video follows it.
 */
export type VideoCue =
  /** Show one moment and stay on it. */
  | { kind: "hold"; at: number }
  /** Play a stretch once, then stay on its last frame. */
  | { kind: "play"; from: number; to: number; rate?: number }
  /** Jump to each moment in turn, as the agent pulls a still from it. */
  | { kind: "tour"; times: number[] }
  /** Loop the whole clip, marked as a replay. */
  | { kind: "replay"; rate?: number };

/** One thing the agent has to establish before it may report. */
export interface Check {
  ask: string;
  /** Number of frames the agent must have studied for this to be answered. Null: never answered. */
  after: number | null;
  /** The answer, once it is known. */
  answer: string;
  /** Which frame (1-based) the answer rests on. */
  frame?: number;
  /** Why it is still open, shown while the answer is missing. */
  open?: string;
}

export interface EvidenceFrame {
  /** Label shown above the frame, e.g. "Before". */
  label: string;
  /** Relative time, e.g. "8 seconds earlier". */
  when: string;
  /** Illustrated stories pose the drawn figure. */
  pose?: PoseId;
  /** Stories with footage use the real frame. */
  still?: ClipStill;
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
  /** What the recording does during this beat. Omitted: stay where it is. */
  video?: VideoCue;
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
  /** Label drawn on the detection box of an illustrated scene. */
  detectionLabel: string;
  /** Recorded footage for the incident camera. Without it the scene is illustrated. */
  footage?: Clip;
  /** The frame shown on the alert in the inbox. */
  alertStill?: ClipStill;
  /**
   * Where this story's detection comes from, so real detector output is never
   * mixed up with a simulated alarm.
   *   recorded: read from the overlay burned into the footage
   *   simulated: the clip has no detector output; the alarm is staged
   *   illustrated: the whole scene is drawn
   */
  detection: {
    source: "recorded" | "simulated" | "illustrated";
    /** What the model says once it has flagged the incident. */
    reading: string;
    /** Recorded clips only: what the burned-in label reads before the flag. */
    watching?: string;
  };
  frames: EvidenceFrame[];
  /** What the agent must establish, shown as it works. */
  checks: Check[];
  /** What the agent asks the recording for when the first pass is not enough. */
  request?: string;
  finding: Finding;
  /** Proposed extension shown at the end of the story, clearly marked. */
  proposal?: { label: string; detail: string };
  /** Why the agent could not run. Only for the unavailable story. */
  outages?: { status: string; say: string }[];
  beats: Beat[];
}
