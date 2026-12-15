import type { Clip, ClipStill } from "./types";

/**
 * The recorded clips the simulation plays, and the frames taken from them.
 *
 * These numbers mirror public/footage/manifest.json, which
 * tools/footage/prepare_footage.py writes. A test fails if they drift apart,
 * so every evidence frame is provably the frame at its stated time.
 *
 * Provenance, permissions and privacy handling: docs/FOOTAGE.md.
 */
const BASE = "/footage/";

function clip(id: string, width: number, height: number, duration: number, fps: number, detectorOverlay: Clip["detectorOverlay"]): Clip {
  return { id, src: `${BASE}${id}.mp4`, poster: `${BASE}${id}-poster.jpg`, width, height, duration, fps, detectorOverlay };
}

function still(clipId: string, name: string, time: number): ClipStill {
  return { src: `${BASE}${clipId}-${name}.jpg`, time };
}

/** Frozen-food aisle. Real CCTV with the detector's own boxes burned in. */
export const freezer = {
  clip: clip("freezer", 530, 584, 6.8, 30, "recorded"),
  /** The first frame on which the recorded label reads SHOPLIFTING (red) instead of SUSPICIOUS (amber). */
  flagged: 2.683,
  before: still("freezer", "before", 0.75),
  alert: still("freezer", "alert", 2.75),
  during: still("freezer", "during", 2.95),
  after: still("freezer", "after", 4.617),
};

/** Confectionery aisle. Real CCTV with the detector's own boxes burned in. */
export const sweets = {
  clip: clip("sweets", 524, 522, 12.667, 30, "recorded"),
  flagged: 6.217,
  /** The first frame on which the recorded label is back to SUSPICIOUS. */
  unflagged: 11.217,
  before: still("sweets", "before", 2.017),
  alert: still("sweets", "alert", 6.25),
  during: still("sweets", "during", 6.35),
  after: still("sweets", "after", 8.35),
  extra: still("sweets", "extra", 11.517),
};

/** Shop counter by day. No detector output in the clip. */
export const counterDay = {
  clip: clip("counter-day", 960, 540, 10, 24, "none"),
  before: still("counter-day", "before", 0.854),
  alert: still("counter-day", "alert", 1.854),
  during: still("counter-day", "during", 3.021),
  after: still("counter-day", "after", 5.104),
};

/** Shop counter at night. No detector output in the clip. */
export const counterNight = {
  clip: clip("counter-night", 960, 540, 10, 24, "none"),
  alert: still("counter-night", "alert", 3.521),
};

/** Toiletries aisle: a shopper takes a bottle from a high shelf and reads it. No detector output in the clip. */
export const toiletries = {
  clip: clip("toiletries", 528, 572, 19.8, 15.152, "none"),
  before: still("toiletries", "before", 2.013),
  alert: still("toiletries", "alert", 3.993),
  during: still("toiletries", "during", 4.785),
  after: still("toiletries", "after", 9.933),
};

export const clips: Clip[] = [counterDay.clip, freezer.clip, sweets.clip, toiletries.clip, counterNight.clip];
