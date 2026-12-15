#!/usr/bin/env python3
"""Find the heads to hide in a clip that has no detector box to follow.

Writes tools/footage/tracks/<name>.json: for every frame, a list of
[centre x, centre y, radius], in the pixels prepare_footage.py hides heads in
(source pixels, or output pixels for a clip marked `geometry_first`).
prepare_footage.py turns those into mosaics. The result is checked into the repository, so this script only
has to run again when a source clip changes.

Two passes, because one model alone misses people in wide CCTV shots:
  * a pose model on a fixed region follows one person's head through every
    frame (the cashier, who faces the camera for the whole clip);
  * a tiled face detector picks up small faces further back. It also fires on
    packaging and signs, so detections only count when they form a short,
    moving track.

Usage:
    python3 tools/footage/track_heads.py <models dir>               # every clip
    python3 tools/footage/track_heads.py <models dir> toiletries    # one clip

Needs: mediapipe, opencv-python-headless, and two MediaPipe model files
(pose_landmarker_heavy.task, blaze_face_short_range.tflite) in <models dir>.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks import python as tasks
from mediapipe.tasks.python import vision

from prepare_footage import CLIPS as PREPARED, read_frames

TRACKS = Path(__file__).resolve().parent / "tracks"

CLIPS = {
    "counter-day": {
        "source": "robbery2.mp4",
        # x0, y0, x1, y1: where the cashier stands for the whole clip.
        "pose_region": (700, 60, 1280, 720),
        # Where shoppers appear, and how large a face there can be.
        "face_region": (150, 150, 900, 480),
        "face_max_radius": 22,
    },
    # This clip has a detector box, which prepare_footage.py follows. The box
    # drifts above the person near the end, so raw face detections fill in:
    # prepare_footage.py only uses the ones inside the box.
    "sweets": {
        "source": "shoplifting0001.mp4",
        "face_region": (0, 0, 532, 530),
        "face_max_radius": 48,
        "raw": True,
    },
    # One shopper, small in the frame and seen from above. The pose model
    # finds the head in every frame; no second pass is needed.
    "toiletries": {
        "source": "normal1.mp4",
        "pose_region": (0, 0, 528, 572),
        "min_radius": 18,
        "smooth": 2,
    },
}


def as_image(bgr: np.ndarray) -> mp.Image:
    return mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)))


def head_from_pose(pose, crop: np.ndarray):
    height, width = crop.shape[:2]
    result = pose.detect(as_image(crop))
    if not result.pose_landmarks:
        return None
    marks = result.pose_landmarks[0]
    face = np.array([[p.x * width, p.y * height] for p in marks[:11]])
    shoulders = np.array([[marks[i].x * width, marks[i].y * height] for i in (11, 12)])
    centre = face.mean(axis=0)
    radius = max(np.linalg.norm(face - centre, axis=1).max() * 1.6, np.linalg.norm(shoulders[0] - shoulders[1]) * 0.45, 10)
    return [float(centre[0]), float(centre[1]), float(radius)]


def small_faces(detector, frame: np.ndarray, region, max_radius: float, upscale: int = 3, tile: int = 512):
    x0, y0, x1, y1 = region
    big = cv2.resize(frame[y0:y1, x0:x1], None, fx=upscale, fy=upscale, interpolation=cv2.INTER_CUBIC)
    height, width = big.shape[:2]
    found = []
    for ty in range(0, max(height - tile, 0) + tile // 2, tile // 2):
        for tx in range(0, max(width - tile, 0) + tile // 2, tile // 2):
            ty0, tx0 = min(ty, max(height - tile, 0)), min(tx, max(width - tile, 0))
            for detection in detector.detect(as_image(big[ty0:ty0 + tile, tx0:tx0 + tile])).detections:
                box = detection.bounding_box
                radius = max(box.width, box.height) / upscale * 0.75
                if 5 <= radius <= max_radius:
                    found.append([x0 + (tx0 + box.origin_x + box.width / 2) / upscale,
                                  y0 + (ty0 + box.origin_y + box.height / 2) / upscale, radius])
    return found


def link(per_frame: list[list], reach: float = 28, gap: int = 6) -> list[dict]:
    """Greedy nearest-neighbour linking of detections into tracks."""
    tracks: list[dict] = []
    for index, detections in enumerate(per_frame):
        for x, y, r in detections:
            best = None
            for track in tracks:
                last_index, lx, ly, _ = track["points"][-1]
                if index - last_index <= gap and index != last_index and (x - lx) ** 2 + (y - ly) ** 2 <= reach ** 2:
                    if best is None or last_index > best["points"][-1][0]:
                        best = track
            if best:
                best["points"].append((index, x, y, r))
            else:
                tracks.append({"points": [(index, x, y, r)]})
    return tracks


def main() -> None:
    models = Path(sys.argv[1])
    pose = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(
        base_options=tasks.BaseOptions(model_asset_path=str(models / "pose_landmarker_heavy.task")),
        running_mode=vision.RunningMode.IMAGE, num_poses=1,
        min_pose_detection_confidence=0.25, min_pose_presence_confidence=0.25))
    faces = vision.FaceDetector.create_from_options(vision.FaceDetectorOptions(
        base_options=tasks.BaseOptions(model_asset_path=str(models / "blaze_face_short_range.tflite")),
        running_mode=vision.RunningMode.IMAGE, min_detection_confidence=0.5))

    TRACKS.mkdir(exist_ok=True)
    wanted = [arg for arg in sys.argv[2:] if arg in CLIPS] or list(CLIPS)
    for name in wanted:
        spec = CLIPS[name]
        # The same frames prepare_footage.py will hide heads in.
        frames = read_frames(PREPARED[name])
        if spec.get("raw"):
            raw = [small_faces(faces, frame, spec["face_region"], spec["face_max_radius"], upscale=4) for frame in frames]
            (TRACKS / f"{name}.json").write_text(json.dumps([[[round(v, 1) for v in f] for f in fs] for fs in raw]))
            print(name, "frames", len(frames), "raw face detections", sum(len(fs) for fs in raw))
            continue
        px0, py0, px1, py1 = spec["pose_region"]
        main_head, loose = [], []
        for frame in frames:
            head = head_from_pose(pose, frame[py0:py1, px0:px1])
            radius = max(head[2] * 1.15, spec.get("min_radius", 0)) if head else 0
            main_head.append([head[0] + px0, head[1] + py0, radius] if head else None)
            loose.append(small_faces(faces, frame, spec["face_region"], spec["face_max_radius"]) if "face_region" in spec else [])

        # Fill short gaps in the main track by holding the last position.
        for index in range(1, len(main_head)):
            if main_head[index] is None:
                main_head[index] = main_head[index - 1]

        # A median over neighbouring frames keeps the mosaic from jittering.
        reach = spec.get("smooth", 0)
        if reach:
            found = [head for head in main_head if head]
            main_head = [
                [float(np.median([h[k] for h in main_head[max(0, i - reach): i + reach + 1] if h])) for k in range(3)] if head else None
                for i, head in enumerate(main_head)
            ] if found else main_head

        out: list[list] = [[head] if head else [] for head in main_head]
        kept = 0
        for track in link(loose):
            points = track["points"]
            xs, ys = [p[1] for p in points], [p[2] for p in points]
            moved = max(max(xs) - min(xs), max(ys) - min(ys))
            # Signs and packaging do not move; real people do, and stay in view a while.
            if len(points) < 8 or moved < 6:
                continue
            kept += 1
            radius = float(np.median([p[3] for p in points])) * 1.5
            for (ia, xa, ya, _), (ib, xb, yb, _) in zip(points, points[1:]):
                for index in range(ia, ib):
                    weight = (index - ia) / (ib - ia)
                    out[index].append([xa + (xb - xa) * weight, ya + (yb - ya) * weight, radius])
            last = points[-1]
            for index in range(last[0], min(last[0] + 4, len(out))):
                out[index].append([last[1], last[2], radius])
        rounded = [[[round(v, 1) for v in head] for head in heads] for heads in out]
        (TRACKS / f"{name}.json").write_text(json.dumps(rounded))
        print(name, "frames", len(frames), "main head on", sum(1 for h in main_head if h), "extra tracks", kept)


if __name__ == "__main__":
    main()
