import { categoryKey, fallbackCategory, matchCategory, titleCase, tokenize } from "./normalize";
import { inferTags } from "./tags";
import { REVIEW_THRESHOLD, type AnalysisResult, type AnalyzeInput, type VisionProvider } from "./types";

const NON_ANSWERS = new Set(["nothing", "idk", "dunno", "none", "na", "n a", "test", "asdf", "random", "something", "stuff", "thing", "skip", "blank"]);
const HEDGES = /\?|\b(maybe|kinda|kind of|sort of|i think|not sure|probably)\b/i;
/** Tiny placeholder list; production uses the vision model's safety labels. */
const UNSAFE = /\b(nude|naked|gore|blood|weapon|gun|drugs?)\b/i;

/**
 * DEMO vision provider. It does NOT look at the photo. It reads the player's
 * description, then applies the same normalization, rule checks and review
 * thresholds a real provider's output would go through. Clearly labeled in UI.
 */
export class DemoVisionProvider implements VisionProvider {
  readonly id = "demo";
  readonly isSimulated = true;

  async analyze({ prompt, questTags, playerHint = "" }: AnalyzeInput): Promise<AnalysisResult> {
    await new Promise((r) => setTimeout(r, 900 + Math.random() * 500));
    const raw = playerHint.trim().slice(0, 60);
    const base = { provider: this.id, model: "demo-keyword-v1" };
    const tokens = tokenize(raw);

    const invalid = (message: string, inappropriate = false): AnalysisResult => ({
      ...base,
      verdict: "invalid",
      subject: raw,
      category: "",
      categoryKey: "",
      tags: [],
      confidence: 0.95,
      message,
      flags: { needsReview: inappropriate, inappropriate },
    });

    if (tokens.length === 0 || NON_ANSWERS.has(tokens.join(" "))) {
      return invalid("We couldn't find a clear subject in this photo.");
    }
    if (UNSAFE.test(raw)) {
      return invalid("This photo can't be accepted under the community guidelines.", true);
    }

    const known = (prompt?.demoAnswers ?? []).map(([c]) => c);
    const matched = matchCategory(raw, known);
    const category = matched ?? fallbackCategory(raw);

    if (prompt?.rule?.type === "startsWith") {
      const letter = prompt.rule.letter.toLowerCase();
      const candidates = [category, tokens[0], tokens[tokens.length - 1]].map((s) => s.toLowerCase());
      if (!candidates.some((c) => c.startsWith(letter))) {
        return invalid(`"${titleCase(raw)}" doesn't start with ${prompt.rule.letter}.`);
      }
    }

    const hedged = HEDGES.test(raw);
    const confidence = hedged ? 0.45 : matched ? 0.93 : !prompt || prompt.kind === "creative" ? 0.82 : 0.74;
    const needsReview = confidence < REVIEW_THRESHOLD;
    const tags = inferTags(raw, prompt?.tags ?? []);
    // Quest-targeted photo: a real model checks the quest's criteria in the same call.
    // The demo trusts the player's description, as it does for prompts.
    if (questTags?.length && !hedged) tags.push(...questTags);

    return {
      ...base,
      verdict: needsReview ? "uncertain" : "valid",
      subject: titleCase(raw),
      category,
      categoryKey: categoryKey(category),
      tags: [...new Set(tags)].sort(),
      confidence,
      message: needsReview
        ? "Looks plausible, but we're not sure. It's scored provisionally and queued for review."
        : !prompt
          ? "Added to your Discovery Journal."
          : prompt.kind === "creative"
          ? "Nice interpretation. Valid answer."
          : "Valid answer.",
      flags: { needsReview, inappropriate: false },
    };
  }
}
