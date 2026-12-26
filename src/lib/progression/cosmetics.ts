/**
 * Ollie cosmetics. Every item is earned by playing: levels, SideQuests,
 * collections or achievements. Nothing is bought, random or time-limited, and
 * no item affects scoring.
 */
export type CosmeticSlot = "skin" | "pattern" | "hat" | "glasses" | "backpack" | "accessory" | "outfit" | "expression" | "scene";

export type Unlock =
  | { type: "default" }
  | { type: "level"; level: number }
  | { type: "quest"; id: string }
  | { type: "collection"; id: string }
  | { type: "achievement"; id: "golden"; label: string };

export interface Cosmetic {
  id: string;
  slot: CosmeticSlot;
  name: string;
  unlock: Unlock;
}

export interface Skin {
  body: string;
  shade: string;
  outline: string;
  belly: string;
  stripe: string;
  eye: string;
  /** Optional gradient stops for the body. */
  gradient?: string[];
}

export const SKINS: Record<string, Skin> = {
  "skin-original": { body: "#C6FF37", shade: "#9FD12A", outline: "#0B2E22", belly: "#DFFF8A", stripe: "#FF881C", eye: "#C6FF37" },
  "skin-forest": { body: "#3FAE5A", shade: "#2C8744", outline: "#0A2A1A", belly: "#8FE09B", stripe: "#1E5E33", eye: "#5BC975" },
  "skin-glacier": { body: "#BDEBFF", shade: "#8FCFF0", outline: "#16354A", belly: "#F2FBFF", stripe: "#5AA9E6", eye: "#D9F4FF" },
  "skin-cosmic": { body: "#7A5CFF", shade: "#5B3FD9", outline: "#170C3D", belly: "#B8A6FF", stripe: "#FF6BD6", eye: "#9C85FF", gradient: ["#7A5CFF", "#3C2A9E"] },
  "skin-golden": { body: "#FFC93C", shade: "#E0A51C", outline: "#4A3005", belly: "#FFE89A", stripe: "#FFF4C4", eye: "#FFD966", gradient: ["#FFE07A", "#E9A81A"] },
  "skin-sunset": { body: "#FF8A5C", shade: "#E86A45", outline: "#3D1410", belly: "#FFC2A1", stripe: "#FFD23F", eye: "#FFA27F", gradient: ["#FFB347", "#FF5E7E"] },
  "skin-rainbow": { body: "#C6FF37", shade: "#9FD12A", outline: "#1B1B2F", belly: "#FFFFFF", stripe: "#FFFFFF", eye: "#C6FF37", gradient: ["#FF5E5E", "#FFB347", "#FFE83F", "#6BE36B", "#4FB3FF", "#9C6BFF"] },
  "skin-midnight": { body: "#24305E", shade: "#18214A", outline: "#05081A", belly: "#3B4C8A", stripe: "#C6FF37", eye: "#3A4A85" },
  "skin-ocean": { body: "#2EC4B6", shade: "#1E9E92", outline: "#06302C", belly: "#9DF0E6", stripe: "#0E6BA8", eye: "#4ED8CB" },
  "skin-city": { body: "#B8BEC6", shade: "#959CA6", outline: "#1F2329", belly: "#E2E5E9", stripe: "#FF881C", eye: "#CED3D9" },
  // Campus colors: maroon and gold for the Boston College launch.
  "skin-campus": { body: "#A3241C", shade: "#7E1611", outline: "#2E0705", belly: "#E7C980", stripe: "#E0B95E", eye: "#B8392F" },
};

/**
 * Ollie's rarity colors. When a result is revealed, Ollie changes from
 * camouflaged into the color of the answer's tier. Not equippable: they are
 * earned fresh with every reveal.
 */
