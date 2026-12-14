import { AnimatePresence, motion } from "motion/react";
import { BellRing, PhoneCall, Siren } from "lucide-react";
import { scenarios } from "../story/scenarios";
import type { Scenario, StageState } from "../story/types";
import { Evidence } from "./Evidence";
import { Scene } from "./Scene";
import { PRODUCT_LABEL, VERDICT_LABEL } from "./tones";

interface Props {
  scenario: Scenario;
  state: StageState;
  storyIndex: number;
}

/** The store team's Neuvi inbox, on a phone. Where the agent's work lands. */
export function Inbox({ scenario, state, storyIndex }: Props) {
  const working = state.agent !== "standby" && state.agent !== "down" && state.finding !== "delivered";
  const delivered = state.finding === "delivered";
  // Armed Robbery is always the urgent path, whether or not the agent can help afterwards.
  const urgent = scenario.product === "armed-robbery";
  const thumbPose = scenario.frames[1]?.pose ?? "conceal";
  const clip = scenario.footage;
  // Only as many earlier alerts as fit under the live one, so none is cut off.
  const showingProposal = state.proposed && Boolean(scenario.proposal);
  const bare = scenario.frames.length === 0;
  const room = !state.alert ? 4 : showingProposal ? (urgent ? 0 : 1) : delivered ? (urgent ? (bare ? 1 : 2) : 3) : urgent ? 3 : 4;
  const history = scenarios.slice(0, storyIndex).reverse().slice(0, room);

  return (
    <section className="phone" aria-label="Neuvi inbox">
      {/* The phone lights up as each delivery lands: once for the alert, once for the findings. */}
      {state.alert ? <span key={`${scenario.id}-ping`} className="phone__ping" data-urgent={urgent} aria-hidden="true" /> : null}
      {delivered && scenario.frames.length > 0 ? <span key={`${scenario.id}-ping-2`} className="phone__ping phone__ping--agent" aria-hidden="true" /> : null}
      <div className="phone__screen">
        <header className="phone__head">
          <div>
            <h2>Inbox</h2>
            <p>Harbor Street store</p>
          </div>
          <span className="phone__clock">{scenario.clock}</span>
        </header>

        <div className="phone__list">
          <AnimatePresence initial={false}>
            {state.alert ? (
              <motion.article
                key={`${scenario.id}-live`}
                className="alert"
                data-verdict={delivered ? scenario.verdict : undefined}
                data-urgent={urgent}
                initial={{ opacity: 0, height: 0, y: -24 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, transition: { duration: 0.5 } }}
                transition={{ duration: 0.9, delay: 1.5, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <div className="alert__inner">
                  <div className="alert__top">
                    <span className="alert__product">
                      {urgent ? <Siren size={17} strokeWidth={2.2} /> : <BellRing size={16} strokeWidth={2.2} />}
                      {PRODUCT_LABEL[scenario.product]}
                    </span>
                    <span>now</span>
                  </div>
                  <h3>{scenario.alertTitle}</h3>
                  <p className="alert__place">
                    {scenario.place}, {scenario.camera.toLowerCase()}
                  </p>
                  <Reveal show={!delivered || bare}>
                    {clip && scenario.alertStill ? (
                      <div className="alert__thumb alert__thumb--recorded" style={{ aspectRatio: `${clip.width} / ${clip.height}` }}>
                        <img src={scenario.alertStill.src} alt="" draggable={false} />
                      </div>
                    ) : (
                      <div className="alert__thumb">
                        <Scene
                          kind={scenario.scene}
                          pose={thumbPose}
                          still
                          detection={{ label: scenario.detectionLabel, product: scenario.product }}
                        />
                      </div>
                    )}
                  </Reveal>

                  <Reveal show={urgent && state.response}>
                    <p className="alert__response">
                      <span className="alert__bars" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      Alarm sounding. Emergency response started.
                    </p>
                  </Reveal>

                  <Reveal show={working}>
                    <p className="alert__status">
                      <span className="dots" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      Agent is investigating
                    </p>
                  </Reveal>

                  <Reveal show={delivered} delay={scenario.frames.length > 0 ? 1 : 0}>
                    <div className="alert__finding">
                      <span className="alert__from">{scenario.verdict === "unavailable" ? "Investigation Agent" : "From the Investigation Agent"}</span>
                      <strong>{scenario.finding.headline}</strong>
                      <p>{scenario.finding.summary}</p>
                      {scenario.frames.length > 0 ? (
                        <div className="alert__frames" data-source={clip ? "recorded" : "illustrated"} data-wide={clip ? clip.width > clip.height * 1.4 : undefined}>
                          {scenario.frames.map((frame) => (
                            <span key={frame.label}>
                              <Evidence scenario={scenario} frame={frame} fit="crop" />
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </Reveal>

                  <Reveal show={showingProposal}>
                    <div className="proposal">
                      <span className="proposed-tag">Proposed</span>
                      <strong>
                        {urgent ? <PhoneCall size={17} strokeWidth={2.2} /> : null}
                        {scenario.proposal?.label}
                      </strong>
                      <p>{scenario.proposal?.detail}</p>
                    </div>
                  </Reveal>
                </div>
              </motion.article>
            ) : null}

            {history.map((past) => (
              <motion.article
                key={`${past.id}-past`}
                className="past"
                data-verdict={past.verdict}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.8 }}
              >
                <div className="past__inner">
                  <i aria-hidden="true" />
                  <strong>{past.place}</strong>
                  <em>{VERDICT_LABEL[past.verdict]}</em>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>

          {!state.alert && history.length === 0 ? <p className="phone__empty">No alerts. All quiet.</p> : null}
        </div>
      </div>
    </section>
  );
}

function Reveal({ show, delay = 0, children }: { show: boolean; delay?: number; children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show ? (
        <motion.div
          style={{ overflow: "hidden" }}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto", transition: { duration: 0.8, delay, ease: [0.2, 0.8, 0.2, 1] } }}
          exit={{ opacity: 0, height: 0, transition: { duration: 0.6 } }}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
