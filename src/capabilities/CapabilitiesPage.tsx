import { ArrowLeft } from "lucide-react";
import { AgentEmblem } from "../stage/AgentCore";
import { capabilities, moreIdeas, promises } from "./capabilities";

/** The reference page: what the agent does today, and what we propose next. */
export function CapabilitiesPage() {
  return (
    <div className="caps">
      <header className="caps__mast">
        <a className="caps__back" href="#simulation">
          <ArrowLeft size={18} strokeWidth={2.4} />
          Back to the simulation
        </a>
        <div className="brand">
          <AgentEmblem size={34} />
          <p>
            <strong>Neuvi</strong> Investigation Agent
          </p>
        </div>
      </header>

      <main className="caps__main">
        <section className="caps__intro">
          <h1>What is built, and what comes next</h1>
          <p>
            The simulation shows the Investigation Agent as it works in Neuvi today, plus three clearly marked
            proposals. This page is the full picture: the rules that never change, what each capability does now, and
            where we propose to take it.
          </p>
          <ul className="caps__key">
            <li>
              <i className="legend__solid" /> Works in Neuvi today
            </li>
            <li>
              <i className="legend__dashed" /> Proposed, not built yet
            </li>
          </ul>
        </section>

        <section aria-labelledby="promises-title">
          <h2 id="promises-title">Five rules that do not change</h2>
          <ol className="promises">
            {promises.map((promise) => (
              <li key={promise.title}>
                <h3>{promise.title}</h3>
                <p>{promise.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="caps-title">
          <h2 id="caps-title">Capabilities</h2>
          <div className="caps__list">
            {capabilities.map((capability) => (
              <article key={capability.id} className="cap" id={capability.id}>
                <header>
                  <h3>{capability.name}</h3>
                  <p>{capability.why}</p>
                </header>
                <div className="cap__today">
                  <h4>Today</h4>
                  <p>{capability.today}</p>
                </div>
                <div className="cap__next">
                  <h4>Proposed</h4>
                  <ul>
                    {capability.next.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p className="cap__caution">
                    <strong>Design around:</strong> {capability.caution}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="more-title">
          <h2 id="more-title">More ideas worth building</h2>
          <ul className="ideas">
            {moreIdeas.map((idea) => (
              <li key={idea.name}>
                <h3>{idea.name}</h3>
                <p>{idea.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <footer className="caps__foot">
          <p>
            Every situation in the simulation plays a recorded test clip, with faces hidden. Detection boxes are shown
            only where a clip carries them; where it carries none, the alert is labelled as simulated. The
            agent&rsquo;s findings are scripted from the real frames; no vision model runs here. Store names, times and the inbox are invented.
            Engineering detail and sources are in <code>docs/RESEARCH.md</code> and{" "}
            <code>docs/FUTURE_CAPABILITIES.md</code>.
          </p>
        </footer>
      </main>
    </div>
  );
}
