import type { MaturityTier } from "../engine/types";

interface MaturityBadgeProps {
  maturity: MaturityTier;
  compact?: boolean;
}

const META: Record<MaturityTier, { label: string; shortLabel: string; color: string; bg: string }> = {
  qa01_verified: {
    label: "CURRENT · QA-01 VERIFIED",
    shortLabel: "QA-01",
    color: "var(--status-verified)",
    bg: "var(--status-verified-bg)",
  },
  implemented: {
    label: "CURRENT · IMPLEMENTED",
    shortLabel: "IMPL",
    color: "var(--status-info)",
    bg: "var(--status-info-bg)",
  },
  proposed: {
    label: "PROPOSED · V2+",
    shortLabel: "PROPOSED",
    color: "var(--maturity-proposed)",
    bg: "var(--maturity-proposed-bg)",
  },
};

export function MaturityBadge({ maturity, compact = false }: MaturityBadgeProps) {
  const meta = META[maturity];
  return (
    <span
      className="font-mono-tabular inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide whitespace-nowrap"
      style={{
        color: meta.color,
        backgroundColor: meta.bg,
        border: `1px ${maturity === "proposed" ? "dashed" : "solid"} ${meta.color}`,
      }}
    >
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}
