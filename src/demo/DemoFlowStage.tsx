import { useMemo } from "react";
import { StageGlyph } from "./demoIcons";
import type { DemoScenario, DemoStageId, DemoStageStep, DemoTone } from "./demoTypes";

interface StageMeta {
  id: DemoStageId;
  stepNum?: string;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "spine" | "outcome";
}

// Spacious 1300 x 412 coordinate space: 5 primary hero stages + 4 wide outcome cards (zero text truncation)
const STAGES: StageMeta[] = [
  { id: "camera", stepNum: "01", title: "Camera Event", subtitle: "Store CCTV feed", x: 16, y: 112, w: 166, h: 118, kind: "spine" },
  { id: "detection", stepNum: "02", title: "AI Detection", subtitle: "Flags activity", x: 214, y: 112, w: 166, h: 118, kind: "spine" },
  { id: "agent", stepNum: "03", title: "Investigation Agent", subtitle: "Reviews what happened", x: 412, y: 112, w: 184, h: 118, kind: "spine" },
  { id: "evidence", stepNum: "04", title: "Evidence Review", subtitle: "Checks clean frames", x: 628, y: 112, w: 174, h: 118, kind: "spine" },
  { id: "decision", stepNum: "05", title: "Smart Decision", subtitle: "Weighs full story", x: 834, y: 112, w: 166, h: 118, kind: "spine" },

  // Right outcome column (226px wide so full executive labels never truncate)
  { id: "team_alert", title: "Team Alert", subtitle: "Clear summary + proof", x: 1054, y: 18, w: 230, h: 80, kind: "outcome" },
  { id: "human_review", title: "Human Review", subtitle: "Unclear → asks staff", x: 1054, y: 112, w: 230, h: 80, kind: "outcome" },
  { id: "filtered", title: "False Alert Filtered", subtitle: "Benign → noise cut", x: 1054, y: 206, w: 230, h: 80, kind: "outcome" },
  { id: "escalation", title: "Urgent Escalation", subtitle: "Zero delay · priority", x: 1054, y: 300, w: 230, h: 80, kind: "outcome" },
];

interface PathDef {
  id: string;
  d: string;
  /** Cubic bezier control points for exact JS orb interpolation (0..1) */
  p0: [number, number];
  p1: [number, number];
  p2: [number, number];
  p3: [number, number];
}

const PATHS: Record<string, PathDef> = {
  "p-camera-detection": {
    id: "p-camera-detection",
    d: "M 182 171 C 194 171, 202 171, 214 171",
    p0: [182, 171],
    p1: [194, 171],
    p2: [202, 171],
    p3: [214, 171],
  },
  "p-detection-agent": {
    id: "p-detection-agent",
    d: "M 380 171 C 392 171, 400 171, 412 171",
    p0: [380, 171],
    p1: [392, 171],
    p2: [400, 171],
    p3: [412, 171],
  },
  "p-agent-evidence": {
    id: "p-agent-evidence",
    d: "M 596 171 C 608 171, 616 171, 628 171",
    p0: [596, 171],
    p1: [608, 171],
    p2: [616, 171],
    p3: [628, 171],
  },
  "p-evidence-decision": {
    id: "p-evidence-decision",
    d: "M 802 171 C 814 171, 822 171, 834 171",
    p0: [802, 171],
    p1: [814, 171],
    p2: [822, 171],
    p3: [834, 171],
  },
  "p-decision-team": {
    id: "p-decision-team",
    d: "M 1000 156 C 1026 156, 1026 58, 1054 58",
    p0: [1000, 156],
    p1: [1026, 156],
    p2: [1026, 58],
    p3: [1054, 58],
  },
  "p-decision-human": {
    id: "p-decision-human",
    d: "M 1000 171 C 1022 171, 1034 152, 1054 152",
    p0: [1000, 171],
    p1: [1022, 171],
    p2: [1034, 152],
    p3: [1054, 152],
  },
  "p-decision-filtered": {
    id: "p-decision-filtered",
    d: "M 1000 186 C 1026 186, 1026 246, 1054 246",
    p0: [1000, 186],
    p1: [1026, 186],
    p2: [1026, 246],
    p3: [1054, 246],
  },
  "p-escalation-human": {
    id: "p-escalation-human",
    d: "M 1169 300 C 1169 268, 1169 224, 1169 192",
    p0: [1169, 300],
    p1: [1169, 268],
    p2: [1169, 224],
    p3: [1169, 192],
  },
  // Sweeping bottom Immediate Bypass / Fail-Open Highway from AI Detection -> Escalation
  "p-bypass-urgent": {
    id: "p-bypass-urgent",
    d: "M 297 230 C 297 356, 770 356, 1054 340",
    p0: [297, 230],
    p1: [297, 356],
    p2: [770, 356],
    p3: [1054, 340],
  },
  // Sweeping Fail-Open Highway from AI Detection -> Team Alert
  "p-bypass-failopen": {
    id: "p-bypass-failopen",
    d: "M 297 230 C 297 352, 964 352, 1054 68",
    p0: [297, 230],
    p1: [297, 352],
    p2: [964, 352],
    p3: [1054, 68],
  },
};

