import { tierRank } from "../scoring/rarity";
import type { GameState, HuntRecord } from "../store/types";
import { addDays, DAY_MS, huntIdFor } from "../time";
import { collectionProgress } from "../progression/collections";
import { allQuestProgress } from "../progression/quests";
import { totalXp } from "../progression/rewards";

export function completedHunts(state: GameState): HuntRecord[] {
  return Object.values(state.hunts)
    .filter((h) => h.completedAt)
    .sort((a, b) => b.huntId.localeCompare(a.huntId));
}

/** Consecutive hunts played, counting back from today (or yesterday if today isn't done yet). */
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
  const mains = scored.map((h) => h.result!.main);
  const answers = scored.flatMap((h) => h.result!.prompts);
  return {
    huntsPlayed: completedHunts(state).length,
    bestScore: mains.length ? Math.max(...mains) : null,
    averageScore: mains.length ? Math.round(mains.reduce((a, b) => a + b, 0) / mains.length) : null,
    bestRank: scored.length ? Math.min(...scored.map((h) => h.result!.rank)) : null,
    validAnswers: answers.filter((a) => a.score.score > 0).length,
    /** Color Shift or rarer. */
    colorful: answers.filter((a) => tierRank(a.score.tier) >= tierRank("colorShift")).length,
    outliers: answers.filter((a) => a.score.tier === "outlier").length,
    standouts: answers.filter((a) => a.score.tier === "standout").length,
    oneOfAFinds: answers.filter((a) => a.score.oneOfAFind).length,
  };
}

/** Strava-style explorer statistics. Celebrates finds; no step counts or distance. */
export function explorerStats(state: GameState, nowTs: number) {
  const d = state.discoveries;
  const today = huntIdFor(nowTs);
  const days = new Set(d.map((x) => huntIdFor(x.at)));
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const perDay = last7.map((day) => ({ day, count: d.filter((x) => huntIdFor(x.at) === day).length }));
  return {
    totalDiscoveries: d.length,
    uniqueObjects: new Set(d.map((x) => x.categoryKey)).size,
    questsCompleted: allQuestProgress(state.quests, d).filter((q) => q.status === "claimed").length,
    collectionsCompleted: collectionProgress(d).filter((c) => c.complete).length,
    totalXp: totalXp(state),
    weekDiscoveries: d.filter((x) => nowTs - x.at < 7 * DAY_MS).length,
    monthDiscoveries: d.filter((x) => nowTs - x.at < 30 * DAY_MS).length,
    daysExplored: days.size,
    perDay,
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
    { id: "first-hunt", name: "First Light", description: "Play your first Daily Hunt.", earned: s.huntsPlayed >= 1 },
    { id: "first-quest", name: "Side Tracked", description: "Finish a SideQuest.", earned: Object.values(state.quests).some((q) => q.claimedAt) },
    { id: "outlier", name: "True Outlier", description: "Find an answer rated Outlier.", earned: s.outliers >= 1 },
    { id: "one-of-a-find", name: "One of a Find", description: "Be the only player with a valid answer, in a big crowd.", earned: s.oneOfAFinds >= 1 },
    { id: "standout", name: "Standout", description: "Make Ollie glow orange and gold.", earned: s.standouts + s.outliers >= 1 },
    { id: "streak-3", name: "Three-Peat", description: "Play three days in a row.", earned: bestStreak(state) >= 3 || streak(state, todayId) >= 3 },
    { id: "fifty", name: "Field Notes", description: "Make 50 discoveries.", earned: state.discoveries.length >= 50 },
    { id: "top-10", name: "Top Ten", description: "Finish in the global top 10.", earned: (s.bestRank ?? Infinity) <= 10 },
  ];
}
