---
name: cctv-footage-pipeline
description: >-
  Guides preparing recorded CCTV clips for the Neuvi Investigation Agent
  simulation: choosing footage, hiding faces, encoding for the browser,
  extracting evidence stills, and slaving video playback to the story. Use when
  adding, replacing or re-cutting a clip, changing an evidence frame, or
  touching anything that plays or labels recorded footage.
---

# CCTV Footage Pipeline — Neuvi Investigation Agent

Recorded footage makes the simulation credible, and it is also the easiest place to mislead someone or expose a person. Every step below exists to keep three things true: nobody in a clip is identifiable, nothing on screen claims a detection that did not happen, and every evidence frame is provably the frame the recording shows.

## Where things live

| Path | Holds |
| :-- | :-- |
| `shop-robbery/`, `normal1.mp4` | Source clips as supplied. Never edited, never served. A clip outside `shop-robbery/` names its folder with `source_dir`. |
| `tools/footage/prepare_footage.py` | The pipeline. One `CLIPS` entry per clip. |
| `tools/footage/track_heads.py` | Head tracks for clips that have no detector box to follow. |
| `tools/footage/tracks/*.json` | Its output, checked in. |
| `public/footage/` | What the app plays: clips, posters, stills, `manifest.json`. |
| `src/story/footage.ts` | The same numbers, typed, for the story. A test keeps it equal to the manifest. |
| `docs/FOOTAGE.md` | Provenance, permissions, privacy handling, and what is real. |

## Workflow

1. **Inspect before choosing.** Run `ffprobe` and build a contact sheet (`ffmpeg ... -vf "fps=2,scale=320:-1,tile=6x4"`). Write down what actually happens and when, in frames. Note any burned-in detector overlay and the exact frame where its label or colour changes.
2. **Judge suitability.** Reject footage that is graphic, that cannot be made non-identifying, or whose rights are unknown and cannot be confirmed for the audience. The app has no drawn scenes to fall back on: a situation without a suitable recording is left out, not faked.
3. **Add a `CLIPS` entry.** Crop away letterboxing and player chrome, never the detector's box or label, and never the camera's own timestamp. Pick stills by frame number. A source too large to hold in memory (4K) gets `geometry_first` with a `window`, `crop` and `scale`: it is trimmed and shaped while decoding, and its tracks and still numbers are then in output frames and pixels.
4. **Hide every face.** Use `detector-box` mode when the clip carries a detector box (the head is the top band of the box), `tracks` mode otherwise. Mosaics must never cover a detector label.
5. **Run the pipeline** with a clip name to get a review sheet (`footage-review-<name>.jpg`, in the repository root; delete it afterwards, never commit it):

   ```bash
   python3 tools/footage/prepare_footage.py freezer
   ```

6. **Look at the review sheet and at close-ups** of the frames around every overlay change and every frame where a box jumps. Check both that faces are hidden and that labels are intact.
7. **Mirror the manifest in `src/story/footage.ts`**, then write the story: frames, checks and per-beat video cues in `src/story/scenarios.ts`.
8. **Document it** in `docs/FOOTAGE.md`: source, what was changed, what is real, permission status.

## Rules

- **Never draw a detection.** The app draws no boxes or labels over recorded footage. A clip with a detector overlay has `detectorOverlay: "recorded"` and its story has `detection.source: "recorded"`; a clip without one gets `"simulated"`, a "Simulated alarm" note on the picture, and narration that says so.
- **Quote the recording exactly.** Any reading shown beside the footage (`SHOPLIFTING 87%`) must be legible in a frame of the clip at that moment. Percentages on the overlay change from frame to frame; use the value on the frame you cite.
- **Observations describe the frame.** Write each `observation` and each `check` answer while looking at the still it cites. No identity, no intent, no accusation, no all-clear.
- **Stills come from the encoded file.** A still for frame `n` is extracted from the encoded clip and has `time = (n + 0.5) / fps`, so a seek to that time shows that exact frame. Do not extract stills from the source.
- **The director is the clock.** Video never drives the story. Each beat carries a `VideoCue` (`hold`, `play`, `tour`, `replay`); `Feed.tsx` seeks and plays to match. A played stretch must fit inside its beat's `hold`.
- **Detection lands on the flag frame.** The beat that sets `detected` starts its `play` cue on the first frame where the recorded label changes; the beat before ends one frame earlier.
- **Local only.** H.264 in MP4, no audio, short GOP for exact seeking, `+faststart`. No hosted media, no CDN, no streaming service. The CSP allows `media-src 'self'` and nothing else.
- **Publishing is separate from playing.** A face-hidden clip that is fine in a meeting may still need permission before it goes into a public repository or a deck that leaves the company. Say so in `docs/FOOTAGE.md` and in the hand-off.

## Verification

```bash
npm run test
```

```bash
npm run build && npm run test:e2e
```

The unit tests fail if `footage.ts` drifts from the manifest, a cue leaves its clip, a played stretch outlasts its beat, a gather beat pulls a moment that is not an evidence frame, or a story claims detector output its clip does not carry. The browser tests compare each evidence still with the video frame at its timestamp, pixel by pixel, and check that the whole loop runs with no outside requests.
