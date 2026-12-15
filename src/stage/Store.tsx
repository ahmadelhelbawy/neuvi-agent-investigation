import { ScanEye, ShieldAlert } from "lucide-react";
import { scenarios } from "../story/scenarios";
import type { Product, Scenario, StageState, VideoCue } from "../story/types";
import { Feed } from "./Feed";
import { FEED } from "./layout";

/**
 * The store's other cameras: the first frame of each of the other recordings.
 * They are stills, and labelled as stills. The night camera stays out of the
 * daytime line-up.
 */
function otherCameras(current: Scenario) {
  return scenarios
    .filter((other) => other.id !== current.id && other.id !== "agent-down")
    .slice(0, 3)
    .map((other) => ({ id: other.id, label: other.place.replace(/ (aisle|shop)$/, ""), src: other.footage.poster }));
}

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
  const others = otherCameras(scenario);
  const sideTop = FEED.top + FEED.height + 30;

  return (
    <section className="store" aria-label="Store cameras and detection models">
      <h2 className="zone-label" style={{ left: FEED.left, top: 92 }}>
        Store cameras
      </h2>

      <Feed scenario={scenario} state={state} video={video} playing={playing} speed={speed} spotlight={spotlight} />

      <p className="side-caption" style={{ left: FEED.left, top: sideTop - 24, width: FEED.width }}>
        Other cameras <span>Recorded stills</span>
      </p>
      <div className="side-feeds" style={{ left: FEED.left, top: sideTop, width: FEED.width }}>
        {others.map((camera, index) =>
          askSecondCamera && index === others.length - 1 ? (
            <div key="second-camera" className="feed feed--side" data-proposed="true">
              <span className="feed__label">Shelf camera</span>
              <span className="proposed-tag">Proposed</span>
            </div>
          ) : (
            <div key={camera.id} className="feed feed--side">
              <img src={camera.src} alt="" draggable={false} />
              <span className="feed__label">{camera.label}</span>
            </div>
          ),
        )}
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
