/**
 * Discovery tags: the shared vocabulary that links one photo to the Discovery
 * Journal, SideQuests and Ollie rewards. A real vision model returns these
 * directly; the DEMO provider infers them from the player's description.
 */
import { tokenize } from "./normalize";

export const TAG_LABELS: Record<string, string> = {
  natural: "Natural", plant: "Plant", "plant-odd": "Plant in an odd place", animal: "Animal", bird: "Bird", insect: "Bug",
  dog: "Dog", cat: "Cat", squirrel: "Squirrel", face: "Hidden face", symmetry: "Symmetry", shadow: "Shadow", tiny: "Tiny",
  architecture: "Architecture", "frame-view": "View through a frame", "light:golden": "Golden light", campus: "Campus",
  object: "Everyday object", unexpected: "Unexpected", creative: "Creative", "season:winter": "Winter",
  "texture:rough": "Rough", "texture:soft": "Soft", "texture:shiny": "Shiny", "texture:transparent": "Transparent", "texture:wrinkled": "Wrinkled",
};

export const COLORS = ["red", "orange", "yellow", "green", "blue", "purple", "white", "black", "pink", "brown", "gold"] as const;
export const SHAPES = ["circle", "triangle", "square", "spiral", "hexagon", "star", "heart"] as const;
for (const c of COLORS) TAG_LABELS[`color:${c}`] = c[0].toUpperCase() + c.slice(1);
for (const s of SHAPES) TAG_LABELS[`shape:${s}`] = s[0].toUpperCase() + s.slice(1);

type Lexicon = Record<string, string[]>;

/** word → tags. Words are compared after tokenize() (lowercase, singular). */
const WORDS: Lexicon = {};
function add(tags: string[], words: string) {
  for (const w of words.split(/\s+/).filter(Boolean)) WORDS[w] = [...(WORDS[w] ?? []), ...tags];
}

add(["natural", "plant"], "plant tree leaf flower moss weed grass fern cactus succulent mushroom sprout clover ivy vine dandelion daisy rose tulip blossom bud seedling shrub bush herb lichen acorn pinecone seed petal");
add(["natural", "animal", "bird"], "bird pigeon cardinal sparrow crow gull seagull duck robin jay goose finch magpie owl hawk swan");
add(["natural", "animal", "insect"], "ant bee fly ladybug beetle butterfly moth spider caterpillar snail worm dragonfly cricket");
add(["natural", "animal", "dog"], "dog");
add(["natural", "animal", "cat"], "cat");
add(["natural", "animal", "squirrel"], "squirrel chipmunk");
add(["natural", "animal"], "fish rabbit deer turtle frog lizard horse cow chicken");
add(["natural"], "sky cloud sunset sunrise water river pond lake ocean sea wave rock stone pebble shell feather sand snow frost icicle puddle dew fruit");
// natural colours
add(["natural", "color:red"], "apple strawberry tomato cherry raspberry radish pomegranate cardinal ladybug");
add(["natural", "color:orange"], "orange carrot pumpkin tangerine clementine persimmon marigold");
add(["natural", "color:yellow"], "banana lemon sunflower dandelion corn buttercup");
add(["natural", "color:green"], "leaf grass moss lime kiwi cucumber fern lettuce broccoli pea avocado clover");
add(["natural", "color:blue"], "sky blueberry hydrangea jay");
add(["natural", "color:purple"], "grape eggplant lavender plum lilac beet violet");
add(["natural", "color:white"], "snow cloud egg cotton daisy");
add(["shape:circle"], "circle round ring wheel plate coin clock button ball orange donut moon lid");
add(["shape:triangle"], "triangle pizza roof pyramid sign");
add(["shape:square"], "square box tile window cube napkin");
add(["shape:spiral"], "spiral swirl coil snail fern shell staircase");
add(["shape:hexagon"], "hexagon honeycomb nut bolt pencil");
add(["shape:star"], "star starfish");
add(["shape:heart"], "heart");
add(["face"], "face smiley");
add(["symmetry"], "symmetrical symmetric symmetry butterfly snowflake");
add(["shadow"], "shadow silhouette");
add(["tiny"], "tiny mini miniature small little crumb");
add(["architecture"], "building door window arch archway stair staircase step column pillar roof bridge tower facade brick gate dome chapel church spire railing balcony");
add(["light:golden"], "sunset sunrise golden glow");
add(["campus"], "campus library quad dorm lecture classroom chapel college university stadium");
add(["unexpected"], "weird odd unexpected strange lost random abandoned");
add(["season:winter"], "snow frost icicle snowman mitten scarf frozen ice");
add(["texture:rough"], "rough bark brick concrete gravel sandpaper stone rust");
add(["texture:soft"], "soft fluffy pillow blanket fur cotton plush moss wool");
add(["texture:shiny"], "shiny chrome metal glossy mirror foil glitter");
add(["texture:transparent"], "glass clear transparent ice bubble");
add(["texture:wrinkled"], "wrinkled crumpled raisin wrinkle");

const COLOR_WORDS = new Set<string>(COLORS);

export function inferTags(text: string, extra: string[] = []): string[] {
  const raw = text.toLowerCase();
  const toks = tokenize(text);
  const tags = new Set<string>(extra);
  for (const t of toks) {
    for (const tag of WORDS[t] ?? []) tags.add(tag);
    if (COLOR_WORDS.has(t)) tags.add(`color:${t}`);
  }
  if (/golden (hour|light)|warm light/.test(raw)) tags.add("light:golden");
  if (/\b(through|framed by|out of)\b.*\b(window|arch|archway|door|doorway|gate)\b|\b(window|arch|doorway) view\b/.test(raw)) tags.add("frame-view");
  if (/holiday lights?|bare tree/.test(raw)) tags.add("season:winter");
  if (/out of place|shouldn'?t be/.test(raw)) tags.add("unexpected");
  if (/(crack|sidewalk|wall|roof|gutter|pavement|fence|drain|brick)/.test(raw) && tags.has("plant")) tags.add("plant-odd");
  // A "naturally coloured" thing needs to be natural.
  if (![...tags].some((t) => ["natural", "animal", "plant"].includes(t))) tags.add("object");
  return [...tags].sort();
}
