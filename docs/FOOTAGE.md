# Footage: what plays, where it came from, and what is real

Four of the five situations play recorded clips. This page says where each clip came from, what was done to it, and which things on screen are real and which are scripted.

## Before this leaves the room

1. **Permission is not confirmed.** The four source clips were supplied by the project owner as test videos (`shop-robbery/`, commit `fed0470`). The repository holds no licence, consent or origin record for them. Confirm you have the right to show each clip to the audience you have in mind. If you cannot, switch that situation back to the illustration (remove `footage` and `alertStill` from its entry in `src/story/scenarios.ts` and give its frames a `pose` instead of a `still`).
2. **The source clips are not redacted.** `shop-robbery/` holds the originals with faces visible, and this repository is public. The app never serves that folder, and `npm run build` does not copy it, but the files and their git history are readable by anyone who can see the repository. Make the repository private, or remove the folder and purge it from history, before sharing the repository more widely. Only the clips in `public/footage/` have faces hidden.
3. **The two robbery clips look synthetic.** Their burned-in overlays are garbled (`CAMPT SC SSW`, `RER/HA 18`), timestamps do not run forward consistently, and signage is mirrored. They are treated here as staged footage, not as recordings of real incidents, and nothing in the simulation says otherwise.

## The clips

| Situation | Clip | Source file | What it shows | Detector output in the clip |
| :-- | :-- | :-- | :-- | :-- |
| 1. A shopper hides an item | `freezer.mp4` (530 × 584, 6.8 s, 30 fps) | `shoplifting0091.mp4` | A shopper lifts a flat box out of a freezer, holds it under their skirt and walks on. | Yes. `ID1 SUSPICIOUS` (amber), then `ID1 SHOPLIFTING 87%` (red) from 0:02.7. The box is lost at 0:06.0 when the person bends down. |
| 2. A false alarm | none, illustrated | | No footage of an innocent shopper being flagged was supplied, so this one stays drawn. | Drawn, as part of the illustration. |
| 3. An armed threat | `counter-day.mp4` (960 × 540, 10 s, 24 fps) | `robbery2.mp4` | A hooded, masked person enters a shop, raises a handgun-shaped object at the cashier, who opens the till. | None. |
| 4. Too unclear to call | `sweets.mp4` (524 × 522, 12.7 s, 30 fps) | `shoplifting0001.mp4` | A shopper stands at a shelf turned away from the camera, hands out of view, then walks out with empty hands. | Yes. `ID1 SUSPICIOUS` (amber), `ID1 SHOPLIFTING 89%` (red) from 0:06.2, back to `SUSPICIOUS` at 0:11.2. |
| 5. The agent cannot help | `counter-night.mp4` (960 × 540, 10 s, 24 fps) | `rpbbery1.mp4` | Night, a forecourt shop. A hooded person at the counter raises a handgun-shaped object. | None. |

No footage was taken from the internet or any third party. Nothing in the app loads media from outside the app itself.

## What is real and what is scripted

| On screen | Status |
| :-- | :-- |
| Boxes and labels in the freezer and sweets clips | **Real detector output**, burned into the clips as supplied. The app draws nothing over recorded footage. The Shoplifting model row quotes the label on the frame where it turns red and tags it "as recorded". |
| The Armed Robbery alarm on the two counter clips | **Simulated.** Those clips carry no detector output, so the alarm is staged at the moment the object is raised. The picture shows "Simulated alarm · no detector output in this clip" and the model row is tagged "simulated for this clip". |
| Evidence frames on the agent's table and in the inbox | **Real frames** of the clip, at the timestamps printed above them. |
| The agent's observations, its three questions, and its finding | **Scripted.** They were written by a person looking at those frames. No vision model runs in the simulation. They follow the wording rules of the real agent: describe what is visible, never identity or intent. |
| The three small cameras (Entrance, Chilled, Checkout) | **Simulated**, drawn, and labelled so. |
| Store name, camera numbers, clock times, inbox history | Invented for the presentation. |
| Anything with a dashed outline | Proposed, not built. |

## What was changed in each clip

All four: audio removed, re-encoded as H.264 with a key frame every third of a second so the app can seek to an exact frame.

- **Freezer.** Cropped to the lower three quarters (the top of the portrait frame was a letterbox bar and a distant background). A second, intermittent detector box on a far-away person (`ID2`) sat in the part that was cropped away and is not shown. The head inside the `ID1` box is pixelated; when the detector loses the person at the end, the pixelation follows by hand-placed regions.
- **Sweets.** A four-pixel border and the video-player buttons from the screen recording (bottom right) were removed; the buttons were painted over from the surrounding floor. The head inside the `ID1` box is pixelated, with a face detector covering the frames where the box drifts off the person.
- **Counter, day.** Scaled from 1280 × 720. The cashier's head is followed by a pose model and pixelated on every frame; smaller faces further back are covered where a face detector found them. The person holding the object wears a hood and mask.
- **Counter, night.** Scaled from 1280 × 720. Both people are hooded and turned from the camera in every frame, so nothing was pixelated.

Pixelation is never allowed to touch a detector label. Faces are hidden; clothing, build and the setting are not, so someone who knows the place or the person could still recognise them. Treat the clips as sensitive.

## Evidence frames

Each still is extracted from the encoded clip, not from the source, and sits at the middle of its frame, so seeking the video to that time shows exactly that picture.

| Clip | Still | Frame | Time |
| :-- | :-- | --: | --: |
| freezer | before | 22 | 0:00.75 |
| freezer | alert | 82 | 0:02.75 |
| freezer | during | 88 | 0:02.95 |
| freezer | after | 138 | 0:04.62 |
| sweets | before | 60 | 0:02.02 |
| sweets | alert | 187 | 0:06.25 |
| sweets | during | 190 | 0:06.35 |
| sweets | after | 250 | 0:08.35 |
| sweets | extra (asked for) | 345 | 0:11.52 |
| counter-day | before | 20 | 0:00.85 |
| counter-day | alert | 44 | 0:01.85 |
| counter-day | during | 72 | 0:03.02 |
| counter-day | after | 122 | 0:05.10 |
| counter-night | alert | 84 | 0:03.52 |

`public/footage/manifest.json` is the machine-readable version. `npm run test` fails if `src/story/footage.ts` disagrees with it, and `npm run test:e2e` compares each evidence still with the video frame at its time, pixel by pixel.

## Rebuilding or replacing a clip

The pipeline needs Python 3 with `numpy` and `opencv-python-headless`, and `ffmpeg`. Head tracking for a new clip without a detector box also needs `mediapipe` and two of its model files.

```bash
python3 tools/footage/prepare_footage.py
```

```bash
python3 tools/footage/prepare_footage.py sweets
```

The second form rebuilds one clip and writes `footage-review-sweets.jpg` to the repository root: a sheet of frames to check by eye that faces are hidden and labels are intact. Delete it afterwards. The full procedure, with the rules for adding a clip, is in `.agents/skills/cctv-footage-pipeline/SKILL.md`.