function evalCubic(path: PathDef, t: number): [number, number] {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  const x =
    uuu * path.p0[0] +
    3 * uu * t * path.p1[0] +
    3 * u * tt * path.p2[0] +
    ttt * path.p3[0];
  const y =
    uuu * path.p0[1] +
    3 * uu * t * path.p1[1] +
    3 * u * tt * path.p2[1] +
    ttt * path.p3[1];
  return [x, y];
}

function easeOutCubic(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return 1 - (1 - c) ** 3;
}

function toneColor(tone: DemoTone): string {
  switch (tone) {
    case "active":
      return "var(--status-info)";
    case "verified":
    case "filtered":
      return "var(--status-verified)";
    case "warning":
      return "var(--status-warning)";
    case "urgent":
      return "var(--status-critical)";
    case "proposed":
      return "var(--maturity-proposed)";
    default:
      return "var(--text-secondary)";
  }
}

function toneBg(tone: DemoTone): string {
  switch (tone) {
    case "active":
      return "var(--status-info-bg)";
    case "verified":
    case "filtered":
      return "var(--status-verified-bg)";
    case "warning":
      return "var(--status-warning-bg)";
    case "urgent":
      return "var(--status-critical-bg)";
    case "proposed":
      return "var(--maturity-proposed-bg)";
    default:
      return "var(--status-neutral-bg)";
  }
}

interface DemoFlowStageProps {
  scenario: DemoScenario;
  step: DemoStageStep;
  /** Smooth continuous progress within current step [0..1] */
  stepProgress: number;
  showRoadmapPreview: boolean;
  reducedMotion: boolean;
  onSelectStage: (stageId: DemoStageId) => void;
}

