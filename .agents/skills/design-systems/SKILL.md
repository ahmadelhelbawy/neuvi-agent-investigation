---
name: design-systems
description: >-
  Guides design token architecture, semantic styling, accessible reusable component
  primitives, density modes, and variant discipline for Neuvi Investigation Agent.
  Use when creating or evolving tokens, shared UI primitives, badges, panels, toolbars,
  or inspecting CSS cascade consistency.
---

# Design Systems — Neuvi Investigation Agent

Build a token-driven, accessible component system so every surface in the Investigation Agent simulation shares exact visual semantics and interaction contracts.

## Token Architecture

Organize tokens in two explicit tiers (CSS custom properties as runtime source of truth, typed TypeScript mirrors where canvas/SVG/React Flow needs them):

1. **Primitive tokens (private):** Raw neutral ramps, semantic hue scales, font stacks, spacing units (`4px` base grid), radii, z-index layers, and motion durations/easings.
2. **Semantic tokens (public API):** Components consume *only* semantic tokens:
   - **Surfaces:** `--surface-canvas`, `--surface-panel`, `--surface-elevated`, `--surface-subtle`, `--surface-overlay`
   - **Borders:** `--border-subtle`, `--border-default`, `--border-strong`, `--border-focus`
   - **Text:** `--text-primary`, `--text-secondary`, `--text-muted`, `--text-inverse`
   - **Operational status:** `--status-critical`, `--status-warning`, `--status-info`, `--status-verified`, `--status-degraded`, `--status-neutral` (each with foreground, subtle-bg, and border sub-tokens meeting WCAG AA contrast)
   - **Evidence & graph roles:** Distinct, colorblind-safe tokens paired with iconography/shape cues so color is never the sole indicator
   - **Density:** Support `comfortable` and `compact` density tokens for high-density analyst views without duplicating components

## Component Engineering Rules

- **Variants over page-specific forks:** Extend shared primitives (`Button`, `Badge`, `Panel`, `SplitPane`, `InspectorRow`, `StatusPill`, `EmptyState`, `ConfirmDialog`) with explicit typed variants rather than cloning ad-hoc styles per feature.
- **Composition over boolean prop explosion:** Follow `vercel-composition-patterns` for compound components (e.g., `Inspector.Root`, `Inspector.Header`, `Inspector.Section`, `Inspector.Empty`).
- **Built-in accessibility floor:** Every interactive primitive ships with keyboard interaction, visible `:focus-visible` outlines, semantic ARIA attributes, and disabled/loading/error states.
- **No magic inline hex values:** Flag any hardcoded color, spacing, or z-index outside the token definitions during code review.

## Verification

- Verify computed token resolution and contrast in real Chromium using Chrome DevTools MCP (`get_css_styles`, `a11y-debugging`).
- Test both default and `prefers-reduced-motion: reduce` modes, plus keyboard-only focus traversal across every primitive.
