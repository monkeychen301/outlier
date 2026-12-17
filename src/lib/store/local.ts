/**
 * Phase 1 persistence: everything lives on this device (localStorage for
 * state, IndexedDB for photos). Phase 2 swaps this for Supabase.
 */
import { EMPTY_STATE, type GameState } from "./types";
import { migrate } from "./migrate";
import { setDemoDayOffset } from "../time";

const KEY = "outlier:state:v1";
type Listener = () => void;

let state: GameState = EMPTY_STATE;
let loaded = false;
const listeners = new Set<Listener>();

export function loadState(): GameState {
  if (loaded || typeof window === "undefined") return state;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = migrate(JSON.parse(raw));
  } catch {
    state = EMPTY_STATE;
  }
  setDemoDayOffset(state.demoDayOffset);
  return state;
}

export function getState(): GameState {
  return loaded ? state : loadState();
}

export function setState(update: (s: GameState) => GameState) {
  state = update(getState());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked (private mode). The session still works in memory.
  }
  listeners.forEach((l) => l());
}

export function subscribe(listener: Listener) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      loadState();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function clearAllLocalData() {
  window.localStorage.removeItem(KEY);
  state = EMPTY_STATE;
  listeners.forEach((l) => l());
}
