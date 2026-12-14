# How the simulation is built

A single-page app: Vite, React, TypeScript, plain CSS, and `motion` for a handful of transitions. No backend and no network calls. Recorded clips are served from the app itself (`public/footage/`); see [`FOOTAGE.md`](FOOTAGE.md).

## Three parts

**Story (`src/story/`).** Each situation in `scenarios.ts` is data: the scene, the evidence frames, the finding, and an ordered list of *beats*. A beat has a narration line, how long it holds, and a small patch to the stage state (`{ alert: true }`, `{ agent: "request" }`). `resolveState` folds the patches up to the current beat, so the stage is always a pure function of (situation, beat). `useDirector` advances beats on a timer, loops through all situations, and handles pause, resume and stop.

Because each beat is a complete state rather than a point on an animation timeline, pausing never leaves anything half-way, any moment can be opened directly by URL, and the stories can be unit-tested without a browser.

**Footage follows the story, never the other way round.** A situation with a recorded clip gives its beats a `video` cue, and `Feed.tsx` makes the `<video>` obey it:

| Cue | The recording |
| :-- | :-- |
| `hold` | shows one moment and stays there (the frame the agent is reading) |
| `play` | plays one stretch, at full or half speed, and stops on its last frame |
| `tour` | jumps to each evidence moment in turn, in step with the frames flying to the agent |
| `replay` | loops the whole clip, marked "Replay", across as many beats as follow |

The director's timer is the only clock. The video is seeked to where a cue starts and played to where it ends, so a detection, an evidence frame or an inbox update can be pinned to an exact frame, and pause, resume, skip and the `?speed=` test option all keep working. `src/story/footage.ts` holds the clips and still times; it mirrors `public/footage/manifest.json`, which `tools/footage/prepare_footage.py` writes.

**Stage (`src/stage/`).** Renders one state. It is composed on a fixed 1600 × 900 canvas and scaled to fit the screen, so it looks the same on a laptop and a projector.

| File | Draws |
| :-- | :-- |
| `Feed.tsx` | The incident camera. Plays the recorded clip for the current cue, or the drawn scene where there is no footage, and labels which it is. |
| `Scene.tsx` | Drawn camera scenes as SVG, for the illustrated situation and the simulated side cameras. People are faceless silhouettes built from jointed limbs; changing pose rotates the joints. |
| `Evidence.tsx` | One evidence image: the real frame where there is footage, the drawing where there is not. |
| `Store.tsx` | The camera wall and the two detection models, including where each model's reading comes from ("as recorded" or "simulated for this clip"). |
| `AgentCore.tsx` | The agent: a standby disc that opens into its workspace (steps, a line saying what it is doing, evidence frames, the questions it has to answer, the "enough?" verdict, the finding). Also the evidence flying in from the camera and the request flying back. |
| `Inbox.tsx` | The store team's phone. |
| `Wires.tsx` | The connections, including the alert line that bypasses the agent. |
| `layout.ts` | Shared coordinates for anything that must line up across components. |

**Capabilities (`src/capabilities/`).** The reference page. Content lives in `capabilities.ts`.

## Visual rules

- Dark is raw footage; the light surfaces are where footage becomes understanding (the agent) and where it is delivered (the inbox).
- Blue belongs to the agent. Amber, green, violet, red and grey each mean one outcome: supports the alert, normal shopping, needs a person, urgent, unavailable.
- A dashed outline means proposed, everywhere.

## Add or change a situation

1. For a recorded situation, prepare the clip first (`.agents/skills/cctv-footage-pipeline/SKILL.md`) and add it to `footage.ts`. For a drawn one, add poses to `POSES` in `Scene.tsx` if the scene needs new ones.
2. Add a `Scenario` to `scenarios.ts`. Deliver the alert before the agent starts, give any proposed beat `tone: "proposed"`, and end with a `tone: "gain"` beat. Give it `checks`: the questions the agent must answer, each tied to the frame that answers it. The tests in `scenarios.test.ts` enforce these.
3. Open `/?story=N&beat=M` to review each moment.

## Honesty rules the code enforces

`src/story/scenarios.test.ts` fails if a story ever shows: an alert that waits for the agent, an alert withdrawn after delivery, an Armed Robbery response that starts after investigation, more than one follow-up request, an unlabelled proposal, or accusatory or all-clear wording in a finding.

For recorded footage it also fails if: a story claims detector output its clip does not carry, a simulated alarm is not called simulated in the narration, an evidence frame is not a real frame of the clip, the detection is not raised on the frame where the recorded label changes, the agent pulls a moment that is not one of its evidence frames, or a question is answered from a frame the agent has not read. `tests/agent.spec.ts` then checks in a browser that each evidence image matches the video frame at its timestamp.
