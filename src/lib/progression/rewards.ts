/**
 * The reward ledger. Everything here is pure: given the same state it always
 * derives the same XP events and unlocks, and every XP event has a unique id,
 * so replaying an event (double tap, retry, sync) never pays out twice.
 * Phase 4 moves the same logic server-side with a unique (user_id, event_id) key.
 */
import { collectionProgress, COLLECTIONS } from "./collections";
import { COSMETICS, type Cosmetic, type Unlock } from "./cosmetics";
import { levelForXp, XP } from "./levels";
import { allQuestProgress, QUESTS_BY_ID } from "./quests";
import type { GameState, XpEvent } from "../store/types";
import { huntIdFor } from "../time";

export function totalXp(state: GameState): number {
  return state.xp.reduce((s, e) => s + e.amount, 0);
}

export function playerLevel(state: GameState): number {
  return levelForXp(totalXp(state));
}

export function award(state: GameState, id: string, amount: number, reason: string, at = Date.now()): GameState {
  if (amount <= 0 || state.xp.some((e) => e.id === id)) return state;
  return { ...state, xp: [...state.xp, { id, amount, reason, at }] };
}

/** XP that follows from discoveries: new answer categories, journal slots, completed collections. */
export function syncDerivedXp(state: GameState, at = Date.now()): GameState {
  let next = state;
  const seen = new Set<string>();
  for (const d of [...state.discoveries].sort((a, b) => a.at - b.at)) {
    if (seen.has(d.categoryKey)) continue;
    seen.add(d.categoryKey);
    next = award(next, `newcat:${d.categoryKey}`, XP.newCategory, `New discovery: ${d.category}`, at);
  }
  for (const p of collectionProgress(state.discoveries)) {
    for (const s of p.slots) {
      if (s.discovery) next = award(next, `slot:${p.collection.id}:${s.slot.id}`, XP.journalSlot, `${p.collection.name}: ${s.slot.label}`, at);
    }
    if (p.complete) next = award(next, `collection:${p.collection.id}`, p.collection.xp, `Completed ${p.collection.name}`, at);
  }
  return next;
}

/** How many exploration photos have earned photo XP on this hunt day. */
export function explorePhotoXpToday(state: GameState, now: number): number {
  const day = huntIdFor(now);
  return state.xp.filter((e) => e.id.startsWith(`explore:${day}:`)).length;
}

export function goldenCount(state: GameState): number {
  return Object.values(state.hunts)
    .flatMap((h) => h.result?.prompts ?? [])
    .filter((p) => p.score.tier === "exceptional" || p.score.tier === "outlier").length;
}

export interface UnlockContext {
  level: number;
  claimedQuests: Set<string>;
  completedCollections: Set<string>;
  golden: number;
}

export function unlockContext(state: GameState): UnlockContext {
  return {
    level: playerLevel(state),
    claimedQuests: new Set(Object.entries(state.quests).filter(([, q]) => q.claimedAt).map(([id]) => id)),
    completedCollections: new Set(collectionProgress(state.discoveries).filter((c) => c.complete).map((c) => c.collection.id)),
    golden: goldenCount(state),
  };
}

export function isUnlocked(unlock: Unlock, ctx: UnlockContext): boolean {
  switch (unlock.type) {
    case "default":
      return true;
    case "level":
      return ctx.level >= unlock.level;
    case "quest":
      return ctx.claimedQuests.has(unlock.id);
    case "collection":
      return ctx.completedCollections.has(unlock.id);
    case "achievement":
      return ctx.golden >= 3;
  }
}

export function unlockedItems(state: GameState): Set<string> {
  const ctx = unlockContext(state);
  return new Set(COSMETICS.filter((c) => isUnlocked(c.unlock, ctx)).map((c) => c.id));
}

export function unlockLabel(unlock: Unlock): string {
  switch (unlock.type) {
    case "default":
      return "Starter item";
    case "level":
      return `Reach level ${unlock.level}`;
    case "quest":
      return `SideQuest: ${QUESTS_BY_ID[unlock.id]?.title ?? unlock.id}`;
    case "collection":
      return `Journal: complete ${COLLECTIONS.find((c) => c.id === unlock.id)?.name ?? unlock.id}`;
    case "achievement":
      return unlock.label;
  }
}

/** Progress toward a locked item, 0–1, for "upcoming rewards". */
export function unlockProgress(item: Cosmetic, state: GameState): number {
  const u = item.unlock;
  if (u.type === "level") return Math.min(1, totalXp(state) / (50 * u.level * (u.level - 1)));
  if (u.type === "quest") {
    const p = allQuestProgress(state.quests, state.discoveries).find((q) => q.quest.id === u.id);
    return p ? p.found / p.slots.length : 0;
  }
  if (u.type === "collection") {
    const p = collectionProgress(state.discoveries).find((c) => c.collection.id === u.id);
    return p ? p.found / p.slots.length : 0;
  }
  if (u.type === "achievement") return Math.min(1, goldenCount(state) / 3);
  return 1;
}

export interface RewardSummary {
  xp: XpEvent[];
  xpGained: number;
  levelBefore: number;
  levelAfter: number;
  unlocked: Cosmetic[];
  questSlots: Array<{ questTitle: string; label: string }>;
  journalSlots: Array<{ collection: string; label: string }>;
}

/** What changed between two states, for celebration screens. */
export function diffRewards(before: GameState, after: GameState): RewardSummary {
  const had = new Set(before.xp.map((e) => e.id));
  const xp = after.xp.filter((e) => !had.has(e.id));
  const unlockedBefore = unlockedItems(before);
  const unlocked = COSMETICS.filter((c) => !unlockedBefore.has(c.id) && unlockedItems(after).has(c.id));
  const qb = allQuestProgress(before.quests, before.discoveries);
  const qa = allQuestProgress(after.quests, after.discoveries);
  const questSlots = qa.flatMap((q, i) =>
    q.slots.filter((s, k) => s.discovery && !qb[i].slots[k].discovery && q.status !== "available").map((s) => ({ questTitle: q.quest.title, label: s.slot.label })),
  );
  const journalSlots = xp.filter((e) => e.id.startsWith("slot:")).map((e) => {
    const [collection, label] = e.reason.split(": ");
    return { collection, label };
  });
  return {
    xp, xpGained: xp.reduce((s, e) => s + e.amount, 0),
    levelBefore: playerLevel(before), levelAfter: playerLevel(after), unlocked, questSlots, journalSlots,
  };
}
