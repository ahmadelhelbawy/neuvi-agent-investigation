import { Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SCENARIOS } from "../engine/scenarios";
import { applyScenarioVariant, getStepTimeMs, resolveTimelineAt } from "../engine/timeline";
import type { NodeId } from "../engine/types";
import { ArchitectureCanvas } from "./ArchitectureCanvas";
import { InspectorDrawer } from "./InspectorDrawer";
import { PlaybackBar } from "./PlaybackBar";
import { PresentationOverlay } from "./PresentationOverlay";

interface TechnicalViewProps {
  presentationMode: boolean;
  reducedMotion: boolean;
  onExitPresentation: () => void;
}

export function TechnicalView({
  presentationMode,
  reducedMotion,
  onExitPresentation,
}: TechnicalViewProps) {
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0]!.id);
  const [variantByScenario, setVariantByScenario] = useState<Record<string, string>>({});
  const [timeMs, setTimeMs] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);
  const [showProposed, setShowProposed] = useState<boolean>(false);
  const [selectedNodeId, setSelectedNodeId] = useState<NodeId | null>(null);
  const [fitTrigger, setFitTrigger] = useState<number>(0);

  const baseScenario = useMemo(
    () => SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0]!,
    [scenarioId],
  );

  const activeVariantId =
    variantByScenario[baseScenario.id] ?? baseScenario.variants?.[0]?.id;

  const scenario = useMemo(
    () => applyScenarioVariant(baseScenario, activeVariantId),
    [baseScenario, activeVariantId],
  );

  const frame = useMemo(() => resolveTimelineAt(scenario, timeMs), [scenario, timeMs]);

  const lastFrameRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (document.visibilityState === "hidden") {
        lastFrameRef.current = now;
        rafId = requestAnimationFrame(tick);
        return;
      }
      const prev = lastFrameRef.current ?? now;
      lastFrameRef.current = now;
      const deltaMs = Math.min(100, Math.max(0, now - prev));
      const visualScale = scenario.compressedGaps ? 3.5 : 1;

      setTimeMs((current) => {
        const next = current + deltaMs * speed * visualScale;
        if (next >= scenario.totalDurationMs) {
          setIsPlaying(false);
          return scenario.totalDurationMs;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed, scenario.totalDurationMs, scenario.compressedGaps]);

  const handleSelectScenario = useCallback((nextId: string) => {
    const nextScenario = SCENARIOS.find((s) => s.id === nextId);
    setScenarioId(nextId);
    setTimeMs(0);
    setIsPlaying(false);
    setSelectedNodeId(null);
    if (nextScenario?.maturity === "proposed") {
      setShowProposed(true);
    }
    setFitTrigger((n) => n + 1);
  }, []);

  const handleStepPrev = useCallback(() => {
    setIsPlaying(false);
    setTimeMs(getStepTimeMs(scenario, frame.beatIndex - 1));
  }, [scenario, frame.beatIndex]);

  const handleStepNext = useCallback(() => {
    setIsPlaying(false);
    setTimeMs(getStepTimeMs(scenario, frame.beatIndex + 1));
  }, [scenario, frame.beatIndex]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((playing) => {
      if (!playing && timeMs >= scenario.totalDurationMs) {
        setTimeMs(0);
      }
      return !playing;
    });
  }, [timeMs, scenario.totalDurationMs]);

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
        if (target && (target.tagName === "BUTTON" || target.closest('button, a, [role="button"]'))) {
          return;
        }
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        handleStepNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        handleStepPrev();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        setFitTrigger((n) => n + 1);
      } else if (e.key === "Escape") {
        if (selectedNodeId) setSelectedNodeId(null);
        else if (presentationMode) onExitPresentation();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    handleTogglePlay,
    handleStepNext,
    handleStepPrev,
    selectedNodeId,
    presentationMode,
    onExitPresentation,
  ]);

  const compactLabel: Record<string, string> = {
    S1: "Shoplifting",
    S2: "FP Filter",
    S3: "AR Bypass",
    S4: "Failures",
    S5: "Preemption",
    S6: "Proposed V2+",
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Technical Scenario Ribbon */}
      {!presentationMode && (
        <div
          className="flex shrink-0 items-center justify-between gap-2 px-5 py-2"
          style={{
            backgroundColor: "var(--surface-subtle)",
            borderBottom: "1px solid var(--border-subtle)",
          }}
        >
          <nav aria-label="Technical scenarios" className="flex items-center gap-1.5 overflow-x-auto">
            {SCENARIOS.map((s) => {
              const active = s.id === scenario.id;
              const isProposed = s.maturity === "proposed";
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectScenario(s.id)}
                  title={`${s.title} — ${s.subtitle}`}
                  className="flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: active
                      ? isProposed
                        ? "var(--maturity-proposed-bg)"
                        : "var(--status-info-bg)"
                      : "var(--surface-panel)",
                    color: active
                      ? isProposed
                        ? "var(--maturity-proposed)"
                        : "var(--status-info)"
                      : "var(--text-secondary)",
                    border: `1px ${isProposed ? "dashed" : "solid"} ${
                      active
                        ? isProposed
                          ? "var(--maturity-proposed)"
                          : "var(--status-info)"
                        : "var(--border-subtle)"
                    }`,
                  }}
                >
                  <span className="font-mono-tabular text-[10px] font-bold">{s.shortCode}</span>
                  <span>{compactLabel[s.shortCode] ?? s.title}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setShowProposed((v) => !v)}
            aria-pressed={showProposed}
            className="flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
            style={{
              backgroundColor: showProposed
                ? "var(--maturity-proposed-bg)"
                : "var(--surface-panel)",
              color: showProposed ? "var(--maturity-proposed)" : "var(--text-secondary)",
              border: `1px ${showProposed ? "dashed" : "solid"} ${
                showProposed ? "var(--maturity-proposed)" : "var(--border-subtle)"
              }`,
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {showProposed ? "V2+ Layer: On" : "Show V2+ Layer"}
          </button>
        </div>
      )}

      {/* Main Technical Canvas + Inspector */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <div className="relative min-w-0 flex-1">
          <ArchitectureCanvas
            beat={frame.beat}
            beatProgress={frame.beatProgress}
            showProposed={showProposed}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            presentationMode={presentationMode}
            reducedMotion={reducedMotion}
            fitTrigger={fitTrigger}
          />

          {presentationMode && (
            <PresentationOverlay
              scenario={scenario}
              beat={frame.beat}
              beatIndex={frame.beatIndex}
              timeMs={frame.timeMs}
              isPlaying={isPlaying}
              onTogglePlay={handleTogglePlay}
              onPrev={handleStepPrev}
              onNext={handleStepNext}
              onExit={onExitPresentation}
              onSelectScenario={handleSelectScenario}
              scenarios={SCENARIOS}
            />
          )}
        </div>

        {!presentationMode && (
          <InspectorDrawer
            scenario={scenario}
            beat={frame.beat}
            selectedNodeId={selectedNodeId}
            onClearSelectedNode={() => setSelectedNodeId(null)}
            activeVariantId={activeVariantId}
            onSelectVariant={(variantId) => {
              setVariantByScenario((prev) => ({ ...prev, [baseScenario.id]: variantId }));
              const nextVariant = baseScenario.variants?.find((v) => v.id === variantId);
              if (nextVariant?.beats) {
                setIsPlaying(false);
                setTimeMs(0);
              }
            }}
          />
        )}
      </div>

      {!presentationMode && (
        <PlaybackBar
          scenario={scenario}
          timeMs={frame.timeMs}
          beatIndex={frame.beatIndex}
          isPlaying={isPlaying}
          speed={speed}
          onTogglePlay={handleTogglePlay}
          onStepPrev={handleStepPrev}
          onStepNext={handleStepNext}
          onReset={() => {
            setIsPlaying(false);
            setTimeMs(0);
          }}
          onSeek={(t) => {
            setIsPlaying(false);
            setTimeMs(t);
          }}
          onSelectBeat={(idx) => {
            setIsPlaying(false);
            setTimeMs(getStepTimeMs(scenario, idx));
          }}
          onSpeedChange={setSpeed}
        />
      )}

      <div className="sr-only" aria-live="polite">
        {scenario.title}: {frame.beat.title}
      </div>
    </div>
  );
}
