---
name: investigation-motion
description: >-
  Guides purposeful, GPU-composited, reduced-motion-safe animation and transition
  design for Neuvi Investigation Studio. Use when implementing panel transitions,
  timeline playback interpolation, graph focus choreography, or alert state feedback.
---

# Investigation Motion — Neuvi Investigation Studio

Motion in a security investigation workbench exists solely to preserve spatial orientation, clarify state transitions, and trace causal/temporal relationships. Never add decorative bounce, ambient shimmer, or staggered page-entrance theater.

## Motion Principles

1. **Cause and effect only:** Animate in response to explicit operator actions (selecting a node, scrubbing the timeline, opening the evidence inspector, confirming an escalation) or meaningful simulation step transitions.
2. **Short, crisp timings:**
   - Micro-feedback (hover, press, focus, selection): `100ms–140ms`
   - Panel/drawer reveal & viewport focus pan: `180ms–260ms`
   - Never delay critical alert visibility or block interactive input while an animation completes.
3. **GPU-composited properties only:** Animate `transform` and `opacity` (and SVG `stroke-dashoffset` sparingly for focused causal path highlighting). Avoid animating `width`, `height`, `top`, `left`, `margin`, `padding`, or `box-shadow` on interactive layouts or React Flow nodes.
4. **First-class `prefers-reduced-motion`:**
   - Respect `@media (prefers-reduced-motion: reduce)` globally and expose an explicit application-level "Reduced Motion" toggle for control-room deployments.
   - Under reduced motion, collapse spatial travel/panning into instant switches or subtle `<= 100ms` opacity fades while keeping all state indicators intact.

## Simulation & Timeline Synchronization

- Distinguish **continuous playback motion** (driven by deterministic simulation timestamps via `requestAnimationFrame` clamped to delta bounds) from **UI chrome transitions** (CSS transitions or Motion library primitives).
- Never couple simulation state progression to animation completion callbacks; simulation ticks must produce identical state whether motion is enabled, slowed, stepped frame-by-frame, or disabled.
- Pause background non-essential animations when `document.visibilityState === 'hidden'`.

## Verification

- Verify smooth 60fps pan/zoom and inspector open/close performance using Chrome DevTools MCP (`chrome-devtools` performance trace) without layout thrashing.
- Test Playwright E2E suites with `reducedMotion: 'reduce'` (and verify screenshots are stable and deterministic).
