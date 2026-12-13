import type { NodeProps } from "@xyflow/react";
import { memo } from "react";
import type { SwimlaneBand } from "../engine/topology";

export interface SwimlaneNodeData extends Record<string, unknown> {
  band: SwimlaneBand;
  width: number;
}

export const SwimlaneNode = memo(function SwimlaneNode({ data }: NodeProps) {
  const { band, width } = data as SwimlaneNodeData;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none rounded-xl px-4 py-2.5"
      style={{
        width,
        height: band.height,
        backgroundColor: "var(--surface-lane)",
        border: "1px solid var(--border-subtle)",
      }}
    >
      <div className="flex items-center gap-2.5">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: band.accentVar }}
        />
        <span
          className="font-mono-tabular text-[10px] font-bold tracking-wider"
          style={{ color: "var(--text-secondary)" }}
        >
          {band.label}
        </span>
        <span
          className="text-[11px]"
          style={{ color: "var(--text-muted)" }}
        >
          — {band.sublabel}
        </span>
      </div>
    </div>
  );
});
