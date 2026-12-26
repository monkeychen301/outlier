import { DEFAULT_LOOK, EMPTY_STATE, type GameState } from "./types";

/**
 * Upgrades saved state from older prototype versions. v1 had five equal
 * prompts and no progression: its hunts are kept as history, and their
 * answers are turned into journal discoveries.
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- untyped data from older saves */
const OLD_TIERS: Record<string, string> = { common: "camouflaged", unusual: "spotted", rare: "colorShift", exceptional: "standout" };

/** Saves made before the six Ollie tiers used the old five tier names. */
function renameTiers(hunts: Record<string, any>) {
  for (const h of Object.values<any>(hunts ?? {})) {
    for (const p of h?.result?.prompts ?? []) {
      if (p?.score?.tier && OLD_TIERS[p.score.tier]) p.score.tier = OLD_TIERS[p.score.tier];
      if (p?.score && p.score.oneOfAFind === undefined) p.score.oneOfAFind = false;
    }
  }
  return hunts;
}

export function migrate(raw: any): GameState {
  if (!raw || typeof raw !== "object") return EMPTY_STATE;
  if (raw.version === 2) {
    return { ...EMPTY_STATE, ...raw, hunts: renameTiers(raw.hunts ?? {}), profile: raw.profile ? { ...raw.profile, ollie: { ...DEFAULT_LOOK, ...raw.profile.ollie } } : null };
  }

  const state: GameState = { ...EMPTY_STATE, profile: null, hunts: {}, discover: raw.discover ?? EMPTY_STATE.discover, demoDayOffset: raw.demoDayOffset ?? 0 };
  if (raw.profile) state.profile = { ...raw.profile, ollie: DEFAULT_LOOK };
  for (const [id, h] of Object.entries<any>(raw.hunts ?? {})) {
    const result = h.result ? { ...h.result, main: h.result.prompts?.[0]?.score?.score ?? 0 } : undefined;
    state.hunts[id] = { huntId: id, promptIds: h.promptIds, answers: h.answers, startedAt: h.startedAt, completedAt: h.completedAt, result, revealed: h.revealed };
    for (const a of Object.values<any>(h.answers ?? {})) {
      if (a.status !== "submitted" || !a.analysis || a.analysis.verdict === "invalid") continue;
      state.discoveries.push({
        id: `hunt:${id}:${a.promptId}`, at: a.submittedAt, source: "hunt", huntId: id, promptId: a.promptId, photoId: a.photoId, dhash: a.dhash,
        subject: a.analysis.subject, category: a.analysis.category, categoryKey: a.analysis.categoryKey, tags: a.analysis.tags ?? [],
      });
    }
  }
  renameTiers(state.hunts);
  return state;
}
/* eslint-enable @typescript-eslint/no-explicit-any */
