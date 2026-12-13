import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, type EdgeProps } from "@xyflow/react";
import { memo, useEffect, useRef, useState } from "react";
import type { EdgeTone } from "../engine/types";

export interface SignalEdgeData extends Record<string, unknown> {
  tone: EdgeTone;
  packetLabel?: string;
  dashed?: boolean;
  proposed?: boolean;
  isActive: boolean;
  beatProgress: number;
  reducedMotion: boolean;
}

function edgeColor(tone: EdgeTone, proposed?: boolean): string {
  switch (tone) {
    case "bypass":
      return "var(--status-verified)";
    case "flow":
      return "var(--status-info)";
    case "advisory":
      return "var(--lane-shoplifting)";
    case "warning":
      return "var(--status-warning)";
    case "error":
      return "var(--status-critical)";
    case "proposed":
      return "var(--maturity-proposed)";
    default:
      return proposed ? "var(--maturity-proposed)" : "var(--edge-idle)";
  }
}

export const SignalEdge = memo(function SignalEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  markerEnd,
}: EdgeProps) {
  const { tone, packetLabel, dashed, proposed, isActive, beatProgress, reducedMotion } =
    (data as SignalEdgeData | undefined) ?? {
      tone: "idle" as EdgeTone,
      isActive: false,
      beatProgress: 0,
      reducedMotion: false,
    };

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 10,
    offset: 22,
  });

  const pathRef = useRef<SVGPathElement | null>(null);
  const [packetPos, setPacketPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!isActive || reducedMotion || !pathRef.current) {
      setPacketPos(null);
      return;
    }
    try {
      const length = pathRef.current.getTotalLength();
      if (length > 0) {
        // Pure function of deterministic beatProgress in [0, 1] (cycles smoothly twice per beat)
        const normalized = (beatProgress * 1.65) % 1;
        const pt = pathRef.current.getPointAtLength(length * normalized);
        setPacketPos({ x: pt.x, y: pt.y });
      }
    } catch {
      setPacketPos(null);
    }
  }, [edgePath, isActive, beatProgress, reducedMotion]);

  const stroke = edgeColor(tone, proposed);

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke,
          strokeWidth: isActive ? 2.4 : 1.35,
          strokeDasharray: dashed || proposed ? "6 4" : undefined,
          opacity: isActive ? 1 : proposed ? 0.55 : 0.42,
          transition: "stroke 160ms ease, opacity 160ms ease",
        }}
      />
      {/* Invisible measurement path for exact deterministic packet interpolation */}
      {isActive && !reducedMotion && (
        <path ref={pathRef} d={edgePath} fill="none" stroke="none" />
      )}
      {isActive && !reducedMotion && packetPos && (
        <g>
          <circle
            cx={packetPos.x}
            cy={packetPos.y}
            r={7}
            fill={stroke}
            opacity={0.25}
          />
          <circle
            cx={packetPos.x}
            cy={packetPos.y}
            r={3.8}
            fill={stroke}
            stroke="var(--surface-panel)"
            strokeWidth={1.2}
          />
        </g>
      )}
      {isActive && packetLabel && (
        <EdgeLabelRenderer>
          <div
            className="font-mono-tabular pointer-events-none rounded px-1.5 py-0.5 text-[10px] font-semibold shadow-sm"
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              backgroundColor: "var(--surface-panel)",
              color: stroke,
              border: `1px solid ${stroke}`,
              zIndex: 20,
            }}
          >
            {packetLabel}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
});
