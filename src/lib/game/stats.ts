import type { GameState, HuntRecord } from "../store/types";
import { addDays } from "../time";

export function completedHunts(state: GameState): HuntRecord[] {
  return Object.values(state.hunts)
    .filter((h) => h.completedAt)
    .sort((a, b) => b.huntId.localeCompare(a.huntId));
}

/** Consecutive hunts completed, counting back from today (or yesterday if today isn't done yet). */
export function streak(state: GameState, todayId: string): number {
  const done = new Set(completedHunts(state).map((h) => h.huntId));
  let day = done.has(todayId) ? todayId : addDays(todayId, -1);
  let n = 0;
  while (done.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

export function bestStreak(state: GameState): number {
  const days = completedHunts(state).map((h) => h.huntId).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of days) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export function personalStats(state: GameState) {
  const scored = completedHunts(state).filter((h) => h.result);
  const totals = scored.map((h) => h.result!.total);
  const answers = scored.flatMap((h) => h.result!.prompts);
  return {
    huntsPlayed: completedHunts(state).length,
    bestScore: totals.length ? Math.max(...totals) : null,
    averageScore: totals.length ? Math.round(totals.reduce((a, b) => a + b, 0) / totals.length) : null,
    bestRank: scored.length ? Math.min(...scored.map((h) => h.result!.rank)) : null,
    validAnswers: answers.filter((a) => a.score.score > 0).length,
    outliers: answers.filter((a) => a.score.tier === "outlier").length,
    exceptional: answers.filter((a) => a.score.tier === "exceptional").length,
    perfectHunts: scored.filter((h) => h.result!.prompts.every((p) => p.score.score > 0)).length,
  };
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  earned: boolean;
}

export function badges(state: GameState, todayId: string): Badge[] {
  const s = personalStats(state);
  return [
    { id: "first-hunt", name: "First Light", description: "Finish your first hunt.", earned: s.huntsPlayed >= 1 },
    { id: "full-five", name: "Full Five", description: "Get all five answers accepted in one hunt.", earned: s.perfectHunts >= 1 },
    { id: "outlier", name: "True Outlier", description: "Find an answer rated Outlier.", earned: s.outliers >= 1 },
    { id: "exceptional", name: "Sharp Eye", description: "Find an Exceptional answer.", earned: s.exceptional >= 1 },
    { id: "streak-3", name: "Three-Peat", description: "Play three days in a row.", earned: bestStreak(state) >= 3 || streak(state, todayId) >= 3 },
    { id: "score-400", name: "Four Hundred Club", description: "Score 400 or more in a hunt.", earned: (s.bestScore ?? 0) >= 400 },
    { id: "top-10", name: "Top Ten", description: "Finish in the global top 10.", earned: (s.bestRank ?? Infinity) <= 10 },
  ];
}
