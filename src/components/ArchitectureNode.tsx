import { Handle, Position, type NodeProps } from "@xyflow/react";
import {
  Bell,
  Brain,
  Camera,
  Clock,
  Cpu,
  Database,
  FileCheck,
  Gauge,
  GitBranch,
  HardDrive,
  Layers,
  Lock,
  Radio,
  Scale,
  ScrollText,
  ShieldCheck,
  Siren,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { memo } from "react";
import type { MaturityTier, NodeSpec, NodeStatus } from "../engine/types";
import { MaturityBadge } from "./MaturityBadge";

export interface ArchitectureNodeData extends Record<string, unknown> {
  spec: NodeSpec;
  status: NodeStatus;
  badge?: string;
  isFocused: boolean;
  isSelected: boolean;
  reducedMotion: boolean;
  onKeyboardSelect?: (id: NodeSpec["id"]) => void;
}

const ICONS = {
  camera: Camera,
  cpu: Cpu,
  database: Database,
  radio: Radio,
  bell: Bell,
  "hard-drive": HardDrive,
  lock: Lock,
  "shield-check": ShieldCheck,
  clock: Clock,
  gauge: Gauge,
  sparkles: Sparkles,
  "file-check": FileCheck,
  scale: Scale,
  "user-check": UserCheck,
  siren: Siren,
  "scroll-text": ScrollText,
  layers: Layers,
  brain: Brain,
  "git-branch": GitBranch,
} as const;

function statusColors(status: NodeStatus, maturity: MaturityTier) {
  if (maturity === "proposed" && status === "idle") {
    return {
      border: "var(--maturity-proposed)",
      accent: "var(--maturity-proposed)",
      badgeBg: "var(--maturity-proposed-bg)",
      badgeFg: "var(--maturity-proposed)",
    };
  }
  switch (status) {
    case "active":
      return {
        border: maturity === "proposed" ? "var(--maturity-proposed)" : "var(--status-info)",
        accent: maturity === "proposed" ? "var(--maturity-proposed)" : "var(--status-info)",
        badgeBg: maturity === "proposed" ? "var(--maturity-proposed-bg)" : "var(--status-info-bg)",
        badgeFg: maturity === "proposed" ? "var(--maturity-proposed)" : "var(--status-info)",
      };
    case "verified":
    case "bypassed":
      return {
        border: "var(--status-verified)",
        accent: "var(--status-verified)",
        badgeBg: "var(--status-verified-bg)",
        badgeFg: "var(--status-verified)",
      };
    case "waiting":
    case "warning":
      return {
        border: "var(--status-warning)",
        accent: "var(--status-warning)",
        badgeBg: "var(--status-warning-bg)",
        badgeFg: "var(--status-warning)",
      };
    case "error":
      return {
        border: "var(--status-critical)",
        accent: "var(--status-critical)",
        badgeBg: "var(--status-critical-bg)",
        badgeFg: "var(--status-critical)",
      };
    default:
      return {
        border: "var(--border-subtle)",
        accent: "var(--border-strong)",
        badgeBg: "var(--status-neutral-bg)",
        badgeFg: "var(--text-secondary)",
      };
  }
}

export const ArchitectureNode = memo(function ArchitectureNode({ data }: NodeProps) {
  const { spec, status, badge, isFocused, isSelected, reducedMotion, onKeyboardSelect } =
    data as ArchitectureNodeData;
  const Icon = ICONS[spec.icon];
  const isProposed = spec.maturity === "proposed";
  const palette = statusColors(status, spec.maturity);
  const shouldPulse = !reducedMotion && (status === "active" || status === "error");

  return (
    <div
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onKeyboardSelect?.(spec.id);
        }
      }}
      aria-label={`${spec.title}. ${spec.subtitle}. Status: ${status}${badge ? `, ${badge}` : ""}`}
      className={`relative flex h-[86px] w-[208px] flex-col justify-between rounded-lg px-3 py-2 text-left transition-transform duration-150 ${
        isProposed ? "proposed-hatch" : ""
      }`}
      style={{
        backgroundColor: "var(--surface-panel)",
        border: `${isFocused || isSelected ? 2 : 1.5}px ${isProposed ? "dashed" : "solid"} ${
          isSelected ? "var(--status-info)" : palette.border
        }`,
        boxShadow:
          isFocused || status === "active" || status === "bypassed" || status === "error"
            ? `0 0 0 1px ${palette.accent}33, var(--shadow-card)`
            : "var(--shadow-card)",
        opacity: status === "idle" && !isFocused && !isSelected ? 0.78 : 1,
      }}
    >
      {/* Default horizontal handles (Left target, Right source) declared first, then explicit directional handles */}
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !opacity-0" />
      <Handle type="source" position={Position.Right} className="!h-2 !w-2 !opacity-0" />
      <Handle type="source" position={Position.Left} id="left-src" className="!h-2 !w-2 !opacity-0" />
      <Handle type="target" position={Position.Right} id="right-tgt" className="!h-2 !w-2 !opacity-0" />
      <Handle type="target" position={Position.Top} id="top-tgt" className="!h-2 !w-2 !opacity-0" />
      <Handle type="source" position={Position.Top} id="top-src" className="!h-2 !w-2 !opacity-0" />
      <Handle type="source" position={Position.Bottom} id="bottom-src" className="!h-2 !w-2 !opacity-0" />
      <Handle type="target" position={Position.Bottom} id="bottom-tgt" className="!h-2 !w-2 !opacity-0" />

      {/* Left status accent bar */}
      <span
        aria-hidden="true"
        className={`absolute top-2 bottom-2 left-0 w-[3px] rounded-r ${shouldPulse ? "node-pulse" : ""}`}
        style={{ backgroundColor: palette.accent }}
      />

      <div className="flex items-start justify-between gap-1.5 pl-1">
        <div className="flex min-w-0 items-center gap-1.5">
          <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: palette.accent }} />
          <span
            className="truncate text-[12px] font-semibold leading-tight"
            style={{ color: "var(--text-primary)" }}
          >
            {spec.title}
          </span>
        </div>
        {isProposed ? <MaturityBadge maturity="proposed" compact /> : null}
      </div>

      <p
        className="font-mono-tabular truncate pl-1 text-[10px] leading-tight"
        style={{ color: "var(--text-secondary)" }}
      >
        {spec.subtitle}
      </p>

      <div className="flex items-center justify-between gap-1 pl-1">
        <span
          className="font-mono-tabular truncate rounded px-1.5 py-0.5 text-[10px] font-medium"
          style={{
            backgroundColor: palette.badgeBg,
            color: palette.badgeFg,
          }}
        >
          {badge ?? (status === "idle" ? "standby" : status)}
        </span>
        {isFocused && (
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${shouldPulse ? "node-pulse" : ""}`}
            style={{ backgroundColor: palette.accent }}
          />
        )}
      </div>
    </div>
  );
});
