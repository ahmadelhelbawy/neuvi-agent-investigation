---
name: enterprise-frontend-design
description: >-
  Establishes enterprise security-operations UI/UX direction for the Neuvi Investigation
  Agent simulation. Use when designing workspace layouts, evidence inspection views, alert triage
  surfaces, timelines, or reviewing visual hierarchy against Neuvi product standards.
---

# Enterprise Frontend Design — Neuvi Investigation Agent

Design Neuvi Investigation Agent as a **serious, calm, precise, high-information-density investigation workbench** for retail security analysts and store-safety managers operating under time pressure.

## Core Design Principles

1. **Evidence before decoration:** Every panel, badge, border, and line must clarify *what happened, where, when, how confident the system is, and what evidence supports it*. Cut decorative cards, ambient glow gradients, and ornamental chrome.
2. **Situational awareness first:** Keep the active investigation canvas (graph/map/camera view), chronological timeline, and evidence inspector spatially linked so analysts never lose context when drilling into an entity or event.
3. **Calm operational palette:** Use neutral, low-fatigue architectural surfaces with disciplined semantic color reserved exclusively for operational meaning (severity, verification state, active selection, degraded health). Avoid generic SaaS templates, neon "cyberpunk SOC" tropes, and arbitrary accent colors.
4. **Honest states as first-class UI:** Visually and semantically distinguish:
   - Verified vs. inferred relationships
   - Simulated/synthetic fixture data vs. live operational data
   - Loading, empty, stale, offline, and unavailable states
5. **Operator agency:** Human analysts make final incident determinations. Destructive or escalation actions require clear labeling, explicit scope, and safe confirmation.

## Layout & Information Density

- Prefer **split-pane workbench geometry** (navigation/case rail, primary investigation canvas, synchronized timeline strip, collapsible inspector drawer) over vertical marketing-style scrolling stacks.
- Use tabular numerals (`font-variant-numeric: tabular-nums`) for timestamps, frame offsets, confidence percentages, camera IDs, and durations.
- Keep line lengths readable in narrative evidence notes (`<= 75ch`) while maintaining compact, scannable density in tables and metadata lists.
- Avoid all-caps eyebrow clutter, decorative numbered badges (`01 / 02`), and uniform rounded card grids that flatten hierarchy.

## Review Process

Before finalizing any screen or layout:
1. Inspect rendered output in headless Chromium via `playwright` or `chrome-devtools` MCP across desktop (`1440x900`, `1280x800`) and constrained (`1024x768`) viewports.
2. Verify WCAG 2.2 AA contrast, keyboard navigation, and visible focus rings (`accessibility`, `a11y-debugging`).
3. Audit against `web-design-guidelines` and check that no placeholder/fabricated telemetry is presented as verified fact.
