/**
 * Leaderboard assembly. The ranking logic is real; the rows other than the
 * player's own come from the DEMO population and are flagged `demo: true`.
 */
import type { GameState } from "../store/types";
import { competitionRanks } from "../scoring/rarity";
import { addDays } from "../time";
import { demoFriends, demoPlayers, demoScore, huntsSinceLaunch } from "./players";

export type Scope = "global" | "friends" | "university" | "country";
export type Period = "daily" | "weekly" | "alltime";

export interface BoardRow {
  id: string;
  username: string;
  hue: number;
  country: string | null;
  university: string | null;
  score: number;
  rank: number;
  /** Positive = moved up since before today's hunt. Null when not meaningful. */
  change: number | null;
  demo: boolean;
  me: boolean;
}

function huntsFor(period: Period, today: string): string[] {
  if (period === "daily") return [today];
  if (period === "weekly") return Array.from({ length: 7 }, (_, i) => addDays(today, -i));
  return huntsSinceLaunch(today);
}

export function buildBoard(state: GameState, today: string, scope: Scope, period: Period): BoardRow[] {
  const profile = state.profile;
  const hunts = huntsFor(period, today);
  const friendIds = new Set(demoFriends().map((f) => f.id));
  const myCountry = profile?.country ?? "US";
  const myUni = profile?.university ?? "Boston College";

  const pool = demoPlayers().filter((p) =>
    scope === "friends" ? friendIds.has(p.id) : scope === "country" ? p.country === myCountry : scope === "university" ? p.university === myUni : true,
  );

  type Raw = Omit<BoardRow, "rank" | "change"> & { before: number };
  const raws: Raw[] = [];
  for (const p of pool) {
    let score = 0;
    let before = 0;
    let played = false;
    for (const h of hunts) {
      const s = demoScore(p, h);
      if (s === null) continue;
      played = true;
      score += s;
      if (h !== today) before += s;
    }
    if (!played) continue;
    raws.push({ id: p.id, username: p.username, hue: p.hue, country: p.country, university: p.university, score, before, demo: true, me: false });
  }

  if (profile) {
    let score = 0;
    let before = 0;
    let played = false;
    for (const h of hunts) {
      const r = state.hunts[h]?.result;
      if (!r) continue;
      played = true;
      score += r.total;
      if (h !== today) before += r.total;
    }
    const inScope = scope === "global" || scope === "friends" || (scope === "country" && !!profile.country) || (scope === "university" && !!profile.university);
    if (played && inScope) {
      raws.push({ id: "me", username: profile.username, hue: profile.hue, country: profile.country, university: profile.university, score, before, demo: false, me: true });
    }
  }

  const ranks = competitionRanks(raws.map((r) => r.score));
  const prevRanks = period === "daily" ? null : competitionRanks(raws.map((r) => r.before));
  return raws
    .map((r, i) => ({
      id: r.id, username: r.username, hue: r.hue, country: r.country, university: r.university,
      score: r.score, demo: r.demo, me: r.me, rank: ranks[i],
      change: prevRanks && r.before > 0 ? prevRanks[i] - ranks[i] : null,
    }))
    .sort((a, b) => a.rank - b.rank || a.username.localeCompare(b.username));
}
