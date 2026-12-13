import { ScanEye, ShieldAlert } from "lucide-react";
import type { Scenario, SceneKind, StageState } from "../story/types";
import { FEED } from "./layout";
import { Scene } from "./Scene";

const SIDE_FEEDS: { kind: SceneKind; label: string }[] = [
  { kind: "counter", label: "Entrance" },
  { kind: "fridge", label: "Chilled" },
  { kind: "display", label: "Checkout" },
];

interface Props {
  scenario: Scenario;
  state: StageState;
}

/** Left side of the stage: the store's cameras and the two detection models. */
export function Store({ scenario, state }: Props) {
  const flagged = state.detected && state.pose !== "ambient";
  const requested = state.agent === "request";
  const askSecondCamera = state.proposed && scenario.verdict === "uncertain";

  return (
    <section className="store" aria-label="Store cameras and detection models">
      <h2 className="zone-label" style={{ left: FEED.left, top: 96 }}>
        Store cameras
      </h2>

      <div
        className="feed feed--main"
        data-flagged={flagged}
        data-product={scenario.product}
        data-requested={requested}
        style={FEED}
      >
        <Scene
          kind={scenario.scene}
          pose={state.pose}
          detection={state.detected ? { label: scenario.detectionLabel, product: scenario.product } : null}
        />
        <span className="feed__label">
          {scenario.camera}, {scenario.place}
        </span>
        <span className="feed__live">
          <i /> Live
        </span>
        {requested ? <span className="feed__request">Agent asked for one more moment</span> : null}
      </div>

      <div className="side-feeds" style={{ left: FEED.left, top: FEED.top + FEED.height + 12, width: FEED.width }}>
        {SIDE_FEEDS.map((feed, index) => (
          <div key={feed.label} className="feed feed--side" data-proposed={askSecondCamera && index === 2}>
            <Scene kind={feed.kind} pose="ambient" />
            <span className="feed__label">{feed.label}</span>
            {askSecondCamera && index === 2 ? <span className="proposed-tag">Proposed</span> : null}
          </div>
        ))}
      </div>

      <h2 className="zone-label" style={{ left: FEED.left, top: 448 }}>
        Detection models
      </h2>

      <div className="models" style={{ left: FEED.left, top: 480, width: FEED.width }}>
        <div className="model" data-product="shoplifting" data-flagged={state.detected && scenario.product === "shoplifting"}>
          <ScanEye size={30} strokeWidth={1.7} />
          <div>
            <strong>Neuvi Shoplifting</strong>
            <span>
              {state.detected && scenario.product === "shoplifting" ? "Suspicious behavior spotted" : "Watching every aisle"}
            </span>
          </div>
        </div>
        <div className="model" data-product="armed-robbery" data-flagged={state.detected && scenario.product === "armed-robbery"}>
          <ShieldAlert size={30} strokeWidth={1.7} />
          <div>
            <strong>Neuvi Armed Robbery</strong>
            <span>
              {state.detected && scenario.product === "armed-robbery" ? "Weapon spotted" : "Watching for weapons"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
