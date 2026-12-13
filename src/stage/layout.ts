/**
 * The stage is composed on a fixed 1600 x 900 canvas and scaled to fit the
 * screen, so the composition is identical on a laptop and a projector.
 * These rectangles are the single source of truth for anything that has to
 * line up across components (wires, and evidence flying into the agent).
 */
export const STAGE = { width: 1600, height: 900 };

export const FEED = { left: 48, top: 128, width: 340, height: 212 };

export const AGENT_OPEN = { left: 430, top: 96, width: 760, height: 600 };
export const AGENT_CLOSED = { left: 680, top: 266, width: 260, height: 260 };

const FRAME_INSET = 28;
const FRAME_GAP = 16;
/** Top of the evidence frames, measured from the top of the open agent panel. */
export const FRAME_TOP = 172;

/** Rectangle of evidence slot `index` out of `count`, relative to the agent panel. */
export function slotRect(index: number, count: number) {
  const inner = AGENT_OPEN.width - FRAME_INSET * 2;
  const width = (inner - FRAME_GAP * (count - 1)) / count;
  return {
    left: FRAME_INSET + index * (width + FRAME_GAP),
    top: FRAME_TOP,
    width,
    height: Math.round(width * 0.625),
  };
}

export const WIRES = {
  /** Detection models to the agent. */
  incident: "M388 541 C 424 541, 396 396, 440 396 H 690",
  /** Agent to the inbox. */
  findings: "M930 396 H 1244",
  /** Detection models straight to the inbox, passing underneath the agent. */
  alert: "M218 616 V 712 Q 218 744 250 744 H 1366 Q 1398 744 1398 720",
};
