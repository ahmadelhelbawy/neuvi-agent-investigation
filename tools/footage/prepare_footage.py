#!/usr/bin/env python3
"""Turn the supplied CCTV test clips into the footage the simulation plays.

For every clip this script:
  1. decodes the source frames,
  2. hides heads and faces (mosaic) so nobody in the footage is identifiable,
  3. crops / scales, strips the audio track and re-encodes for the browser,
  4. extracts the evidence stills from the *encoded* file, so each still is
     exactly the frame the browser shows at that timestamp,
  5. writes public/footage/manifest.json, which the tests read.

It never draws anything that looks like a detection. Detector boxes that are
burned into a source clip are left untouched; clips without them stay without.

Usage (from the repository root):
    python3 tools/footage/prepare_footage.py            # all clips
    python3 tools/footage/prepare_footage.py freezer    # one clip, with a review sheet

Needs: ffmpeg, numpy, opencv-python-headless. Head tracks for clips without a
detector box come from tools/footage/tracks/*.json (see track_heads.py).
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "shop-robbery"
OUT = ROOT / "public" / "footage"
TRACKS = Path(__file__).resolve().parent / "tracks"

# name -> how to prepare it. Frame numbers are zero-based source frames.
CLIPS = {
    "freezer": {
        "source": "shoplifting0091.mp4",
        "fps": 30,
        # Lower three quarters of the portrait frame: the whole incident and
        # the detector's ID1 box, without the letterbox bar at the top.
        "crop": (0, 196, 530, 780),
        "privacy": {"mode": "detector-box", "band": 0.55,
                    "manual": {179: (300, 470, 470, 640), 203: (340, 470, 480, 640)}},
        "stills": {"before": 22, "during": 88, "after": 138, "alert": 82},
    },
    "sweets": {
        "source": "shoplifting0001.mp4",
        "fps": 30,
        "crop": (4, 4, 528, 526),
        "privacy": {"mode": "detector-box", "band": 0.9, "band_max": 104, "faces": "sweets.json"},
        # Player buttons from the screen recording, bottom right (source pixels).
        "inpaint": (418, 462, 528, 526),
        "stills": {"before": 60, "during": 190, "after": 250, "extra": 345, "alert": 187},
    },
    "counter-day": {
        "source": "robbery2.mp4",
        "fps": 24,
        "scale": (960, 540),
        "privacy": {"mode": "tracks", "tracks": "counter-day.json"},
        "stills": {"before": 20, "during": 72, "after": 122, "alert": 44},
    },
    "counter-night": {
        "source": "rpbbery1.mp4",
        "fps": 24,
        "scale": (960, 540),
        # Both people are hooded and turned away: no face is visible.
        "privacy": {"mode": "none"},
        "stills": {"alert": 84},
    },
    "toiletries": {
        # Supplied separately, in the repository root: a shopper takes a
        # bottle from a high shelf and reads its label. No detector output.
        "source": "normal1.mp4",
        "source_dir": ".",
        # The camera records a frame every 66 ms.
        "fps": 500 / 33,
        "fps_arg": "500/33",
        # A 4K frame is too large to hold 358 of in memory, so this clip is
        # trimmed, cropped and scaled as it is decoded. Its head track and its
        # still numbers are therefore in output pixels and output frames.
        # Frames: from the shopper stepping into view to the end of the clip.
        "window": (51, 351),
        # Left half of the frame: the aisle and the camera's own timestamp. A
        # passer-by at the right edge is outside it.
        "crop": (0, 288, 1728, 2160),
        "scale": (528, 572),
        "geometry_first": True,
        # Densely stocked shelves cost a lot of bits in every keyframe, and
        # the camera barely moves: one keyframe a second keeps the file small.
        "keyframe_every": 15,
        "crf": 23,
        # The default still quality leaves JPEG noise on the shelves that shows
        # up when a still is compared with its video frame.
        "still_quality": 1,
        "privacy": {"mode": "tracks", "tracks": "toiletries.json"},
        "stills": {"before": 30, "alert": 60, "during": 72, "after": 150},
    },
}


# Tallest the burned-in label gets, in source pixels, with a little slack.
LABEL_HEIGHT = 30


def source_path(spec: dict) -> Path:
    return (ROOT / spec["source_dir"] if "source_dir" in spec else SOURCE) / spec["source"]


def shape(frame: np.ndarray, spec: dict) -> np.ndarray:
    """Crop, then scale, as the clip's entry asks."""
    if "crop" in spec:
        x0, y0, x1, y1 = spec["crop"]
        frame = np.ascontiguousarray(frame[y0:y1, x0:x1])
    if "scale" in spec:
        frame = cv2.resize(frame, spec["scale"], interpolation=cv2.INTER_AREA)
    return frame


