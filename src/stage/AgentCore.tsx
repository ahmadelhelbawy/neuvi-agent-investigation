import { AnimatePresence, motion } from "motion/react";
import { Check, CircleSlash, FileSearch, Hourglass, Send } from "lucide-react";
import type { Scenario, StageState } from "../story/types";
import { outageFor } from "../story/resolve";
import { Evidence } from "./Evidence";
import { AGENT_CLOSED, AGENT_OPEN, DRAWN_ASPECT, FRAME_TOP, GATHER_STAGGER, pictureRect, slotRect } from "./layout";
import { PRODUCT_LABEL } from "./tones";

/** Height of the caption above each evidence frame. */
const CAPTION = 30;
/** Seconds an evidence frame spends travelling from the camera to the table. */
const FLIGHT = 1.3;

const EASE = [0.65, 0, 0.2, 1] as const;

export function AgentEmblem({ size = 56, working = false }: { size?: number; working?: boolean }) {
  return (
    <svg
      className={working ? "emblem is-working" : "emblem"}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      <circle className="emblem__orbit" cx="32" cy="32" r="27" fill="none" strokeWidth="3" strokeDasharray="30 12.4" strokeLinecap="round" />
      <circle cx="32" cy="32" r="16.5" fill="none" stroke="currentColor" strokeWidth="3" opacity="0.28" />
      <circle className="emblem__iris" cx="32" cy="32" r="9" fill="currentColor" />
      <circle cx="35.5" cy="28.5" r="2.6" fill="#fff" opacity="0.9" />
    </svg>
  );
}

const STEPS = ["Gather evidence", "Understand", "Enough?", "Report findings"];

function stepIndex(phase: StageState["agent"]) {
  if (phase === "understand") return 1;
  if (phase === "check") return 2;
  if (phase === "findings") return 3;
  return 0;
}

const SUFFICIENCY: Record<StageState["enough"], { answer: string; reason: string } | null> = {
  unknown: null,
  yes: { answer: "Yes", reason: "Every question is answered by a frame." },
  no: { answer: "Not yet", reason: "A question is still open." },
  limit: { answer: "Still no", reason: "One follow-up used. It stops, and does not guess." },
};

const aspectOf = (scenario: Scenario) => (scenario.footage ? scenario.footage.width / scenario.footage.height : DRAWN_ASPECT);

/** One line saying what the agent is doing right now. */
function activity(scenario: Scenario, state: StageState, arrived: number) {
  if (state.finding === "delivered") return "Findings sent to the inbox";
  switch (state.agent) {
    case "gather":
      return state.evidence === 2 ? "Fetching the extra frame" : `Pulling frames from ${scenario.camera}`;
    case "understand":
      return `Reading the frames: ${Math.min(state.examined, arrived)} of ${arrived}`;
    case "check":
      if (state.enough === "yes") return "The evidence is sufficient";
      if (state.enough === "no") return "The evidence is not sufficient";
      if (state.enough === "limit") return "Follow-up used. Stopping here";
      return "Weighing the evidence";
    case "request":
      return "Asking the recording for more";
    case "findings":
      return "Writing up the findings";
    default:
      return "";
  }
}

/** The agent has judged the evidence at least once. */
const assessed = (state: StageState) =>
  state.enough === "no" || state.enough === "limit" || state.agent === "request" || state.evidence === 2;

interface Props {
  scenario: Scenario;
  state: StageState;
  loop: number;
}

