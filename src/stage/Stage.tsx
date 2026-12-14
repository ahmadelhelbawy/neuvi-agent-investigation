import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pause, Play, Square } from "lucide-react";
import { scenarios } from "../story/scenarios";
import type { Director } from "../story/useDirector";
import { AgentCore, AgentEmblem } from "./AgentCore";
import { Inbox } from "./Inbox";
import { STAGE, isWide } from "./layout";
import { SceneDefs } from "./Scene";
import { Store } from "./Store";
import { Wires } from "./Wires";

function useStageScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return scale;
}

interface Props {
  director: Director;
  onOpenCapabilities: () => void;
}

export function Stage({ director, onOpenCapabilities }: Props) {
  const scale = useStageScale();
  const { status, scenario, state, beat, narration, storyIndex, loop, video, speed } = director;
  const intro = status === "intro";
  // A wide clip takes more room for as long as the agent is not on the table.
  const clip = scenario.footage;
  const agentClosed = state.agent === "standby" || state.agent === "down";
  const spotlight = Boolean(clip && isWide(clip.width / clip.height) && agentClosed);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("a, button")) return;
      if (event.code === "Space") {
        event.preventDefault();
        director.toggle();
      } else if (event.key === "ArrowRight" && status !== "intro") {
        director.nextBeat();
      } else if (event.key.toLowerCase() === "n" && status !== "intro") {
        director.nextStory();
      } else if (event.key.toLowerCase() === "f") {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [director, status]);

  return (
    <main className="viewport">
      <SceneDefs />
      <div
        className="stage"
        data-status={status}
        data-urgent={scenario.product === "armed-robbery" && state.alert && !intro}
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <header className="masthead">
          <div className="brand">
            <AgentEmblem size={38} />
            <p>
              <strong>Neuvi</strong> Investigation Agent
            </p>
          </div>
          <nav className="controls" aria-label="Simulation controls">
            <button type="button" className="link-button" onClick={onOpenCapabilities}>
              What&rsquo;s built and what&rsquo;s next
            </button>
            {!intro ? (
              <>
                <button type="button" className="control" onClick={director.toggle}>
                  {status === "playing" ? <Pause size={18} strokeWidth={2.4} /> : <Play size={18} strokeWidth={2.4} />}
                  {status === "playing" ? "Pause" : "Resume"}
                </button>
                <button type="button" className="control control--quiet" onClick={director.stop}>
                  <Square size={15} strokeWidth={2.6} />
                  Stop
                </button>
              </>
            ) : null}
          </nav>
        </header>

        <div className="world" aria-hidden={intro}>
          <Wires scenario={scenario} state={state} playing={status === "playing"} />
          <Store scenario={scenario} state={state} video={video} playing={status === "playing"} speed={speed} spotlight={spotlight} />
          <AgentCore scenario={scenario} state={state} loop={loop} />
          <h2 className="zone-label" style={{ left: 1244, top: 96 }}>
            The store team&rsquo;s Neuvi inbox
          </h2>
          <Inbox scenario={scenario} state={state} storyIndex={storyIndex} />
        </div>

        <footer className="narration" aria-live="polite">
          {!intro ? (
            <>
              <p className="narration__story">
                Situation {storyIndex + 1} of {scenarios.length}: {scenario.title}
                {beat.tone === "gain" ? <span className="narration__tag">What the retailer gains</span> : null}
                {beat.tone === "proposed" ? <span className="proposed-tag">Proposed, not built yet</span> : null}
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={`${scenario.id}-${beat.id}-${loop}`}
                  className="narration__line"
                  data-tone={beat.tone}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] } }}
                  exit={{ opacity: 0, transition: { duration: 0.3 } }}
                >
                  {narration}
                </motion.p>
              </AnimatePresence>
              <ul className="legend">
                <li>
                  <i className="legend__solid" /> Works in Neuvi today
                </li>
                <li>
                  <i className="legend__dashed" /> Proposed
                </li>
                <li className="legend__note">Recorded clips, faces hidden. Agent findings scripted.</li>
              </ul>
            </>
          ) : null}
        </footer>

        <AnimatePresence>
          {intro ? (
            <motion.div
              className="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.9 } }}
            >
              <div className="intro__copy">
                <h1>
                  <span>An alert says something happened.</span>
                  <br />
                  The Investigation Agent finds out what.
                </h1>
                <p>
                  Neuvi&rsquo;s detection models watch a store for theft and for armed threats. On their own, alerts
                  leave staff guessing: false alarms, thin evidence, needless interruptions. The Investigation Agent
                  takes each incident, studies the evidence around it, and tells the store team what it found.
                </p>
                <div className="intro__actions">
                  <button type="button" className="start" onClick={director.start}>
                    <Play size={22} strokeWidth={2.4} fill="currentColor" />
                    Start the simulation
                  </button>
                  <span>
                    Runs by itself through five situations until you pause it. Four use recorded CCTV clips, one is
                    illustrated. Space pauses, F goes full screen.
                  </span>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
      <aside className="rotate-hint">
        <strong>Turn your phone sideways</strong>
        The simulation is built for a wide screen. The reference page reads well either way:
        <a href="#capabilities">What&rsquo;s built and what&rsquo;s next</a>
      </aside>
    </main>
  );
}
