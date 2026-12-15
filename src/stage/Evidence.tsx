import type { EvidenceFrame } from "../story/types";

interface Props {
  frame: EvidenceFrame;
  /** "whole" shows the full frame over a soft fill; "crop" fills a small thumbnail. */
  fit?: "whole" | "crop";
}

/** One piece of evidence: a frame taken from the recording. */
export function Evidence({ frame, fit = "whole" }: Props) {
  return (
    <span className="still" data-fit={fit}>
      {fit === "whole" ? <img className="still__fill" src={frame.still.src} alt="" draggable={false} /> : null}
      <img className="still__frame" src={frame.still.src} alt="" draggable={false} />
    </span>
  );
}
