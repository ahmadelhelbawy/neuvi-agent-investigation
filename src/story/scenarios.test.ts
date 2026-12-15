import { describe, expect, it } from "vitest";
import manifest from "../../public/footage/manifest.json";
import { capabilities } from "../capabilities/capabilities";
import { clips, counterDay, counterNight, freezer, sweets, toiletries } from "./footage";
import { initialState, narrationFor, resolveCue, resolveState, visibleFrames } from "./resolve";
import { scenarios } from "./scenarios";
import type { ClipStill } from "./types";

const everyState = (index: number) => {
  const scenario = scenarios[index]!;
  return scenario.beats.map((_, beat) => resolveState(scenario, beat));
};

describe("the five situations", () => {
  it("covers suspicious, benign, urgent, uncertain and unavailable outcomes", () => {
    expect(scenarios.map((s) => s.verdict)).toEqual(["suspicious", "benign", "urgent", "uncertain", "unavailable"]);
  });

  it("starts every situation from a quiet stage", () => {
    for (const scenario of scenarios) {
      const first = resolveState(scenario, 0);
      expect(first.alert).toBe(false);
      expect(first.agent).toBe(initialState.agent);
    }
  });

  it("always delivers the alert before the agent starts work", () => {
    scenarios.forEach((scenario, index) => {
      const states = everyState(index);
      const alertAt = states.findIndex((s) => s.alert);
      const agentAt = states.findIndex((s) => s.agent !== "standby");
      expect(alertAt, scenario.id).toBeGreaterThan(-1);
      expect(agentAt, scenario.id).toBeGreaterThan(alertAt);
    });
  });

  it("never takes an alert back once delivered", () => {
    scenarios.forEach((_, index) => {
      const states = everyState(index);
      const alertAt = states.findIndex((s) => s.alert);
      expect(states.slice(alertAt).every((s) => s.alert)).toBe(true);
    });
  });

  it("starts the armed robbery response before the agent does anything", () => {
    const armed = scenarios.filter((s) => s.product === "armed-robbery");
    expect(armed.length).toBeGreaterThan(0);
    for (const scenario of armed) {
      const states = everyState(scenarios.indexOf(scenario));
      const responseAt = states.findIndex((s) => s.response);
      const agentAt = states.findIndex((s) => s.agent !== "standby");
      expect(responseAt, scenario.id).toBeGreaterThan(-1);
      expect(responseAt, scenario.id).toBeLessThan(agentAt);
    }
  });

  it("still delivers the alert when the agent is unavailable", () => {
    const index = scenarios.findIndex((s) => s.verdict === "unavailable");
    const scenario = scenarios[index]!;
    const last = everyState(index).at(-1)!;
    expect(last.alert).toBe(true);
    expect(last.agent).toBe("down");
    expect(scenario.frames).toHaveLength(0);
    const down = scenario.beats.find((beat) => beat.id === "down")!;
    const causes = [0, 1, 2].map((loop) => narrationFor(scenario, down, loop));
    expect(new Set(causes).size).toBe(3);
  });

  it("asks for more evidence at most once per situation", () => {
    for (const scenario of scenarios) {
      const requests = scenario.beats.filter((beat) => beat.set?.agent === "request");
      expect(requests.length, scenario.id).toBeLessThanOrEqual(1);
      expect(scenario.frames.length, scenario.id).toBeLessThanOrEqual(4);
    }
  });

  it("only shows follow-up frames after the follow-up", () => {
    const scenario = scenarios.find((s) => s.id === "false-alarm")!;
    const before = resolveState(scenario, scenario.beats.findIndex((b) => b.id === "check-no"));
    const after = resolveState(scenario, scenario.beats.findIndex((b) => b.id === "regather"));
    expect(visibleFrames(scenario, before)).toHaveLength(2);
    expect(visibleFrames(scenario, after)).toHaveLength(3);
  });

  it("marks every proposed step as proposed", () => {
    for (const scenario of scenarios) {
      for (const beat of scenario.beats) {
        if (beat.set?.proposed) expect(beat.tone, `${scenario.id}/${beat.id}`).toBe("proposed");
      }
    }
  });

  it("ends each situation with what the retailer gains", () => {
    for (const scenario of scenarios) expect(scenario.beats.at(-1)?.tone).toBe("gain");
  });

  it("keeps findings free of accusations and all-clears", () => {
    const banned = /\b(thief|stole|stolen|guilty|criminal|all[- ]clear|scene is safe)\b/i;
    for (const scenario of scenarios) {
      const text = [scenario.finding.headline, scenario.finding.summary, ...scenario.frames.map((f) => f.observation)].join(" ");
      expect(text).not.toMatch(banned);
    }
  });
});

