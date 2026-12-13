import {
  Activity,
  Maximize2,
  Moon,
  Sparkles,
  Sun,
  Wind,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArchitectureCanvas } from "./components/ArchitectureCanvas";
import { InspectorDrawer } from "./components/InspectorDrawer";
import { PlaybackBar } from "./components/PlaybackBar";
import { PresentationOverlay } from "./components/PresentationOverlay";
import { SCENARIOS } from "./engine/scenarios";
import { applyScenarioVariant, getStepTimeMs, resolveTimelineAt } from "./engine/timeline";
import type { NodeId } from "./engine/types";

export function App() {
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0]!.id);
  const [variantByScenario, setVariantByScenario] = useState<Record<string, string>>({});
  const [timeMs, setTimeMs] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);
  const [showProposed, setShowProposed] = useState<boolean>(false);
  const [selectedNodeId, setSelectedNodeId] = useState<NodeId | null>(null);
  const [presentationMode, setPresentationMode] = useState<boolean>(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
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

  // Apply theme & reduced-motion attributes to root
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-reduced-motion", String(reducedMotion));
  }, [reducedMotion]);

  // Smooth deterministic playback driver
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

      // Scale compressed long timelines (e.g., S4 75s) so playback stays brisk & readable (~15s real time)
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

  const enterPresentation = useCallback(() => {
    setPresentationMode(true);
    setSelectedNodeId(null);
    if (document.fullscreenElement === null && document.documentElement.requestFullscreen) {
      void document.documentElement.requestFullscreen().catch(() => {
        // Headless or non-gesture contexts remain cleanly in full-viewport presentation overlay
      });
    }
  }, []);

  const exitPresentation = useCallback(() => {
    setPresentationMode(false);
    if (document.fullscreenElement && document.exitFullscreen) {
      void document.exitFullscreen().catch(() => {});
    }
    setFitTrigger((n) => n + 1);
  }, []);

  // Sync if user exits native browser fullscreen via Esc
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && presentationMode) {
        setPresentationMode(false);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, [presentationMode]);

  // Safe global keyboard shortcuts (ignore modifiers, editable inputs, dialogs, and Space on buttons)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) {
        return;
      }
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
        if (
          target &&
          (target.tagName === "BUTTON" ||
            target.tagName === "A" ||
            target.closest('button, a, [role="button"]'))
        ) {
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
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        if (presentationMode) exitPresentation();
        else enterPresentation();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        setFitTrigger((n) => n + 1);
      } else if (e.key === "Escape") {
        if (selectedNodeId) setSelectedNodeId(null);
        else if (presentationMode) exitPresentation();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    handleTogglePlay,
    handleStepNext,
    handleStepPrev,
    presentationMode,
    enterPresentation,
    exitPresentation,
    selectedNodeId,
  ]);

  return (
    <div
      className="flex h-screen w-screen flex-col overflow-hidden"
      style={{ backgroundColor: "var(--surface-canvas)", color: "var(--text-primary)" }}
    >
      {/* Top Navigation & Scenario Bar (single crisp 52px row, hidden in Presentation Mode) */}
      {!presentationMode && (
        <header
          className="flex h-[52px] shrink-0 items-center justify-between gap-2 px-4"
          style={{
            backgroundColor: "var(--surface-panel)",
            borderBottom: "1px solid var(--border-subtle)",
          }}
        >
          <div className="flex shrink-0 items-center gap-2.5">
            <div
              className="flex h-7 w-7 items-center justify-center rounded-md"
              style={{
                backgroundColor: "var(--status-info-bg)",
                border: "1px solid var(--status-info)",
                color: "var(--status-info)",
              }}
            >
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold leading-none tracking-tight">
                Neuvi Investigation Studio
              </h1>
              <span className="font-mono-tabular text-[10px]" style={{ color: "var(--text-muted)" }}>
                SYNTHETIC SIMULATION · DETERMINISTIC FIXTURES
              </span>
            </div>
          </div>

          {/* Compact single-row scenario selector pills */}
          <nav aria-label="Investigation scenarios" className="flex items-center gap-1 overflow-x-auto">
            {SCENARIOS.map((s) => {
              const active = s.id === scenario.id;
              const isProposed = s.maturity === "proposed";
              const compactLabel: Record<string, string> = {
                S1: "Shoplifting",
                S2: "FP Filter",
                S3: "AR Bypass",
                S4: "Failures",
                S5: "Preemption",
                S6: "Proposed V2+",
              };
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectScenario(s.id)}
                  title={`${s.title} — ${s.subtitle}`}
                  className="flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: active
                      ? isProposed
                        ? "var(--maturity-proposed-bg)"
                        : "var(--status-info-bg)"
                      : "var(--surface-elevated)",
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

          {/* View & presentation controls */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowProposed((v) => !v)}
              aria-pressed={showProposed}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap"
              style={{
                backgroundColor: showProposed
                  ? "var(--maturity-proposed-bg)"
                  : "var(--surface-elevated)",
                color: showProposed ? "var(--maturity-proposed)" : "var(--text-secondary)",
                border: `1px ${showProposed ? "dashed" : "solid"} ${
                  showProposed ? "var(--maturity-proposed)" : "var(--border-subtle)"
                }`,
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {showProposed ? "V2+ On" : "V2+ Layer"}
            </button>

            <button
              type="button"
              onClick={() => setReducedMotion((v) => !v)}
              aria-pressed={reducedMotion}
              title="Toggle reduced motion"
              aria-label="Toggle reduced motion"
              className="flex h-8 w-8 items-center justify-center rounded-md"
              style={{
                backgroundColor: reducedMotion
                  ? "var(--status-warning-bg)"
                  : "var(--surface-elevated)",
                color: reducedMotion ? "var(--status-warning)" : "var(--text-secondary)",
                border: `1px solid ${reducedMotion ? "var(--status-warning)" : "var(--border-subtle)"}`,
              }}
            >
              <Wind className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              title="Toggle dark / light theme"
              aria-label="Toggle dark or light theme"
              className="flex h-8 w-8 items-center justify-center rounded-md"
              style={{
                backgroundColor: "var(--surface-elevated)",
                color: "var(--text-secondary)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={enterPresentation}
              title="Fullscreen Presentation Mode (P)"
              className="flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold"
              style={{
                backgroundColor: "var(--surface-elevated)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-strong)",
              }}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Present
            </button>
          </div>
        </header>
      )}

      {/* Main Stage: Animated Architecture Canvas + Inspector */}
      <main className="relative flex min-h-0 flex-1 overflow-hidden">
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
              onExit={exitPresentation}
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
      </main>

      {/* Bottom Playback Bar (hidden in fullscreen Presentation Mode) */}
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

      {/* Milestone ARIA live region */}
      <div className="sr-only" aria-live="polite">
        {scenario.title}: {frame.beat.title}
      </div>
    </div>
  );
}
