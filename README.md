# Neuvi Investigation Agent

An interactive simulation that shows how Neuvi's Investigation Agent works: it takes an alert from a detection model, gathers the evidence around it, works out what happened, and tells the store team what it found.

It is built for presenting to founders, engineers, partners and investors. One click starts it; it then plays five situations in a loop until you pause or stop it.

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

| Situation | What the agent does | What the team gets |
| :-- | :-- | :-- |
| A shopper hides an item | Gathers before, during and after; three moments agree | Findings that support the alert, with the frames |
| A false alarm | First look is not enough, so it asks for the moment after and looks again | "This looks like normal shopping" next to the alert |
| An armed threat | Nothing, until the alarm and emergency response are already out | Evidence attached to an alarm that is already ringing |
| Too unclear to call | Asks once for more, still cannot see, stops | "Not enough to tell", marked for a person |
| The agent cannot help | Runs out of time, allowance, or is offline (rotates each loop) | The alert, delivered as normal, without findings |

Everything on screen is synthetic: drawn scenes, invented incidents, no real footage or people.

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

`test` checks the stories themselves (for example, that every alert is delivered before the agent starts, and that every proposed step is labelled). `test:e2e` drives the built app in Chromium with and without reduced motion.

## Where things are

```text
src/
├── story/          The five situations as data, and the director that plays them
├── stage/          The simulation: camera scenes, agent, inbox, wiring
├── capabilities/   The "built and next" reference page
└── styles/         Design tokens and layout
tests/              Browser tests
docs/
├── ARCHITECTURE.md         How the simulation is put together, and how to add a situation
├── FUTURE_CAPABILITIES.md  Proposed capabilities, with research and sources
├── RESEARCH.md             What the agent does in the Neuvi platform today
└── screenshots/
```

To review one moment, open `/?story=2&beat=8` (paused on that moment; add `&play=1` to continue from there).

Agent tooling for this repository (rules, skills, MCP setup) is described in [`AGENTS.md`](AGENTS.md).
