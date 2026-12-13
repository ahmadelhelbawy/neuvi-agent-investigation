import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Component, useEffect, useMemo, type ErrorInfo, type ReactNode } from "react";
import {
  ARCHITECTURE_EDGES,
  ARCHITECTURE_NODES,
  SWIMLANE_BANDS,
} from "../engine/topology";
import type { NodeId, ScenarioBeat } from "../engine/types";
import { ArchitectureNode, type ArchitectureNodeData } from "./ArchitectureNode";
import { SignalEdge, type SignalEdgeData } from "./SignalEdge";
import { SwimlaneNode, type SwimlaneNodeData } from "./SwimlaneNode";

// Declared strictly outside render so React Flow never remounts custom nodes/edges
const nodeTypes = {
  archNode: ArchitectureNode,
  swimlane: SwimlaneNode,
};

const edgeTypes = {
  signal: SignalEdge,
};

interface CanvasProps {
  beat: ScenarioBeat;
  beatProgress: number;
  showProposed: boolean;
  selectedNodeId: NodeId | null;
  onSelectNode: (id: NodeId | null) => void;
  presentationMode: boolean;
  reducedMotion: boolean;
  fitTrigger: number;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully with reset UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full items-center justify-center p-6 text-center">
          <div
            className="max-w-md rounded-xl p-5"
            style={{
              backgroundColor: "var(--surface-panel)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <h2 className="text-sm font-semibold">Architecture canvas failed to render</h2>
            <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
              Reset the viewport to recover the visualization.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="mt-3 rounded-md px-3 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: "var(--status-info-bg)",
                color: "var(--status-info)",
                border: "1px solid var(--status-info)",
              }}
            >
              Reset Canvas
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function InnerCanvas({
  beat,
  beatProgress,
  showProposed,
  selectedNodeId,
  onSelectNode,
  presentationMode,
  reducedMotion,
  fitTrigger,
}: CanvasProps) {
  const { fitView } = useReactFlow();

  const includeProposed = showProposed || beat.maturity === "proposed";

  const nodes = useMemo<Node[]>(() => {
    const laneNodes: Node<SwimlaneNodeData>[] = SWIMLANE_BANDS.map((band) => ({
      id: band.id,
      type: "swimlane",
      position: { x: 20, y: band.y },
      data: { band, width: 1472 },
      draggable: false,
      selectable: false,
      focusable: false,
      zIndex: -1,
    }));

    const focusSet = new Set(beat.focusNodes);
    const archNodes: Node<ArchitectureNodeData>[] = ARCHITECTURE_NODES.filter(
      (n) => includeProposed || n.maturity !== "proposed",
    ).map((spec) => {
      const state = beat.nodeStates[spec.id];
      return {
        id: spec.id,
        type: "archNode",
        position: { x: spec.x, y: spec.y },
        data: {
          spec,
          status: state?.status ?? "idle",
          badge: state?.badge,
          isFocused: focusSet.has(spec.id),
          isSelected: selectedNodeId === spec.id,
          reducedMotion,
          onKeyboardSelect: onSelectNode,
        },
        draggable: false,
        zIndex: 10,
      };
    });

    return [...laneNodes, ...archNodes];
  }, [beat, includeProposed, selectedNodeId, reducedMotion]);

  const edges = useMemo<Edge<SignalEdgeData>[]>(() => {
    const activeMap = new Map(beat.activeEdges.map((p) => [p.edgeId, p]));

    return ARCHITECTURE_EDGES.filter((e) => includeProposed || !e.proposed).map((spec) => {
      const active = activeMap.get(spec.id);
      const isActive = Boolean(active);
      return {
        id: spec.id,
        source: spec.source,
        target: spec.target,
        sourceHandle: spec.sourceHandle,
        targetHandle: spec.targetHandle,
        type: "signal",
        zIndex: isActive ? 15 : 5,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 14,
          height: 14,
          color: isActive ? undefined : "var(--edge-idle)",
        },
        data: {
          tone: active?.tone ?? (spec.proposed ? "proposed" : "idle"),
          packetLabel: active?.label ?? spec.label,
          dashed: spec.dashed,
          proposed: spec.proposed,
          isActive,
          beatProgress,
          reducedMotion,
        },
      };
    });
  }, [beat, beatProgress, includeProposed, reducedMotion]);

  // Smooth auto-frame when entering/advancing Presentation Mode or hitting Fit View
  useEffect(() => {
    const duration = reducedMotion ? 0 : 240;
    if (presentationMode && beat.focusNodes.length > 0) {
      void fitView({
        nodes: beat.focusNodes.map((id) => ({ id })),
        padding: 0.34,
        maxZoom: 1.08,
        minZoom: 0.55,
        duration,
      });
    } else {
      void fitView({ padding: 0.08, duration });
    }
  }, [presentationMode, beat.id, beat.focusNodes, fitTrigger, includeProposed, reducedMotion, fitView]);

  return (
    <div className="relative h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.08 }}
        minZoom={0.4}
        maxZoom={1.5}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
        panActivationKeyCode={null}
        deleteKeyCode={null}
        onNodeClick={(_e, node) => {
          if (node.type === "archNode") {
            onSelectNode(node.id as NodeId);
          }
        }}
        onPaneClick={() => onSelectNode(null)}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="var(--dot-grid)"
        />
        {!presentationMode && <Controls showInteractive={false} position="bottom-left" />}
      </ReactFlow>

      {/* Compact bottom-right legend */}
      {!presentationMode && (
        <div
          className="font-mono-tabular pointer-events-none absolute right-3 bottom-3 flex flex-wrap items-center gap-3 rounded-lg px-3 py-1.5 text-[10px]"
          style={{
            backgroundColor: "var(--surface-panel)",
            border: "1px solid var(--border-subtle)",
            color: "var(--text-secondary)",
          }}
        >
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--status-verified)" }} />
            Immediate Bypass / Verified
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--status-info)" }} />
            Active Flow
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--status-warning)" }} />
            Parked / Shadow / Guard
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--status-critical)" }} />
            Fault / AR Priority
          </span>
          {includeProposed && (
            <span className="flex items-center gap-1.5">
              <span
                className="h-2 w-3 rounded-sm"
                style={{
                  border: "1px dashed var(--maturity-proposed)",
                  backgroundColor: "var(--maturity-proposed-bg)",
                }}
              />
              Proposed V2+
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function ArchitectureCanvas(props: CanvasProps) {
  return (
    <CanvasErrorBoundary>
      <ReactFlowProvider>
        <InnerCanvas {...props} />
      </ReactFlowProvider>
    </CanvasErrorBoundary>
  );
}