type ManifestClip = {
  file: string;
  width: number;
  height: number;
  fps: number;
  duration: number;
  poster: string;
  stills: Record<string, { file: string; time: number }>;
  detectorOverlay?: { time: number; overlay: string | null }[];
};
const recorded = manifest as Record<string, ManifestClip>;
const withFootage = scenarios.filter((scenario) => scenario.footage);
const fileOf = (src: string) => src.split("/").pop();

describe("recorded footage", () => {
  it("describes the clips exactly as the footage pipeline wrote them", () => {
    expect(clips.map((clip) => clip.id).sort()).toEqual(Object.keys(recorded).sort());
    for (const clip of clips) {
      const written = recorded[clip.id]!;
      expect(fileOf(clip.src)).toBe(written.file);
      expect(fileOf(clip.poster)).toBe(written.poster);
      expect([clip.width, clip.height, clip.fps]).toEqual([written.width, written.height, written.fps]);
      expect(clip.duration).toBeCloseTo(written.duration, 2);
      expect(clip.detectorOverlay).toBe(written.detectorOverlay ? "recorded" : "none");
    }
  });

  it("places every still at the time its frame was taken from the clip", () => {
    const sets: Record<string, Record<string, unknown>> = {
      freezer,
      sweets,
      "counter-day": counterDay,
      "counter-night": counterNight,
      toiletries,
    };
    for (const [id, set] of Object.entries(sets)) {
      const stills = Object.entries(set).filter(([, value]) => typeof value === "object" && value !== null && "time" in value) as [string, ClipStill][];
      expect(stills.length, id).toBeGreaterThan(0);
      for (const [name, still] of stills) {
        const written = recorded[id]!.stills[name];
        expect(written, `${id}/${name}`).toBeDefined();
        expect(fileOf(still.src)).toBe(written!.file);
        expect(still.time).toBeCloseTo(written!.time, 3);
      }
    }
  });

  it("plays a recording in every situation, and takes every picture from that recording", () => {
    for (const scenario of scenarios) {
      const clip = scenario.footage;
      expect(clips, scenario.id).toContain(clip);
      const ownStill = (src: string) => fileOf(src)!.startsWith(`${clip.id}-`);
      for (const frame of scenario.frames) expect(ownStill(frame.still.src), `${scenario.id}/${frame.label}`).toBe(true);
      expect(ownStill(scenario.alertStill.src), scenario.id).toBe(true);
    }
    // One recording per situation: no clip stands in for two cameras.
    expect(new Set(scenarios.map((scenario) => scenario.footage.id)).size).toBe(scenarios.length);
  });

  it("never claims detector output that a clip does not carry", () => {
    for (const scenario of scenarios) {
      const expected = scenario.footage.detectorOverlay === "recorded" ? "recorded" : "simulated";
      expect(scenario.detection.source, scenario.id).toBe(expected);
      if (expected === "simulated") {
        const detect = scenario.beats.find((beat) => beat.set?.detected)!;
        expect(detect.say, scenario.id).toMatch(/simulated/i);
      }
    }
  });

  it("raises the detection on the frame where the recorded label changes", () => {
    const flagged: Record<string, number> = { freezer: freezer.flagged, sweets: sweets.flagged };
    for (const scenario of withFootage.filter((s) => s.detection.source === "recorded")) {
      const clip = scenario.footage!;
      const change = recorded[clip.id]!.detectorOverlay!.find((entry) => entry.overlay === "red")!;
      const at = flagged[clip.id]!;
      // The change is recorded at the start of its frame; the cue aims for the middle of it.
      expect(at - change.time, clip.id).toBeGreaterThanOrEqual(0);
      expect(at - change.time, clip.id).toBeLessThan(1 / clip.fps);
      const detectAt = scenario.beats.findIndex((beat) => beat.set?.detected);
      const detect = scenario.beats[detectAt]!.video!;
      const before = scenario.beats[detectAt - 1]!.video!;
      expect(detect).toMatchObject({ kind: "play", from: at });
      expect(before.kind === "play" && before.to < change.time, clip.id).toBe(true);
    }
  });

  it("keeps every cue inside its clip, and gives each played stretch time to finish", () => {
    for (const scenario of withFootage) {
      const { duration } = scenario.footage!;
      for (const beat of scenario.beats) {
        const cue = beat.video;
        if (!cue) continue;
        const times = cue.kind === "hold" ? [cue.at] : cue.kind === "play" ? [cue.from, cue.to] : cue.kind === "tour" ? cue.times : [];
        for (const time of times) {
          expect(time, `${scenario.id}/${beat.id}`).toBeGreaterThanOrEqual(0);
          expect(time, `${scenario.id}/${beat.id}`).toBeLessThanOrEqual(duration);
        }
        if (cue.kind === "play") {
          expect(cue.to).toBeGreaterThan(cue.from);
          expect(((cue.to - cue.from) / (cue.rate ?? 1)) * 1000, `${scenario.id}/${beat.id}`).toBeLessThanOrEqual(beat.hold);
        }
      }
    }
  });

  it("pulls evidence from exactly the moments the recording shows", () => {
    for (const scenario of withFootage) {
      for (const pass of [1, 2] as const) {
        const frames = scenario.frames.filter((frame) => frame.pass === pass);
        if (frames.length === 0) continue;
        const beat = scenario.beats.find((candidate) => candidate.set?.evidence === pass)!;
        expect(beat.video, `${scenario.id}/${beat.id}`).toEqual({ kind: "tour", times: frames.map((frame) => frame.still!.time) });
      }
    }
  });

  it("rests the recording on a frame that is on the table while the agent reads", () => {
    for (const scenario of withFootage) {
      scenario.beats.forEach((beat, index) => {
        if (beat.set?.agent !== "understand" && beat.set?.examined === undefined) return;
        const { cue } = resolveCue(scenario, index);
        const state = resolveState(scenario, index);
        const onTable = visibleFrames(scenario, state).map((frame) => frame.still!.time);
        const at = cue.kind === "hold" ? cue.at : cue.kind === "tour" ? cue.times.at(-1) : undefined;
        expect(onTable, `${scenario.id}/${beat.id}`).toContain(at);
      });
    }
  });

  it("continues a replay across beats instead of restarting it", () => {
    for (const scenario of withFootage) {
      const start = scenario.beats.findIndex((beat) => beat.video?.kind === "replay");
      if (start < 0) continue;
      const keys = scenario.beats.slice(start).map((_, offset) => resolveCue(scenario, start + offset));
      if (keys.every((entry) => entry.cue.kind === "replay")) expect(new Set(keys.map((entry) => entry.key)).size, scenario.id).toBe(1);
    }
  });
});

