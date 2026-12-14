/**
 * The stage is composed on a fixed 1600 x 900 canvas and scaled to fit the
 * screen, so the composition is identical on a laptop and a projector.
 * These rectangles are the single source of truth for anything that has to
 * line up across components (wires, and evidence flying into the agent).
 */
export const STAGE = { width: 1600, height: 900 };

/** The incident camera: a header strip, then the picture. */
export const FEED = { left: 48, top: 124, width: 340, height: 328 };
export const FEED_HEAD = 28;
/** Wide clips get this much room while the agent is not on the table. */
export const FEED_SPOTLIGHT = 533;

/** Aspect ratio of the drawn scenes. */
export const DRAWN_ASPECT = 1.6;

export const AGENT_OPEN = { left: 430, top: 92, width: 760, height: 620 };
export const AGENT_CLOSED = { left: 680, top: 266, width: 260, height: 260 };

const FRAME_INSET = 28;
const FRAME_GAP = 16;
const FRAME_MAX_HEIGHT = 168;
/** Top of the evidence frames, measured from the top of the open agent panel. */
export const FRAME_TOP = 172;

/** Seconds between one evidence frame leaving the recording and the next. */
export const GATHER_STAGGER = 0.9;

/** Whether a clip is wide enough to be worth the spotlight. */
export const isWide = (aspect: number) => aspect > 1.4;

/** Rectangle of evidence slot `index` out of `count`, relative to the agent panel. */
export function slotRect(index: number, count: number, aspect = DRAWN_ASPECT) {
  const inner = AGENT_OPEN.width - FRAME_INSET * 2;
  const width = (inner - FRAME_GAP * (count - 1)) / count;
  return {
    left: FRAME_INSET + index * (width + FRAME_GAP),
    top: FRAME_TOP,
    width,
    height: Math.round(Math.min(width / aspect, FRAME_MAX_HEIGHT)),
  };
}

/** Where the picture itself sits inside the incident camera, on the stage. */
export function pictureRect(aspect: number, spotlight = false) {
  const areaWidth = spotlight ? FEED_SPOTLIGHT : FEED.width;
  const areaHeight = FEED.height - FEED_HEAD;
  const width = Math.min(areaWidth, areaHeight * aspect);
  const height = width / aspect;
  return {
    left: FEED.left + (areaWidth - width) / 2,
    top: FEED.top + FEED_HEAD + (areaHeight - height) / 2,
    width,
    height,
  };
}

export const WIRES = {
  /** Cameras down to the detection models. */
  cameras: "M218 538 V 578",
  /** Detection models to the agent. */
  incident: "M388 640 C 430 640, 392 396, 440 396 H 690",
  /** Agent to the inbox. */
  findings: "M930 396 H 1244",
  /** Detection models straight to the inbox, passing underneath the agent. */
  alert: "M218 702 V 728 Q 218 752 242 752 H 1374 Q 1398 752 1398 728 V 716",
};
