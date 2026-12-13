import { describe, expect, it } from "vitest";
import { capabilities } from "../capabilities/capabilities";
import { initialState, narrationFor, resolveState, visibleFrames } from "./resolve";
import { scenarios } from "./scenarios";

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

  it("starts the armed robbery response before any investigation", () => {
    const index = scenarios.findIndex((s) => s.product === "armed-robbery");
    const states = everyState(index);
    const responseAt = states.findIndex((s) => s.response);
    const agentAt = states.findIndex((s) => s.agent !== "standby");
    expect(responseAt).toBeGreaterThan(-1);
    expect(responseAt).toBeLessThan(agentAt);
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

describe("capabilities", () => {
  it("states today and proposed for all nine requested areas", () => {
    expect(capabilities).toHaveLength(9);
    for (const capability of capabilities) {
      expect(capability.today.length).toBeGreaterThan(20);
      expect(capability.next.length).toBeGreaterThan(0);
    }
  });
});
