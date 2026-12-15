export interface Capability {
  id: string;
  name: string;
  /** The problem this solves for a retailer, in one sentence. */
  why: string;
  /** What Neuvi's Investigation Agent already does. */
  today: string;
  /** What we propose to build. Not implemented. */
  next: string[];
  /** The main risk or limit to design around, from our research. */
  caution: string;
}

/** Rules that hold today and must keep holding as the agent grows. */
export const promises = [
  {
    title: "Alerts never wait",
    body: "Every alert is delivered on its own path the moment a detection model raises it. The agent works afterward, in the background.",
  },
  {
    title: "Armed Robbery is never blocked",
    body: "The alarm and the emergency response run on a dedicated fast lane. The agent cannot delay, soften or cancel them, and it never declares a scene safe.",
  },
  {
    title: "Findings are advice",
    body: "The agent describes what it sees and points to the frames. It does not accuse, identify people, or change an alert. People make the final call.",
  },
  {
    title: "No automatic filtering in production",
    body: "The agent records when it would have called an alert harmless, so we can measure it. It does not hide or drop alerts for real stores.",
  },
  {
    title: "If the agent fails, nothing is lost",
    body: "Offline, out of time or out of allowance: the alert still arrives. It simply carries no findings.",
  },
];

export const capabilities: Capability[] = [
  {
    id: "false-positives",
    name: "False-positive reduction",
    why: "Most of the cost of an alert system is the alerts that did not need a person.",
    today:
      "When the frames clearly show normal shopping, the agent says so next to the alert. In the background it logs that it would have filtered the alert. Nothing is filtered.",
    next: [
      "A low-priority lane: alerts explained as harmless step aside but stay visible and reviewable. Never deleted.",
      "Turn the lane on per store only after the background log shows it would have been right, with a rate we publish to the customer.",
      "Cross-check against the till: an item seen leaving the shelf that was then paid for.",
    ],
    caution:
      "Vision models lean toward seeing danger. Published tests show them calling a large share of harmless scenes dangerous, so the harmless verdict needs its own measurement on look-alike footage.",
  },
  {
    id: "active-retrieval",
    name: "Active evidence retrieval",
    why: "The first few frames often miss the moment that settles the question.",
    today:
      "One follow-up: if the moment after the alert is not saved yet, or the first look is not enough, the agent waits for it and looks once more. Then it stops.",
    next: [
      "The agent names what it needs: an earlier moment, a later one, a zoomed crop of the hands, or the same moment from a neighbouring camera.",
      "A strict budget per incident: a few requests, a time limit, and only footage that belongs to that incident.",
      "Every extra frame is logged with where it came from, so the evidence trail stays provable.",
    ],
    caution:
      "Research agents that decide for themselves when they have seen enough work well with small frame budgets. More frames is not the goal; the right frame is.",
  },
  {
    id: "temporal",
    name: "Temporal behavior understanding",
    why: "Theft is a sequence, not a pose: take, hide, leave. One frame cannot tell it from take, look, put back.",
    today:
      "Up to four stills from before, during and after the alert, in order, with their timing. Shoplifting needs at least two frames spread over time before the agent will say anything.",
    next: [
      "Short clips instead of stills for the seconds around the alert.",
      "Follow one person's path through the incident using the detector's own tracking, so the agent never mixes up two shoppers.",
      "Aisle-to-checkout journeys: what was picked up, and what reached the till.",
    ],
    caution:
      "Video models misreport the order of events. Timing should come from timestamps, with the model asked only what is visible in each frame.",
  },
  {
    id: "context",
    name: "Contextual investigation",
    why: "The same movement means different things at the fridge, at the self-checkout, and in the stockroom at midnight.",
    today:
      "The agent sees the frames and nothing else. Store names, camera names and detector scores are deliberately withheld so they cannot bias it.",
    next: [
      "Store layout: which zones are exits, checkouts, staff-only areas.",
      "Opening hours and staffing, so an after-hours event reads differently.",
      "Till events as evidence that needs no camera at all.",
      "A memory of similar past incidents at this camera and how staff resolved them. Behaviour only, never faces.",
    ],
    caution:
      "Combining several cameras by vote makes false alarms multiply. Evidence from several views should be weighed together in one pass.",
  },
  {
    id: "prioritization",
    name: "Incident prioritization",
    why: "A team that gets forty alerts a shift needs to know which three matter.",
    today:
      "Priority is fixed by product. Armed Robbery has its own lane and always comes first. Shoplifting alerts arrive in time order.",
    next: [
      "Order the inbox by how strong the evidence is and how much is at stake.",
      "Group repeat alerts about the same person and moment into one incident.",
      "A daily view of what the team did not get to.",
    ],
    caution:
      "Hospitals and security operations centres both show the same pattern: when most alarms are false, people stop responding. Ranking helps; hiding does not.",
  },
  {
    id: "summaries",
    name: "Automated investigation summaries",
    why: "Nobody has time to replay footage to learn what an alert was about.",
    today:
      "Up to four short observations per incident, each tied to the frames that show it, plus a plain statement of what the agent could not see.",
    next: [
      "A one-page incident file a manager can hand to an insurer or the police, built from the same cited observations.",
      "An end-of-shift digest: what happened, what was resolved, what is open.",
      "Patterns across incidents: the same aisle, the same hour, the same blind spot.",
    ],
    caution:
      "Every sentence must point to a frame, and software should reject any sentence that does not. That is how invented details are kept out.",
  },
  {
    id: "escalation",
    name: "Intelligent escalation",
    why: "The right person should hear about the right incident, at the right moment, and no one else should be interrupted.",
    today:
      "Armed Robbery follows a fixed response ladder. Only a manager can request police, with a written reason. Shoplifting alerts go to the store team.",
    next: [
      "Suggest who should see a shoplifting incident, based on the evidence: floor staff now, or the loss-prevention lead later.",
      "Nudge when a strong incident has sat unreviewed.",
      "Measure time from alert to acknowledgement, end to end.",
    ],
    caution:
      "People tend to agree with a confident machine. Show the evidence before the verdict, and track how often reviewers simply accept it.",
  },
  {
    id: "communication",
    name: "Communication agents",
    why: "A finding only helps if it reaches a person in a form they can use in the moment.",
    today:
      "Alerts arrive in the Neuvi apps with sound and push notifications. Messaging and voice channels exist only in test mode.",
    next: [
      "A notification agent that writes the right message for each role and channel: two lines for the floor, the full file for the manager.",
      "An urgent call agent for Armed Robbery that phones the manager and reads out the facts. It runs beside the alarm, never in front of it.",
      "Both only ever say what the investigation has already cited.",
    ],
    caution:
      "Calls with an AI voice need prior consent in the US, and automated calls straight to emergency services are restricted in many places. Call opted-in staff; let people call the police.",
  },
  {
    id: "feedback",
    name: "Learning from human feedback",
    why: "Every confirm and every dismiss is a lesson about this store that the system currently forgets.",
    today:
      "Staff confirm or dismiss each incident, and that decision is recorded permanently. It is not yet linked to what the agent said, and the agent does not learn from it.",
    next: [
      "Link each review to the exact finding the reviewer saw, and let them mark it useful or wrong.",
      "Show the agent a store's own past reviewed incidents as examples. No retraining needed.",
      "Adjust per-store sensitivity in small, bounded, reversible steps, tested in the background first.",
    ],
    caution:
      "Stores drift: layouts, seasons and lighting change. Learning has to be continuous, and scored against labels that people checked, not labels another model wrote.",
  },
];

export const moreIdeas: { name: string; body: string }[] = [
  {
    name: "A second look at its own work",
    body: "Before reporting, the agent re-reads its findings against the frames and removes anything the frames do not show.",
  },
  {
    name: "Bystander privacy",
    body: "Blur everyone who is not part of the incident before a frame leaves the store or reaches an inbox.",
  },
  {
    name: "A vision model inside Neuvi",
    body: "Run the agent's vision model on our own hardware: footage stays in house, cost is fixed, and outside outages stop mattering.",
  },
  {
    name: "Ask the incident",
    body: "Let staff ask a follow-up in plain words: \"Did they have a bag when they came in?\" The agent answers from the evidence or says it cannot tell.",
  },
  {
    name: "A scorecard we can show customers",
    body: "A standing test set of real, human-labelled incidents, so every change to the agent is measured before it ships.",
  },
  {
    name: "A readable trail for every finding",
    body: "For any finding: which frames, which model version, which rules applied. Enough for an engineer or an auditor to retrace it.",
  },
];
