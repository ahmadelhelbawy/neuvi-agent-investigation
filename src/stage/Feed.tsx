import { useEffect, useRef } from "react";
import { clips } from "../story/footage";
import type { Scenario, StageState, VideoCue } from "../story/types";
import { DRAWN_ASPECT, FEED, FEED_HEAD, FEED_SPOTLIGHT, GATHER_STAGGER, pictureRect } from "./layout";
import { Scene } from "./Scene";

interface Props {
  scenario: Scenario;
  state: StageState;
  /** What the recording should be doing, and a key that changes when that changes. */
  video: { cue: VideoCue; key: string };
  playing: boolean;
  speed: number;
  spotlight: boolean;
}

const timecode = (seconds: number) => {
  const whole = Math.floor(seconds / 60);
  return `${whole}:${(seconds - whole * 60).toFixed(1).padStart(4, "0")}`;
};

function seek(element: HTMLVideoElement, time: number) {
  if (Math.abs(element.currentTime - time) < 0.02) return;
  if (element.readyState >= 1) element.currentTime = time;
  else element.addEventListener("loadedmetadata", () => (element.currentTime = time), { once: true });
}

/** Where a cue leaves the recording when nothing is moving. */
function restOf(cue: VideoCue) {
  if (cue.kind === "hold") return cue.at;
  if (cue.kind === "play") return cue.from;
  if (cue.kind === "tour") return cue.times[cue.times.length - 1] ?? 0;
  return 0;
}

const MODE: Record<VideoCue["kind"], (rate: number) => string | null> = {
  hold: () => null,
  play: (rate) => (rate < 1 ? "Slowed to half speed" : null),
  tour: () => "Saving frames",
  replay: () => "Replay",
};

/**
 * The incident camera. Plays a recorded clip where the story has one, and the
 * drawn scene where it does not, and says which of the two it is.
 *
 * The director is the clock. Each beat hands this component a cue, and the
 * video is slaved to it: it never decides for itself when something happens.
 */
export function Feed({ scenario, state, video, playing, speed, spotlight }: Props) {
  const elements = useRef(new Map<string, HTMLVideoElement>());
  const clock = useRef<HTMLSpanElement>(null);
  const flash = useRef<HTMLSpanElement>(null);
  const tour = useRef({ id: "", next: 0 });
  const cue = useRef(video.cue);
  cue.current = video.cue;

  const clip = scenario.footage;
  const clipId = clip?.id;
  const cueId = `${scenario.id}:${video.key}`;

  const showTime = (time: number) => {
    if (clock.current) clock.current.textContent = timecode(time);
  };

  // A new cue: put the recording where the cue begins.
  useEffect(() => {
    for (const [id, element] of elements.current) if (id !== clipId) element.pause();
    const element = clipId ? elements.current.get(clipId) : undefined;
    if (!element) return;
    const start = restOf(cue.current);
    seek(element, start);
    showTime(start);
  }, [clipId, cueId]);

  // Then let it run for as long as the director is running.
  useEffect(() => {
    const element = clipId ? elements.current.get(clipId) : undefined;
    if (!element) return undefined;
    const current = cue.current;
    let frame = 0;
    const timers: number[] = [];
    const rate = (wanted = 1) => Math.min(16, Math.max(0.1, wanted * speed));

    if (!playing || current.kind === "hold") {
      element.pause();
      return undefined;
    }

    if (current.kind === "tour") {
      // Stops already made stay made if the presenter pauses half-way through.
      const from = tour.current.id === cueId ? tour.current.next : 0;
      tour.current = { id: cueId, next: from };
      element.pause();
      current.times.slice(from).forEach((time, index) => {
        timers.push(
          window.setTimeout(() => {
            seek(element, time);
            showTime(time);
            tour.current.next = from + index + 1;
            if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
              flash.current?.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 520, easing: "ease-out" });
            }
          }, (index * GATHER_STAGGER * 1000) / speed),
        );
      });
    } else {
      const end = current.kind === "play" ? current.to : Number.POSITIVE_INFINITY;
      element.loop = current.kind === "replay";
      element.playbackRate = rate(current.rate);
      const follow = () => {
        if (element.currentTime >= end) {
          element.pause();
          seek(element, end);
          showTime(end);
          return;
        }
        showTime(element.currentTime);
        frame = requestAnimationFrame(follow);
      };
      if (element.currentTime < end) {
        void element.play().catch(() => undefined);
        frame = requestAnimationFrame(follow);
      }
    }

    return () => {
      cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
      element.pause();
      element.loop = false;
    };
  }, [clipId, cueId, playing, speed]);

  const requested = state.agent === "request";
  const flagged = clip ? state.detected : state.detected && state.pose !== "ambient";
  const mode = clip ? MODE[video.cue.kind]("rate" in video.cue ? (video.cue.rate ?? 1) : 1) : null;
  const drawn = pictureRect(DRAWN_ASPECT);

  return (
    <div
      className="feed feed--main"
      data-flagged={flagged}
      data-product={scenario.product}
      data-requested={requested}
      data-source={clip ? "recorded" : "illustrated"}
      data-clip={clipId}
      data-cue={video.cue.kind}
      style={{ left: FEED.left, top: FEED.top, height: FEED.height, width: spotlight ? FEED_SPOTLIGHT : FEED.width }}
      data-spotlight={spotlight}
    >
      <header className="feed__head" style={{ height: FEED_HEAD }}>
        <span className="feed__source">{clip ? "Recorded CCTV" : "Illustration"}</span>
        <span className="feed__name">
          {scenario.camera} · {scenario.place}
        </span>
        {clip ? (
          <span className="feed__clock" ref={clock}>
            {timecode(restOf(video.cue))}
          </span>
        ) : null}
      </header>

      <div className="feed__picture">
        {clip ? <img key={clip.id} className="feed__backdrop" src={clip.poster} alt="" /> : null}
        {clips.map((item) => (
          <video
            key={item.id}
            ref={(element) => {
              if (element) elements.current.set(item.id, element);
              else elements.current.delete(item.id);
            }}
            className="feed__video"
            data-active={item.id === clipId}
            src={item.src}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            tabIndex={-1}
            aria-hidden={item.id !== clipId}
            aria-label={`Recorded clip from ${scenario.camera}, ${scenario.place}`}
          />
        ))}
        {clip ? null : (
          <div className="feed__drawn" style={{ height: drawn.height }}>
            <Scene
              kind={scenario.scene}
              pose={state.pose}
              detection={state.detected ? { label: scenario.detectionLabel, product: scenario.product } : null}
            />
          </div>
        )}
        <span className="feed__flash" ref={flash} />
        {mode ? <span className="feed__mode">{mode}</span> : null}
        {state.detected && scenario.detection.source === "simulated" ? (
          <span className="feed__note">Simulated alarm · no detector output in this clip</span>
        ) : null}
        {requested ? <span className="feed__request">Agent asked for one more moment</span> : null}
      </div>
    </div>
  );
}
