---
name: playwright-testing
description: >-
  Guides Playwright end-to-end testing, deterministic fixture verification, visual
  regression, accessibility assertions, and Playwright MCP headless Chromium workflows
  in WSL Ubuntu for Neuvi Investigation Studio. Use when writing, debugging, or
  running browser tests or interactive Playwright MCP checks.
---

# Playwright Testing — Neuvi Investigation Studio

Use this skill for Playwright E2E test authoring, headless WSL Chromium debugging, visual regression checks, and Playwright MCP verification.

## WSL Ubuntu Browser Policy

- Always execute Playwright and Chromium natively in WSL Linux (never Windows Chrome or `/mnt/c` shims).
- Prefer headless mode (`--headless`) with isolated browser contexts (`--isolated`) for deterministic, repeatable runs.
- Local dev/test servers must bind strictly to `127.0.0.1` on an explicit port — never `0.0.0.0`.
- Configured Linux browser binaries on this workstation:
  - System Chrome: `/usr/bin/google-chrome`
  - Playwright Chromium cache: `~/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome`
- **T3/Antigravity `TMPDIR` socket-length note:** When running Chromium or Playwright directly inside T3 Antigravity shells (where `TMPDIR` can exceed 70 chars), export `TMPDIR=/tmp` so Chromium's `SingletonSocket` stays within Linux's 108-byte Unix socket path limit.

## Test Design Standards

1. **Accessible locators first:** Prefer `getByRole`, `getByLabel`, `getByText`, and semantic `data-testid` attributes over brittle CSS/XPath selectors.
2. **Deterministic inputs:** Drive every E2E test with fixed simulation seeds and deterministic scenario fixtures; mock or freeze wall-clock display formatting where needed.
3. **No arbitrary sleeps:** Never use `page.waitForTimeout(...)`. Wait on deterministic UI states (`expect(locator).toBeVisible()`, ARIA state transitions, network/state readiness).
4. **Full state coverage:** Assert not just the happy path, but also loading, empty, degraded/offline camera, keyboard-only navigation, and confirmation-dialog flows.
5. **Visual & layout checks:** Run visual assertions with `reducedMotion: 'reduce'` and fixed desktop viewports (`1440x900`, `1280x800`) so animations never flake screenshots.

## Playwright MCP Interactive Workflow

When using the project-scoped `playwright` MCP server:
1. Navigate to the local `http://127.0.0.1:<port>` URL (`browser_navigate`).
2. Capture accessibility snapshots (`browser_snapshot`) to inspect semantic structure and ref handles before clicking/typing.
3. Check browser console errors and failed network requests (`browser_console_messages`, `browser_network_requests`) — treat unexpected console errors as test failures.
4. Capture screenshots only when inspecting visual layout or documenting evidence; close browser pages cleanly when finished.

## Verification

- Confirm zero console errors and zero uncaught page errors during every test run.
- Confirm tests pass cleanly in repeated runs (`--repeat-each=2` for flake-sensitive flows) before marking a feature verified.
