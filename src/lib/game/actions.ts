"use client";
import { computeHuntResult } from "../demo/results";
import { promptsForHunt } from "../prompts/schedule";
import { award, diffRewards, explorePhotoXpToday, syncDerivedXp, type RewardSummary } from "../progression/rewards";
import { XP } from "../progression/levels";
import { TIER_META } from "../scoring/rarity";
import { campusFor } from "../../config/campuses";
import { QUESTS_BY_ID } from "../progression/quests";
import type { CosmeticSlot } from "../progression/cosmetics";
import { clearAllLocalData, getState, setState } from "../store/local";
import { clearPhotos, deletePhoto } from "../store/photos";
import type { Answer, Discovery, GameState, HuntRecord, OllieLook, Profile } from "../store/types";
import { DEFAULT_LOOK, DEFAULT_SETTINGS } from "../store/types";
import { huntIdFor, now, setDemoDayOffset } from "../time";

/** Applies an update and reports the rewards it produced. */
function withRewards(update: (s: GameState) => GameState): RewardSummary {
  const before = getState();
  setState((s) => syncDerivedXp(update(s)));
  return diffRewards(before, getState());
}

export function createProfile(p: Pick<Profile, "username" | "country" | "university">) {
  setState((s) => ({
    ...s,
    profile: { ...p, hue: Math.floor(Math.random() * 360), createdAt: Date.now(), settings: DEFAULT_SETTINGS, ollie: DEFAULT_LOOK },
  }));
}

export function updateProfile(patch: Partial<Profile>) {
  setState((s) => (s.profile ? { ...s, profile: { ...s.profile, ...patch } } : s));
}

export function equip(slot: CosmeticSlot, value: string) {
  setState((s) => (s.profile ? { ...s, profile: { ...s.profile, ollie: { ...s.profile.ollie, [slot]: value } as OllieLook } } : s));
}

export function markItemsSeen(ids: string[]) {
  setState((s) => ({ ...s, seenItems: [...new Set([...s.seenItems, ...ids])] }));
}

/** Today's prompts for this player's community (campus or general). */
export function huntPromptIds(huntId: string, university = getState().profile?.university): string[] {
  return promptsForHunt(huntId, campusFor(university)?.id).map((p) => p.id);
}

export function ensureHunt(huntId: string): HuntRecord {
  const existing = getState().hunts[huntId];
  const promptIds = huntPromptIds(huntId);
  // Keep a started hunt as is. An untouched one follows campus changes.
  if (existing && (Object.keys(existing.answers).length > 0 || existing.promptIds.join() === promptIds.join())) return existing;
  const record: HuntRecord = { huntId, promptIds, answers: {}, startedAt: Date.now() };
  setState((s) => ({ ...s, hunts: { ...s.hunts, [huntId]: record } }));
  return record;
}

/**
 * One final answer per prompt. A valid answer also becomes a journal
 * discovery and earns XP right away; rarity points come when the hunt closes.
 */
export function submitHuntAnswer(huntId: string, answer: Answer): RewardSummary {
  return withRewards((s) => {
    const h = s.hunts[huntId];
    if (!h || h.result || h.answers[answer.promptId]) return s;
    const isMain = h.promptIds[0] === answer.promptId;
    const hunt: HuntRecord = {
      ...h,
      answers: { ...h.answers, [answer.promptId]: answer },
      completedAt: h.completedAt ?? (isMain ? Date.now() : undefined),
    };
    let next: GameState = { ...s, hunts: { ...s.hunts, [huntId]: hunt } };
    const a = answer.analysis;
    if (answer.status === "submitted" && a && a.verdict !== "invalid") {
      const discovery: Discovery = {
        id: `hunt:${huntId}:${answer.promptId}`, at: answer.submittedAt, source: "hunt", huntId, promptId: answer.promptId,
        photoId: answer.photoId, dhash: answer.dhash, subject: a.subject, category: a.category, categoryKey: a.categoryKey, tags: a.tags,
      };
      next = { ...next, discoveries: [...next.discoveries.filter((d) => d.id !== discovery.id), discovery] };
      next = award(next, `hunt:${huntId}:${answer.promptId}`, isMain ? XP.mainValid : XP.bonusValid, isMain ? "Daily Hunt answer" : "Bonus prompt answer");
    }
    return next;
  });
}