export function AgentCore({ scenario, state, loop }: Props) {
  const open = state.agent !== "standby" && state.agent !== "down";
  const rect = open ? AGENT_OPEN : AGENT_CLOSED;
  const outage = outageFor(scenario, loop);

  return (
    <motion.section
      className="agent"
      data-open={open}
      data-phase={state.agent}
      data-verdict={state.finding !== "none" ? scenario.verdict : undefined}
      aria-label="Investigation Agent"
      initial={false}
      animate={{ ...rect, borderRadius: open ? 28 : 130 }}
      transition={{ duration: 1.3, ease: EASE }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <motion.div
            key="workspace"
            className="agent__workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.7, delay: 0.75 } }}
            exit={{ opacity: 0, transition: { duration: 0.35 } }}
          >
            <Workspace scenario={scenario} state={state} />
          </motion.div>
        ) : (
          <motion.div
            key="orb"
            className="agent__orb"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.6, delay: 0.7 } }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
          >
            {state.agent === "down" ? (
              <>
                <CircleSlash size={54} strokeWidth={1.6} />
                <strong>{outage?.status ?? "Unavailable"}</strong>
                <span>No findings this time</span>
              </>
            ) : (
              <>
                <AgentEmblem size={84} />
                <strong>Investigation Agent</strong>
                <span>Standing by</span>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

function Workspace({ scenario, state }: { scenario: Scenario; state: StageState }) {
  const current = stepIndex(state.agent);
  const trio = scenario.frames.length === 3;
  // Slots are laid out before their frames arrive, so the table shows what the agent is waiting for.
  const slots = scenario.frames.filter(
    (frame) => frame.pass === 1 || frame.pass <= state.evidence || trio || state.agent === "request",
  );
  const arrivedCount = scenario.frames.filter((frame) => frame.pass <= state.evidence).length;
  const sufficiency = SUFFICIENCY[state.enough];
  const written = state.finding !== "none";
  const delivered = state.finding === "delivered";
  const aspect = aspectOf(scenario);
  const doing = activity(scenario, state, arrivedCount);
  const cited = [
    ...new Set(
      scenario.checks
        .filter((check) => check.after !== null && state.examined >= check.after && check.frame)
        .map((check) => check.frame as number),
    ),
  ].sort();

  return (
    <>
      <header className="agent__head">
        <AgentEmblem size={46} working={!written} />
        <div>
          <h2>Investigation Agent</h2>
          <p>
            {PRODUCT_LABEL[scenario.product]} alert, {scenario.place}
          </p>
        </div>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={doing}
          className="agent__doing"
          data-done={delivered}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.5 } }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
        >
          {delivered ? (
            <Send size={16} strokeWidth={2.2} />
          ) : (
            <span className="dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
          {doing}
        </motion.p>
      </AnimatePresence>

      <ol className="steps">
        {STEPS.map((step, index) => (
          <li
            key={step}
            data-state={written || index < current ? "done" : index === current ? "now" : "todo"}
          >
            <span className="steps__mark">{written || index < current ? <Check size={15} strokeWidth={3} /> : null}</span>
            {step}
          </li>
        ))}
      </ol>

      <div className="frames" data-source={scenario.footage ? "recorded" : "illustrated"}>
        {slots.map((frame, index) => {
          const rect = slotRect(index, slots.length, aspect);
          const arrived = frame.pass <= state.evidence;
          const order = scenario.frames.indexOf(frame);
          const described = arrived && order < state.examined;
          const reading = state.agent === "understand" && order === state.examined - 1;
          const landing = frame.pass === 2 ? 0.3 + FLIGHT : 0.3 + index * GATHER_STAGGER + FLIGHT;
          const noteDelay = reading ? (frame.pass === 2 ? landing + 0.5 : 0.5) : index * 0.9;
          return (
            <div
              key={frame.label}
              className="frame"
              data-arrived={arrived}
              data-reading={reading}
              data-compact={slots.length > 3}
              style={{ left: rect.left, width: rect.width }}
            >
              <div className="frame__caption">
                <strong>{frame.label}</strong>
                <span>{frame.when}</span>
              </div>
              <div className="frame__image" style={{ height: rect.height }}>
                {arrived ? (
                  <motion.div
                    className="frame__still"
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.55, delay: landing - 0.2, ease: [0.2, 0.8, 0.2, 1] }}
                  >
                    <Evidence scenario={scenario} frame={frame} />
                    <span className="frame__number">{order + 1}</span>
                  </motion.div>
                ) : (
                  <div className="frame__waiting">
                    <Hourglass size={26} strokeWidth={1.7} />
                    <span>{state.agent === "request" ? "Asking the recording" : frame.pass === 2 ? "Not saved yet" : "Waiting for the frame"}</span>
                  </div>
                )}
                {reading ? <span className="frame__scan" /> : null}
              </div>
              <p className="frame__note" data-shown={described} style={{ transitionDelay: `${noteDelay}s` }}>
                {frame.observation}
              </p>
            </div>
          );
        })}
        <EvidenceFlight scenario={scenario} state={state} count={slots.length} />
      </div>

      <footer className="conclusion" data-written={written}>
        <AnimatePresence mode="wait" initial={false}>
          {written ? (
            <motion.div
              key="finding"
              className="finding"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } }}
              exit={{ opacity: 0 }}
            >
              <div className="finding__icon">
                <FileSearch size={30} strokeWidth={1.7} />
              </div>
              <div className="finding__body">
                <h3>{scenario.finding.headline}</h3>
                <p>{scenario.finding.summary}</p>
                <p className="finding__limits">{scenario.finding.limits}</p>
              </div>
              {cited.length > 0 ? (
                <p className="finding__cites">
                  Rests on {cited.length === 1 ? "frame" : "frames"}
                  {cited.map((number) => (
                    <span key={number}>{number}</span>
                  ))}
                </p>
              ) : null}
            </motion.div>
          ) : (
            <motion.div
              key="assess"
              className="assess"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.6 } }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
            >
              <Ledger scenario={scenario} state={state} />
              <div className="question" data-answer={state.agent === "request" ? "asking" : state.enough}>
                <h3>Enough to explain the alert?</h3>
                <AnimatePresence mode="wait" initial={false}>
                  {state.agent === "request" ? (
                    <motion.p key="request" className="question__answer" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                      <strong>Asking for more</strong>
                      <span>{scenario.request ?? "One more moment from the store's own recording."}</span>
                    </motion.p>
                  ) : sufficiency ? (
                    <motion.p key={state.enough} className="question__answer" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
                      <strong>{sufficiency.answer}</strong>
                      <span>{sufficiency.reason}</span>
                    </motion.p>
                  ) : (
                    <motion.p key="pending" className="question__answer question__answer--pending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <span>It answers this before it reports anything.</span>
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </footer>
    </>
  );
}

