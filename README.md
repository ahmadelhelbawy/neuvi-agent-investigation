# Neuvi Investigation Agent

An interactive simulation that shows how Neuvi's Investigation Agent works: it takes an alert from a detection model, gathers the evidence around it, works out what happened, and tells the store team what it found.

It is built for presenting to founders, engineers, partners and investors. One click starts it; it then plays five situations in a loop until you pause or stop it. Every situation plays a recorded CCTV clip, and every evidence frame is taken from that clip. Nothing on the cameras is drawn.

![The agent investigating an alert](docs/screenshots/02-agent-investigating.png)

## Run it

```bash
npm install
```

```bash
npm run dev
```

Open http://127.0.0.1:5173 and press **Start the simulation**.

| Key | Does |
| :-- | :-- |
| Space | Pause or resume |
| → | Jump to the next moment |
| N | Jump to the next situation |
| F | Full screen |

## What it shows

The stage reads left to right: store cameras and the two detection models, the Investigation Agent in the middle, and the store team's Neuvi inbox on the right. A line runs underneath the agent, straight from the detection models to the inbox. That line is the point: alerts never wait for the agent.

| Situation | Footage | What the agent does | What the team gets |
| :-- | :-- | :-- | :-- |
| A shopper hides an item | Recorded, with the detector's own boxes | Pulls before, during and after from the recording; each of its three questions is answered by a frame | Findings that support the alert, with the frames |
| A false alarm | Recorded, alert simulated | Two questions stay open, so it asks the recording for a later moment and looks again | "This looks like normal shopping" next to the alert |
| An armed threat | Recorded, alarm simulated | Nothing, until the alarm and emergency response are already out | Evidence attached to an alarm that is already ringing |
| Too unclear to call | Recorded, with the detector's own boxes | Asks the recording for a later moment, reassesses, still cannot see, stops | "Not enough to tell", marked for a person |
| The agent cannot help | Recorded, alarm simulated | Runs out of time, allowance, or is offline (rotates each loop) | The alarm, delivered as normal, without findings |

### What is real on screen

- **Recorded footage** is marked "Recorded CCTV". Faces are pixelated. The clip's timecode runs in the corner, and the video is slaved to the story, so detections, evidence and inbox updates happen at the moment they happen in the recording.
- **Detector boxes and labels** appear only where the clip itself carries them, and are quoted "as recorded". The app never draws a detection over footage. Where a clip has none, the alarm is labelled "simulated for this clip".
- **Evidence frames** are real frames of the clip at the time printed above them.
- **The agent's observations and findings** are scripted, written from those frames. No vision model runs here.
- **The other cameras** show the first frame of the other recordings and are labelled "Recorded stills". They do not play.
- **Three of the five alerts are simulated**: the false alarm and the two armed-robbery clips carry no detector output. Each one says so on the picture, on the model row and in the narration.

[`docs/FOOTAGE.md`](docs/FOOTAGE.md) has each clip's source, what was changed, and the permission questions to settle before showing this outside the company.

## The diagram

A two-page diagram of the same flow, to hand out or drop into a deck: page 1 in plain words for everyone, page 2 for engineers.

- [`docs/diagrams/investigation-agent.pdf`](docs/diagrams/investigation-agent.pdf): both pages, vector, prints on A4 or A3 landscape
- [`investigation-agent-overview.png`](docs/diagrams/investigation-agent-overview.png) and [`investigation-agent-technical.png`](docs/diagrams/investigation-agent-technical.png): one image per page, for slides
- [`docs/diagrams/investigation-agent.html`](docs/diagrams/investigation-agent.html): the same two pages as one self-contained file that opens in any browser

![How an alert is investigated](docs/diagrams/investigation-agent-overview.png)

Solid boxes are what Neuvi does today; dashed boxes are proposals. The engineering page restates [`docs/RESEARCH.md`](docs/RESEARCH.md); its timings come from QA-01 replay runs on synthetic clips and are not production service levels. To change the diagram, edit `tools/diagrams/investigation-agent.src.html` and run `npm run diagram`.

## Built today versus proposed

The simulation follows what the agent does in Neuvi today, as documented in [`docs/RESEARCH.md`](docs/RESEARCH.md):

- Alert delivery is independent of investigation.
- Findings are advice. People make the final call.
- Automatic false-positive filtering is not enabled in production. The agent only logs what it would have filtered.
- Armed Robbery alarms are never blocked or delayed by the agent.
- The agent may ask for more evidence once per incident.

Three situations end with a proposed next step (a low-priority lane, an urgent call agent, asking a second camera). Each is drawn with a dashed outline and labelled **Proposed**. The in-app page "What's built and what's next" lists every capability with its current state and the proposal; [`docs/FUTURE_CAPABILITIES.md`](docs/FUTURE_CAPABILITIES.md) adds the research and sources behind it.

## Checks

```bash
npm run test
```

```bash
npm run build
```

```bash
npm run test:e2e
```

`test` checks the stories themselves (for example, that every alert is delivered before the agent starts, that every proposed step is labelled, and that every evidence frame and video cue agrees with the footage manifest). `test:e2e` drives the built app in Chromium with and without reduced motion: it compares evidence frames with the video frame at their timestamp, runs the whole loop, and checks full screen. Build first; the browser tests run against the built app.

## Where things are

```text
src/
├── story/          The five situations as data, the clips they use, and the director that plays them
├── stage/          The simulation: camera feed, agent, inbox, wiring
├── capabilities/   The "built and next" reference page
└── styles/         Design tokens and layout
public/footage/     The clips the app plays, their evidence frames, and a manifest
shop-robbery/       Source clips as supplied (not served, not redacted; see docs/FOOTAGE.md)
normal1.mp4         Source clip for the false alarm, as supplied (same caveats)
tools/footage/      The script that turns source clips into public/footage
tools/diagrams/     Source of the diagram in docs/diagrams, and the script that renders it
tests/              Browser tests
docs/
├── ARCHITECTURE.md         How the simulation is put together, and how to add a situation
├── FOOTAGE.md              Where each clip came from, what was changed, what is real
├── FUTURE_CAPABILITIES.md  Proposed capabilities, with research and sources
├── RESEARCH.md             What the agent does in the Neuvi platform today
├── diagrams/               The diagram: PDF, PNG per page, self-contained HTML
└── screenshots/
```

To review one moment, open `/?story=2&beat=8` (paused on that moment; add `&play=1` to continue from there).

Agent tooling for this repository (rules, skills, MCP setup) is described in [`AGENTS.md`](AGENTS.md).
