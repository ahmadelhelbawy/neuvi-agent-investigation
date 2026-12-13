import { useCallback, useEffect, useMemo, useState } from "react";
import { CapabilitiesPage } from "./capabilities/CapabilitiesPage";
import { scenarios } from "./story/scenarios";
import { useDirector } from "./story/useDirector";
import { Stage } from "./stage/Stage";

/**
 * Optional deep link for reviewing a single moment or speeding up tests:
 *   ?story=2&beat=6          open paused on that beat
 *   ?story=2&beat=6&play=1   start playing from there
 *   ?speed=10                play faster (tests only)
 */
function readOptions() {
  const params = new URLSearchParams(window.location.search);
  const speed = Number(params.get("speed")) || 1;
  if (!params.has("story")) return { speed };
  const story = Math.min(Math.max(Number(params.get("story")) || 1, 1), scenarios.length) - 1;
  const beats = scenarios[story]?.beats.length ?? 1;
  const beat = Math.min(Math.max(Number(params.get("beat")) || 1, 1), beats) - 1;
  return { speed, startAt: { story, beat, paused: params.get("play") !== "1" } };
}

function useHashView() {
  const read = () => (window.location.hash === "#capabilities" ? "capabilities" : "simulation");
  const [view, setView] = useState(read);
  useEffect(() => {
    const onHash = () => setView(read());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return view;
}

export function App() {
  const options = useMemo(readOptions, []);
  const director = useDirector(options);
  const view = useHashView();
  const { status, toggle } = director;

  const openCapabilities = useCallback(() => {
    if (status === "playing") toggle();
    window.location.hash = "capabilities";
  }, [status, toggle]);

  if (view === "capabilities") {
    return <CapabilitiesPage />;
  }
  return <Stage director={director} onOpenCapabilities={openCapabilities} />;
}