export const TIER_SKINS: Record<string, Skin> = {
  camouflaged: { body: "#9DAA86", shade: "#7F8C6A", outline: "#2F3A28", belly: "#C3CCAE", stripe: "#7A6E54", eye: "#AAB693" },
  spotted: { body: "#5BE36A", shade: "#3DBB4F", outline: "#0B3A1C", belly: "#B4F7BB", stripe: "#FFD23F", eye: "#7BEB87" },
  colorShift: { body: "#3FC8E8", shade: "#2A9FC9", outline: "#0A2A4A", belly: "#C2F4FF", stripe: "#1B5FD1", eye: "#5ED6F0", gradient: ["#3FA9FF", "#2EE6D6"] },
  wildFind: { body: "#C45CFF", shade: "#9A3FD9", outline: "#3A0D4A", belly: "#F3C9FF", stripe: "#FFE14D", eye: "#D27BFF", gradient: ["#A35CFF", "#FF5CC8"] },
  standout: { body: "#FFB020", shade: "#E88A10", outline: "#4A2205", belly: "#FFE7A8", stripe: "#FFF4C4", eye: "#FFC34D", gradient: ["#FFD23F", "#FF7A1C"] },
  outlier: { body: "#C6FF37", shade: "#9FD12A", outline: "#1B1B2F", belly: "#FFFFFF", stripe: "#FFFFFF", eye: "#FFE83F", gradient: ["#FF5E5E", "#FFB347", "#FFE83F", "#6BE36B", "#4FB3FF", "#9C6BFF", "#FF6FB5"] },
};

