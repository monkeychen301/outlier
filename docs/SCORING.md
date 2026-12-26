# How Outlier scores answers

All scoring lives in [`src/lib/scoring/rarity.ts`](../src/lib/scoring/rarity.ts). It's pure TypeScript with no I/O, so the same code powers the Phase 1 demo in the browser and will run server-side for official scores from Phase 2 on. Tests: `src/lib/scoring/rarity.test.ts`.

## 1. Inputs

For each prompt, after the hunt closes:

- `N` = number of **distinct players** with a valid (or provisional) answer.
- `c` = number of distinct players whose answer landed in the same **answer category** (including you).

Categories come from the AI check plus normalization ([`src/lib/ai/normalize.ts`](../src/lib/ai/normalize.ts)): articles, plurals, colour/size words and known synonyms are folded together, so "apple", "red apple" and "Macintosh apple" all become **Apple**. Wording can't earn you a higher score.

## 2. Why not `100 × (1 − c/N)`?

The suggested starting formula works, but it has three problems:

1. **It compresses scores.** With dozens of answer groups, almost every group is under 10%, so almost everything scores 90–100.
2. **Small samples explode.** With 3 players, a unique answer gets 67 and two players get 0.
3. **It treats 40%→20% the same as 2%→1%**, when the second is the much harder jump.

## 3. The formula

1. **Smoothed frequency** (Bayesian prior, protects low-traffic hunts):

   `f = (c + α·p₀) / (N + α)` with `α = 25` pseudo-answers at `p₀ = 10%`.

   With one player, a unique answer is treated as ~13% common, not 0%.

2. **Log rarity**, scaled so `f ≤ 0.2%` maps to 1:

   `r = clamp( ln(1/f) / ln(1/0.002), 0, 1 )`

3. **Score** with a floor for any valid answer:

   `score = round( 10 + 90 · r )`

| Share of players | Score |
|---|---|
| 30% | ~28 |
| 10% | ~43 |
| 5% | ~53 |
| 2% | ~66 |
| 0.5% | ~86 |
| ≤0.2% | 100 |

## 4. Edge cases

| Case | Rule |
|---|---|
| Skipped / invalid | 0 points |
| Duplicate photo (perceptual hash match with an earlier submission) | Treated as invalid |
| Uncertain AI check | Scored provisionally, capped at 50, flagged for human review. A reviewer can confirm (full score) or reject (0). |
| Ties | Same category = same score. Leaderboards use competition ranking (1, 2, 2, 4). |
| Rounding | Round half up, once, at the end. Totals are sums of rounded prompt scores. |
| Small samples | Handled by the prior. The Outlier tier also needs at least 500 valid answers on the prompt. |
| Same player answering twice | Impossible: one final answer per prompt, enforced in the client now and by a unique DB constraint in Phase 2. |

## 5. Tiers

Tiers use the smoothed frequency, except **Outlier**, which needs both a raw frequency ≤ 0.2% **and** ≥ 500 valid answers on that prompt:

Each tier is also a color Ollie turns when results are revealed (`src/components/ollie/RarityReveal.tsx`):

| Tier | Smoothed share of players | Ollie becomes |
|---|---|---|
| **Camouflaged** | more than 12% | muted, natural greens and browns |
| **Spotted** | 5–12% | bright green |
| **Color Shift** | 2.5–5% | blue and turquoise |
| **Wild Find** | 1–2.5% | purple and pink |
| **Standout** | under 1% | orange and gold |
| **Outlier** | ≤ 0.2% raw, with ≥ 500 valid answers | multicolored rainbow |

### One of a Find

A special achievement for a genuinely unique answer: the player is the only one in their answer group (`categoryCount === 1`), the check was confident (not provisional), and the prompt has at least **200** valid answers. It shows as a badge on the reveal and results, counts toward the "One of a Find" badge, and pays 50 bonus XP once per prompt.

## 6. Open-ended (creative) prompts

Prompts like "Find beauty in something ordinary" are validated leniently: any good-faith interpretation is accepted, and photo quality is never judged. The AI labels the *concept* (e.g. "light through glass") and rarity is computed on concepts, exactly like objective prompts. We do **not** score "creativity". A separate, community-voted award (Creative Challenge mode) can recognise that without affecting rarity rankings.

## 7. Timing

All players share one global reset (00:00 UTC), shown in each player's local time. Scores are only final once the hunt closes, so everybody is scored against the same crowd. The Phase 1 prototype lets you reveal early against a simulated crowd; that's clearly labeled Demo.

All constants live in `DEFAULT_SCORING` and can be tuned after real play data arrives.
