/**
 * Outlier rarity scoring. Pure functions, no I/O: the same module runs in the
 * browser for the Phase 1 demo and on the server for official scores.
 * See docs/SCORING.md for the reasoning behind every constant.
 */

export type RarityTier = "common" | "unusual" | "rare" | "exceptional" | "outlier";

export interface ScoringConfig {
  maxScore: number;
  /** Every valid answer earns at least this much. Showing up counts. */
  minValidScore: number;
  /** Pseudo-submissions added to every category (Bayesian smoothing). */
  priorStrength: number;
  /** Frequency we assume for an answer before seeing data. */
  priorFrequency: number;
  /** Answers at or below this frequency earn the full maxScore. */
  fullScoreFrequency: number;
  /** Provisional (uncertain) answers are capped here until reviewed. */
  uncertainCap: number;
  /** The Outlier tier needs at least this many valid submissions on the prompt. */
  outlierMinSample: number;
  /** …and a raw frequency at or below this. */
  outlierMaxFrequency: number;
  tierThresholds: { exceptional: number; rare: number; unusual: number };
}

export const DEFAULT_SCORING: ScoringConfig = {
  maxScore: 100,
  minValidScore: 10,
  priorStrength: 25,
  priorFrequency: 0.1,
  fullScoreFrequency: 0.002,
  uncertainCap: 50,
  outlierMinSample: 500,
  outlierMaxFrequency: 0.002,
  tierThresholds: { exceptional: 0.01, rare: 0.04, unusual: 0.12 },
};

export interface AnswerInput {
  verdict: "valid" | "invalid" | "uncertain" | "skipped";
  /** Distinct players who gave this answer category (including this player). */
  categoryCount: number;
  /** Distinct players with a valid answer for this prompt. */
  totalValid: number;
}

export interface AnswerScore {
  score: number;
  tier: RarityTier | null;
  /** Raw share of valid answers in this category, 0–1. */
  frequency: number;
  /** Smoothed share used for scoring, 0–1. */
  smoothedFrequency: number;
  provisional: boolean;
}

export function smoothedFrequency(count: number, total: number, cfg = DEFAULT_SCORING): number {
  const c = Math.max(0, count);
  const n = Math.max(c, total);
  return (c + cfg.priorStrength * cfg.priorFrequency) / (n + cfg.priorStrength);
}

/** Rarity on a 0–1 scale using log frequency, so 1% vs 2% matters as much as 20% vs 40%. */
export function rarityFraction(freq: number, cfg = DEFAULT_SCORING): number {
  const f = Math.min(1, Math.max(freq, 1e-9));
  const r = Math.log(1 / f) / Math.log(1 / cfg.fullScoreFrequency);
  return Math.min(1, Math.max(0, r));
}

/** Round half up, once, at the very end. */
export function roundScore(x: number): number {
  return Math.floor(x + 0.5);
}

export function tierFor(rawFreq: number, smoothed: number, totalValid: number, cfg = DEFAULT_SCORING): RarityTier {
  if (totalValid >= cfg.outlierMinSample && rawFreq <= cfg.outlierMaxFrequency) return "outlier";
  const t = cfg.tierThresholds;
  if (smoothed <= t.exceptional) return "exceptional";
  if (smoothed <= t.rare) return "rare";
  if (smoothed <= t.unusual) return "unusual";
  return "common";
}

export function scoreAnswer(input: AnswerInput, cfg = DEFAULT_SCORING): AnswerScore {
  if (input.verdict === "invalid" || input.verdict === "skipped" || input.totalValid <= 0) {
    return { score: 0, tier: null, frequency: 0, smoothedFrequency: 0, provisional: false };
  }
  const count = Math.max(1, input.categoryCount);
  const total = Math.max(count, input.totalValid);
  const frequency = count / total;
  const smoothed = smoothedFrequency(count, total, cfg);
  const raw = cfg.minValidScore + (cfg.maxScore - cfg.minValidScore) * rarityFraction(smoothed, cfg);
  const provisional = input.verdict === "uncertain";
  const score = roundScore(provisional ? Math.min(raw, cfg.uncertainCap) : raw);
  return { score, tier: tierFor(frequency, smoothed, total, cfg), frequency, smoothedFrequency: smoothed, provisional };
}

/** Standard competition ranking: ties share a rank (1, 2, 2, 4). Input order is preserved. */
export function competitionRanks(scores: number[]): number[] {
  const sorted = [...scores].sort((a, b) => b - a);
  const firstIndex = new Map<number, number>();
  sorted.forEach((s, i) => {
    if (!firstIndex.has(s)) firstIndex.set(s, i + 1);
  });
  return scores.map((s) => firstIndex.get(s)!);
}

/** Share of other players with a strictly lower total, 0–100, ties counted as half. */
export function percentileBeaten(score: number, others: number[]): number {
  if (others.length === 0) return 100;
  let below = 0;
  let equal = 0;
  for (const o of others) {
    if (o < score) below++;
    else if (o === score) equal++;
  }
  return ((below + equal / 2) / others.length) * 100;
}

export const TIER_META: Record<RarityTier, { label: string; color: string; blurb: string }> = {
  common: { label: "Common", color: "#9AA0AA", blurb: "Lots of players found this." },
  unusual: { label: "Unusual", color: "#5EC8FF", blurb: "Off the beaten path." },
  rare: { label: "Rare", color: "#B49BFF", blurb: "Few players spotted this." },
  exceptional: { label: "Exceptional", color: "#FFB547", blurb: "Almost nobody found this." },
  outlier: { label: "Outlier", color: "#C6FF3D", blurb: "Found by a tiny fraction of players." },
};