export const COSMETICS: Cosmetic[] = [
  // Appearances
  { id: "skin-original", slot: "skin", name: "Original Ollie", unlock: { type: "default" } },
  { id: "skin-ocean", slot: "skin", name: "Ocean Ollie", unlock: { type: "level", level: 5 } },
  { id: "skin-sunset", slot: "skin", name: "Sunset Ollie", unlock: { type: "level", level: 8 } },
  { id: "skin-cosmic", slot: "skin", name: "Cosmic Ollie", unlock: { type: "level", level: 15 } },
  { id: "skin-forest", slot: "skin", name: "Forest Ollie", unlock: { type: "quest", id: "urban-jungle" } },
  { id: "skin-rainbow", slot: "skin", name: "Rainbow Ollie", unlock: { type: "collection", id: "natural-colors" } },
  { id: "skin-city", slot: "skin", name: "City Explorer Ollie", unlock: { type: "collection", id: "shapes" } },
  { id: "skin-midnight", slot: "skin", name: "Midnight Ollie", unlock: { type: "collection", id: "shadows" } },
  { id: "skin-campus", slot: "skin", name: "Campus Ollie", unlock: { type: "collection", id: "campus" } },
  { id: "skin-glacier", slot: "skin", name: "Glacier Ollie", unlock: { type: "collection", id: "winter" } },
  { id: "skin-golden", slot: "skin", name: "Golden Ollie", unlock: { type: "achievement", id: "golden", label: "Earn 3 Standout or Outlier results" } },
  // Patterns
  { id: "pattern-stripes", slot: "pattern", name: "Stripes", unlock: { type: "default" } },
  { id: "none-pattern", slot: "pattern", name: "Plain", unlock: { type: "default" } },
  { id: "pattern-spots", slot: "pattern", name: "Spots", unlock: { type: "level", level: 3 } },
  { id: "pattern-stars", slot: "pattern", name: "Starry", unlock: { type: "level", level: 12 } },
  { id: "pattern-geo", slot: "pattern", name: "Geometric", unlock: { type: "quest", id: "shape-hunter" } },
  { id: "pattern-rainbow", slot: "pattern", name: "Rainbow bands", unlock: { type: "quest", id: "color-collector" } },
  { id: "pattern-scales", slot: "pattern", name: "Scales", unlock: { type: "collection", id: "textures" } },
  // Hats
  { id: "hat-cap", slot: "hat", name: "Explorer cap", unlock: { type: "default" } },
  { id: "none-hat", slot: "hat", name: "No hat", unlock: { type: "default" } },
  { id: "hat-beanie", slot: "hat", name: "Beanie", unlock: { type: "level", level: 2 } },
  { id: "hat-party", slot: "hat", name: "Party hat", unlock: { type: "level", level: 6 } },
  { id: "hat-crown", slot: "hat", name: "Tiny crown", unlock: { type: "level", level: 20 } },
  { id: "hat-safari", slot: "hat", name: "Safari hat", unlock: { type: "quest", id: "first-steps" } },
  { id: "hat-mini", slot: "hat", name: "Mini Explorer hat", unlock: { type: "quest", id: "tiny-wonders" } },
  { id: "hat-campus", slot: "hat", name: "Campus colors beanie", unlock: { type: "quest", id: "campus-spirit" } },
  { id: "hat-sprout", slot: "hat", name: "Sprout", unlock: { type: "collection", id: "plants" } },
  // Glasses
  { id: "none-glasses", slot: "glasses", name: "None", unlock: { type: "default" } },
  { id: "glasses-round", slot: "glasses", name: "Round specs", unlock: { type: "level", level: 4 } },
  { id: "glasses-star", slot: "glasses", name: "Star shades", unlock: { type: "level", level: 10 } },
  { id: "glasses-sun", slot: "glasses", name: "Sunglasses", unlock: { type: "quest", id: "hidden-in-plain-sight" } },
  // Backpacks
  { id: "none-backpack", slot: "backpack", name: "None", unlock: { type: "default" } },
  { id: "pack-day", slot: "backpack", name: "Day pack", unlock: { type: "level", level: 3 } },
  { id: "pack-rocket", slot: "backpack", name: "Rocket pack", unlock: { type: "level", level: 18 } },
  { id: "pack-campus", slot: "backpack", name: "Campus pack", unlock: { type: "quest", id: "campus-explorer" } },
  // Accessories
  { id: "none-accessory", slot: "accessory", name: "None", unlock: { type: "default" } },
  { id: "acc-bowtie", slot: "accessory", name: "Bow tie", unlock: { type: "level", level: 7 } },
  { id: "acc-scarf", slot: "accessory", name: "Cozy scarf", unlock: { type: "quest", id: "texture-tour" } },
  { id: "acc-campus-scarf", slot: "accessory", name: "Campus colors scarf", unlock: { type: "level", level: 3 } },
  { id: "acc-binoculars", slot: "accessory", name: "Binoculars", unlock: { type: "quest", id: "bird-watcher" } },
  { id: "acc-camera", slot: "accessory", name: "Pocket camera", unlock: { type: "collection", id: "everyday" } },
  { id: "acc-birdbuddy", slot: "accessory", name: "Bird buddy", unlock: { type: "collection", id: "animals" } },
  // Outfits
  { id: "none-outfit", slot: "outfit", name: "None", unlock: { type: "default" } },
  { id: "outfit-vest", slot: "outfit", name: "Field vest", unlock: { type: "level", level: 9 } },
  { id: "outfit-raincoat", slot: "outfit", name: "Raincoat", unlock: { type: "level", level: 11 } },
  // Expressions
  { id: "expr-happy", slot: "expression", name: "Happy", unlock: { type: "default" } },
  { id: "expr-excited", slot: "expression", name: "Excited", unlock: { type: "default" } },
  { id: "expr-sleepy", slot: "expression", name: "Sleepy", unlock: { type: "default" } },
  { id: "expr-cool", slot: "expression", name: "Cool", unlock: { type: "level", level: 5 } },
  { id: "expr-silly", slot: "expression", name: "Silly", unlock: { type: "collection", id: "faces" } },
  // Scenes (backgrounds and habitats)
  { id: "scene-meadow", slot: "scene", name: "Meadow", unlock: { type: "default" } },
  { id: "scene-forest", slot: "scene", name: "Forest", unlock: { type: "level", level: 4 } },
  { id: "scene-city", slot: "scene", name: "City rooftops", unlock: { type: "level", level: 7 } },
  { id: "scene-cosmos", slot: "scene", name: "Cosmos", unlock: { type: "level", level: 15 } },
  { id: "scene-explorer", slot: "scene", name: "Explorer's map", unlock: { type: "quest", id: "window-to-the-world" } },
  { id: "scene-sunset", slot: "scene", name: "Sunset", unlock: { type: "quest", id: "golden-hour" } },
  { id: "scene-campus", slot: "scene", name: "Campus quad", unlock: { type: "quest", id: "campus-explorer" } },
  { id: "scene-lake", slot: "scene", name: "Mirror lake", unlock: { type: "collection", id: "symmetry" } },
];

export const COSMETICS_BY_ID: Record<string, Cosmetic> = Object.fromEntries(COSMETICS.map((c) => [c.id, c]));

export const SLOT_LABELS: Record<CosmeticSlot, string> = {
  skin: "Appearance", pattern: "Pattern", hat: "Hat", glasses: "Glasses", backpack: "Backpack",
  accessory: "Accessory", outfit: "Outfit", expression: "Expression", scene: "Habitat",
};

/** "none-hat" etc. are stored as "none" in the look. */
export function lookValue(item: Cosmetic): string {
  return item.id.startsWith("none-") ? "none" : item.id;
}
