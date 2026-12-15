import { counterDay, counterNight, freezer, sweets, toiletries } from "./footage";
import type { ClipStill, Scenario, VideoCue } from "./types";

/**
 * The five situations the simulation loops through.
 *
 * Every one of them plays a recorded CCTV clip (see footage.ts and
 * docs/FOOTAGE.md); nothing on the cameras is drawn. Three kinds of content
 * are kept apart on purpose:
 *
 *   - Detector output is real only where the clip carries it (`detection.source
 *     === "recorded"`): the boxes and labels are burned into the footage and
 *     the simulation never draws its own on top. Clips without detector output
 *     get a staged alarm, labelled as simulated.
 *   - The agent's observations and findings are scripted. They were written by
 *     looking at the real frames, and each one names the frame it rests on,
 *     but no model produced them at run time.
 *   - Anything not built yet is carried by a beat with tone "proposed" and
 *     drawn with the dashed "Proposed" treatment.
 *
 * The behaviour mirrors what the Investigation Agent does in Neuvi today (see
 * docs/RESEARCH.md): alerts are delivered on their own path, findings are
 * advice, there is one follow-up for more evidence, and Armed Robbery alarms
 * never wait.
 */

const hold = (at: number | ClipStill): VideoCue => ({ kind: "hold", at: typeof at === "number" ? at : at.time });
const play = (from: number, to: number, rate = 1): VideoCue => ({ kind: "play", from, to, rate });
const tour = (...stills: ClipStill[]): VideoCue => ({ kind: "tour", times: stills.map((still) => still.time) });
const replay = (rate = 0.5): VideoCue => ({ kind: "replay", rate });
/** One frame of the 30 fps clips: lets a stretch end on the frame before a recorded change. */
const FRAME = 1 / 30;

