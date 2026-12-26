import { CAMPUS_PROMPTS, PROMPTS } from "./data";
import { campusById, onBreak } from "../../config/campuses";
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
 * Automatic schedule, identical for every player in the same community:
 *  - index 0: the main prompt, from the "everyday" pool (doable on a walk to class)
 *  - index 1–3: bonus prompts (two objective, one creative), never the main one
 * Each pool is used completely before any prompt repeats. In production an
 * admin-curated `daily_hunts` row overrides this.
 *
 * Campus players (see src/config/campuses.ts) alternate: campus main prompt on
 * even days, general main prompt on odd days, and always get at least one
 * prompt they can do from home. During campus breaks they get the general hunt.
 */
export function promptsForHunt(huntId: string, campusId?: string | null): Prompt[] {
  const day = dayIndexOf(huntId);
  const main = pickFromCycle(PROMPTS.filter((p) => p.everyday), 1, day, "main")[0];
  const rest = PROMPTS.filter((p) => p.id !== main.id && !p.everyday);
  const objective = pickFromCycle(rest.filter((p) => p.kind === "objective"), 2, day, "bonus-objective");
  const creative = pickFromCycle(rest.filter((p) => p.kind === "creative"), 1, day, "bonus-creative");
  const general = [main, objective[0], creative[0], objective[1]];

  const campus = campusById(campusId);
  const pack = campus ? CAMPUS_PROMPTS[campus.id] : undefined;
  if (!campus || !pack?.length || onBreak(campus, huntId)) return general;

  const half = Math.floor(day / 2);
  const campusBonus = pickFromCycle(pack.filter((p) => !p.everyday), 1, day, `${campus.id}:bonus`)[0];
  if (day % 2 === 0) {
    const campusMain = pickFromCycle(pack.filter((p) => p.everyday), 1, half, `${campus.id}:main`)[0];
    // The general main prompt stays on as a bonus anyone can do from home.
    return [campusMain, main, campusBonus ?? objective[0], creative[0]];
  }
  return [main, campusBonus ?? objective[1], objective[0], creative[0]];
}

export function mainPromptId(promptIds: string[]): string {
  return promptIds[0];
}