def read_frames(spec: dict) -> list[np.ndarray]:
    """Decode a clip's source frames, shaped on the way in when the entry says `geometry_first`."""
    capture = cv2.VideoCapture(str(source_path(spec)))
    first, last = spec.get("window", (0, 10**9))
    frames, index = [], 0
    while index < last:
        ok, frame = capture.read()
        if not ok:
            break
        if index >= first:
            frames.append(shape(frame, spec) if spec.get("geometry_first") else frame)
        index += 1
    capture.release()
    return frames


def longest_runs(mask: np.ndarray) -> np.ndarray:
    """Longest run of True in each row of `mask`."""
    best = np.zeros(mask.shape[0], int)
    current = np.zeros(mask.shape[0], int)
    for column in range(mask.shape[1]):
        current = np.where(mask[:, column], current + 1, 0)
        best = np.maximum(best, current)
    return best


def detector_box(frame: np.ndarray):
    """Find the largest burned-in detector box. Returns (x0, top, x1, colour) or None.

    The overlay uses two flat colours: amber while a person is tracked as
    suspicious and red once the label reads SHOPLIFTING.
    """
    b, g, r = (frame[..., i].astype(int) for i in range(3))
    masks = {
        "amber": (r > 215) & (g > 130) & (g < 195) & (b < 80),
        "red": (r > 200) & (g < 70) & (b < 70),
    }
    best = None
    for colour, mask in masks.items():
        tall = longest_runs(mask.T)  # per column: longest vertical run
        columns = np.where(tall >= 80)[0]
        if len(columns) < 2:
            continue
        groups, start, previous = [], columns[0], columns[0]
        for column in columns[1:]:
            if column - previous > 3:
                groups.append((start, previous))
                start = column
            previous = column
        groups.append((start, previous))
        if len(groups) < 2:
            continue
        groups.sort(key=lambda group: -tall[group[0]:group[1] + 1].max())
        left, right = sorted(groups[:2])
        x0, x1 = int(left[0]), int(right[1])
        if x1 - x0 < 40:
            continue
        # The label sits on the top edge. Rows that are overlay-coloured across
        # the box width are the label and the top line; the box starts below.
        wide = longest_runs(mask[:, x0:x1 + 1]) >= 0.8 * (x1 - x0)
        rows = np.where(wide)[0]
        if len(rows) == 0:
            continue
        # The label's text breaks its middle rows up, so its top and bottom
        # padding can show up as two separate bands. The box starts below the
        # lowest overlay row within a label's height of the first one.
        top = max(row for row in rows if row - rows[0] <= LABEL_HEIGHT)
        height = tall[left[0]:left[1] + 1].max()
        if best is None or height > best[4]:
            best = (x0, int(top) + 1, x1, colour, int(height))
    return best[:4] if best else None