export const scenarios: Scenario[] = [
  {
    id: "concealment",
    product: "shoplifting",
    verdict: "suspicious",
    title: "A shopper hides an item",
    camera: "Camera 2",
    place: "Frozen aisle",
    clock: "14:32",
    alertTitle: "Possible shoplifting",
    footage: freezer.clip,
    alertStill: freezer.alert,
    detection: { source: "recorded", reading: "SHOPLIFTING 87%", watching: "SUSPICIOUS" },
    frames: [
      {
        label: "Before",
        when: "0:00.7 in the clip",
        still: freezer.before,
        observation: "The shopper lifts a flat cardboard box out of the freezer.",
        pass: 1,
      },
      {
        label: "During",
        when: "0:02.9, label is red",
        still: freezer.during,
        observation: "The box is held between the knees, under the lifted skirt.",
        pass: 1,
      },
      {
        label: "After",
        when: "0:04.6",
        still: freezer.after,
        observation: "Walks on, hands free. An edge of the box shows below the hem.",
        pass: 1,
      },
    ],
    checks: [
      { ask: "Was something picked up?", after: 1, answer: "A flat box, from the freezer", frame: 1 },
      { ask: "Where did it go?", after: 2, answer: "Under the skirt", frame: 2 },
      { ask: "Is it still out of sight afterward?", after: 3, answer: "Yes, as the shopper walks on", frame: 3 },
    ],
    finding: {
      headline: "The evidence supports this alert",
      summary: "A box was taken from the freezer and carried on under the skirt.",
      limits: "The agent describes what it sees. It does not accuse anyone.",
    },
    beats: [
      {
        id: "watch",
        hold: 7000,
        say: "Cameras watch the store all day. This is a real recording, and the box on it is drawn by Neuvi's Shoplifting model.",
        video: hold(0),
      },
      {
        id: "act",
        hold: 5800,
        say: "In the frozen aisle, a shopper lifts a box out of the freezer. Amber means the model is watching closely.",
        video: play(0, freezer.flagged - FRAME, 0.5),
      },
      {
        id: "detect",
        hold: 6000,
        say: "The box goes under the skirt. The label turns red: the model now calls it shoplifting.",
        set: { detected: true },
        video: play(freezer.flagged, 3.7, 0.5),
      },
      {
        id: "alert",
        hold: 6500,
        say: "The alert reaches the store team at once. It never waits for the agent.",
        set: { alert: true },
        video: play(3.7, 6.2, 0.5),
      },
      {
        id: "wake",
        hold: 6000,
        say: "Now the Investigation Agent picks up the incident. Its job: find out what actually happened.",
        set: { agent: "gather" },
        video: play(6.2, 6.8, 0.5),
      },
      {
        id: "gather",
        hold: 7500,
        say: "First it pulls evidence out of the recording: the moments before, during and after the alert.",
        set: { evidence: 1 },
        video: tour(freezer.before, freezer.during, freezer.after),
      },
      {
        id: "look-1",
        hold: 5500,
        say: "Then it studies each moment. Before: a box comes out of the freezer.",
        set: { agent: "understand", examined: 1 },
        video: hold(freezer.before),
      },
      {
        id: "look-2",
        hold: 5500,
        say: "During: the box is held between the knees, under the skirt.",
        set: { examined: 2 },
        video: hold(freezer.during),
      },
      {
        id: "look-3",
        hold: 5500,
        say: "After: the shopper walks on with both hands free. The box is still out of sight.",
        set: { examined: 3 },
        video: hold(freezer.after),
      },
      {
        id: "check",
        hold: 6500,
        say: "Is that enough to explain the alert? Yes. Every question has an answer, and a frame behind it.",
        set: { agent: "check", enough: "yes" },
        video: replay(),
      },
      {
        id: "findings",
        hold: 7000,
        say: "It writes up what it saw in plain words, and points to the frame behind every statement.",
        set: { agent: "findings", finding: "written" },
      },
      {
        id: "deliver",
        hold: 6500,
        say: "The findings join the alert in the store's Neuvi inbox.",
        set: { finding: "delivered" },
      },
      {
        id: "gain",
        hold: 7500,
        tone: "gain",
        say: "Staff know what happened and where to look, before anyone replays footage.",
      },
    ],
  },

  {
    id: "false-alarm",
    product: "shoplifting",
    verdict: "benign",
    title: "A false alarm",
    camera: "Camera 5",
    place: "Toiletries aisle",
    clock: "16:06",
    alertTitle: "Possible shoplifting",
    footage: toiletries.clip,
    alertStill: toiletries.alert,
    detection: { source: "simulated", reading: "Shoplifting alert" },
    frames: [
      {
        label: "Before",
        when: "0:02.0 in the clip",
        still: toiletries.before,
        observation: "The shopper walks up the aisle, arms down at the sides.",
        pass: 1,
      },
      {
        label: "During",
        when: "0:04.8",
        still: toiletries.during,
        observation: "Back to the camera, one arm raised. The hand is on a bottle on the top shelf.",
        pass: 1,
      },
      {
        label: "After",
        when: "0:09.9, asked for",
        still: toiletries.after,
        observation: "The bottle is held in both hands, in plain view. The shopper looks down at it.",
        pass: 2,
      },
    ],
    checks: [
      { ask: "What is the shopper doing?", after: 2, answer: "Reaching for the top shelf", frame: 2 },
      { ask: "Was something taken?", after: 3, answer: "A bottle, from the top shelf", frame: 3, open: "Hand on a bottle, not lifted yet" },
      { ask: "Any sign of hiding it?", after: 3, answer: "No, it is held in plain view", frame: 3, open: "Cannot tell yet" },
    ],
    request: "The same shopper, five seconds later",
    finding: {
      headline: "This looks like normal shopping",
      summary: "A bottle came off the top shelf and stayed in the shopper's hands, in plain view.",
      limits: "Advice only. The recording ends with the shopper still reading the label.",
    },
    proposal: {
      label: "Low priority",
      detail: "Alerts the agent explains as normal shopping step out of the way on their own.",
    },
    beats: [
      {
        id: "act",
        hold: 5800,
        say: "The toiletries aisle, another real recording. A shopper walks up to the shelves.",
        video: play(0, 3.3),
      },
      {
        id: "detect",
        hold: 6200,
        say: "An arm goes up to the top shelf, back to the camera. This clip carries no detector output, so the Shoplifting alert is simulated here.",
        set: { detected: true },
        video: play(3.3, 6, 0.5),
      },
      {
        id: "alert",
        hold: 5500,
        say: "The alert goes out, as always.",
        set: { alert: true },
        video: play(6, 7.6, 0.5),
      },
      {
        id: "gather",
        hold: 7000,
        say: "The agent pulls the moments before and during the alert out of the recording.",
        set: { agent: "gather", evidence: 1 },
        video: tour(toiletries.before, toiletries.during),
      },
      {
        id: "look-1",
        hold: 5000,
        say: "Before: the shopper walks up the aisle, arms at the sides.",
        set: { agent: "understand", examined: 1 },
        video: hold(toiletries.before),
      },
      {
        id: "look-2",
        hold: 5800,
        say: "During: one arm is raised, and the hand is on a bottle on the top shelf.",
        set: { examined: 2 },
        video: hold(toiletries.during),
      },
      {
        id: "check-no",
        hold: 6500,
        say: "Is that enough? Not yet. Two questions are open: was the bottle taken, and where did it go?",
        set: { agent: "check", enough: "no" },
      },
      {
        id: "request",
        hold: 7000,
        say: "So it asks the recording for a later moment, and the recording plays on.",
        set: { agent: "request" },
        video: play(toiletries.during.time, toiletries.after.time),
      },
      {
        id: "regather",
        hold: 6000,
        say: "The new frame arrives, and the agent looks again, with the open questions in mind.",
        set: { agent: "gather", evidence: 2, enough: "unknown" },
        video: tour(toiletries.after),
      },
      {
        id: "look-3",
        hold: 6000,
        say: "After: the bottle is in both hands, in plain view. The shopper is reading the label.",
        set: { agent: "understand", examined: 3 },
        video: hold(toiletries.after),
      },
      {
        id: "check-yes",
        hold: 6000,
        say: "Now it's enough. Nothing in these frames suggests hiding anything.",
        set: { agent: "check", enough: "yes" },
        video: replay(),
      },
      {
        id: "findings",
        hold: 6500,
        say: "Its finding: this looks like normal shopping.",
        set: { agent: "findings", finding: "written" },
      },
      {
        id: "deliver",
        hold: 6500,
        say: "The team sees that right next to the alert, and can close it in a second.",
        set: { finding: "delivered" },
      },
      {
        id: "proposed",
        hold: 8000,
        tone: "proposed",
        say: "Proposed next step: alerts like this one move to a low-priority lane on their own. Today the agent only advises.",
        set: { proposed: true },
      },
      {
        id: "gain",
        hold: 7500,
        tone: "gain",
        say: "Fewer needless walk-overs, and no shopper is confronted over nothing.",
      },
    ],
  },

  {
    id: "armed-threat",
    product: "armed-robbery",
    verdict: "urgent",
    title: "An armed threat",
    camera: "Camera 1",
    place: "Front counter",
    clock: "11:42",
    alertTitle: "Possible weapon",
    footage: counterDay.clip,
    alertStill: counterDay.alert,
    detection: { source: "simulated", reading: "Weapon alarm" },
    frames: [
      {
        label: "Before",
        when: "0:00.8 in the clip",
        still: counterDay.before,
        observation: "A hooded person comes in through the door.",
        pass: 1,
      },
      {
        label: "During",
        when: "0:03.0",
        still: counterDay.during,
        observation: "An arm is raised. An object shaped like a handgun points across the counter.",
        pass: 1,
      },
      {
        label: "After",
        when: "0:05.1",
        still: counterDay.after,
        observation: "The object still points at the cashier, at the open till. Shoppers move away.",
        pass: 1,
      },
    ],
    checks: [
      { ask: "Do the frames match the recording?", after: 3, answer: "Yes, all three" },
      { ask: "Is a weapon-like object visible?", after: 3, answer: "Yes, in two frames", frame: 2 },
      { ask: "Is it pointed at someone?", after: 3, answer: "Yes, at the cashier", frame: 3 },
    ],
    finding: {
      headline: "Evidence attached to the alarm",
      summary: "A handgun-shaped object is visible in two of three frames.",
      limits: "The agent never declares a scene safe.",
    },
    proposal: {
      label: "Urgent call agent",
      detail: "Phones the manager and reads out the facts in ten seconds.",
    },
    beats: [
      {
        id: "act",
        hold: 5200,
        say: "A shop counter, mid-morning. A hooded person comes through the door.",
        video: play(0, 1.8, 0.5),
      },
      {
        id: "detect",
        hold: 6000,
        say: "A handgun comes up. This clip carries no detector output, so the Armed Robbery alarm is simulated here.",
        set: { detected: true },
        video: play(1.8, 3.4, 0.5),
      },
      {
        id: "alert",
        hold: 7000,
        say: "The alarm reaches the team instantly, on its own fast path. The agent cannot slow it or stop it.",
        set: { alert: true },
        video: play(3.4, 6.6, 0.5),
      },
      {
        id: "response",
        hold: 6500,
        say: "Neuvi's emergency response is already under way.",
        set: { response: true },
        video: play(6.6, 9.7, 0.5),
      },
      {
        id: "gather",
        hold: 7500,
        say: "Only now, in the background, does the agent pull the evidence.",
        set: { agent: "gather", evidence: 1 },
        video: tour(counterDay.before, counterDay.during, counterDay.after),
      },
      {
        id: "look",
        hold: 7000,
        say: "It checks that every frame really comes from the recording, then describes what is visible in each.",
        set: { agent: "understand", examined: 3 },
        video: hold(counterDay.during),
      },
      {
        id: "findings",
        hold: 7000,
        say: "It adds context to the alarm. It never declares a scene safe, and it never cancels an alarm.",
        set: { agent: "findings", enough: "yes", finding: "written" },
        video: replay(),
      },
      {
        id: "deliver",
        hold: 6000,
        say: "The evidence lands beside the alarm that is already ringing.",
        set: { finding: "delivered" },
      },
      {
        id: "proposed",
        hold: 8000,
        tone: "proposed",
        say: "Proposed next step: a calling agent phones the manager and reads out the facts in ten seconds.",
        set: { proposed: true },
      },
      {
        id: "gain",
        hold: 7500,
        tone: "gain",
        say: "In the worst moment, the people responding get facts, not just a siren.",
      },
    ],
  },

  {
    id: "unclear",
    product: "shoplifting",
    verdict: "uncertain",
    title: "Too unclear to call",
    camera: "Camera 3",
    place: "Sweets aisle",
    clock: "17:20",
    alertTitle: "Possible shoplifting",
    footage: sweets.clip,
    alertStill: sweets.alert,
    detection: { source: "recorded", reading: "SHOPLIFTING 89%", watching: "SUSPICIOUS" },
    frames: [
      {
        label: "Before",
        when: "0:02.0 in the clip",
        still: sweets.before,
        observation: "The shopper stands at the shelf, turned away. The hands are out of view.",
        pass: 1,
      },
      {
        label: "During",
        when: "0:06.3, label is red",
        still: sweets.during,
        observation: "Hands near the front pocket. What they hold cannot be seen.",
        pass: 1,
      },
      {
        label: "After",
        when: "0:08.3",
        still: sweets.after,
        observation: "The shopper turns and steps away, hands at the front pocket.",
        pass: 1,
      },
      {
        label: "Later",
        when: "0:11.5, asked for",
        still: sweets.extra,
        observation: "Walking out. Both hands are visible and empty. The label is back to amber.",
        pass: 2,
      },
    ],
    checks: [
      { ask: "Was something picked up?", after: null, answer: "", open: "Hands hidden at the shelf" },
      { ask: "Where did the hands go?", after: 2, answer: "Toward the front pocket", frame: 2 },
      { ask: "Is anything carried away?", after: 4, answer: "Nothing in the hands", frame: 4, open: "Hands not visible yet" },
    ],
    request: "The shopper walking out, five seconds later",
    finding: {
      headline: "Not enough to tell",
      summary: "No frame shows the shopper's hands at the shelf.",
      limits: "The hands end up empty, but the front pocket cannot be checked. A person should review.",
    },
    proposal: {
      label: "Ask a second camera",
      detail: "Request the same moment from a camera that faces the shelf.",
    },
    beats: [
      {
        id: "act",
        hold: 5800,
        say: "The sweets aisle, another real recording. A shopper stands at the shelf, turned away from the camera.",
        video: play(1.2, sweets.flagged - FRAME),
      },
      {
        id: "detect",
        hold: 6000,
        say: "The label turns red: the model calls it shoplifting. But from this angle, the hands are hidden.",
        set: { detected: true },
        video: play(sweets.flagged, 8.4, 0.5),
      },
      {
        id: "alert",
        hold: 5200,
        say: "The alert is delivered immediately.",
        set: { alert: true },
        video: play(8.4, 10.6, 0.5),
      },
      {
        id: "gather",
        hold: 7500,
        say: "The agent pulls the moments before, during and after out of the recording.",
        set: { agent: "gather", evidence: 1 },
        video: tour(sweets.before, sweets.during, sweets.after),
      },
      {
        id: "look",
        hold: 8500,
        say: "Turned away at the shelf. Hands near a pocket. Then walking off. No frame shows what the hands hold.",
        set: { agent: "understand", examined: 3 },
        video: hold(sweets.during),
      },
      {
        id: "check-no",
        hold: 6500,
        say: "Enough? No. The first question is still open: was anything picked up at all?",
        set: { agent: "check", enough: "no" },
      },
      {
        id: "request",
        hold: 6500,
        say: "So it asks the recording for a later moment, when the shopper walks out and the hands may show.",
        set: { agent: "request" },
        video: play(sweets.after.time, sweets.extra.time),
      },
      {
        id: "regather",
        hold: 7500,
        say: "The new frame shows both hands, and they are empty. Into the pocket it still cannot see.",
        set: { agent: "understand", evidence: 2, examined: 4, enough: "unknown" },
        video: tour(sweets.extra),
      },
      {
        id: "check-limit",
        hold: 7000,
        say: "It reassesses, and stops. One follow-up is the limit, and guessing is not allowed.",
        set: { agent: "check", enough: "limit" },
        video: replay(),
      },
      {
        id: "findings",
        hold: 7000,
        say: "So its finding is honest: unclear, and here is exactly what it could not see.",
        set: { agent: "findings", finding: "written" },
      },
      {
        id: "deliver",
        hold: 6500,
        say: "The alert is marked for a person to review. People always make the final call.",
        set: { finding: "delivered" },
      },
      {
        id: "proposed",
        hold: 8000,
        tone: "proposed",
        say: "Proposed next step: ask a second camera that faces the shelf.",
        set: { proposed: true },
      },
      {
        id: "gain",
        hold: 7500,
        tone: "gain",
        say: "Staff can trust the agent, because it says when it does not know.",
      },
    ],
  },

  {
    id: "agent-down",
    product: "armed-robbery",
    verdict: "unavailable",
    title: "The agent cannot help",
    camera: "Camera 4",
    place: "Forecourt shop",
    clock: "03:14",
    alertTitle: "Possible weapon",
    footage: counterNight.clip,
    alertStill: counterNight.alert,
    detection: { source: "simulated", reading: "Weapon alarm" },
    frames: [],
    checks: [],
    finding: {
      headline: "Investigation unavailable",
      summary: "The alarm was delivered as normal.",
      limits: "No findings were added.",
    },
    outages: [
      {
        status: "Out of time",
        say: "This time the agent cannot help. Its vision service is too slow, and it runs out of time.",
      },
      {
        status: "Daily allowance used up",
        say: "This time the agent cannot help. Today's analysis allowance is used up.",
      },
      {
        status: "Offline",
        say: "This time the agent cannot help. It is switched off for maintenance.",
      },
    ],
    beats: [
      {
        id: "act",
        hold: 5400,
        say: "One more. 3:14 at night, a forecourt shop. Someone stands at the counter.",
        video: play(0, 2.5, 0.5),
      },
      {
        id: "detect",
        hold: 5800,
        say: "A handgun comes up. The alarm is raised, simulated again for this clip.",
        set: { detected: true },
        video: play(2.5, 4.6, 0.5),
      },
      {
        id: "alert",
        hold: 6500,
        say: "It reaches the team at once, and the emergency response starts, exactly as before.",
        set: { alert: true, response: true },
        video: play(4.6, 7.6, 0.5),
      },
      {
        id: "down",
        hold: 8000,
        say: "",
        set: { agent: "down" },
        video: play(7.6, 10, 0.5),
      },
      {
        id: "stands",
        hold: 7500,
        say: "The alarm stands on its own. Nothing is held back, and nothing is lost.",
        set: { finding: "delivered" },
        video: replay(),
      },
      {
        id: "gain",
        hold: 7500,
        tone: "gain",
        say: "Protection never depends on the agent being available.",
      },
    ],
  },
];
