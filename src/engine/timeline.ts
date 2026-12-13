import type { ScenarioBeat, ScenarioDefinition } from "./types";

export interface ResolvedTimelineFrame {
  scenario: ScenarioDefinition;
  beat: ScenarioBeat;
  beatIndex: number;
  totalBeats: number;
  timeMs: number;
  /** Progress within the active beat in [0, 1] for deterministic packet animation */
  beatProgress: number;
}

export function applyScenarioVariant(
  scenario: ScenarioDefinition,
  variantId?: string,
): ScenarioDefinition {
  if (!variantId || !scenario.variants) return scenario;
  const variant = scenario.variants.find((v) => v.id === variantId);
  if (!variant) return scenario;

  if (variant.beats) {
    return {
      ...scenario,
      totalDurationMs: variant.totalDurationMs ?? scenario.totalDurationMs,
      compressedGaps: variant.compressedGaps ?? false,
      beats: variant.beats,
    };
  }

  if (!variant.overrideBeats) return scenario;

  return {
    ...scenario,
    totalDurationMs: variant.totalDurationMs ?? scenario.totalDurationMs,
    compressedGaps: variant.compressedGaps ?? scenario.compressedGaps,
    beats: scenario.beats.map((beat) => {
      const override = variant.overrideBeats?.[beat.id];
      if (!override) return beat;
      return {
        ...beat,
        ...override,
        nodeStates: override.nodeStates ?? beat.nodeStates,
        activeEdges: override.activeEdges ?? beat.activeEdges,
        evidenceFrames: override.evidenceFrames ?? beat.evidenceFrames,
        decision: override.decision ?? beat.decision,
        metrics: override.metrics ?? beat.metrics,
      };
    }),
  };
}

/**
 * Pure deterministic lookup mapping logical timeMs -> active beat & packet progress.
 * Zero randomness, zero Date.now(), identical across reloads, scrubbing, and stepping.
 */
export function resolveTimelineAt(
  scenario: ScenarioDefinition,
  rawTimeMs: number,
): ResolvedTimelineFrame {
  const clamped = Math.max(0, Math.min(Math.round(rawTimeMs), scenario.totalDurationMs));
  const beats = scenario.beats;

  let beatIndex = 0;
  for (let i = 0; i < beats.length; i += 1) {
    const candidate = beats[i];
    if (candidate && clamped >= candidate.timeMs) {
      beatIndex = i;
    } else {
      break;
    }
  }

  const beat = beats[beatIndex]!;
  const elapsedInBeat = Math.max(0, clamped - beat.timeMs);
  const beatProgress = beat.durationMs > 0 ? Math.min(1, elapsedInBeat / beat.durationMs) : 1;

  return {
    scenario,
    beat,
    beatIndex,
    totalBeats: beats.length,
    timeMs: clamped,
    beatProgress,
  };
}

export function getStepTimeMs(scenario: ScenarioDefinition, targetIndex: number): number {
  const safeIndex = Math.max(0, Math.min(targetIndex, scenario.beats.length - 1));
  return scenario.beats[safeIndex]?.timeMs ?? 0;
}

export function formatTimeMs(ms: number): string {
  const totalSeconds = ms / 1000;
  if (totalSeconds >= 60) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = (totalSeconds % 60).toFixed(1).padStart(4, "0");
    return `${mins}m ${secs}s`;
  }
  return `${totalSeconds.toFixed(2)}s`;
}
