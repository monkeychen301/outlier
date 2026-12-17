/**
 * Answer normalization: turns free-form subject descriptions into stable
 * answer categories so "apple", "red apple" and "Macintosh apple" are grouped.
 * Players must not earn artificially high rarity because of wording.
 */

const ARTICLES = new Set(["a", "an", "the", "some", "my", "our", "this", "that", "of", "piece", "pair", "bunch", "few", "set", "kind", "sort"]);

/** Whole-phrase synonyms (applied before tokenizing). Longest first. */
const PHRASE_SYNONYMS: Array<[RegExp, string]> = [
  [/\bgranny smith\b|\bhoneycrisp\b|\bmacintosh\b|\bmcintosh\b|\bfuji\b|\bgala\b/g, "apple"],
  [/\bcotton swab\b|\bqtip\b/g, "q tip"],
  [/\bcourgette\b/g, "zucchini"],
  [/\baubergine\b/g, "eggplant"],
  [/\bcell ?phone\b|\bmobile phone\b|\biphone\b|\bsmartphone\b/g, "phone"],
  [/\b(garbage|trash|rubbish) (can|bin)\b|\bwastebasket\b/g, "trash bin"],
  [/\bjumper\b|\bhoodie\b/g, "sweater"],
  [/\bpuppy\b|\bdoggo\b|\bpup\b/g, "dog"],
  [/\bkitten\b|\bkitty\b/g, "cat"],
  [/\bsneaker\b|\btrainer\b/g, "shoe"],
  [/\bspectacles\b|\beyeglasses\b/g, "glasses"],
  [/\bsofa\b|\bcouch\b/g, "couch"],
  [/\bmug\b|\bteacup\b/g, "cup"],
  [/\bxmas\b|\bchristmas\b/g, "xmas"],
];

const IRREGULAR_SINGULAR: Record<string, string> = {
  leaves: "leaf", knives: "knife", teeth: "tooth", mice: "mouse", geese: "goose",
  children: "child", feet: "foot", people: "person", potatoes: "potato", tomatoes: "tomato",
  cherries: "cherry", berries: "berry", strawberries: "strawberry", blueberries: "blueberry",
};
const NO_SINGULAR = new Set(["jeans", "glasses", "scissors", "pants", "shorts", "dice", "news", "lens", "grass", "glass", "moss", "class", "bus", "cactus", "octopus", "asparagus", "hummus", "chess", "dress", "harness", "compass", "series", "species", "chopsticks"]);

export function singularize(word: string): string {
  if (IRREGULAR_SINGULAR[word]) return IRREGULAR_SINGULAR[word];
  if (NO_SINGULAR.has(word) || word.length <= 3) return word;
  if (word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (/(ses|xes|ches|shes|zes)$/.test(word)) return word.slice(0, -2);
  if (word.endsWith("ss") || word.endsWith("us") || word.endsWith("is")) return word;
  if (word.endsWith("s")) return word.slice(0, -1);
  return word;
}

export function tokenize(text: string): string[] {
  let t = text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  t = t.replace(/['’]s\b/g, "").replace(/[^a-z0-9\s-]/g, " ").replace(/-/g, " ");
  for (const [re, rep] of PHRASE_SYNONYMS) t = t.replace(re, rep);
  return t
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => !ARTICLES.has(w))
    .map(singularize);
}

/** Stable key for a category, e.g. "Maple leaf" → "maple-leaf". */
export function categoryKey(category: string): string {
  return tokenize(category).join("-");
}

export function titleCase(text: string): string {
  const s = text.trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Descriptive words that usually don't change *what* the answer is. */
const MODIFIERS = new Set([
  "red", "blue", "green", "yellow", "orange", "purple", "pink", "white", "black", "brown", "gray", "grey",
  "big", "small", "little", "large", "tiny", "huge", "giant", "mini", "old", "new", "fresh", "ripe",
  "shiny", "cute", "nice", "pretty", "random", "regular", "normal", "half", "whole", "single", "dark", "light",
]);

/**
 * Match a free-form subject to one of the known categories for the prompt.
 * A category matches when all of its tokens appear in the subject; the most
 * specific (most tokens) match wins. Returns null when nothing matches.
 */
export function matchCategory(subject: string, categories: string[]): string | null {
  const subj = new Set(tokenize(subject));
  let best: { cat: string; size: number } | null = null;
  for (const cat of categories) {
    const toks = tokenize(cat);
    if (toks.length === 0) continue;
    if (toks.every((t) => subj.has(t)) && (!best || toks.length > best.size)) {
      best = { cat, size: toks.length };
    }
  }
  return best?.cat ?? null;
}

/** Words that start a description of *where* or *how*, not *what*. */
const CLAUSE_BREAKS = new Set(["on", "in", "at", "with", "near", "by", "under", "from", "through", "behind", "inside", "against", "that", "which", "growing", "sitting", "hanging", "lying", "looking", "stuck", "next", "between", "for"]);

/** Fallback category for an unknown subject: keep the head noun phrase, drop modifiers. */
export function fallbackCategory(subject: string): string {
  const all = tokenize(subject);
  const cut = all.findIndex((t, i) => i > 0 && CLAUSE_BREAKS.has(t));
  const toks = cut > 0 ? all.slice(0, cut) : all;
  const core = toks.filter((t) => !MODIFIERS.has(t));
  const words = (core.length ? core : toks).slice(-3);
  return titleCase(words.join(" "));
}
