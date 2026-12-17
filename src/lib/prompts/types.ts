export type PromptKind =
  /** Has a checkable right answer ("naturally blue"). Scored by answer rarity. */
  | "objective"
  /** Open to interpretation ("beauty in something ordinary"). Validated leniently;
   * rarity is measured on the *concept* the AI identifies, never on "creativity". */
  | "creative";

export type PromptRule =
  | { type: "startsWith"; letter: string }
  | { type: "none" };

export interface Prompt {
  id: string;
  text: string;
  kind: PromptKind;
  theme: "color" | "letter" | "shape" | "nature" | "home" | "time" | "feeling" | "texture" | "city" | "imagination";
  rule?: PromptRule;
  /**
   * DEMO ONLY: plausible answer categories with relative popularity, used to
   * simulate a crowd until real submissions exist. Ignored in production.
   */
  demoAnswers?: Array<[category: string, weight: number]>;
}
