import { ChevronLeft, ChevronRight, Minimize2, Pause, Play } from "lucide-react";
import { formatTimeMs } from "../engine/timeline";
import type { ScenarioBeat, ScenarioDefinition } from "../engine/types";
import { MaturityBadge } from "./MaturityBadge";

interface PresentationOverlayProps {
  scenario: ScenarioDefinition;
  beat: ScenarioBeat;
  beatIndex: number;
  timeMs: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onExit: () => void;
  onSelectScenario: (id: string) => void;
  scenarios: ScenarioDefinition[];
}

export function PresentationOverlay({
  scenario,
  beat,
  beatIndex,
  timeMs,
  isPlaying,
  onTogglePlay,
  onPrev,
  onNext,
  onExit,
  onSelectScenario,
  scenarios,
}: PresentationOverlayProps) {
  return (
    <>
      {/* Top minimal presentation HUD */}
      <div
        className="absolute top-3 right-4 left-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-2.5"
        style={{
          backgroundColor: "var(--surface-panel)",
          border: "1px solid var(--border-strong)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-sm font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            Neuvi Investigation Studio
          </span>
          <span
            className="font-mono-tabular rounded px-2 py-0.5 text-xs font-bold"
            style={{
              backgroundColor: "var(--status-info-bg)",
              color: "var(--status-info)",
              border: "1px solid var(--status-info)",
            }}
          >
            SYNTHETIC SIMULATION
          </span>
          <select
            aria-label="Presentation scenario"
            value={scenario.id}
            onChange={(e) => onSelectScenario(e.target.value)}
            className="rounded-md px-2.5 py-1 text-xs font-medium"
            style={{
              backgroundColor: "var(--surface-elevated)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.shortCode}: {s.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono-tabular text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
            Step {beatIndex + 1} / {scenario.beats.length} · {formatTimeMs(timeMs)}
          </span>
          <button
            type="button"
            onClick={onExit}
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: "var(--surface-elevated)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-strong)",
            }}
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Exit Presentation (Esc)
          </button>
        </div>
      </div>

      {/* Bottom-left projector-scale narration card */}
      <div
        className="absolute right-4 bottom-4 left-4 z-30 mx-auto max-w-4xl rounded-xl p-4"
        style={{
          backgroundColor: "var(--surface-panel)",
          border: "1px solid var(--border-strong)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <MaturityBadge maturity={beat.maturity} />
              <span
                className="font-mono-tabular rounded px-1.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: "var(--status-verified-bg)",
                  color: "var(--status-verified)",
                }}
              >
                operational: {beat.decision.operationalDelivery}
              </span>
              {beat.decision.reasonCode && (
                <span
                  className="font-mono-tabular rounded px-1.5 py-0.5 text-[11px]"
                  style={{
                    backgroundColor: "var(--status-warning-bg)",
                    color: "var(--status-warning)",
                  }}
                >
                  {beat.decision.reasonCode}
                </span>
              )}
            </div>
            <h2 className="mt-2 text-lg font-bold leading-snug" style={{ color: "var(--text-primary)" }}>
              {beat.title}
            </h2>
            <p className="mt-1 text-[15px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {beat.summary}
            </p>
          </div>

          {/* Presentation controls */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              disabled={beatIndex === 0}
              aria-label="Previous slide"
              className="flex h-9 w-9 items-center justify-center rounded-lg disabled:opacity-40"
              style={{
                backgroundColor: "var(--surface-elevated)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pause presentation" : "Play presentation"}
              className="flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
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
              onClick={onNext}
              disabled={beatIndex >= scenario.beats.length - 1}
              aria-label="Next slide"
              className="flex h-9 w-9 items-center justify-center rounded-lg disabled:opacity-40"
              style={{
                backgroundColor: "var(--surface-elevated)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Key metrics & progress */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex flex-wrap gap-2">
            {beat.metrics.map((m) => (
              <span
                key={m.label}
                className="font-mono-tabular rounded px-2 py-0.5 text-xs"
                style={{
                  backgroundColor: "var(--surface-subtle)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                {m.label}: <strong style={{ color: "var(--text-primary)" }}>{m.value}</strong>
              </span>
            ))}
          </div>
          <span className="font-mono-tabular text-[11px]" style={{ color: "var(--text-muted)" }}>
            Keys: ←/→ step · Space play · Esc exit
          </span>
        </div>
      </div>
    </>
  );
}
