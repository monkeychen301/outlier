import type { Prompt } from "../prompts/types";

export type Verdict = "valid" | "invalid" | "uncertain";

export interface AnalysisResult {
  verdict: Verdict;
  /** What the model sees as the primary subject, in plain words. */
  subject: string;
  /** Standardized answer category used for grouping (display form). */
  category: string;
  /** Stable grouping key derived from the category. */
  categoryKey: string;
  /** Discovery tags (journal collections, SideQuests). Same call, no extra AI cost. */
  tags: string[];
  /** 0–1. Below the review threshold the result is flagged for human review. */
  confidence: number;
  /** Short, player-facing explanation. */
  message: string;
  flags: {
    needsReview: boolean;
    inappropriate: boolean;
  };
  provider: string;
  model: string;
}

export interface AnalyzeInput {
  /** The prompt being answered. Omitted for free exploration photos. */
  prompt?: Prompt;
  /** SideQuest criteria (tags) the photo is meant for, checked in the same call. */
  questTags?: string[];
  /** Compressed, metadata-free JPEG. */
  image: Blob | null;
  /**
   * DEMO ONLY: the player's own description of the photo. A real vision
   * provider ignores this and looks at the image.
   */
  playerHint?: string;
}

/** Any vision provider (Claude, GPT, Gemini, a local model…) implements this. */
export interface VisionProvider {
  readonly id: string;
  readonly isSimulated: boolean;
  analyze(input: AnalyzeInput): Promise<AnalysisResult>;
}

export const REVIEW_THRESHOLD = 0.6;
