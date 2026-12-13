import { AnimatePresence, motion } from "motion/react";
import { Check, CircleSlash, FileSearch, Hourglass, Send } from "lucide-react";
import type { Scenario, StageState } from "../story/types";
import { outageFor } from "../story/resolve";
import { AGENT_CLOSED, AGENT_OPEN, FEED, FRAME_TOP, slotRect } from "./layout";

/** Height of the caption above each evidence frame. */
const CAPTION = 30;
import { Scene } from "./Scene";
import { PRODUCT_LABEL } from "./tones";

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
  yes: { answer: "Yes", reason: "The moments agree with each other." },
  no: { answer: "Not yet", reason: "A key moment is missing or hidden." },
  limit: { answer: "Still no", reason: "One follow-up used. It stops here, and it does not guess." },
};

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
  const slots = scenario.frames.filter(
    (frame) => frame.pass <= state.evidence || (frame.pass === 2 && (trio || state.agent === "request")),
  );
  const sufficiency = SUFFICIENCY[state.enough];
  const written = state.finding !== "none";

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

      <div className="frames">
        {slots.map((frame, index) => {
          const rect = slotRect(index, slots.length);
          const arrived = frame.pass <= state.evidence;
          const order = scenario.frames.indexOf(frame);
          const described = arrived && order < state.examined;
          const reading = state.agent === "understand" && order === state.examined - 1;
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
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: frame.pass === 2 ? 1.5 : 1.25 + index * 0.45 }}
                  >
                    <Scene kind={scenario.scene} pose={frame.pose} still />
                    <span className="frame__number">{order + 1}</span>
                  </motion.div>
                ) : (
                  <div className="frame__waiting">
                    <Hourglass size={26} strokeWidth={1.7} />
                    <span>{state.agent === "request" ? "Asking the recording" : "Not saved yet"}</span>
                  </div>
                )}
                {reading ? <span className="frame__scan" /> : null}
              </div>
              <p className="frame__note" data-shown={described} style={{ transitionDelay: `${reading ? 0.5 : index * 0.9}s` }}>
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
              <div className="finding__sent" data-shown={state.finding === "delivered"}>
                <Send size={18} strokeWidth={2} />
                Sent to the inbox
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="question"
              className="question"
              data-answer={state.agent === "request" ? "asking" : state.enough}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.6 } }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
            >
              <h3>Is this enough to explain the alert?</h3>
              <AnimatePresence mode="wait" initial={false}>
                {state.agent === "request" ? (
                  <motion.p key="request" className="question__answer" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <strong>Asking for more</strong>
                    <span>One more moment from the store&rsquo;s own recording.</span>
                  </motion.p>
                ) : sufficiency ? (
                  <motion.p key={state.enough} className="question__answer" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
                    <strong>{sufficiency.answer}</strong>
                    <span>{sufficiency.reason}</span>
                  </motion.p>
                ) : (
                  <motion.p key="pending" className="question__answer question__answer--pending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <span>The agent answers this before it reports anything.</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </footer>
    </>
  );
}

/**
 * Evidence travelling between the incident camera and the agent's table.
 * Stills fly in when gathered; a dashed request flies out when the agent asks
 * for more.
 */
function EvidenceFlight({ scenario, state, count }: { scenario: Scenario; state: StageState; count: number }) {
  // Positions are relative to the agent panel.
  const feed = {
    left: FEED.left - AGENT_OPEN.left,
    top: FEED.top - AGENT_OPEN.top - (FRAME_TOP - CAPTION),
    width: FEED.width,
    height: FEED.height,
  };
  const visible = scenario.frames.filter((frame) => frame.pass <= state.evidence);
  const incoming = state.agent === "request" ? [] : visible.filter((frame) => frame.pass === state.evidence);
  const requestSlot = state.agent === "request" ? slotRect(count - 1, count) : null;

  return (
    <>
      {incoming.map((frame, index) => {
        const slotIndex = visible.indexOf(frame);
        const target = slotRect(slotIndex, count);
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
            transition={{ duration: 1.5, delay: 0.25 + index * 0.45, ease: EASE, opacity: { duration: 1.9, delay: 0.25 + index * 0.45, times: [0, 0.12, 0.75, 1] } }}
          >
            <Scene kind={scenario.scene} pose={frame.pose} still />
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