export function DemoFlowStage({
  scenario,
  step,
  stepProgress,
  showRoadmapPreview,
  reducedMotion,
  onSelectStage,
}: DemoFlowStageProps) {
  const completedSet = useMemo(() => new Set(step.completedStages), [step.completedStages]);
  const activePathSet = useMemo(() => {
    const set = new Set(step.activePaths);
    if (step.bypassArc === "urgent") set.add("p-bypass-urgent");
    if (step.bypassArc === "fail_open") set.add("p-bypass-failopen");
    return set;
  }, [step.activePaths, step.bypassArc]);

  // Smooth cinematic orb glide over the first 42% of the calm dwell window
  const orbT = reducedMotion ? 1 : easeOutCubic(Math.min(1, stepProgress / 0.42));

  const primaryPathTone: DemoTone =
    step.bypassArc === "urgent" || scenario.categoryTone === "urgent"
      ? "urgent"
      : step.outcomeBadge.tone;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-4 py-2">
      {/* Subtle architectural stage radial illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 60% at 50% 44%, var(--status-info-bg), transparent 72%)",
          opacity: 0.45,
        }}
      />

      {/* Responsive SVG + HTML stage container */}
      <div className="relative w-full max-w-[1300px]" style={{ aspectRatio: "1300 / 412" }}>
        {/* SVG Connection & Living Signal Layer */}
        <svg
          viewBox="0 0 1300 412"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <filter id="orb-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle baseline spine & branch connectors */}
          {Object.values(PATHS).map((p) => {
            const isBypassPath = p.id === "p-bypass-urgent" || p.id === "p-bypass-failopen";
            const isActive = activePathSet.has(p.id);
            if (isBypassPath && !isActive && p.id === "p-bypass-failopen") {
              return null; // Only render single calm resting bypass guide line
            }

            const stroke = isActive
              ? p.id === "p-bypass-urgent"
                ? "var(--status-critical)"
                : p.id === "p-bypass-failopen"
                  ? "var(--status-verified)"
                  : toneColor(primaryPathTone)
              : "var(--edge-idle)";

            const [orbX, orbY] = evalCubic(p, orbT);
            const [tailX, tailY] = evalCubic(p, Math.max(0, orbT - 0.14));

            return (
              <g key={p.id}>
                {/* Base resting track */}
                <path
                  d={p.d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={isActive ? 3.2 : 1.75}
                  strokeDasharray={isBypassPath ? "8 6" : undefined}
                  opacity={isActive ? 0.34 : isBypassPath ? 0.28 : 0.32}
                  style={{ transition: "stroke 400ms ease, opacity 400ms ease" }}
                />

                {/* Active glowing calm-flow track */}
                {isActive && (
                  <path
                    d={p.d}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={3}
                    strokeDasharray="10 8"
                    strokeLinecap="round"
                    className={reducedMotion ? undefined : "flow-dash-animated"}
                    opacity={0.95}
                  />
                )}

                {/* Luminous gliding comet orb (freezes cleanly on pause / hidden on reduced motion) */}
                {isActive && !reducedMotion && stepProgress < 0.52 && (
                  <g filter="url(#orb-glow)">
                    <line
                      x1={tailX}
                      y1={tailY}
                      x2={orbX}
                      y2={orbY}
                      stroke={stroke}
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      opacity={0.55}
                    />
                    <circle cx={orbX} cy={orbY} r={6.5} fill={stroke} opacity={0.32} />
                    <circle
                      cx={orbX}
                      cy={orbY}
                      r={4.2}
                      fill={stroke}
                      stroke="var(--surface-panel)"
                      strokeWidth={1.3}
                    />
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Floating opaque pill on the sweeping Immediate Bypass / Fail-Open highway */}
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: "50%", top: "84%", backgroundColor: "var(--surface-panel)" }}
        >
          <span
            className="font-mono-tabular inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-bold tracking-wide shadow-sm transition-colors duration-300"
            style={{
              backgroundColor:
                step.bypassArc === "urgent"
                  ? "var(--status-critical-bg)"
                  : step.bypassArc === "fail_open"
                    ? "var(--status-verified-bg)"
                    : "var(--surface-panel)",
              color:
                step.bypassArc === "urgent"
                  ? "var(--status-critical)"
                  : step.bypassArc === "fail_open"
                    ? "var(--status-verified)"
                    : "var(--text-muted)",
              border: `1.5px ${step.bypassArc ? "solid" : "dashed"} ${
                step.bypassArc === "urgent"
                  ? "var(--status-critical)"
                  : step.bypassArc === "fail_open"
                    ? "var(--status-verified)"
                    : "var(--border-subtle)"
              }`,
            }}
          >
            {step.bypassArc === "urgent"
              ? "IMMEDIATE SAFETY BYPASS · ZERO AI WAIT"
              : step.bypassArc === "fail_open"
                ? "SAFE FAIL-OPEN PATH · ALERT STILL DELIVERED"
                : "Immediate Bypass & Fail-Open Safety Path"}
          </span>
        </div>

        {/* Optional Roadmap V2+ Preview badge floating cleanly under Agent & Evidence */}
        {showRoadmapPreview && (
          <div
            className="pointer-events-none absolute -translate-x-1/2"
            style={{ left: "50%", top: "61%" }}
          >
            <div
              className="proposed-hatch flex items-center gap-2 rounded-lg px-3 py-1.5 text-[11px] font-medium"
              style={{
                backgroundColor: "var(--surface-panel)",
                border: "1.5px dashed var(--maturity-proposed)",
                color: "var(--maturity-proposed)",
              }}
            >
              <span className="font-mono-tabular rounded px-1.5 py-0.5 text-[10px] font-bold" style={{ backgroundColor: "var(--maturity-proposed-bg)" }}>
                PROPOSED V2+
              </span>
              <span>Multi-Camera Stitching · POS Receipt Matching · On-Prem Local VLM · Non-Biometric Memory</span>
            </div>
          </div>
        )}

        {/* 9 Large Interactive Stage Cards positioned identically to the SVG viewBox via percentages */}
        {STAGES.map((stage) => {
          const isActive = step.activeStage === stage.id;
          const isParallel = step.parallelStage === stage.id;
          const isCompleted = completedSet.has(stage.id);
          const customStatus = step.stageStatusLabel[stage.id];
          const isTargetOutcome = stage.kind === "outcome" && scenario.outcomeStage === stage.id;

          const effectiveTone: DemoTone = customStatus?.tone
            ?? (isActive
              ? step.outcomeBadge.tone
              : isParallel
                ? "verified"
                : isCompleted
                  ? "verified"
                  : "neutral");

          const accent = isActive || isParallel || customStatus ? toneColor(effectiveTone) : "var(--border-strong)";
          const dimmed =
            !isActive &&
            !isParallel &&
            !isCompleted &&
            !customStatus &&
            !(stage.kind === "outcome" && isTargetOutcome);

          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              aria-current={isActive ? "step" : undefined}
              className="group absolute flex flex-col justify-between rounded-2xl text-left transition-all duration-300"
              style={{
                left: `${(stage.x / 1300) * 100}%`,
                top: `${(stage.y / 412) * 100}%`,
                width: `${(stage.w / 1300) * 100}%`,
                height: `${(stage.h / 412) * 100}%`,
                padding: stage.kind === "spine" ? "12px 14px" : "10px 12px",
                backgroundColor: "var(--surface-panel)",
                border: `${isActive || isParallel ? 2 : 1.5}px solid ${
                  isActive || isParallel
                    ? accent
                    : isCompleted
                      ? "var(--border-strong)"
                      : "var(--border-subtle)"
                }`,
                boxShadow:
                  isActive || isParallel
                    ? `0 0 0 4px ${toneBg(effectiveTone)}, var(--shadow-card)`
                    : "var(--shadow-card)",
                transform: isActive && !reducedMotion ? "translateY(-3px)" : "translateY(0)",
                opacity: dimmed ? 0.56 : 1,
              }}
            >
              {/* Soft breathing halo behind active hero card */}
              {isActive && !reducedMotion && (
                <span
                  aria-hidden="true"
                  className="stage-halo pointer-events-none absolute -inset-1 rounded-2xl"
                  style={{ border: `1.5px solid ${accent}` }}
                />
              )}

              {stage.kind === "spine" ? (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-300"
                      style={{
                        backgroundColor:
                          isActive || isParallel || customStatus
                            ? toneBg(effectiveTone)
                            : "var(--surface-elevated)",
                      }}
                    >
                      <StageGlyph
                        stage={stage.id}
                        color={isActive || isParallel || customStatus ? accent : "var(--text-secondary)"}
                        className="h-7 w-7"
                      />
                    </div>
                    {stage.stepNum && (
                      <span
                        className="font-mono-tabular text-[11px] font-bold"
                        style={{ color: isActive ? accent : "var(--text-muted)" }}
                      >
                        {stage.stepNum}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div
                      className="truncate text-[13.5px] font-bold leading-tight tracking-tight"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {stage.title}
                    </div>
                    <div
                      className="mt-0.5 truncate text-[11px]"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {stage.subtitle}
                    </div>
                  </div>

                  {/* Live status pill or subtle calm dwell progress bar */}
                  <div className="flex items-center justify-between gap-1.5">
                    {customStatus ? (
                      <span
                        className="font-mono-tabular truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: toneBg(customStatus.tone),
                          color: toneColor(customStatus.tone),
                        }}
                      >
                        {customStatus.text}
                      </span>
                    ) : (
                      <span
                        className="font-mono-tabular text-[10px]"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {isCompleted ? "Done" : "Ready"}
                      </span>
                    )}
                  </div>

                  {/* Subtle breathing progress indicator along bottom of active stage */}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute right-3 bottom-1.5 left-3 h-[2.5px] overflow-hidden rounded-full"
                      style={{ backgroundColor: "var(--border-subtle)" }}
                    >
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: `${Math.round(stepProgress * 100)}%`,
                          backgroundColor: accent,
                        }}
                      />
                    </span>
                  )}
                </>
              ) : (
                /* Right-side outcome branch cards */
                <div className="flex h-full items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor:
                        isActive || isParallel || customStatus
                          ? toneBg(effectiveTone)
                          : "var(--surface-elevated)",
                    }}
                  >
                    <StageGlyph
                      stage={stage.id}
                      color={isActive || isParallel || customStatus ? accent : "var(--text-secondary)"}
                      className="h-6 w-6"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className="truncate text-[12.5px] font-bold leading-tight"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {stage.title}
                    </div>
                    <div
                      className="mt-0.5 truncate text-[10.5px]"
                      style={{ color: customStatus ? toneColor(customStatus.tone) : "var(--text-secondary)" }}
                    >
                      {customStatus ? customStatus.text : stage.subtitle}
                    </div>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
