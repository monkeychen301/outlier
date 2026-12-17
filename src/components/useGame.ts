"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { getState, subscribe } from "@/lib/store/local";
import { EMPTY_STATE } from "@/lib/store/types";
import { now } from "@/lib/time";

export function useGame() {
  return useSyncExternalStore(subscribe, getState, () => EMPTY_STATE);
}

/** Current time (demo-offset aware), ticking. Null until mounted so prerender stays static. */
export function useNow(intervalMs = 1000): number | null {
  const [t, setT] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setT(now());
    tick();
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return t;
}
