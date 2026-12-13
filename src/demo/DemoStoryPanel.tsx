import { CheckCircle2, Sparkles, ShieldCheck } from "lucide-react";
import { EvidenceSceneGraphic } from "./demoIcons";
import type { DemoScenario, DemoStageStep, DemoTone } from "./demoTypes";

function badgeStyle(tone: DemoTone) {
  switch (tone) {
    case "verified":
    case "filtered":
      return { fg: "var(--status-verified)", bg: "var(--status-verified-bg)" };
    case "active":
      return { fg: "var(--status-info)", bg: "var(--status-info-bg)" };
    case "warning":
      return { fg: "var(--status-warning)", bg: "var(--status-warning-bg)" };
    case "urgent":
      return { fg: "var(--status-critical)", bg: "var(--status-critical-bg)" };
    case "proposed":
      return { fg: "var(--maturity-proposed)", bg: "var(--maturity-proposed-bg)" };
    default:
      return { fg: "var(--text-secondary)", bg: "var(--status-neutral-bg)" };
  }
}

interface DemoStoryPanelProps {
  scenario: DemoScenario;
  step: DemoStageStep;
  stepIndex: number;
  showRoadmapPreview: boolean;
  presentationMode: boolean;
}

export function DemoStoryPanel({
  scenario,
  step,
  stepIndex,
  showRoadmapPreview,
  presentationMode,
}: DemoStoryPanelProps) {
  const outcomeColors = badgeStyle(step.outcomeBadge.tone);

  return (
    <section
      aria-label="Live Investigation Story"
      className={`mx-auto grid w-full max-w-[1300px] gap-4 px-4 ${
        presentationMode ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1 lg:grid-cols-12"
      }`}
    >
      {/* Left Card: Plain-English Agent Storytelling & Value */}
      <div
        className="flex flex-col justify-between rounded-2xl p-5 lg:col-span-7"
        style={{
          backgroundColor: "var(--surface-panel)",
          border: "1px solid var(--border-subtle)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="font-mono-tabular rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide"
                style={{
                  backgroundColor: outcomeColors.bg,
                  color: outcomeColors.fg,
                  border: `1px solid ${outcomeColors.fg}`,
                }}
              >
                {step.outcomeBadge.label}
              </span>
              <span
                className="font-mono-tabular rounded-md px-2 py-0.5 text-[10.5px] font-semibold"
                style={{
                  backgroundColor: "var(--surface-elevated)",
                  color: "var(--text-secondary)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                {scenario.maturityLabel}
              </span>
            </div>
            <span className="font-mono-tabular text-[11px]" style={{ color: "var(--text-muted)" }}>
              Stage {stepIndex + 1} of {scenario.steps.length}
            </span>
          </div>

          <h2
            className={`mt-3 font-bold leading-snug tracking-tight ${
              presentationMode ? "text-xl" : "text-[17px]"
            }`}
            style={{ color: "var(--text-primary)" }}
          >
            {step.headline}
          </h2>

          <p
            className={`mt-1.5 leading-relaxed ${presentationMode ? "text-[15px]" : "text-[13.5px]"}`}
            style={{ color: "var(--text-secondary)" }}
          >
            {step.narration}
          </p>

          {/* What the Agent Checks (plain language) */}
          <ul className="mt-3 space-y-1.5">
            {step.agentThoughts.map((thought, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-[13px] leading-snug"
                style={{ color: "var(--text-primary)" }}
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: outcomeColors.fg }}
                />
                <span>{thought}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-3.5 space-y-2">
          {/* Clear Value Callout */}
          <div
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium"
            style={{
              backgroundColor: "var(--surface-elevated)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: "var(--status-verified)" }} />
            <span>{step.valueCallout}</span>
          </div>

          {/* Optional Proposed V2+ Evolution Note */}
          {showRoadmapPreview && step.proposedEvolutionNote && (
            <div
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium"
              style={{
                backgroundColor: "var(--maturity-proposed-bg)",
                border: "1px dashed var(--maturity-proposed)",
                color: "var(--maturity-proposed)",
              }}
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>{step.proposedEvolutionNote}</span>
            </div>
          )}
        </div>
      </div>

      {/* Right Card: Visual Evidence Review Strip */}
      <div
        className="flex flex-col justify-between rounded-2xl p-5 lg:col-span-5"
        style={{
          backgroundColor: "var(--surface-panel)",
          border: "1px solid var(--border-subtle)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3
              className="font-mono-tabular text-[11px] font-bold tracking-wider uppercase"
              style={{ color: "var(--text-muted)" }}
            >
              Visual Evidence Under Review
            </h3>
            <span className="font-mono-tabular text-[10.5px]" style={{ color: "var(--text-muted)" }}>
              Synthetic frames · Privacy-safe
            </span>
          </div>

          <div
            className={`mt-3 grid gap-2.5 ${
              step.evidenceCards.length === 1
                ? "grid-cols-1"
                : step.evidenceCards.length === 2
                  ? "grid-cols-2"
                  : "grid-cols-3"
            }`}
          >
            {step.evidenceCards.map((card) => {
              const tone: DemoTone =
                card.badgeTone === "urgent"
                  ? "urgent"
                  : card.badgeTone === "warning"
                    ? "warning"
                    : card.badgeTone === "cited"
                      ? "active"
                      : card.badgeTone === "proposed"
                        ? "proposed"
                        : "verified";
              const colors = badgeStyle(tone);

              return (
                <div
                  key={card.id}
                  className="flex flex-col gap-1.5 rounded-xl p-2.5"
                  style={{
                    backgroundColor: "var(--surface-elevated)",
                    border: `1px solid ${
                      card.badgeTone === "cited" || card.badgeTone === "urgent"
                        ? colors.fg
                        : "var(--border-subtle)"
                    }`,
                  }}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="truncate text-[11px] font-bold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {card.slotLabel}
                    </span>
                    <span
                      className="font-mono-tabular text-[10px]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {card.timeLabel}
                    </span>
                  </div>

                  <EvidenceSceneGraphic kind={card.illustration} />

                  <p
                    className="text-[11px] leading-snug"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {card.caption}
                  </p>

                  <span
                    className="font-mono-tabular mt-auto inline-flex w-fit rounded px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{ backgroundColor: colors.bg, color: colors.fg }}
                  >
                    {card.badge}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Business Impact Footer */}
        <div
          className="mt-3 flex items-start justify-between gap-3 border-t pt-3"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div>
            <div className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
              {scenario.businessImpact.headline}
            </div>
            <p className="mt-0.5 text-[11.5px] leading-snug" style={{ color: "var(--text-secondary)" }}>
              {scenario.businessImpact.detail}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
