---
name: software-architecture
description: >-
  Guides modular software architecture, domain boundaries, state separation, and ADR
  documentation for Neuvi Investigation Agent. Use when planning system structure,
  defining module boundaries, separating pure simulation logic from UI layers, or
  recording architectural decisions.
---

# Software Architecture — Neuvi Investigation Agent

Use this skill when establishing or reviewing system structure, module boundaries, data flow, or Architectural Decision Records (ADRs).

## Architectural Layers

Maintain strict one-way dependency boundaries so the simulation and domain logic remain testable without a browser or React runtime:

```text
ui/ (React views, React Flow canvas, design-system primitives)
  └── state/ (view models, selection/filter stores, playback orchestration)
        └── simulation/ (pure deterministic engine, discrete-event clock, seeded PRNG)
              └── domain/ (immutable schemas, evidence types, invariants, fixtures)
```

### Layer Rules

1. **`domain/` has zero framework or I/O imports.** Define discriminated unions for incidents, cameras, entities, timeline events, evidence artifacts, confidence scores, and explicit `unavailable | degraded | loading` states.
2. **`simulation/` is pure and deterministic.** No `Math.random()`, no `Date.now()`, no `window`/`document`, no timers inside core step functions. All randomness and time enter through explicit parameters.
3. **`state/` adapts domain/simulation output to view models.** Keep derived selectors memoized and keep ephemeral UI state (hovered node, open drawer, pan/zoom) decoupled from canonical investigation records.
4. **`ui/` renders explicit states.** Components consume typed view models and callbacks; never bury domain transition logic or simulation mutations inside React event handlers or `useEffect`.

## Read-Only Platform Boundary

- `/home/helbawi/projects/neuvi-platform/` is a read-only reference repository.
- Never import source files across repository boundaries or couple simulation builds to production backend services, Docker containers, credentials, or model weights.
- When mirroring Neuvi domain concepts (store-scoped alerts, camera feeds, temporal reasoning, human-only final decisions), codify them as explicit local TypeScript contracts in Studio.

## Decision Hygiene (ADRs)

For every non-trivial architectural choice (state library, graph layout engine, simulation serialization format, design token pipeline), write a concise ADR in `docs/adr/NNNN-<slug>.md` with:
- Context and constraints
- Decision and rejected alternatives
- Invariants and failure modes
- Verification criteria

## Verification Checklist

- [ ] No circular imports across `domain/`, `simulation/`, `state/`, and `ui/`.
- [ ] Domain and simulation modules execute cleanly under pure Node/Vitest without DOM mocks.
- [ ] External or synthetic fixture inputs are validated at module boundaries (`api-and-interface-design`).
- [ ] All framework/library APIs used in architecture specs are verified against current docs (`source-driven-development` + `context7-mcp`).
