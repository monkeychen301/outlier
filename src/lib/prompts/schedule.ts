import { PROMPTS } from "./data";
import type { Prompt } from "./types";
import { seededRandom, shuffle } from "../random";
import { DAY_MS, huntStart, LAUNCH_HUNT_ID } from "../time";

export const PROMPTS_PER_HUNT = 5;
/** Each hunt: 3 objective prompts and 2 creative prompts, interleaved. */
const LAYOUT: Array<Prompt["kind"]> = ["objective", "objective", "creative", "objective", "creative"];

const SCHEDULE_SALT = "outlier-schedule-v1";

function pickFromCycle(list: Prompt[], perDay: number, dayIndex: number, salt: string): Prompt[] {
  const picks: Prompt[] = [];
  for (let k = 0; k < perDay; k++) {
    const pos = dayIndex * perDay + k;
    const cycle = Math.floor(pos / list.length);
    const ordering = shuffle(list, seededRandom(`${SCHEDULE_SALT}:${salt}:${cycle}`));
    picks.push(ordering[pos % list.length]);
  }
  return picks;
}

/**
 * Automatic schedule: every prompt is used once before any prompt repeats
 * (per kind), and every player in the world gets the same five prompts.
 * In production an admin-curated `daily_hunts` row overrides this.
 */
export function promptsForHunt(huntId: string): Prompt[] {
  const dayIndex = Math.round((huntStart(huntId) - huntStart(LAUNCH_HUNT_ID)) / DAY_MS);
  const safeIndex = ((dayIndex % 100000) + 100000) % 100000;
  const objective = PROMPTS.filter((p) => p.kind === "objective");
  const creative = PROMPTS.filter((p) => p.kind === "creative");
  const o = pickFromCycle(objective, 3, safeIndex, "objective");
  const c = pickFromCycle(creative, 2, safeIndex, "creative");
  let oi = 0;
  let ci = 0;
  return LAYOUT.map((kind) => (kind === "objective" ? o[oi++] : c[ci++]));
}
