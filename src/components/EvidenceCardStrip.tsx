import { CheckCircle2, Clock, FileWarning, Receipt, ShieldCheck } from "lucide-react";
import type { EvidenceFrame } from "../engine/types";

function FrameSchematic({ sceneTag, status }: Pick<EvidenceFrame, "sceneTag" | "status">) {
  const stroke =
    status === "tampered"
      ? "var(--status-critical)"
      : status === "cited"
        ? "var(--status-info)"
        : status === "proposed_receipt"
          ? "var(--maturity-proposed)"
          : "var(--border-strong)";

  return (
    <svg
      viewBox="0 0 120 52"
      className="h-[52px] w-full rounded"
      style={{ backgroundColor: "var(--surface-subtle)" }}
      aria-hidden="true"
    >
      {/* Subtle technical frame grid */}
      <rect x="4" y="4" width="112" height="44" rx="3" fill="none" stroke={stroke} strokeWidth="0.9" opacity="0.55" />
      {sceneTag === "aisle" && (
        <>
          <rect x="10" y="10" width="22" height="32" rx="1.5" fill="none" stroke={stroke} strokeWidth="1" opacity="0.5" />
          <rect x="88" y="10" width="22" height="32" rx="1.5" fill="none" stroke={stroke} strokeWidth="1" opacity="0.5" />
          <circle cx="58" cy="22" r="5" fill={stroke} opacity="0.3" />
          <rect x="51" y="29" width="14" height="13" rx="3" fill="none" stroke={stroke} strokeWidth="1.2" />
          <rect x="46" y="15" width="24" height="29" rx="2" fill="none" stroke={stroke} strokeWidth="1" strokeDasharray="3 2" />
        </>
      )}
      {sceneTag === "exit" && (
        <>
          <line x1="88" y1="8" x2="88" y2="44" stroke={stroke} strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M 30 28 L 76 28" stroke={stroke} strokeWidth="1.2" />
          <polygon points="74,24 82,28 74,32" fill={stroke} />
          <circle cx="38" cy="28" r="5" fill={stroke} opacity="0.35" />
        </>
      )}
      {sceneTag === "counter" && (
        <>
          <rect x="12" y="28" width="96" height="14" rx="2" fill="none" stroke={stroke} strokeWidth="1.2" />
          <rect x="74" y="18" width="18" height="10" rx="1.5" fill="none" stroke={stroke} strokeWidth="1" />
          <circle cx="42" cy="18" r="5.5" fill="none" stroke="var(--status-critical)" strokeWidth="1.3" />
          <line x1="48" y1="21" x2="66" y2="21" stroke="var(--status-critical)" strokeWidth="1.4" />
        </>
      )}
      {sceneTag === "checkout" && (
        <>
          <rect x="18" y="22" width="44" height="16" rx="2" fill="none" stroke={stroke} strokeWidth="1.2" />
          <rect x="72" y="16" width="28" height="22" rx="2" fill="none" stroke={stroke} strokeWidth="1.2" />
          <circle cx="36" cy="30" r="3" fill={stroke} />
        </>
      )}
      {sceneTag === "pos" && (
        <>
          <rect x="34" y="9" width="52" height="34" rx="2" fill="none" stroke={stroke} strokeWidth="1.2" />
          <line x1="42" y1="18" x2="78" y2="18" stroke={stroke} strokeWidth="1.2" />
          <line x1="42" y1="25" x2="70" y2="25" stroke={stroke} strokeWidth="1" opacity="0.7" />
          <line x1="42" y1="32" x2="64" y2="32" stroke="var(--status-verified)" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

export function EvidenceCardStrip({ frames }: { frames: EvidenceFrame[] }) {
  if (frames.length === 0) {
    return (
      <div
        className="rounded-lg p-3 text-xs"
        style={{
          backgroundColor: "var(--surface-subtle)",
          border: "1px dashed var(--border-subtle)",
          color: "var(--text-secondary)",
        }}
      >
        No verified evidence stills selected yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {frames.map((frame) => {
        const badgeColor =
          frame.status === "tampered"
            ? "var(--status-critical)"
            : frame.status === "cited"
              ? "var(--status-info)"
              : frame.status === "proposed_receipt"
                ? "var(--maturity-proposed)"
                : frame.status === "pending"
                  ? "var(--status-warning)"
                  : "var(--status-verified)";

        return (
          <div
            key={frame.id}
            className="flex flex-col gap-1.5 rounded-lg p-2"
            style={{
              backgroundColor: "var(--surface-elevated)",
              border: `1px ${frame.status === "proposed_receipt" ? "dashed" : "solid"} ${
                frame.status === "tampered" || frame.status === "cited" ? badgeColor : "var(--border-subtle)"
              }`,
            }}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="font-mono-tabular text-[11px] font-bold" style={{ color: "var(--text-primary)" }}>
                {frame.label}
              </span>
              <span className="font-mono-tabular text-[10px]" style={{ color: "var(--text-secondary)" }}>
                {frame.offsetLabel}
              </span>
            </div>

            <FrameSchematic sceneTag={frame.sceneTag} status={frame.status} />

            <p className="text-[11px] leading-snug" style={{ color: "var(--text-secondary)" }}>
              {frame.caption}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-1 pt-0.5">
              <span
                className="font-mono-tabular inline-flex items-center gap-1 text-[9px] font-semibold"
                style={{ color: badgeColor }}
                title="Synthetic deterministic digest"
              >
                {frame.status === "tampered" ? (
                  <FileWarning className="h-3 w-3" />
                ) : frame.status === "pending" ? (
                  <Clock className="h-3 w-3" />
                ) : frame.status === "proposed_receipt" ? (
                  <Receipt className="h-3 w-3" />
                ) : (
                  <CheckCircle2 className="h-3 w-3" />
                )}
                {frame.sha256Short}
              </span>
              {frame.exifStripped && (
                <span
                  className="font-mono-tabular inline-flex items-center gap-0.5 text-[9px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  <ShieldCheck className="h-2.5 w-2.5" />
                  EXIF 0
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
