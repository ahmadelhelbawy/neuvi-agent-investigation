import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { formatTimeMs } from "../engine/timeline";
import type { ScenarioDefinition } from "../engine/types";

interface PlaybackBarProps {
  scenario: ScenarioDefinition;
  timeMs: number;
  beatIndex: number;
  isPlaying: boolean;
  speed: number;
  onTogglePlay: () => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onReset: () => void;
  onSeek: (timeMs: number) => void;
  onSelectBeat: (index: number) => void;
  onSpeedChange: (speed: number) => void;
}

const SPEEDS = [0.5, 1, 2] as const;

export function PlaybackBar({
  scenario,
  timeMs,
  beatIndex,
  isPlaying,
  speed,
  onTogglePlay,
  onStepPrev,
  onStepNext,
  onReset,
  onSeek,
  onSelectBeat,
  onSpeedChange,
}: PlaybackBarProps) {
  return (
    <footer
      aria-label="Simulation Playback Controls"
      className="flex flex-col gap-2 px-4 py-2.5"
      style={{
        backgroundColor: "var(--surface-panel)",
        borderTop: "1px solid var(--border-subtle)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Transport buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onStepPrev}
            disabled={beatIndex === 0}
            aria-label="Previous step"
            title="Previous step (Left Arrow)"
            className="flex h-8 w-8 items-center justify-center rounded-md disabled:opacity-40"
            style={{
              backgroundColor: "var(--surface-elevated)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Pause simulation" : "Play simulation"}
            title="Play / Pause (Space)"
            className="flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold"
            style={{
              backgroundColor: "var(--status-info-bg)",
              border: "1px solid var(--status-info)",
              color: "var(--status-info)",
            }}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? "Pause" : "Play"}
          </button>

          <button
            type="button"
            onClick={onStepNext}
            disabled={beatIndex >= scenario.beats.length - 1}
            aria-label="Next step"
            title="Next step (Right Arrow)"
            className="flex h-8 w-8 items-center justify-center rounded-md disabled:opacity-40"
            style={{
              backgroundColor: "var(--surface-elevated)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onReset}
            aria-label="Reset scenario"
            title="Reset to start"
            className="flex h-8 w-8 items-center justify-center rounded-md"
            style={{
              backgroundColor: "var(--surface-elevated)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <div
            className="ml-1 flex items-center rounded-md p-0.5"
            style={{
              backgroundColor: "var(--surface-subtle)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSpeedChange(s)}
                className="font-mono-tabular rounded px-2 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: speed === s ? "var(--surface-elevated)" : "transparent",
                  color: speed === s ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>

        {/* Scrubber */}
        <div className="flex min-w-[240px] flex-1 items-center gap-3">
          <input
            type="range"
            min={0}
            max={scenario.totalDurationMs}
            step={50}
            value={timeMs}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Timeline scrubber"
            className="h-2 flex-1 cursor-pointer accent-[var(--status-info)]"
          />
          <div className="font-mono-tabular flex shrink-0 items-center gap-2 text-xs">
            <span style={{ color: "var(--text-primary)" }}>{formatTimeMs(timeMs)}</span>
            <span style={{ color: "var(--text-muted)" }}>/</span>
            <span style={{ color: "var(--text-secondary)" }}>
              {formatTimeMs(scenario.totalDurationMs)}
            </span>
            {scenario.compressedGaps && (
              <span
                className="rounded px-1.5 py-0.5 text-[10px]"
                style={{
                  backgroundColor: "var(--status-warning-bg)",
                  color: "var(--status-warning)",
                }}
              >
                60s gap
              </span>
            )}
          </div>
        </div>

        {/* Step counter */}
        <span
          className="font-mono-tabular text-xs font-semibold"
          style={{ color: "var(--text-secondary)" }}
        >
          Step {beatIndex + 1} / {scenario.beats.length}
        </span>
      </div>

      {/* Clickable milestone pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {scenario.beats.map((b, idx) => {
          const active = idx === beatIndex;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => onSelectBeat(idx)}
              className="flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors"
              style={{
                backgroundColor: active ? "var(--status-info-bg)" : "var(--surface-elevated)",
                color: active ? "var(--status-info)" : "var(--text-secondary)",
                border: `1px solid ${active ? "var(--status-info)" : "var(--border-subtle)"}`,
              }}
            >
              <span className="font-mono-tabular text-[10px] opacity-75">
                {formatTimeMs(b.timeMs)}
              </span>
              <span className="max-w-[190px] truncate">{b.title.replace(/^\d+\.\s*/, "")}</span>
            </button>
          );
        })}
      </div>
    </footer>
  );
}
