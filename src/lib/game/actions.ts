"use client";
import { computeHuntResult } from "../demo/results";
import { promptsForHunt } from "../prompts/schedule";
import { clearAllLocalData, getState, setState } from "../store/local";
import { clearPhotos, deletePhoto } from "../store/photos";
import type { Answer, HuntRecord, Profile } from "../store/types";
import { DEFAULT_SETTINGS } from "../store/types";
import { setDemoDayOffset } from "../time";

export function createProfile(p: Pick<Profile, "username" | "country" | "university">) {
  setState((s) => ({
    ...s,
    profile: {
      ...p,
      hue: Math.floor(Math.random() * 360),
      createdAt: Date.now(),
      settings: DEFAULT_SETTINGS,
    },
  }));
}

export function updateProfile(patch: Partial<Profile>) {
  setState((s) => (s.profile ? { ...s, profile: { ...s.profile, ...patch } } : s));
}

export function ensureHunt(huntId: string): HuntRecord {
  const existing = getState().hunts[huntId];
  if (existing) return existing;
  const record: HuntRecord = {
    huntId,
    promptIds: promptsForHunt(huntId).map((p) => p.id),
    answers: {},
    index: 0,
    startedAt: Date.now(),
  };
  setState((s) => ({ ...s, hunts: { ...s.hunts, [huntId]: record } }));
  return record;
}

function patchHunt(huntId: string, fn: (h: HuntRecord) => HuntRecord) {
  setState((s) => {
    const h = s.hunts[huntId];
    return h ? { ...s, hunts: { ...s.hunts, [huntId]: fn(h) } } : s;
  });
}

/** One final answer per prompt: an existing answer is never overwritten. */
export function recordAnswer(huntId: string, answer: Answer) {
  patchHunt(huntId, (h) => {
    if (h.completedAt || h.answers[answer.promptId]) return h;
    const answers = { ...h.answers, [answer.promptId]: answer };
    const nextIndex = h.promptIds.findIndex((id) => !answers[id]);
    return { ...h, answers, index: nextIndex === -1 ? h.promptIds.length : nextIndex };
  });
}

export function goToPrompt(huntId: string, index: number) {
  patchHunt(huntId, (h) => ({ ...h, index }));
}

export function completeHunt(huntId: string) {
  patchHunt(huntId, (h) => (h.completedAt ? h : { ...h, completedAt: Date.now() }));
}

/**
 * DEMO: real results are computed server-side after the hunt closes. In
 * Phase 1 the player can reveal early against the simulated crowd.
 */
export function scoreHunt(huntId: string) {
  patchHunt(huntId, (h) => (h.result ? h : { ...h, result: computeHuntResult(h) }));
}

export function markRevealed(huntId: string) {
  patchHunt(huntId, (h) => ({ ...h, revealed: true }));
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

export async function deletePhotoFromJournal(huntId: string, promptId: string) {
  const id = getState().hunts[huntId]?.answers[promptId]?.photoId;
  if (!id) return;
  await deletePhoto(id);
  patchHunt(huntId, (h) => ({ ...h, answers: { ...h.answers, [promptId]: { ...h.answers[promptId], photoId: undefined } } }));
}

/** Account & data deletion. In Phase 1 all data is on this device. */
export async function deleteEverything() {
  await clearPhotos().catch(() => undefined);
  clearAllLocalData();
  setDemoDayOffset(0);
}