describe("the agent's questions", () => {
  it("answers a question only from a frame the agent has read", () => {
    for (const scenario of scenarios) {
      for (const check of scenario.checks) {
        if (check.after === null) {
          expect(check.open, `${scenario.id}: ${check.ask}`).toBeTruthy();
          continue;
        }
        expect(check.answer.length, `${scenario.id}: ${check.ask}`).toBeGreaterThan(0);
        expect(check.after).toBeLessThanOrEqual(scenario.frames.length);
        if (check.frame) {
          expect(scenario.frames[check.frame - 1], `${scenario.id}: ${check.ask}`).toBeDefined();
          expect(check.after).toBeGreaterThanOrEqual(check.frame);
        }
      }
    }
  });

  it("leaves a question open in every situation that asks for more evidence", () => {
    for (const scenario of scenarios) {
      const askAt = scenario.beats.findIndex((beat) => beat.set?.agent === "request");
      if (askAt < 0) continue;
      const state = resolveState(scenario, askAt);
      const open = scenario.checks.filter((check) => check.after === null || state.examined < check.after);
      expect(open.length, scenario.id).toBeGreaterThan(0);
      expect(scenario.request, scenario.id).toBeTruthy();
    }
  });

  it("says it cannot tell when a question stays open to the end", () => {
    for (const scenario of scenarios) {
      if (scenario.checks.some((check) => check.after === null)) expect(scenario.verdict, scenario.id).toBe("uncertain");
    }
  });
});

describe("capabilities", () => {
  it("states today and proposed for all nine requested areas", () => {
    expect(capabilities).toHaveLength(9);
    for (const capability of capabilities) {
      expect(capability.today.length).toBeGreaterThan(20);
      expect(capability.next.length).toBeGreaterThan(0);
    }
  });
});
