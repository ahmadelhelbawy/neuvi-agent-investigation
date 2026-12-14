import type { Beat, Scenario, StageState, VideoCue } from "./types";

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

/**
 * What the recording is doing on a beat, and a key that changes only when the
 * video has to start something new.
 *
 * A beat without a cue stays where the previous one ended: a played stretch
 * rests on its last frame, a tour on its last stop. A replay carries on across
 * beats without restarting, which is why its key is the beat it began on.
 */
export function resolveCue(scenario: Scenario, beatIndex: number): { cue: VideoCue; key: string } {
  const last = Math.min(beatIndex, scenario.beats.length - 1);
  for (let i = last; i >= 0; i -= 1) {
    const cue = scenario.beats[i]?.video;
    if (!cue) continue;
    if (i === last) return { cue, key: `${i}` };
    if (cue.kind === "replay") return { cue, key: `${i}` };
    if (cue.kind === "play") return { cue: { kind: "hold", at: cue.to }, key: `${last}` };
    if (cue.kind === "tour") return { cue: { kind: "hold", at: cue.times[cue.times.length - 1] ?? 0 }, key: `${last}` };
    return { cue, key: `${last}` };
  }
  return { cue: { kind: "hold", at: 0 }, key: `${last}` };
}
