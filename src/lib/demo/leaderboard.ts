/**
 * Leaderboard assembly. The ranking logic is real; the rows other than the
 * player's own come from the DEMO population and are flagged `demo: true`.
 */
import type { GameState } from "../store/types";
import { competitionRanks } from "../scoring/rarity";
import { addDays } from "../time";
import { demoBonus, demoFriends, demoPlayers, demoScore, huntsSinceLaunch } from "./players";

export type Scope = "global" | "friends" | "university" | "country";
export type Period = "daily" | "weekly" | "alltime";

export interface BoardRow {
  id: string;
  /** Ollie look key: the player id for demo players, "me" for the player. */
  username: string;
  hue: number;
  country: string | null;
  university: string | null;
  score: number;
  /** Bonus-prompt points: breaks ties on the main score. */
  bonus: number;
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

  type Raw = Omit<BoardRow, "rank" | "change"> & { before: number; beforeBonus: number };
  const raws: Raw[] = [];
  for (const p of pool) {
    let score = 0;
    let before = 0;
    let bonus = 0;
    let beforeBonus = 0;
    let played = false;
    for (const h of hunts) {
      const s = demoScore(p, h);
      if (s === null) continue;
      const b = demoBonus(p, h);
      played = true;
      score += s;
      bonus += b;
      if (h !== today) { before += s; beforeBonus += b; }
    }
    if (!played) continue;
    raws.push({ id: p.id, username: p.username, hue: p.hue, country: p.country, university: p.university, score, bonus, before, beforeBonus, demo: true, me: false });
  }

  if (profile) {
    let score = 0;
    let before = 0;
    let bonus = 0;
    let beforeBonus = 0;
    let played = false;
    for (const h of hunts) {
      const r = state.hunts[h]?.result;
      if (!r) continue;
      played = true;
      score += r.main;
      bonus += r.total - r.main;
      if (h !== today) { before += r.main; beforeBonus += r.total - r.main; }
    }
    const inScope = scope === "global" || scope === "friends" || (scope === "country" && !!profile.country) || (scope === "university" && !!profile.university);
    if (played && inScope) {
      raws.push({ id: "me", username: profile.username, hue: profile.hue, country: profile.country, university: profile.university, score, bonus, before, beforeBonus, demo: false, me: true });
    }
  }

  // Main score first; bonus points only break ties. Exact ties still share a rank.
  const key = (main: number, bonus: number) => main * 1000 + bonus;
  const ranks = competitionRanks(raws.map((r) => key(r.score, r.bonus)));
  const prevRanks = period === "daily" ? null : competitionRanks(raws.map((r) => key(r.before, r.beforeBonus)));
  return raws
    .map((r, i) => ({
      id: r.id, username: r.username, hue: r.hue, country: r.country, university: r.university,
      score: r.score, bonus: r.bonus, demo: r.demo, me: r.me, rank: ranks[i],
      change: prevRanks && r.before > 0 ? prevRanks[i] - ranks[i] : null,
    }))
    .sort((a, b) => a.rank - b.rank || a.username.localeCompare(b.username));
}

export interface SchoolRow {
  school: string;
  rank: number;
  /** Average per-hunt main score of participating players. Size-neutral. */
  average: number;
  players: number;
  includesMe: boolean;
}

/**
 * School standings use the average score per hunt played, not the sum, so a
 * big school can't win just by having more students. Schools need at least
 * 5 participating players in the period to be ranked.
 */
export function buildSchoolBoard(state: GameState, today: string, period: Period): SchoolRow[] {
  const hunts = huntsFor(period, today);
  const bySchool = new Map<string, { sum: number; plays: number; players: Set<string> }>();
  const add = (school: string, id: string, score: number) => {
    const e = bySchool.get(school) ?? { sum: 0, plays: 0, players: new Set<string>() };
    e.sum += score;
    e.plays += 1;
    e.players.add(id);
    bySchool.set(school, e);
  };
  for (const p of demoPlayers()) {
    if (!p.university) continue;
    for (const h of hunts) {
      const s = demoScore(p, h);
      if (s !== null) add(p.university, p.id, s);
    }
  }
  const mine = state.profile?.university;
  if (mine) for (const h of hunts) { const r = state.hunts[h]?.result; if (r) add(mine, "me", r.main); }
  const rows = [...bySchool.entries()]
    .filter(([, e]) => e.players.size >= 5)
    .map(([school, e]) => ({ school, average: Math.round((e.sum / e.plays) * 10) / 10, players: e.players.size, includesMe: e.players.has("me") }));
  const ranks = competitionRanks(rows.map((r) => r.average));
  return rows.map((r, i) => ({ ...r, rank: ranks[i] })).sort((a, b) => a.rank - b.rank);
}