/**
 * The questions the agent has to answer, filled in as it reads the frames.
 * This is what makes "is it enough?" visible: an answer needs a frame behind
 * it, and a question no frame can answer stays open.
 */
function Ledger({ scenario, state }: { scenario: Scenario; state: StageState }) {
  const judged = assessed(state);
  return (
    <div className="ledger">
      <h3>What it needs to establish</h3>
      <ul>
        {scenario.checks.map((check) => {
          const answered = check.after !== null && state.examined >= check.after;
          const status = answered ? "answered" : judged ? "open" : "pending";
          const frame = check.frame ? scenario.frames[check.frame - 1] : undefined;
          // An answer that rests on the follow-up frame waits for that frame to land.
          const delay = answered && frame?.pass === 2 && state.agent === "understand" ? 0.3 + FLIGHT + 0.9 : answered ? 0.9 : 0.2;
          return (
            <li key={check.ask} data-status={status}>
              <span className="ledger__mark">{answered ? <Check size={13} strokeWidth={3.4} /> : status === "open" ? "?" : null}</span>
              <span className="ledger__ask">{check.ask}</span>
              {status === "pending" ? null : (
                <motion.span
                  key={status}
                  className="ledger__answer"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {answered ? check.answer : (check.open ?? "No frame shows it")}
                  {answered && check.frame ? <b>{check.frame}</b> : null}
                </motion.span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Evidence travelling between the incident camera and the agent's table.
 * Stills fly in when gathered; a dashed request flies out when the agent asks
 * for more.
 */
function EvidenceFlight({ scenario, state, count }: { scenario: Scenario; state: StageState; count: number }) {
  const aspect = aspectOf(scenario);
  // The picture in the incident camera, relative to the frames row of the agent panel.
  const picture = pictureRect(aspect);
  const feed = {
    left: picture.left - AGENT_OPEN.left,
    top: picture.top - AGENT_OPEN.top - (FRAME_TOP - CAPTION),
    width: picture.width,
    height: picture.height,
  };
  const visible = scenario.frames.filter((frame) => frame.pass <= state.evidence);
  const incoming = state.agent === "request" ? [] : visible.filter((frame) => frame.pass === state.evidence);
  const requestSlot = state.agent === "request" ? slotRect(count - 1, count, aspect) : null;

  return (
    <>
      {incoming.map((frame, index) => {
        const slotIndex = visible.indexOf(frame);
        const target = slotRect(slotIndex, count, aspect);
        const delay = 0.3 + index * GATHER_STAGGER;
        return (
          <motion.div
            key={`${scenario.id}-${frame.label}-${state.evidence}`}
            className="flight"
            initial={{ ...feed, opacity: 0 }}
            animate={{
              left: target.left,
              top: CAPTION,
              width: target.width,
              height: target.height,
              opacity: [0, 1, 1, 0],
            }}
            transition={{ duration: FLIGHT, delay, ease: EASE, opacity: { duration: FLIGHT + 0.4, delay, times: [0, 0.1, 0.8, 1] } }}
          >
            <Evidence scenario={scenario} frame={frame} />
          </motion.div>
        );
      })}
      {requestSlot ? (
        <motion.div
          key={`${scenario.id}-request`}
          className="flight flight--request"
          initial={{ left: requestSlot.left, top: CAPTION, width: requestSlot.width, height: requestSlot.height, opacity: 0 }}
          animate={{ ...feed, opacity: [0, 1, 1, 0] }}
          transition={{ duration: 2, delay: 0.6, ease: EASE, repeat: 1, repeatDelay: 0.8 }}
        />
      ) : null}
    </>
  );
}
