import { describe, expect, it } from "vitest";
import { DEMO_SCENARIOS } from "./demoScenarios";

describe("Demo View — executive scenarios & storytelling integrity", () => {
  it("provides all 5 required high-value business scenarios", () => {
    expect(DEMO_SCENARIOS).toHaveLength(5);
    const ids = DEMO_SCENARIOS.map((s) => s.id);
    expect(ids).toEqual([
      "demo-suspicious",
      "demo-false-positive",
      "demo-unclear",
      "demo-serious-threat",
      "demo-fail-open",
    ]);
  });

  it("ensures calm dwell durations (>= 3.8s) and non-empty plain-language narratives & evidence", () => {
    for (const scenario of DEMO_SCENARIOS) {
      expect(scenario.steps.length).toBeGreaterThanOrEqual(4);
      for (const step of scenario.steps) {
        expect(step.dwellMs, `${scenario.id}:${step.id}`).toBeGreaterThanOrEqual(3800);
        expect(step.headline.length).toBeGreaterThan(10);
        expect(step.agentThoughts.length).toBeGreaterThanOrEqual(2);
        expect(step.evidenceCards.length).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("activates the Immediate Bypass arc on Serious Threat and Fail-Open arc on Agent Unavailable", () => {
    const threat = DEMO_SCENARIOS.find((s) => s.id === "demo-serious-threat")!;
    const failOpen = DEMO_SCENARIOS.find((s) => s.id === "demo-fail-open")!;

    expect(threat.steps.some((s) => s.bypassArc === "urgent")).toBe(true);
    expect(failOpen.steps.some((s) => s.bypassArc === "fail_open")).toBe(true);
  });
});
