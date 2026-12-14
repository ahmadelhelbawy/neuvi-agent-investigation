import { ScanEye, ShieldAlert } from "lucide-react";
import type { Product, Scenario, SceneKind, StageState, VideoCue } from "../story/types";
import { Feed } from "./Feed";
import { FEED } from "./layout";
import { Scene } from "./Scene";

const SIDE_FEEDS: { kind: SceneKind; label: string }[] = [
  { kind: "counter", label: "Entrance" },
  { kind: "fridge", label: "Chilled" },
  { kind: "display", label: "Checkout" },
];

const IDLE: Record<Product, string> = {
  shoplifting: "Watching every aisle",
  "armed-robbery": "Watching for weapons",
};

/** What a detection model is saying, and how sure we are that it is the model saying it. */
function reading(scenario: Scenario, state: StageState, product: Product) {
  if (scenario.product !== product) return { text: IDLE[product], origin: null };
  const { source, reading: flaggedReading, watching } = scenario.detection;
  if (!state.detected) {
    return source === "recorded" && watching ? { text: watching, origin: "as recorded" } : { text: IDLE[product], origin: null };
  }
  if (source === "recorded") return { text: flaggedReading, origin: "as recorded" };
  if (source === "simulated") return { text: flaggedReading, origin: "simulated for this clip" };
  return { text: flaggedReading, origin: null };
}

interface Props {
  scenario: Scenario;
  state: StageState;
  video: { cue: VideoCue; key: string };
  playing: boolean;
  speed: number;
  spotlight: boolean;
}

/** Left side of the stage: the store's cameras and the two detection models. */
export function Store({ scenario, state, video, playing, speed, spotlight }: Props) {
  const askSecondCamera = state.proposed && scenario.verdict === "uncertain";
  const sideTop = FEED.top + FEED.height + 30;

  return (
    <section className="store" aria-label="Store cameras and detection models">
      <h2 className="zone-label" style={{ left: FEED.left, top: 92 }}>
        Store cameras
      </h2>

      <Feed scenario={scenario} state={state} video={video} playing={playing} speed={speed} spotlight={spotlight} />

      <p className="side-caption" style={{ left: FEED.left, top: sideTop - 24, width: FEED.width }}>
        Other cameras <span>Simulated</span>
      </p>
      <div className="side-feeds" style={{ left: FEED.left, top: sideTop, width: FEED.width }}>
        {SIDE_FEEDS.map((feed, index) => (
          <div key={feed.label} className="feed feed--side" data-proposed={askSecondCamera && index === 2}>
            <Scene kind={feed.kind} pose="ambient" />
            <span className="feed__label">{feed.label}</span>
            {askSecondCamera && index === 2 ? <span className="proposed-tag">Proposed</span> : null}
          </div>
        ))}
      </div>

      <h2 className="zone-label" style={{ left: FEED.left, top: 548 }}>
        Detection models
      </h2>

      <div className="models" style={{ left: FEED.left, top: 578, width: FEED.width }}>
        {(["shoplifting", "armed-robbery"] as const).map((product) => {
          const live = scenario.product === product;
          const { text, origin } = reading(scenario, state, product);
          const Icon = product === "shoplifting" ? ScanEye : ShieldAlert;
          return (
            <div
              key={product}
              className="model"
              data-product={product}
              data-flagged={live && state.detected}
              data-tracking={live && !state.detected && origin !== null}
              data-origin={live ? scenario.detection.source : undefined}
            >
              <Icon size={30} strokeWidth={1.7} />
              <div>
                <strong>{product === "shoplifting" ? "Neuvi Shoplifting" : "Neuvi Armed Robbery"}</strong>
                <span>
                  {text}
                  {origin ? <em>{origin}</em> : null}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
