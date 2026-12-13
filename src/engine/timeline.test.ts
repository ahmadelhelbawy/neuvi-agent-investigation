import { describe, expect, it } from "vitest";
import { SCENARIOS } from "./scenarios";
import { applyScenarioVariant, formatTimeMs, getStepTimeMs, resolveTimelineAt } from "./timeline";
import { ARCHITECTURE_EDGES, ARCHITECTURE_NODES } from "./topology";

describe("Neuvi Investigation Studio — scenario, variant & citation integrity", () => {
  const validNodeIds = new Set(ARCHITECTURE_NODES.map((n) => n.id));
  const validEdgeIds = new Set(ARCHITECTURE_EDGES.map((e) => e.id));

  const allResolvedConfigs = SCENARIOS.flatMap((scenario) => {
    if (!scenario.variants || scenario.variants.length === 0) {
      return [{ label: scenario.id, resolved: scenario }];
    }
    return scenario.variants.map((variant) => ({
      label: `${scenario.id}:${variant.id}`,
      resolved: applyScenarioVariant(scenario, variant.id),
    }));
  });

  it("defines 6 complete scenarios covering current QA-01, implemented, and proposed capabilities", () => {
    expect(SCENARIOS).toHaveLength(6);
    expect(SCENARIOS.some((s) => s.maturity === "qa01_verified")).toBe(true);
    expect(SCENARIOS.some((s) => s.maturity === "implemented")).toBe(true);
    expect(SCENARIOS.some((s) => s.maturity === "proposed")).toBe(true);
  });

  it("validates every node, edge, timestamp, delivery invariant, and evidence citation across all scenarios and variants", () => {
    for (const { label, resolved } of allResolvedConfigs) {
      let prevTime = -1;
      for (const beat of resolved.beats) {
        expect(beat.timeMs, `${label} ${beat.id} monotonic`).toBeGreaterThan(prevTime);
        expect(beat.timeMs, `${label} ${beat.id} within duration`).toBeLessThanOrEqual(
          resolved.totalDurationMs,
        );
        prevTime = beat.timeMs;

        for (const id of beat.focusNodes) {
          expect(validNodeIds.has(id), `${label} focusNode ${id}`).toBe(true);
        }
        for (const id of Object.keys(beat.nodeStates)) {
          expect(validNodeIds.has(id as never), `${label} nodeState ${id}`).toBe(true);
        }
        for (const packet of beat.activeEdges) {
          expect(validEdgeIds.has(packet.edgeId), `${label} edge ${packet.edgeId}`).toBe(true);
        }

        // Operational delivery invariant must never be violated
        expect(beat.decision.operationalDelivery, `${label} ${beat.id}`).toBe("deliver");

        // Every observation citation must resolve to an evidence frame visible in that beat
        const frameLabels = new Set(beat.evidenceFrames.map((f) => f.label));
        for (const obs of beat.decision.observations) {
          for (const citation of obs.citations) {
            expect(
              frameLabels.has(citation),
              `${label} ${beat.id} unresolved citation ${citation}`,
            ).toBe(true);
          }
        }
      }
    }
  });

  it("enforces coherent divergent terminal paths for Lab 16s timeout, worker crash, and tampered SHA-256", () => {
    const s2 = SCENARIOS.find((s) => s.id === "false-positive-filtering")!;
    const timeout = applyScenarioVariant(s2, "timeout_fail_open");
    expect(timeout.totalDurationMs).toBeGreaterThanOrEqual(16000);
    expect(timeout.beats.at(-1)!.timeMs).toBe(16000);
    expect(timeout.beats.at(-1)!.decision.shadowOutcome).toBe("lab_16s_timeout_deliver");

    const s4 = SCENARIOS.find((s) => s.id === "provider-failures")!;
    const crash = applyScenarioVariant(s4, "crash_after_reserve");
    expect(crash.beats).toHaveLength(2);
    expect(crash.beats.at(-1)!.decision.reasonCode).toBe("provider_outcome_unknown");

    const s5 = SCENARIOS.find((s) => s.id === "human-preemption-integrity")!;
    const tampered = applyScenarioVariant(s5, "tampered_sha256");
    expect(tampered.beats).toHaveLength(2);
    expect(tampered.beats.at(-1)!.decision.investigationStatus).toBe("inconclusive");
    expect(tampered.beats.at(-1)!.decision.reasonCode).toBe("evidence_insufficient");
  });

  it("resolves timeline deterministically across forward stepping and backward scrubbing", () => {
    const s1 = SCENARIOS[0]!;
    const tMid = 6200;
    const forward = resolveTimelineAt(s1, tMid);
    const afterEnd = resolveTimelineAt(s1, s1.totalDurationMs);
    const scrubbedBack = resolveTimelineAt(s1, tMid);

    expect(afterEnd.beatIndex).toBe(s1.beats.length - 1);
    expect(scrubbedBack).toEqual(forward);
    expect(scrubbedBack.beatProgress).toBeGreaterThanOrEqual(0);
    expect(scrubbedBack.beatProgress).toBeLessThanOrEqual(1);
    expect(getStepTimeMs(s1, 2)).toBe(s1.beats[2]!.timeMs);
  });

  it("formats sub-minute and multi-minute timestamps accurately", () => {
    expect(formatTimeMs(6053)).toBe("6.05s");
    expect(formatTimeMs(65000)).toBe("1m 05.0s");
  });
});
