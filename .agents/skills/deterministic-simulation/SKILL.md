---
name: deterministic-simulation
description: >-
  Guides deterministic simulation engine design, seeded PRNGs, discrete-event clocks,
  replayable investigation scenarios, and synthetic fixture boundaries for Neuvi
  the Investigation Agent simulation. Use when designing, implementing, or testing scenario playback,
  event generation, confidence modeling, or simulation state reducers.
---

# Deterministic Simulation — Neuvi Investigation Agent

the Investigation Agent simulation relies on deterministic, reproducible simulations so analysts, tests, and reviewers observe bit-for-bit identical timelines, graphs, and evidence sequences for any given scenario seed and input log.

## Non-Negotiable Determinism Invariants

1. **Zero ambient nondeterminism in simulation core:**
   - Never call `Math.random()`, `crypto.randomUUID()`, `Date.now()`, `new Date()`, or `performance.now()` inside `simulation/` or `domain/`.
   - Pass an explicit `SimulationClock` (logical integer milliseconds or tick index) and explicit seeded PRNG (`SeededRng`) into every step function.
2. **Use a documented, cross-engine 32-bit PRNG** (e.g., Mulberry32 or PCG32 with explicit string-to-seed hashing such as FNV-1a / Murmur3) so identical seeds produce identical number streams across V8/Node and Chromium.
3. **Pure state transitions:**
   - Model state evolution as `(state, event) => nextState` or `stepSimulation(state, targetTick) => nextState`.
   - Maintain deterministic ordering everywhere: sort maps/sets by canonical entity IDs and tie-break simultaneous events by `(timestampMs, sequenceNumber, eventId)`.
   - Avoid floating-point drift in clocks and accumulators; store timestamps as integer milliseconds and round displayed metrics consistently.

## Scenario Manifests & Replayability

Every simulation scenario must be defined by a versioned, schema-validated manifest:
- `schemaVersion`: explicit integer/semver
- `scenarioId` & `seed`: immutable identifiers
- `isSynthetic: true`: explicit flag surfaced in UI so simulated runs are never mistaken for live store telemetry
- `initialState`: stores, cameras, zones, actors, initial health/degraded flags
- `events` / `rules`: deterministic event schedule and/or seeded stochastic rules

Support:
- **Forward stepping, scrubbing, and rewind** via periodic immutable snapshots + deterministic replay from the nearest preceding snapshot.
- **Serialization round-trip:** `deserialize(serialize(state))` must deep-equal `state` and continue producing identical subsequent ticks.

## Verification

- **Determinism test:** Running the same `(scenarioManifest, seed, operatorActions)` twice in fresh instances must produce deep-equal state hashes and event logs.
- **Scrub equivalence test:** Stepping continuously from tick `0 -> N` must equal jumping to snapshot `K` and replaying `K -> N`.
- **Static guard:** Lint/review `simulation/` to forbid `Math.random`, `Date.now`, `new Date(`, and `setTimeout`/`setInterval`.
