import {
  Activity,
  Code2,
  Maximize2,
  Moon,
  Presentation,
  Sun,
  Wind,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { TechnicalView } from "./components/TechnicalView";
import { DemoView } from "./demo/DemoView";

type ViewMode = "demo" | "technical";

export function App() {
  // Default to non-technical, presentation-first Demo View
  const [viewMode, setViewMode] = useState<ViewMode>("demo");
  const [presentationMode, setPresentationMode] = useState<boolean>(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-reduced-motion", String(reducedMotion));
  }, [reducedMotion]);

  const enterPresentation = useCallback(() => {
    setPresentationMode(true);
    if (document.fullscreenElement === null && document.documentElement.requestFullscreen) {
      void document.documentElement.requestFullscreen().catch(() => {
        // Headless/non-gesture contexts cleanly stay in full-viewport presentation mode
      });
    }
  }, []);

  const exitPresentation = useCallback(() => {
    setPresentationMode(false);
    if (document.fullscreenElement && document.exitFullscreen) {
      void document.exitFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && presentationMode) {
        setPresentationMode(false);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, [presentationMode]);

  // Global P key shortcut for presentation mode (safe against modifiers & editable fields)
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
      if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        if (presentationMode) exitPresentation();
        else enterPresentation();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [presentationMode, enterPresentation, exitPresentation]);

  return (
    <div
      className="flex h-screen w-screen flex-col overflow-hidden"
      style={{ backgroundColor: "var(--surface-canvas)", color: "var(--text-primary)" }}
    >
      {/* Clean Executive Top Bar (hidden in Fullscreen Presentation Mode) */}
      {!presentationMode && (
        <header
          className="flex h-[56px] shrink-0 items-center justify-between gap-4 px-5"
          style={{
            backgroundColor: "var(--surface-panel)",
            borderBottom: "1px solid var(--border-subtle)",
          }}
        >
          {/* Brand Identity */}
          <div className="flex shrink-0 items-center gap-3">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{
                backgroundColor: "var(--status-info-bg)",
                border: "1px solid var(--status-info)",
                color: "var(--status-info)",
              }}
            >
              <Activity className="h-4.5 w-4.5" />
            </div>
            <div>
              <h1 className="text-[15px] font-bold leading-none tracking-tight">
                Neuvi Investigation Studio
              </h1>
              <span
                className="font-mono-tabular text-[10px] tracking-wide"
                style={{ color: "var(--text-muted)" }}
              >
                SYNTHETIC SIMULATION ·{" "}
                {viewMode === "demo" ? "EXECUTIVE DEMO VIEW" : "TECHNICAL ARCHITECTURE"}
              </span>
            </div>
          </div>

          {/* Primary 2-Mode Switch: Demo View (default) vs Technical View */}
          <div
            role="group"
            aria-label="View mode"
            className="flex items-center rounded-xl p-1"
            style={{
              backgroundColor: "var(--surface-subtle)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <button
              type="button"
              aria-pressed={viewMode === "demo"}
              onClick={() => setViewMode("demo")}
              className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all"
              style={{
                backgroundColor: viewMode === "demo" ? "var(--surface-panel)" : "transparent",
                color: viewMode === "demo" ? "var(--text-primary)" : "var(--text-secondary)",
                boxShadow: viewMode === "demo" ? "0 1px 4px rgba(0,0,0,0.22)" : "none",
              }}
            >
              <Presentation className="h-3.5 w-3.5" style={{ color: viewMode === "demo" ? "var(--status-info)" : undefined }} />
              Demo View
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "technical"}
              onClick={() => setViewMode("technical")}
              className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all"
              style={{
                backgroundColor: viewMode === "technical" ? "var(--surface-panel)" : "transparent",
                color: viewMode === "technical" ? "var(--text-primary)" : "var(--text-secondary)",
                boxShadow: viewMode === "technical" ? "0 1px 4px rgba(0,0,0,0.22)" : "none",
              }}
            >
              <Code2 className="h-3.5 w-3.5" style={{ color: viewMode === "technical" ? "var(--status-info)" : undefined }} />
              Technical View
            </button>
          </div>

          {/* Utility & Fullscreen Presentation Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setReducedMotion((v) => !v)}
              aria-pressed={reducedMotion}
              title="Toggle reduced motion"
              aria-label="Toggle reduced motion"
              className="flex h-8 w-8 items-center justify-center rounded-lg"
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
              title="Toggle dark or light theme"
              aria-label="Toggle dark or light theme"
              className="flex h-8 w-8 items-center justify-center rounded-lg"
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
              className="flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
              style={{
                backgroundColor: "var(--status-info-bg)",
                color: "var(--status-info)",
                border: "1px solid var(--status-info)",
              }}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Present
            </button>
          </div>
        </header>
      )}

      {/* Active Mode Content */}
      {viewMode === "demo" ? (
        <DemoView
          presentationMode={presentationMode}
          reducedMotion={reducedMotion}
          onExitPresentation={exitPresentation}
        />
      ) : (
        <TechnicalView
          presentationMode={presentationMode}
          reducedMotion={reducedMotion}
          onExitPresentation={exitPresentation}
        />
      )}
    </div>
  );
}