def mosaic(frame: np.ndarray, x0: int, y0: int, x1: int, y1: int, block: int, round_mask: bool = False) -> None:
    height, width = frame.shape[:2]
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(width, x1), min(height, y1)
    if x1 - x0 < 4 or y1 - y0 < 4:
        return
    region = frame[y0:y1, x0:x1]
    small = cv2.resize(region, (max(1, (x1 - x0) // block), max(1, (y1 - y0) // block)), interpolation=cv2.INTER_AREA)
    coarse = cv2.resize(small, (x1 - x0, y1 - y0), interpolation=cv2.INTER_NEAREST)
    if round_mask:
        mask = np.zeros(region.shape[:2], np.uint8)
        cv2.ellipse(mask, ((x1 - x0) // 2, (y1 - y0) // 2), ((x1 - x0) // 2, (y1 - y0) // 2), 0, 0, 360, 255, -1)
        region[mask > 0] = coarse[mask > 0]
    else:
        region[:] = coarse


def smooth(values: list, radius: int = 3) -> list:
    """Median-filter a list of equal-length tuples, ignoring missing entries."""
    out = []
    for index in range(len(values)):
        window = [v for v in values[max(0, index - radius): index + radius + 1] if v is not None]
        out.append(tuple(int(np.median([w[k] for w in window])) for k in range(len(window[0]))) if window else None)
    return out


def hide_by_detector_box(frames: list[np.ndarray], spec: dict) -> dict:
    """Mosaic the head, which is the top band of the detector's own box."""
    boxes = [detector_box(frame) for frame in frames]
    colours = [box[3] if box else None for box in boxes]
    bands = []
    for box in boxes:
        if box is None:
            bands.append(None)
            continue
        x0, top, x1, _ = box
        depth = min(int(spec["band"] * (x1 - x0)), spec.get("band_max", 10_000))
        bands.append((x0 + 3, top + 1, x1 - 2, top + 1 + depth))
    # Frames where the detector lost the person: interpolate between the last
    # box and the hand-placed regions.
    manual = {int(k): v for k, v in spec.get("manual", {}).items()}
    anchors = sorted(manual)
    last_seen = max((i for i, band in enumerate(bands) if band is not None), default=None)
    for index in range(len(bands)):
        if bands[index] is not None or not anchors:
            continue
        before = [(last_seen, bands[last_seen])] if last_seen is not None and last_seen < index else []
        before += [(a, manual[a]) for a in anchors if a <= index]
        after = [(a, manual[a]) for a in anchors if a >= index]
        if before and after:
            (ia, a), (ib, b) = before[-1], after[0]
            weight = 0 if ib == ia else (index - ia) / (ib - ia)
            bands[index] = tuple(int(a[k] + (b[k] - a[k]) * weight) for k in range(4))
        elif before:
            bands[index] = before[-1][1]
    box_bands = smooth(bands)
    # The label sits directly above the box top, and nothing may be drawn over
    # it. On a frame where the overlay is mid-change the top can be misread a
    # label's height too high, so each frame also respects its neighbours.
    tops = [box[1] if box else None for box in boxes]
    label_floor = []
    for index, top in enumerate(tops):
        near = [t for t in tops[max(0, index - 3): index + 4] if t is not None]
        label_floor.append(None if top is None else max(top, int(np.median(near))))
    for frame, band, floor in zip(frames, box_bands, label_floor):
        if band:
            top = max(band[1], floor + 1) if floor is not None else band[1]
            mosaic(frame, band[0], top, band[2], max(band[3], top + 24), block=13)

    # Where the box drifts off the person, the band misses the head. Face
    # detections inside the box cover those frames; each one is held for a few
    # frames either side so a single missed detection leaves no gap.
    if "faces" in spec:
        detections = json.loads((TRACKS / spec["faces"]).read_text())
        inside = []
        for box, faces in zip(boxes, detections):
            if box is None:
                inside.append([])
                continue
            x0, top, x1, _ = box
            # A head is in the upper part of the box; lower hits are packaging.
            inside.append([f for f in faces if x0 - 8 <= f[0] <= x1 + 8 and top + 4 <= f[1] <= top + min(1.6 * (x1 - x0), 150)])
        for index, frame in enumerate(frames):
            if boxes[index] is None:
                continue
            # Never touch the detector's label, which sits above the box.
            floor = label_floor[index] + 2
            for other in range(max(0, index - 4), min(len(frames), index + 5)):
                for cx, cy, radius in inside[other]:
                    r = int(radius * 1.6)
                    mosaic(frame, int(cx) - r, max(floor, int(cy) - r), int(cx) + r, int(cy) + r, block=12)
    return {"colours": colours}


def hide_by_tracks(frames: list[np.ndarray], spec: dict) -> dict:
    tracks = json.loads((TRACKS / spec["tracks"]).read_text())
    for index, frame in enumerate(frames):
        for cx, cy, radius in tracks[index]:
            r = int(radius)
            mosaic(frame, int(cx) - r, int(cy) - r, int(cx) + r, int(cy) + r, block=max(6, r // 3), round_mask=True)
    return {}


def encode(frames: list[np.ndarray], fps: float, spec: dict, path: Path) -> None:
    height, width = frames[0].shape[:2]
    command = [
        "ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{width}x{height}",
        "-r", spec.get("fps_arg", str(fps)), "-i", "-", "-an", "-c:v", "libx264", "-preset", "slow",
        "-crf", str(spec.get("crf", 21)), "-pix_fmt", "yuv420p",
        "-g", str(spec.get("keyframe_every", int(fps) // 3)), "-movflags", "+faststart", str(path),
    ]
    process = subprocess.Popen(command, stdin=subprocess.PIPE)
    for frame in frames:
        process.stdin.write(frame.tobytes())
    process.stdin.close()
    if process.wait() != 0:
        raise SystemExit(f"ffmpeg failed for {path}")


def still(video: Path, frame: int, path: Path, quality: int = 3) -> None:
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vf", f"select=eq(n\\,{frame})", "-frames:v", "1",
         "-q:v", str(quality), str(path)],
        check=True,
    )


def prepare(name: str, review: bool = False) -> dict:
    spec = CLIPS[name]
    fps = spec["fps"]
    frames = read_frames(spec)
    info: dict = {}
    privacy = spec["privacy"]
    if privacy["mode"] == "detector-box":
        info = hide_by_detector_box(frames, privacy)
    elif privacy["mode"] == "tracks":
        info = hide_by_tracks(frames, privacy)
    if not spec.get("geometry_first"):
        crop_x, crop_y = spec.get("crop", (0, 0))[:2]
        if "crop" in spec:
            frames = [shape(frame, {"crop": spec["crop"]}) for frame in frames]
        if "inpaint" in spec:
            # After the crop, so the fill is not pulled from the dark frame border.
            x0, y0, x1, y1 = spec["inpaint"]
            mask = np.zeros(frames[0].shape[:2], np.uint8)
            mask[max(0, y0 - crop_y):y1 - crop_y, max(0, x0 - crop_x):x1 - crop_x] = 255
            frames = [cv2.inpaint(frame, mask, 4, cv2.INPAINT_TELEA) for frame in frames]
        if "scale" in spec:
            frames = [shape(frame, {"scale": spec["scale"]}) for frame in frames]

    OUT.mkdir(parents=True, exist_ok=True)
    video = OUT / f"{name}.mp4"
    encode(frames, fps, spec, video)
    stills = {}
    for label, frame in spec["stills"].items():
        still(video, frame, OUT / f"{name}-{label}.jpg", spec.get("still_quality", 3))
        # Half a frame in, so a browser seek lands on this frame and not its neighbour.
        stills[label] = {"file": f"{name}-{label}.jpg", "frame": frame, "time": round((frame + 0.5) / fps, 3)}
    still(video, 0, OUT / f"{name}-poster.jpg", spec.get("still_quality", 3))

    height, width = frames[0].shape[:2]
    entry = {
        "file": f"{name}.mp4",
        "source": spec["source"],
        "width": width,
        "height": height,
        "fps": round(fps, 3),
        "frames": len(frames),
        "duration": round(len(frames) / fps, 3),
        "poster": f"{name}-poster.jpg",
        "privacy": privacy["mode"],
        "stills": stills,
    }
    colours = info.get("colours")
    if colours:
        # When the recorded detector overlay changes colour, for the story timing.
        changes, previous = [], "start"
        for index, colour in enumerate(colours):
            if colour != previous:
                changes.append({"frame": index, "time": round(index / fps, 3), "overlay": colour})
                previous = colour
        entry["detectorOverlay"] = changes

    if review:
        step = max(1, len(frames) // 24)
        tiles = [frames[i] for i in range(0, len(frames), step)][:24]
        rows = [np.hstack(tiles[i:i + 8]) for i in range(0, len(tiles) - len(tiles) % 8, 8)]
        sheet = OUT.parent.parent / f"footage-review-{name}.jpg"
        cv2.imwrite(str(sheet), np.vstack(rows))
        print("review sheet:", sheet)
    return entry


def main() -> None:
    names = [arg for arg in sys.argv[1:] if arg in CLIPS] or list(CLIPS)
    manifest_path = OUT / "manifest.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    for name in names:
        manifest[name] = prepare(name, review=len(sys.argv) > 1)
        print(name, manifest[name]["width"], "x", manifest[name]["height"], manifest[name]["duration"], "s",
              (OUT / manifest[name]["file"]).stat().st_size // 1024, "KB")
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")


if __name__ == "__main__":
    main()