/** A photo taken outside the hunt: for the journal and SideQuests. */
export function addExploreDiscovery(d: Omit<Discovery, "source">): RewardSummary {
  return withRewards((s) => {
    if (s.discoveries.some((x) => x.id === d.id)) return s;
    let next: GameState = { ...s, discoveries: [...s.discoveries, { ...d, source: "explore" }] };
    const t = now();
    if (explorePhotoXpToday(next, t) < XP.explorePhotosPerDay) {
      next = award(next, `explore:${huntIdFor(t)}:${d.id}`, XP.explorePhoto, "Exploration photo");
    }
    return next;
  });
}

export function startQuest(id: string) {
  setState((s) => (s.quests[id] || !QUESTS_BY_ID[id] ? s : { ...s, quests: { ...s.quests, [id]: { startedAt: Date.now() } } }));
}

export function abandonQuest(id: string) {
  setState((s) => {
    if (!s.quests[id] || s.quests[id].claimedAt) return s;
    const quests = { ...s.quests };
    delete quests[id];
    return { ...s, quests };
  });
}

export function claimQuest(id: string): RewardSummary {
  return withRewards((s) => {
    const q = s.quests[id];
    const quest = QUESTS_BY_ID[id];
    if (!q || q.claimedAt || !quest) return s;
    const next = { ...s, quests: { ...s.quests, [id]: { ...q, claimedAt: Date.now() } } };
    return award(next, `quest:${id}`, quest.xp, `SideQuest: ${quest.title}`);
  });
}

/**
 * DEMO: real results are computed server-side after the hunt closes. In the
 * prototype the player can reveal early against the simulated crowd, which
 * also closes the bonus prompts for that day.
 */
export function scoreHunt(huntId: string): RewardSummary {
  return withRewards((s) => {
    const h = s.hunts[huntId];
    if (!h || h.result || !h.completedAt) return s;
    const result = computeHuntResult(h);
    let next: GameState = { ...s, hunts: { ...s.hunts, [huntId]: { ...h, result } } };
    for (const p of result.prompts) {
      if (p.score.tier) next = award(next, `rarity:${huntId}:${p.promptId}`, XP.rarity[p.score.tier], `${TIER_META[p.score.tier].label} answer`);
      if (p.score.oneOfAFind) next = award(next, `one-of-a-find:${huntId}:${p.promptId}`, XP.oneOfAFind, "One of a Find");
    }
    return next;
  });
}

export function markRevealed(huntId: string) {
  setState((s) => (s.hunts[huntId] ? { ...s, hunts: { ...s.hunts, [huntId]: { ...s.hunts[huntId], revealed: true } } } : s));
}

export function toggleLike(id: string) {
  setState((s) => {
    const likes = s.discover.likes.includes(id) ? s.discover.likes.filter((x) => x !== id) : [...s.discover.likes, id];
    return { ...s, discover: { ...s.discover, likes } };
  });
}

export function reportItem(id: string) {
  setState((s) => ({ ...s, discover: { ...s.discover, reports: [...new Set([...s.discover.reports, id])] } }));
}

export function shiftDemoDay(delta: number) {
  setState((s) => {
    const demoDayOffset = Math.max(0, s.demoDayOffset + delta);
    setDemoDayOffset(demoDayOffset);
    return { ...s, demoDayOffset };
  });
}

/** Removes the photo file. The discovery (and anything it earned) stays in the journal as text. */
export async function deleteDiscoveryPhoto(discoveryId: string) {
  const d = getState().discoveries.find((x) => x.id === discoveryId);
  if (!d?.photoId) return;
  await deletePhoto(d.photoId);
  setState((s) => ({
    ...s,
    discoveries: s.discoveries.map((x) => (x.id === discoveryId ? { ...x, photoId: undefined } : x)),
    hunts: d.huntId && d.promptId && s.hunts[d.huntId]
      ? { ...s.hunts, [d.huntId]: { ...s.hunts[d.huntId], answers: { ...s.hunts[d.huntId].answers, [d.promptId]: { ...s.hunts[d.huntId].answers[d.promptId], photoId: undefined } } } }
      : s.hunts,
  }));
}

/** Account & data deletion. In the prototype all data is on this device. */
export async function deleteEverything() {
  await clearPhotos().catch(() => undefined);
  clearAllLocalData();
  setDemoDayOffset(0);
}
