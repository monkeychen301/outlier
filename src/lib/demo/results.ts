/**
 * Builds a hunt's results. The scoring math is the real algorithm; the crowd
 * it scores against is simulated (DEMO) until Phase 2 provides real counts.
 */
import { PROMPTS_BY_ID } from "../prompts/data";
import { scoreAnswer, percentileBeaten } from "../scoring/rarity";
import type { HuntRecord, HuntResult, PromptResult } from "../store/types";
import { countForAnswer } from "./crowd";
import { demoBonus, demoPlayers, demoScore } from "./players";

export function computeHuntResult(record: HuntRecord): HuntResult {
  const prompts: PromptResult[] = record.promptIds.map((promptId) => {
    const prompt = PROMPTS_BY_ID[promptId];
    const answer = record.answers[promptId];
    const analysis = answer?.analysis;
    if (!answer || answer.status === "skipped" || !analysis || analysis.verdict === "invalid") {
      const verdict = !answer || answer.status === "skipped" ? "skipped" : "invalid";
      return { promptId, category: analysis?.category ?? "", categoryCount: 0, totalValid: 0, score: scoreAnswer({ verdict, categoryCount: 0, totalValid: 0 }) };
    }
    const { count, totalValid } = countForAnswer(record.huntId, prompt, analysis.categoryKey);
    return {
      promptId,
      category: analysis.category,
      categoryCount: count,
      totalValid,
      score: scoreAnswer({ verdict: analysis.verdict, categoryCount: count, totalValid }),
    };
  });
  const total = prompts.reduce((s, p) => s + p.score.score, 0);
  const main = prompts[0]?.score.score ?? 0;
  // The daily leaderboard ranks the main prompt only.
  const bonus = total - main;
  const field = demoPlayers()
    .map((p) => { const s = demoScore(p, record.huntId); return s === null ? null : { s, b: demoBonus(p, record.huntId) }; })
    .filter((x): x is { s: number; b: number } => x !== null);
  const others = field.map((x) => x.s);
  // Bonus points break ties on the main score.
  const rank = 1 + field.filter((x) => x.s > main || (x.s === main && x.b > bonus)).length;
  return {
    main,
    total,
    prompts,
    rank,
    players: others.length + 1,
    percentile: percentileBeaten(main, others),
    computedAt: Date.now(),
  };
}
