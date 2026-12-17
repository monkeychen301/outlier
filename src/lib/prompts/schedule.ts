import { PROMPTS } from "./data";
import type { Prompt } from "./types";
import { seededRandom, shuffle } from "../random";
import { DAY_MS, huntStart, LAUNCH_HUNT_ID } from "../time";

/** One main competitive prompt plus optional bonus prompts each day. */
export const BONUS_PROMPTS = 3;
export const PROMPTS_PER_HUNT = 1 + BONUS_PROMPTS;

const SCHEDULE_SALT = "outlier-schedule-v2";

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

function dayIndexOf(huntId: string) {
  const dayIndex = Math.round((huntStart(huntId) - huntStart(LAUNCH_HUNT_ID)) / DAY_MS);
  return ((dayIndex % 100000) + 100000) % 100000;
}

/**
 * Automatic schedule, identical for every player in the world:
 *  - index 0: the main prompt, from the "everyday" pool (doable on a walk to class)
 *  - index 1–3: bonus prompts (two objective, one creative), never the main one
 * Each pool is used completely before any prompt repeats. In production an
 * admin-curated `daily_hunts` row overrides this.
 */
export function promptsForHunt(huntId: string): Prompt[] {
  const day = dayIndexOf(huntId);
  const main = pickFromCycle(PROMPTS.filter((p) => p.everyday), 1, day, "main")[0];
  const rest = PROMPTS.filter((p) => p.id !== main.id && !p.everyday);
  const objective = pickFromCycle(rest.filter((p) => p.kind === "objective"), 2, day, "bonus-objective");
  const creative = pickFromCycle(rest.filter((p) => p.kind === "creative"), 1, day, "bonus-creative");
  return [main, objective[0], creative[0], objective[1]];
}

export function mainPromptId(promptIds: string[]): string {
  return promptIds[0];
}
