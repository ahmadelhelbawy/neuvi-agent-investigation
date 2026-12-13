---
name: react-flow-architecture
description: >-
  Guides React Flow (@xyflow/react) architecture for interactive investigation graphs,
  entity-event-evidence canvases, custom memoized nodes/edges, deterministic layouts,
  and performance/accessibility optimization. Use when planning, building, or debugging
  node-graph canvases in Neuvi Investigation Studio.
---

# React Flow Architecture — Neuvi Investigation Studio

Use this skill for all `@xyflow/react` investigation graph design, node/edge architecture, layout computation, and canvas performance.

## Documentation First

Before implementing any `@xyflow/react` API (hooks, controlled vs. uncontrolled state, custom edges, `useNodesInitialized`, `ReactFlowProvider`), fetch current version-matched documentation via `context7-mcp` (`resolve-library-id` for `@xyflow/react` / `xyflow`).

## Graph Domain & State Architecture

1. **Separate canonical investigation data from canvas geometry.**
   - Store investigation entities, events, evidence links, and confidence scores in the domain/simulation store.
   - Derive React Flow `Node<TData>` and `Edge<TData>` arrays through pure, typed mappers, preserving user-pinned positions separately from domain updates.
2. **Strict TypeScript node/edge unions:** Define discriminated node data types (`camera`, `person`, `event`, `evidence`, `zone`, `alert`) and edge types (`observed_at`, `transitions_to`, `corroborates`, `escalated_by`) with explicit verified vs. inferred styling.
3. **Deterministic automatic layout:**
   - Compute initial/re-layout coordinates deterministically (e.g., ELK or Dagre with fixed ordering and tie-breakers) so identical scenario graphs always produce identical geometry.
   - Never rely on non-deterministic force simulations for canonical investigation views unless seeded and explicitly bounded.

## Rendering & Performance Discipline

- **Declare `nodeTypes` and `edgeTypes` outside render** (module-level constants or `useMemo` with empty deps) so React Flow never unmounts/remounts custom nodes on parent re-render.
- **Memoize custom node and edge components** with `React.memo` and keep node `data` references stable when unchanged.
- **Avoid broad store subscriptions:** Subscribe to granular selectors (`useStore` / Zustand selectors) instead of pulling the entire `nodes`/`edges` arrays into unrelated inspector panels.
- **Scale safely:** Enable `onlyRenderVisibleElements` when graphs exceed ~100 nodes, keep SVG edge paths lightweight, and avoid CSS `box-shadow`/`filter` blur animations on dozens of simultaneous nodes.

## Usability & Accessibility

- Provide synchronized selection between graph nodes, timeline markers, and the evidence inspector.
- Support keyboard navigation (node focus, pan/zoom shortcuts, `Fit View`, `Reset Layout`) and an accessible tabular/list view fallback for screen-reader and keyboard-first analysts.
- Always include explicit visual indicators for confidence, verification status, and temporal ordering (shape + label + icon, not color alone).

## Verification

- Test graph rendering, node selection, layout determinism, and pan/zoom interactions with Playwright (`playwright-testing`).
- Profile drag/zoom frame times and re-render counts with Chrome DevTools MCP (`chrome-devtools`).
