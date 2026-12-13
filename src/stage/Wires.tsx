import { motion } from "motion/react";
import type { Scenario, StageState } from "../story/types";
import { STAGE, WIRES } from "./layout";

interface Props {
  scenario: Scenario;
  state: StageState;
  playing: boolean;
}

/** A bright dash that travels once along a wire when something is sent. */
function Pulse({ d, tone, duration = 2.2, delay = 0 }: { d: string; tone: string; duration?: number; delay?: number }) {
  return (
    <motion.path
      d={d}
      pathLength={1}
      fill="none"
      stroke={tone}
      strokeWidth={5}
      strokeLinecap="round"
      strokeDasharray="0.07 1"
      initial={{ strokeDashoffset: 0.07, opacity: 0 }}
      animate={{ strokeDashoffset: -1, opacity: [0, 1, 1, 0] }}
      transition={{ duration, delay, ease: [0.45, 0, 0.3, 1], opacity: { duration, delay, times: [0, 0.08, 0.9, 1] } }}
    />
  );
}

/** The connections between store, agent and inbox, drawn behind everything. */
export function Wires({ scenario, state, playing }: Props) {
  const urgent = scenario.product === "armed-robbery";
  const alertTone = urgent ? "#FF5A5F" : "#F2B84B";
  const agentActive = state.agent !== "standby";

  return (
    <svg
      className="wires"
      data-playing={playing}
      viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
      width={STAGE.width}
      height={STAGE.height}
      aria-hidden="true"
    >
      <path d="M218 420 V 476" className="wire" />
      <path d={WIRES.incident} className="wire" />
      <path d={WIRES.findings} className="wire" />
      <path d={WIRES.alert} className="wire wire--alert" data-urgent={urgent && state.alert} />
      <path d={WIRES.alert} className="wire__flow" data-urgent={urgent && state.alert} />

      {state.alert ? <Pulse key={`${scenario.id}-alert`} d={WIRES.alert} tone={alertTone} duration={urgent ? 1.5 : 2.2} /> : null}
      {state.alert && urgent ? <Pulse key={`${scenario.id}-alert-2`} d={WIRES.alert} tone={alertTone} duration={1.5} delay={0.5} /> : null}
      {agentActive ? <Pulse key={`${scenario.id}-incident`} d={WIRES.incident} tone="#8EA2FF" duration={1.6} /> : null}
      {state.finding === "delivered" && state.agent !== "down" ? (
        <Pulse key={`${scenario.id}-findings`} d={WIRES.findings} tone="#8EA2FF" duration={1.4} />
      ) : null}

      <text x={805} y={733} textAnchor="middle" className="wire__caption">
        Alerts go straight to the store team. They never wait for the agent.
      </text>
    </svg>
  );
}
