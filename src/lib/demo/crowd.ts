/**
 * DEMO ONLY: simulated submissions from other players, so rarity scores can be
 * computed before real players exist. Deterministic per hunt and prompt.
 * Replaced in Phase 2 by real counts from the `submissions` table.
 */
import type { Prompt } from "../prompts/types";
import { categoryKey } from "../ai/normalize";
import { hashString, seededRandom } from "../random";

export interface CrowdCategory {
  key: string;
  category: string;
  count: number;
}

export interface Crowd {
  totalValid: number;
  categories: CrowdCategory[];
  /** Share of answers outside the listed categories (the long tail). */
  tailShare: number;
}

/** Synthetic concepts for open-ended prompts without listed demo answers. */
const ZIPF_CONCEPTS = 80;

export function crowdFor(huntId: string, prompt: Prompt): Crowd {
  const rand = seededRandom(`crowd:${huntId}:${prompt.id}`);
  // Campus prompts are only answered by that campus, so their crowds are smaller.
  const players = prompt.campus ? 560 + Math.floor(rand() * 700) : 1600 + Math.floor(rand() * 2200);
  const validRate = prompt.kind === "creative" ? 0.82 : 0.88;
  const totalValid = Math.round(players * validRate);

  if (!prompt.demoAnswers?.length) {
    return { totalValid, categories: [], tailShare: 1 };
  }
  const tailShare = 0.08 + rand() * 0.08;
  const weightSum = prompt.demoAnswers.reduce((s, [, w]) => s + w, 0);
  const categories = prompt.demoAnswers.map(([category, w]) => {
    const jitter = 0.85 + rand() * 0.3;
    return {
      key: categoryKey(category),
      category,
      count: Math.max(1, Math.round((w / weightSum) * (1 - tailShare) * totalValid * jitter)),
    };
  });
  categories.sort((a, b) => b.count - a.count);
  return { totalValid, categories, tailShare };
}

/**
 * How many players (including this one) gave the same answer category.
 * Known categories use the simulated count. Unknown answers fall in the long
 * tail: on objective prompts they're rare; on open prompts we place them on a
 * Zipf curve so different ideas land at different rarities.
 */
export function countForAnswer(huntId: string, prompt: Prompt, key: string): { count: number; totalValid: number } {
  const crowd = crowdFor(huntId, prompt);
  const hit = crowd.categories.find((c) => c.key === key);
  if (hit) return { count: hit.count + 1, totalValid: crowd.totalValid + 1 };

  const h = hashString(`${prompt.id}:${key}`);
  if (crowd.categories.length) {
    return { count: 1 + (h % 3), totalValid: crowd.totalValid + 1 };
  }
  let norm = 0;
  for (let r = 1; r <= ZIPF_CONCEPTS; r++) norm += 1 / Math.pow(r, 1.05);
  const rank = 1 + (h % ZIPF_CONCEPTS);
  const share = 1 / Math.pow(rank, 1.05) / norm;
  return { count: Math.max(1, Math.round(share * crowd.totalValid * 0.85)) + 1, totalValid: crowd.totalValid + 1 };
}

/** The rarest listed answers on a prompt, used for "rare finds" in results. */
export function rarestFinds(huntId: string, prompt: Prompt, n = 2): CrowdCategory[] {
  const crowd = crowdFor(huntId, prompt);
  return [...crowd.categories].sort((a, b) => a.count - b.count).slice(0, n);
}
