import type { EvidenceFrame, Scenario } from "../story/types";
import { Scene } from "./Scene";

interface Props {
  scenario: Scenario;
  frame: EvidenceFrame;
  /** "whole" shows the full frame over a soft fill; "crop" fills a small thumbnail. */
  fit?: "whole" | "crop";
}

/** One piece of evidence: the real frame where there is footage, the drawing where there is not. */
export function Evidence({ scenario, frame, fit = "whole" }: Props) {
  if (!frame.still) return <Scene kind={scenario.scene} pose={frame.pose ?? "ambient"} still />;
  return (
    <span className="still" data-fit={fit}>
      {fit === "whole" ? <img className="still__fill" src={frame.still.src} alt="" draggable={false} /> : null}
      <img className="still__frame" src={frame.still.src} alt="" draggable={false} />
    </span>
  );
}
