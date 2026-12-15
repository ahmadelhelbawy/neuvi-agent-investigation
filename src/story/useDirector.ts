import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { scenarios } from "./scenarios";
import { narrationFor, resolveCue, resolveState } from "./resolve";

export type DirectorStatus = "intro" | "playing" | "paused";

interface Position {
  story: number;
  beat: number;
  loop: number;
}

interface Options {
  /** Playback speed multiplier. Used by tests; presenters never need it. */
  speed?: number;
  /** Start somewhere other than the intro (deep link for review and tests). */
  startAt?: { story: number; beat: number; paused: boolean };
}

function advance(position: Position): Position {
  const scenario = scenarios[position.story];
  if (scenario && position.beat < scenario.beats.length - 1) {
    return { ...position, beat: position.beat + 1 };
  }
  const nextStory = (position.story + 1) % scenarios.length;
  return {
    story: nextStory,
    beat: 0,
    loop: nextStory === 0 ? position.loop + 1 : position.loop,
  };
}

/**
 * Runs the simulation: one click starts it, then it walks every beat of every
 * story and loops until paused. Each beat is a discrete, declarative state, so
 * pausing and resuming never leaves the stage half-way through anything.
 */
export function useDirector({ speed = 1, startAt }: Options = {}) {
  const [status, setStatus] = useState<DirectorStatus>(
    startAt ? (startAt.paused ? "paused" : "playing") : "intro",
  );
  const [position, setPosition] = useState<Position>({
    story: startAt?.story ?? 0,
    beat: startAt?.beat ?? 0,
    loop: 0,
  });

  // Time already spent on the current beat, kept across pause and resume.
  const elapsed = useRef(0);
  const startedAt = useRef(0);

  useEffect(() => {
    elapsed.current = 0;
  }, [position]);

  useEffect(() => {
    if (status !== "playing") return undefined;
    const beat = scenarios[position.story]?.beats[position.beat];
    if (!beat) return undefined;
    const remaining = Math.max(beat.hold / speed - elapsed.current, 0);
    startedAt.current = performance.now();
    const timer = window.setTimeout(() => setPosition(advance), remaining);
    return () => {
      window.clearTimeout(timer);
      elapsed.current += performance.now() - startedAt.current;
    };
  }, [status, position, speed]);

  const start = useCallback(() => {
    setPosition({ story: 0, beat: 0, loop: 0 });
    setStatus("playing");
  }, []);

  const toggle = useCallback(() => {
    setStatus((current) => {
      if (current === "intro") return "playing";
      return current === "playing" ? "paused" : "playing";
    });
  }, []);

  const stop = useCallback(() => {
    setStatus("intro");
    setPosition({ story: 0, beat: 0, loop: 0 });
  }, []);

  const nextBeat = useCallback(() => setPosition(advance), []);

  const nextStory = useCallback(() => {
    setPosition((current) => {
      const story = (current.story + 1) % scenarios.length;
      return { story, beat: 0, loop: story === 0 ? current.loop + 1 : current.loop };
    });
  }, []);

  return useMemo(() => {
    const scenario = scenarios[position.story] ?? scenarios[0]!;
    const beat = scenario.beats[position.beat] ?? scenario.beats[0]!;
    return {
      status,
      scenario,
      beat,
      storyIndex: position.story,
      beatIndex: position.beat,
      loop: position.loop,
      speed,
      state: resolveState(scenario, position.beat),
      video: resolveCue(scenario, position.beat),
      narration: narrationFor(scenario, beat, position.loop),
      start,
      toggle,
      stop,
      nextBeat,
      nextStory,
    };
  }, [status, position, speed, start, toggle, stop, nextBeat, nextStory]);
}

export type Director = ReturnType<typeof useDirector>;
