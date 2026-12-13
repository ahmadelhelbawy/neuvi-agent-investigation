import {
  ChevronLeft,
  ChevronRight,
  Minimize2,
  Pause,
  Play,
  Repeat,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DemoFlowStage } from "./DemoFlowStage";
import { DEMO_SCENARIOS } from "./demoScenarios";
import { DemoStoryPanel } from "./DemoStoryPanel";
import type { DemoStageId } from "./demoTypes";

interface DemoViewProps {
  presentationMode: boolean;
  reducedMotion: boolean;
  onExitPresentation: () => void;
}

export function DemoView({
  presentationMode,
  reducedMotion,
  onExitPresentation,
}: DemoViewProps) {
  const [scenarioIndex, setScenarioIndex] = useState<number>(0);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [stepProgress, setStepProgress] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [autoTour, setAutoTour] = useState<boolean>(false);
  const [calmPace, setCalmPace] = useState<"calm" | "standard">("calm");
  const [showRoadmapPreview, setShowRoadmapPreview] = useState<boolean>(false);

  const scenario = DEMO_SCENARIOS[scenarioIndex] ?? DEMO_SCENARIOS[0]!;
  const step = scenario.steps[stepIndex] ?? scenario.steps[0]!;

  // Continuous living simulation engine: runs calmly forever until paused
  const lastTickRef = useRef<number | null>(null);
  const progressRef = useRef<number>(0);

  useEffect(() => {
    progressRef.current = stepProgress;
  }, [stepProgress]);

  useEffect(() => {
    if (!isRunning) {
      lastTickRef.current = null;
      return;
    }

    let rafId = 0;
    const paceMultiplier = calmPace === "calm" ? 1.0 : 1.45;

    const tick = (now: number) => {
      if (document.visibilityState === "hidden") {
        lastTickRef.current = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const prev = lastTickRef.current ?? now;
      lastTickRef.current = now;
      const dt = Math.min(80, Math.max(0, now - prev));
      const effectiveDwell = step.dwellMs / paceMultiplier;

      const nextProgress = progressRef.current + dt / effectiveDwell;
      if (nextProgress >= 1) {
        progressRef.current = 0;
        setStepProgress(0);
        setStepIndex((currStep) => {
          if (currStep + 1 < scenario.steps.length) {
            return currStep + 1;
          }
          // Continuously loop this scenario OR seamlessly glide into the next scenario when Auto-Tour is on
          if (autoTour) {
            setScenarioIndex((currScen) => (currScen + 1) % DEMO_SCENARIOS.length);
          }
          return 0;
        });
      } else {
        progressRef.current = nextProgress;
        setStepProgress(nextProgress);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning, calmPace, step.dwellMs, scenario.steps.length, autoTour]);

  const selectScenario = useCallback((idx: number) => {
    setScenarioIndex(idx);
    setStepIndex(0);
    progressRef.current = 0;
    setStepProgress(0);
  }, []);

  const stepPrev = useCallback(() => {
    progressRef.current = 0;
    setStepProgress(0);
    setStepIndex((curr) => (curr > 0 ? curr - 1 : scenario.steps.length - 1));
  }, [scenario.steps.length]);

  const stepNext = useCallback(() => {
    progressRef.current = 0;
    setStepProgress(0);
    setStepIndex((curr) => (curr + 1 < scenario.steps.length ? curr + 1 : 0));
  }, [scenario.steps.length]);

  const handleStageClick = useCallback(
    (stageId: DemoStageId) => {
      const matchIdx = scenario.steps.findIndex(
        (s) => s.activeStage === stageId || s.parallelStage === stageId,
      );
      if (matchIdx >= 0) {
        setStepIndex(matchIdx);
        progressRef.current = 0;
        setStepProgress(0);
      }
    },
    [scenario.steps],
  );

  // Safe keyboard controls for Demo View (respects modifiers, inputs, dialogs, and focused buttons)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable ||
          target.closest('[role="dialog"]'))
      ) {
        return;
      }

      if (e.key === " ") {
        if (target && (target.tagName === "BUTTON" || target.closest("button, a"))) return;
        e.preventDefault();
        setIsRunning((r) => !r);
      } else if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        stepNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        stepPrev();
      } else if (e.key === "Escape" && presentationMode) {
        e.preventDefault();
        onExitPresentation();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepNext, stepPrev, presentationMode, onExitPresentation]);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Minimal Fullscreen Presentation Header */}
      {presentationMode && (
        <div
          className="flex shrink-0 items-center justify-between gap-3 px-6 py-3"
          style={{
            backgroundColor: "var(--surface-panel)",
            borderBottom: "1px solid var(--border-subtle)",
          }}
        >
          <div className="flex items-center gap-3">
            <span className="text-base font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
              Neuvi Investigation Agent
            </span>
            <span
              className="font-mono-tabular rounded-md px-2 py-0.5 text-xs font-bold"
              style={{
                backgroundColor: "var(--status-info-bg)",
                color: "var(--status-info)",
                border: "1px solid var(--status-info)",
              }}
            >
              LIVE SIMULATION
            </span>
            <span className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
              {scenario.title}
            </span>
          </div>

          <button
            type="button"
            onClick={onExitPresentation}
            className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: "var(--surface-elevated)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-strong)",
            }}
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Exit Fullscreen (Esc)
          </button>
        </div>
      )}

      {/* Scenario Selector Ribbon (clean, spacious, executive-readable) */}
      <div
        className="flex shrink-0 items-center justify-between gap-3 px-5 py-2.5"
        style={{
          backgroundColor: "var(--surface-subtle)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div role="tablist" aria-label="Demo scenarios" className="flex flex-wrap items-center gap-1.5">
          {DEMO_SCENARIOS.map((sc, idx) => {
            const active = idx === scenarioIndex;
            const accent =
              sc.categoryTone === "urgent"
                ? "var(--status-critical)"
                : sc.categoryTone === "filtered"
                  ? "var(--status-verified)"
                  : sc.categoryTone === "warning"
                    ? "var(--status-warning)"
                    : "var(--status-info)";
            const bg =
              sc.categoryTone === "urgent"
                ? "var(--status-critical-bg)"
                : sc.categoryTone === "filtered"
                  ? "var(--status-verified-bg)"
                  : sc.categoryTone === "warning"
                    ? "var(--status-warning-bg)"
                    : "var(--status-info-bg)";

            return (
              <button
                key={sc.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => selectScenario(idx)}
                className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: active ? bg : "var(--surface-panel)",
                  color: active ? accent : "var(--text-secondary)",
                  border: `1.5px solid ${active ? accent : "var(--border-subtle)"}`,
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: active ? accent : "var(--border-strong)" }}
                />
                {sc.shortLabel}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowRoadmapPreview((v) => !v)}
          aria-pressed={showRoadmapPreview}
          className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
          style={{
            backgroundColor: showRoadmapPreview
              ? "var(--maturity-proposed-bg)"
              : "var(--surface-panel)",
            color: showRoadmapPreview ? "var(--maturity-proposed)" : "var(--text-secondary)",
            border: `1px ${showRoadmapPreview ? "dashed" : "solid"} ${
              showRoadmapPreview ? "var(--maturity-proposed)" : "var(--border-subtle)"
            }`,
          }}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {showRoadmapPreview ? "Roadmap V2+: Shown" : "Show Roadmap V2+"}
        </button>
      </div>

      {/* Main Executive Stage + Live Story Strip */}
      <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto py-3">
        <div className="flex min-h-[260px] flex-1 items-center justify-center">
          <DemoFlowStage
            scenario={scenario}
            step={step}
            stepProgress={stepProgress}
            showRoadmapPreview={showRoadmapPreview}
            reducedMotion={reducedMotion}
            onSelectStage={handleStageClick}
          />
        </div>

        <div className="shrink-0 pb-1">
          <DemoStoryPanel
            scenario={scenario}
            step={step}
            stepIndex={stepIndex}
            showRoadmapPreview={showRoadmapPreview}
            presentationMode={presentationMode}
          />
        </div>
      </div>

      {/* Calm Living Control Dock (NO counting seconds / video-clip scrubber) */}
      <footer
        aria-label="Living Simulation Controls"
        className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-5 py-2.5"
        style={{
          backgroundColor: "var(--surface-panel)",
          borderTop: "1px solid var(--border-subtle)",
        }}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className="flex h-8 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold"
            style={{
              backgroundColor: isRunning ? "var(--status-verified-bg)" : "var(--status-info-bg)",
              color: isRunning ? "var(--status-verified)" : "var(--status-info)",
              border: `1px solid ${isRunning ? "var(--status-verified)" : "var(--status-info)"}`,
            }}
          >
            <span
              className={`h-2 w-2 rounded-full ${isRunning && !reducedMotion ? "node-pulse" : ""}`}
              style={{
                backgroundColor: isRunning ? "var(--status-verified)" : "var(--status-info)",
              }}
            />
            {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isRunning ? "Living Flow · Pause" : "Paused · Resume"}
          </button>

          <button
            type="button"
            onClick={stepPrev}
            aria-label="Previous stage"
            title="Previous stage (Left Arrow)"
            className="flex h-8 w-8 items-center justify-center rounded-lg"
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
            onClick={stepNext}
            aria-label="Next stage"
            title="Next stage (Right Arrow)"
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{
              backgroundColor: "var(--surface-elevated)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Clean visual stage dots (click any stage directly) */}
        <div className="flex items-center gap-2">
          {scenario.steps.map((s, idx) => {
            const active = idx === stepIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setStepIndex(idx);
                  progressRef.current = 0;
                  setStepProgress(0);
                }}
                aria-label={`Jump to stage ${idx + 1}: ${s.headline}`}
                className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-all"
                style={{
                  backgroundColor: active ? "var(--status-info-bg)" : "var(--surface-elevated)",
                  color: active ? "var(--status-info)" : "var(--text-muted)",
                  border: `1px solid ${active ? "var(--status-info)" : "var(--border-subtle)"}`,
                }}
              >
                <span className="font-mono-tabular text-[10px] font-bold">{idx + 1}</span>
                {active && <span className="hidden sm:inline max-w-[160px] truncate">{s.outcomeBadge.label}</span>}
              </button>
            );
          })}
        </div>

        {/* Pace & Auto-Tour controls */}
        <div className="flex items-center gap-2">
          <div
            className="flex items-center rounded-lg p-0.5"
            style={{
              backgroundColor: "var(--surface-subtle)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            {(["calm", "standard"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setCalmPace(p)}
                className="rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize"
                style={{
                  backgroundColor: calmPace === p ? "var(--surface-elevated)" : "transparent",
                  color: calmPace === p ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                {p === "calm" ? "Calm Pace" : "Standard"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAutoTour((v) => !v)}
            aria-pressed={autoTour}
            title="Continuously cycle through all 5 scenarios automatically"
            className="flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
            style={{
              backgroundColor: autoTour ? "var(--status-info-bg)" : "var(--surface-elevated)",
              color: autoTour ? "var(--status-info)" : "var(--text-secondary)",
              border: `1px solid ${autoTour ? "var(--status-info)" : "var(--border-subtle)"}`,
            }}
          >
            <Repeat className="h-3.5 w-3.5" />
            {autoTour ? "Auto-Tour On" : "Auto-Tour"}
          </button>
        </div>
      </footer>

      {/* Milestone ARIA live region */}
      <div className="sr-only" aria-live="polite">
        {scenario.shortLabel}: {step.headline}
      </div>
    </div>
  );
}
