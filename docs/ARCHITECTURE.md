# How the simulation is built

A single-page app: Vite, React, TypeScript, plain CSS, and `motion` for a handful of transitions. No backend, no network calls, no real footage.

## Three parts

**Story (`src/story/`).** Each situation in `scenarios.ts` is data: the scene, the evidence frames, the finding, and an ordered list of *beats*. A beat has a narration line, how long it holds, and a small patch to the stage state (`{ alert: true }`, `{ agent: "request" }`). `resolveState` folds the patches up to the current beat, so the stage is always a pure function of (situation, beat). `useDirector` advances beats on a timer, loops through all situations, and handles pause, resume and stop.

Because each beat is a complete state rather than a point on an animation timeline, pausing never leaves anything half-way, any moment can be opened directly by URL, and the stories can be unit-tested without a browser.

**Stage (`src/stage/`).** Renders one state. It is composed on a fixed 1600 × 900 canvas and scaled to fit the screen, so it looks the same on a laptop and a projector.

| File | Draws |
| :-- | :-- |
| `Scene.tsx` | Camera footage as SVG. People are faceless silhouettes built from jointed limbs; changing pose rotates the joints, so the live camera moves smoothly between moments. |
| `Store.tsx` | The camera wall and the two detection models. |
| `AgentCore.tsx` | The agent: a standby disc that opens into its workspace (steps, evidence frames, the "is this enough?" question, the finding). Also the evidence flying in from the camera and the request flying back. |
| `Inbox.tsx` | The store team's phone. |
| `Wires.tsx` | The connections, including the alert line that bypasses the agent. |
| `layout.ts` | Shared coordinates for anything that must line up across components. |

**Capabilities (`src/capabilities/`).** The reference page. Content lives in `capabilities.ts`.

## Visual rules

- Dark is raw footage; the light surfaces are where footage becomes understanding (the agent) and where it is delivered (the inbox).
- Blue belongs to the agent. Amber, green, violet, red and grey each mean one outcome: supports the alert, normal shopping, needs a person, urgent, unavailable.
- A dashed outline means proposed, everywhere.

## Add or change a situation

1. Add poses to `POSES` in `Scene.tsx` if the scene needs new ones.
2. Add a `Scenario` to `scenarios.ts`. Deliver the alert before the agent starts, give any proposed beat `tone: "proposed"`, and end with a `tone: "gain"` beat. The tests in `scenarios.test.ts` enforce these.
3. Open `/?story=N&beat=M` to review each moment.

## Honesty rules the code enforces

`src/story/scenarios.test.ts` fails if a story ever shows: an alert that waits for the agent, an alert withdrawn after delivery, an Armed Robbery response that starts after investigation, more than one follow-up request, an unlabelled proposal, or accusatory or all-clear wording in a finding.
