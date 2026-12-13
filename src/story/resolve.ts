import type { Beat, Scenario, StageState } from "./types";

export const initialState: StageState = {
  pose: "ambient",
  detected: false,
  alert: false,
  response: false,
  agent: "standby",
  evidence: 0,
  examined: 0,
  enough: "unknown",
  finding: "none",
  proposed: false,
};

/** The stage state after playing every beat up to and including `beatIndex`. */
export function resolveState(scenario: Scenario, beatIndex: number): StageState {
  let state = initialState;
  const last = Math.min(beatIndex, scenario.beats.length - 1);
  for (let i = 0; i <= last; i += 1) {
    const patch = scenario.beats[i]?.set;
    if (patch) state = { ...state, ...patch };
  }
  return state;
}

/** Frames on the agent's table for the current evidence pass. */
export function visibleFrames(scenario: Scenario, state: StageState) {
  return scenario.frames.filter((frame) => frame.pass <= state.evidence);
}

/** Narration for a beat. The outage story rotates its cause on each loop. */
export function narrationFor(scenario: Scenario, beat: Beat, loop: number): string {
  if (beat.say) return beat.say;
  const outage = outageFor(scenario, loop);
  return outage?.say ?? "";
}

export function outageFor(scenario: Scenario, loop: number) {
  const outages = scenario.outages;
  if (!outages || outages.length === 0) return undefined;
  return outages[loop % outages.length];
}
