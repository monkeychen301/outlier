/**
 * Builds a hunt's results. The scoring math is the real algorithm; the crowd
 * it scores against is simulated (DEMO) until Phase 2 provides real counts.
 */
import { PROMPTS_BY_ID } from "../prompts/data";
import { scoreAnswer, percentileBeaten } from "../scoring/rarity";
import type { HuntRecord, HuntResult, PromptResult } from "../store/types";
import { countForAnswer } from "./crowd";
import { demoPlayers, demoScore } from "./players";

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
  const others = demoPlayers()
    .map((p) => demoScore(p, record.huntId))
    .filter((s): s is number => s !== null);
  const rank = 1 + others.filter((s) => s > total).length;
  return {
    total,
    prompts,
    rank,
    players: others.length + 1,
    percentile: percentileBeaten(total, others),
    computedAt: Date.now(),
  };
}
