import { AlertTriangle, CheckCircle2, Info, ShieldAlert, UserCheck, X } from "lucide-react";
import { ARCHITECTURE_NODES } from "../engine/topology";
import type { NodeId, ScenarioBeat, ScenarioDefinition } from "../engine/types";
import { EvidenceCardStrip } from "./EvidenceCardStrip";
import { MaturityBadge } from "./MaturityBadge";

interface InspectorDrawerProps {
  scenario: ScenarioDefinition;
  beat: ScenarioBeat;
  selectedNodeId: NodeId | null;
  onClearSelectedNode: () => void;
  activeVariantId?: string;
  onSelectVariant: (variantId: string) => void;
}

export function InspectorDrawer({
  scenario,
  beat,
  selectedNodeId,
  onClearSelectedNode,
  activeVariantId,
  onSelectVariant,
}: InspectorDrawerProps) {
  const selectedNode = selectedNodeId
    ? ARCHITECTURE_NODES.find((n) => n.id === selectedNodeId) ?? null
    : null;

  const { decision } = beat;

  return (
    <aside
      aria-label="Investigation Inspector"
      className="flex h-full w-[364px] shrink-0 flex-col overflow-y-auto"
      style={{
        backgroundColor: "var(--surface-panel)",
        borderLeft: "1px solid var(--border-subtle)",
      }}
    >
      {/* Selected Node Quick Detail (when user clicks any node on canvas) */}
      {selectedNode && (
        <div
          className="border-b p-3.5"
          style={{
            backgroundColor: "var(--surface-elevated)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  {selectedNode.title}
                </span>
                <MaturityBadge maturity={selectedNode.maturity} compact />
              </div>
              <p className="font-mono-tabular mt-0.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
                {selectedNode.codeReference}
              </p>
            </div>
            <button
              type="button"
              onClick={onClearSelectedNode}
              aria-label="Close node detail"
              className="flex h-6 w-6 items-center justify-center rounded hover:opacity-80"
              style={{ color: "var(--text-secondary)" }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {selectedNode.detailSummary}
          </p>
        </div>
      )}

      {/* Scenario Variants (if scenario offers interactive comparison paths) */}
      {scenario.variants && scenario.variants.length > 0 && (
        <div className="border-b p-3.5" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono-tabular text-[10px] font-bold tracking-wider" style={{ color: "var(--text-muted)" }}>
              INTERACTIVE PATH VARIANT
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {scenario.variants.map((variant) => {
              const active = (activeVariantId ?? scenario.variants?.[0]?.id) === variant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => onSelectVariant(variant.id)}
                  className="rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors"
                  style={{
                    backgroundColor: active ? "var(--status-info-bg)" : "var(--surface-elevated)",
                    color: active ? "var(--status-info)" : "var(--text-secondary)",
                    border: `1px solid ${active ? "var(--status-info)" : "var(--border-subtle)"}`,
                  }}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Step Summary */}
      <div className="border-b p-3.5" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <MaturityBadge maturity={beat.maturity} />
          <span
            className="font-mono-tabular rounded px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor:
                scenario.productLane === "armed_robbery"
                  ? "var(--lane-armed-robbery-bg)"
                  : "var(--lane-shoplifting-bg)",
              color:
                scenario.productLane === "armed_robbery"
                  ? "var(--lane-armed-robbery)"
                  : "var(--lane-shoplifting)",
            }}
          >
            {scenario.productLane === "armed_robbery" ? "ARMED ROBBERY" : "SHOPLIFTING"}
          </span>
        </div>

        <h2 className="mt-2 text-sm font-semibold leading-snug" style={{ color: "var(--text-primary)" }}>
          {beat.title}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          {beat.summary}
        </p>

        <div
          className="mt-2.5 flex items-start gap-2 rounded-lg p-2.5 text-[11px] leading-snug"
          style={{
            backgroundColor: "var(--surface-elevated)",
            border: "1px solid var(--border-subtle)",
            color: "var(--text-secondary)",
          }}
        >
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--status-info)" }} />
          <span>{beat.architectureNote}</span>
        </div>

        {/* Live Metrics Strip */}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {beat.metrics.map((m) => {
            const toneColor =
              m.tone === "ok"
                ? "var(--status-verified)"
                : m.tone === "warn"
                  ? "var(--status-warning)"
                  : m.tone === "error"
                    ? "var(--status-critical)"
                    : m.tone === "proposed"
                      ? "var(--maturity-proposed)"
                      : "var(--text-primary)";
            return (
              <div
                key={m.label}
                className="rounded-md px-2 py-1.5"
                style={{
                  backgroundColor: "var(--surface-subtle)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <div className="truncate text-[9px] uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
                  {m.label}
                </div>
                <div className="font-mono-tabular mt-0.5 truncate text-[11px] font-bold" style={{ color: toneColor }}>
                  {m.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Evidence Flow */}
      <div className="border-b p-3.5" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-mono-tabular text-[10px] font-bold tracking-wider" style={{ color: "var(--text-muted)" }}>
            EVIDENCE FLOW (SYNTHETIC STILLS)
          </h3>
          <span className="font-mono-tabular text-[10px]" style={{ color: "var(--text-muted)" }}>
            {beat.evidenceFrames.length} item{beat.evidenceFrames.length === 1 ? "" : "s"}
          </span>
        </div>
        <EvidenceCardStrip frames={beat.evidenceFrames} />
      </div>

      {/* Decision & Outcomes (Structurally Separated) */}
      <div className="flex-1 space-y-2.5 p-3.5">
        <h3 className="font-mono-tabular text-[10px] font-bold tracking-wider" style={{ color: "var(--text-muted)" }}>
          DECISION & OUTCOME SEPARATION
        </h3>

        {/* 1. Detector Signal */}
        <div
          className="rounded-lg p-2.5"
          style={{ backgroundColor: "var(--surface-elevated)", border: "1px solid var(--border-subtle)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tabular text-[10px] font-bold" style={{ color: "var(--text-muted)" }}>
              DETECTOR SIGNAL
            </span>
            <span
              className="font-mono-tabular rounded px-1.5 py-0.5 text-[10px] font-bold"
              style={{ backgroundColor: "var(--status-verified-bg)", color: "var(--status-verified)" }}
            >
              operational: {decision.operationalDelivery}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium" style={{ color: "var(--text-primary)" }}>
            {decision.detectorSignal}
          </p>
        </div>

        {/* 2. Advisory AI / Coverage Findings */}
        <div
          className="rounded-lg p-2.5"
          style={{ backgroundColor: "var(--surface-elevated)", border: "1px solid var(--border-subtle)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="font-mono-tabular text-[10px] font-bold" style={{ color: "var(--text-muted)" }}>
              {decision.advisoryKind === "coverage"
                ? "OFFLINE COVERAGE (NO VISUAL AI)"
                : decision.advisoryKind === "proposed_semantic"
                  ? "PROPOSED V2+ ADVISORY AI"
                  : "ADVISORY AI FINDINGS"}
            </span>
            <span
              className="font-mono-tabular rounded px-1.5 py-0.5 text-[10px] font-semibold"
              style={{
                backgroundColor:
                  decision.investigationStatus === "findings_available"
                    ? "var(--status-info-bg)"
                    : decision.investigationStatus === "unavailable" ||
                        decision.investigationStatus === "inconclusive"
                      ? "var(--status-warning-bg)"
                      : "var(--status-neutral-bg)",
                color:
                  decision.investigationStatus === "findings_available"
                    ? "var(--status-info)"
                    : decision.investigationStatus === "unavailable" ||
                        decision.investigationStatus === "inconclusive"
                      ? "var(--status-warning)"
                      : "var(--text-secondary)",
              }}
            >
              {decision.investigationStatus}
            </span>
          </div>

          {(decision.reasonCode || decision.sceneAssessment || decision.shadowOutcome) && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {decision.reasonCode && (
                <span
                  className="font-mono-tabular rounded px-1.5 py-0.5 text-[10px]"
                  style={{ backgroundColor: "var(--status-warning-bg)", color: "var(--status-warning)" }}
                >
                  reason: {decision.reasonCode}
                </span>
              )}
              {decision.sceneAssessment && (
                <span
                  className="font-mono-tabular rounded px-1.5 py-0.5 text-[10px]"
                  style={{ backgroundColor: "var(--status-info-bg)", color: "var(--status-info)" }}
                >
                  scene: {decision.sceneAssessment}
                </span>
              )}
              {decision.shadowOutcome && decision.shadowOutcome !== "deliver" && (
                <span
                  className="font-mono-tabular rounded px-1.5 py-0.5 text-[10px]"
                  style={{ backgroundColor: "var(--status-warning-bg)", color: "var(--status-warning)" }}
                >
                  policy: {decision.shadowOutcome}
                </span>
              )}
            </div>
          )}

          {decision.observations.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {decision.observations.map((obs, idx) => (
                <li key={idx} className="flex items-start gap-1.5 text-[11px] leading-snug" style={{ color: "var(--text-primary)" }}>
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0" style={{ color: "var(--status-info)" }} />
                  <span>
                    {obs.text}{" "}
                    <span className="font-mono-tabular text-[10px] font-semibold" style={{ color: "var(--status-info)" }}>
                      [{obs.citations.join(", ")}]
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {decision.limitations.length > 0 && (
            <ul className="mt-2 space-y-1">
              {decision.limitations.map((lim, idx) => (
                <li key={idx} className="flex items-start gap-1.5 text-[11px] leading-snug" style={{ color: "var(--text-secondary)" }}>
                  <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" style={{ color: "var(--status-warning)" }} />
                  <span>{lim}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 3. Human Authority & Immutable Audit */}
        <div
          className="rounded-lg p-2.5"
          style={{ backgroundColor: "var(--surface-elevated)", border: "1px solid var(--border-subtle)" }}
        >
          <div className="flex items-center gap-1.5">
            <UserCheck className="h-3.5 w-3.5" style={{ color: "var(--status-verified)" }} />
            <span className="font-mono-tabular text-[10px] font-bold" style={{ color: "var(--text-muted)" }}>
              HUMAN AUTHORITY & AUDIT
            </span>
          </div>
          <p className="mt-1 text-xs font-medium" style={{ color: "var(--text-primary)" }}>
            {decision.humanDecision}
          </p>
          <ul className="font-mono-tabular mt-1.5 space-y-0.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
            {decision.auditEntries.map((entry, idx) => (
              <li key={idx}>• {entry}</li>
            ))}
          </ul>
        </div>

        {/* Provenance & QA-01 Caveat Footnote */}
        <div
          className="rounded-lg p-2.5 text-[10px] leading-relaxed"
          style={{
            backgroundColor: "var(--surface-subtle)",
            border: "1px solid var(--border-subtle)",
            color: "var(--text-muted)",
          }}
        >
          <div className="flex items-center gap-1 font-semibold" style={{ color: "var(--text-secondary)" }}>
            <ShieldAlert className="h-3 w-3" />
            Provenance & Scope Note
          </div>
          <p className="mt-1">{scenario.provenanceNote}</p>
          {scenario.qa01Caveat && <p className="mt-1">{scenario.qa01Caveat}</p>}
        </div>
      </div>
    </aside>
  );
}
