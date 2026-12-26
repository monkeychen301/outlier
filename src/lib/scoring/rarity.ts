/**
 * Outlier rarity scoring. Pure functions, no I/O: the same module runs in the
 * browser for the Phase 1 demo and on the server for official scores.
 * See docs/SCORING.md for the reasoning behind every constant.
 */

/**
 * Rarity tiers, named for how much Ollie changes color when the result is revealed.
 * Ordered from most common to rarest.
 */
export type RarityTier = "camouflaged" | "spotted" | "colorShift" | "wildFind" | "standout" | "outlier";
export const TIER_ORDER: RarityTier[] = ["camouflaged", "spotted", "colorShift", "wildFind", "standout", "outlier"];

export function tierRank(t: RarityTier | null | undefined): number {
  return t ? TIER_ORDER.indexOf(t) : -1;
}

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
  /** Smoothed-frequency ceilings for each tier (Outlier has its own rule). */
  tierThresholds: { standout: number; wildFind: number; colorShift: number; spotted: number };
  /** "One of a Find": the only player with this answer, on a prompt with at least this many valid answers. */
  oneOfAFindMinSample: number;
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
  tierThresholds: { standout: 0.01, wildFind: 0.025, colorShift: 0.05, spotted: 0.12 },
  oneOfAFindMinSample: 200,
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
  /** Nobody else gave this answer, and enough players answered for that to mean something. */
  oneOfAFind: boolean;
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
  if (smoothed <= t.standout) return "standout";
  if (smoothed <= t.wildFind) return "wildFind";
  if (smoothed <= t.colorShift) return "colorShift";
  if (smoothed <= t.spotted) return "spotted";
  return "camouflaged";
}

export function scoreAnswer(input: AnswerInput, cfg = DEFAULT_SCORING): AnswerScore {
  if (input.verdict === "invalid" || input.verdict === "skipped" || input.totalValid <= 0) {
    return { score: 0, tier: null, frequency: 0, smoothedFrequency: 0, provisional: false, oneOfAFind: false };
  }
  const count = Math.max(1, input.categoryCount);
  const total = Math.max(count, input.totalValid);
  const frequency = count / total;
  const smoothed = smoothedFrequency(count, total, cfg);
  const raw = cfg.minValidScore + (cfg.maxScore - cfg.minValidScore) * rarityFraction(smoothed, cfg);
  const provisional = input.verdict === "uncertain";
  const score = roundScore(provisional ? Math.min(raw, cfg.uncertainCap) : raw);
  const oneOfAFind = !provisional && count === 1 && total >= cfg.oneOfAFindMinSample;
  return { score, tier: tierFor(frequency, smoothed, total, cfg), frequency, smoothedFrequency: smoothed, provisional, oneOfAFind };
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

export interface TierMeta {
  label: string;
  /** Solid badge color, readable with dark text. */
  color: string;
  /** Darker shade for text on cream. */
  text: string;
  blurb: string;
  /** What Ollie does at this tier. */
  ollie: string;
}

export const TIER_META: Record<RarityTier, TierMeta> = {
  camouflaged: { label: "Camouflaged", color: "#B9C4A8", text: "#56664A", blurb: "Lots of players found this too.", ollie: "Ollie blends right in." },
  spotted: { label: "Spotted", color: "#5BE36A", text: "#1D8A33", blurb: "A little off the beaten path.", ollie: "Ollie turns bright green." },
  colorShift: { label: "Color Shift", color: "#3FD0E8", text: "#0E7C9A", blurb: "Few players spotted this.", ollie: "Ollie shifts to blue and turquoise." },
  wildFind: { label: "Wild Find", color: "#D27BFF", text: "#8A2DBF", blurb: "Very few players found this.", ollie: "Ollie goes purple and pink." },
  standout: { label: "Standout", color: "#FFB020", text: "#B25E00", blurb: "Almost nobody found this.", ollie: "Ollie glows orange and gold." },
  outlier: { label: "Outlier", color: "#C6FF37", text: "#1F7A52", blurb: "Found by a tiny fraction of a big crowd.", ollie: "Ollie goes full rainbow." },
};

export const ONE_OF_A_FIND = {
  label: "One of a Find",
  blurb: "You were the only player with this answer.",
};
