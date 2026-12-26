import type { Prompt } from "./types";
import { BOSTON_COLLEGE_PROMPTS } from "./campus/boston-college";

/**
 * Original Outlier prompt library.
 *
 * Writing rules for new prompts:
 *  - Solvable at home, on a campus, or on a short walk, with any phone.
 *  - No prompts that reward danger, trespassing, or photographing strangers.
 *  - No prompts that ask for personal documents, screens, faces, or addresses.
 *  - Mix objective prompts (clear right answers) with creative ones.
 */
export const PROMPTS: Prompt[] = [
  // ── Color ────────────────────────────────────────────────────────────
  { id: "naturally-red", tags: ["natural", "color:red"], everyday: true, text: "Find something that is naturally red.", kind: "objective", theme: "color",
    demoAnswers: [["Apple", 30], ["Strawberry", 12], ["Tomato", 14], ["Rose", 10], ["Red bell pepper", 7], ["Maple leaf", 5], ["Cherry", 4], ["Radish", 2], ["Ladybug", 1.2], ["Cardinal", 0.4], ["Pomegranate seeds", 0.8]] },
  { id: "naturally-blue", tags: ["natural", "color:blue"], everyday: true, text: "Find something that is naturally blue.", kind: "objective", theme: "color",
    demoAnswers: [["Sky", 38], ["Blueberry", 16], ["Water", 9], ["Blue flower", 7], ["Hydrangea", 3], ["Blue jay feather", 1], ["Blue eyes", 4], ["Robin egg", 0.6], ["Blue mushroom", 0.1], ["Lichen", 0.3]] },
  { id: "naturally-purple", tags: ["natural", "color:purple"], text: "Find something that is naturally purple.", kind: "objective", theme: "color",
    demoAnswers: [["Grapes", 22], ["Eggplant", 12], ["Lavender", 11], ["Red onion", 9], ["Purple cabbage", 6], ["Violet flower", 8], ["Plum", 5], ["Beet", 4], ["Amethyst", 1], ["Purple sweet potato", 0.6]] },
  { id: "two-greens", text: "Find two completely different greens side by side.", kind: "creative", theme: "color" },
  { id: "unexpectedly-orange", text: "Find something orange that isn't supposed to be.", kind: "creative", theme: "color" },
  { id: "all-white", tags: ["color:white"], text: "Find something that is white all the way through.", kind: "objective", theme: "color",
    demoAnswers: [["Paper", 25], ["Chalk", 6], ["Sugar cube", 5], ["Soap bar", 6], ["Egg white", 3], ["Marshmallow", 5], ["Cauliflower", 3], ["Salt", 8], ["Tofu", 2], ["Coconut flesh", 1]] },
  { id: "gold-not-gold", text: "Find something gold that isn't made of gold.", kind: "objective", theme: "color",
    demoAnswers: [["Doorknob", 14], ["Coin", 18], ["Jewelry", 16], ["Trophy", 6], ["Wrapper", 7], ["Leaves", 4], ["Picture frame", 6], ["Brass instrument", 2], ["Honey", 3], ["Goldfish", 0.6]] },
  { id: "rainbow-order", text: "Find three things in rainbow order.", kind: "creative", theme: "color" },
  { id: "black-and-white", text: "Find something that is only black and white.", kind: "objective", theme: "color",
    demoAnswers: [["Keyboard", 18], ["Book page", 14], ["Zebra print", 4], ["Soccer ball", 7], ["Piano keys", 6], ["Checkerboard", 4], ["Cookie", 5], ["Magpie", 0.5], ["Dog", 6], ["Sneakers", 8]] },

  // ── Letters ──────────────────────────────────────────────────────────
  { id: "letter-z", text: "Find something that starts with the letter Z.", kind: "objective", theme: "letter", rule: { type: "startsWith", letter: "Z" },
    demoAnswers: [["Zipper", 45], ["Zucchini", 14], ["Zebra", 6], ["Zinnia", 1], ["Zip tie", 9], ["Zine", 1.2], ["Zither", 0.1], ["Zest", 2], ["Zero", 3], ["Ziploc bag", 7]] },
  { id: "letter-q", text: "Find something that starts with the letter Q.", kind: "objective", theme: "letter", rule: { type: "startsWith", letter: "Q" },
    demoAnswers: [["Quarter", 36], ["Quilt", 16], ["Q-tip", 12], ["Quinoa", 9], ["Queen card", 8], ["Quartz", 3], ["Quiche", 1], ["Quill", 0.8], ["Quince", 0.4]] },
  { id: "letter-x", text: "Find something that starts with the letter X (or sounds like it does).", kind: "objective", theme: "letter", rule: { type: "startsWith", letter: "X" },
    demoAnswers: [["Xbox controller", 35], ["X-ray", 8], ["Xylophone", 6], ["Xmas ornament", 10], ["Xerox copy", 4], ["Xanthan gum", 0.5], ["Xeriscape plant", 0.2]] },
  { id: "letter-k", everyday: true, text: "Find something that starts with the letter K.", kind: "objective", theme: "letter", rule: { type: "startsWith", letter: "K" },
    demoAnswers: [["Key", 34], ["Keyboard", 18], ["Kettle", 10], ["Kiwi", 6], ["Knife", 7], ["Kale", 4], ["Kite", 1.5], ["Kazoo", 0.4], ["Kombucha", 2], ["Kimchi", 1]] },
  { id: "letter-j", text: "Find something that starts with the letter J.", kind: "objective", theme: "letter", rule: { type: "startsWith", letter: "J" },
    demoAnswers: [["Jar", 22], ["Jeans", 20], ["Jacket", 15], ["Jam", 8], ["Juice", 8], ["Jelly beans", 3], ["Jade plant", 1.5], ["Jigsaw puzzle", 2], ["Jalapeño", 1.5], ["Jack-o'-lantern", 0.5]] },
  { id: "letter-v", text: "Find something that starts with the letter V.", kind: "objective", theme: "letter", rule: { type: "startsWith", letter: "V" },
    demoAnswers: [["Vase", 24], ["Vacuum", 14], ["Violin", 3], ["Vitamins", 9], ["Vinegar", 7], ["Vest", 6], ["Vinyl record", 4], ["Vanilla", 3], ["Venus flytrap", 0.4], ["Velcro", 2]] },
  { id: "looks-like-letter", everyday: true, text: "Find something that looks like a letter of the alphabet.", kind: "creative", theme: "letter" },
  { id: "hidden-number", text: "Find a number hiding somewhere unexpected.", kind: "creative", theme: "letter" },

  // ── Shape & pattern ──────────────────────────────────────────────────
  { id: "looks-like-face", tags: ["face"], everyday: true, text: "Find something that looks like a face.", kind: "creative", theme: "shape",
    demoAnswers: [["Outlet", 28], ["Car front", 12], ["House window", 8], ["Bag", 6], ["Tree bark", 5], ["Faucet", 4], ["Food", 6], ["Cloud", 2], ["Cabinet handles", 3], ["Bell pepper", 0.8]] },
  { id: "unusually-symmetrical", tags: ["symmetry"], everyday: true, text: "Find something unusually symmetrical.", kind: "creative", theme: "shape",
    demoAnswers: [["Butterfly", 6], ["Leaf", 18], ["Flower", 16], ["Building facade", 10], ["Snowflake", 2], ["Chair", 6], ["Window", 9], ["Sliced fruit", 5], ["Moth", 1], ["Pinecone base", 0.6]] },
  { id: "perfect-circle", tags: ["shape:circle"], everyday: true, text: "Find a perfect circle that nobody drew.", kind: "objective", theme: "shape",
    demoAnswers: [["Plate", 18], ["Clock", 10], ["Coin", 12], ["Cup rim", 15], ["Manhole cover", 5], ["Drain", 3], ["Tree ring", 1.5], ["Bubble", 2], ["Ripple", 0.8], ["Lens", 2]] },
  { id: "spiral", tags: ["shape:spiral"], everyday: true, text: "Find a spiral.", kind: "objective", theme: "shape",
    demoAnswers: [["Spiral notebook", 26], ["Staircase", 8], ["Snail shell", 4], ["Fern", 3], ["Cinnamon roll", 5], ["Spring", 7], ["Pasta", 4], ["Hair curl", 3], ["Succulent", 2], ["Fingerprint", 1]] },
  { id: "perfect-triangle", tags: ["shape:triangle"], text: "Find a triangle in the wild.", kind: "objective", theme: "shape",
    demoAnswers: [["Roof", 20], ["Sign", 14], ["Pizza slice", 12], ["Sandwich", 8], ["Hanger", 6], ["Guitar pick", 2], ["Bridge truss", 3], ["Tortilla chip", 5], ["Shadow", 1.5]] },
  { id: "repeating-pattern", text: "Find a pattern that repeats at least ten times.", kind: "creative", theme: "shape" },
  { id: "hexagon", tags: ["shape:hexagon"], text: "Find a hexagon.", kind: "objective", theme: "shape",
    demoAnswers: [["Nut and bolt", 26], ["Pencil", 22], ["Floor tile", 14], ["Honeycomb", 3], ["Soccer ball", 5], ["Allen key", 3], ["Basalt column", 0.1]] },
  { id: "shadow-shape", tags: ["shadow"], everyday: true, text: "Find a shadow that looks like something else.", kind: "creative", theme: "shape" },

  // ── Nature ───────────────────────────────────────────────────────────
  { id: "seed", tags: ["natural", "plant"], everyday: true, text: "Find a seed.", kind: "objective", theme: "nature",
    demoAnswers: [["Apple seed", 16], ["Sunflower seed", 14], ["Avocado pit", 10], ["Acorn", 9], ["Dandelion seed", 5], ["Pumpkin seed", 6], ["Maple samara", 3], ["Coffee bean", 4], ["Pinecone", 4], ["Chia seed", 2]] },
  { id: "feather", tags: ["natural"], text: "Find a feather (no birds required).", kind: "objective", theme: "nature",
    demoAnswers: [["Pigeon feather", 20], ["Pillow feather", 22], ["Duster", 5], ["Craft feather", 8], ["Gull feather", 6], ["Duck feather", 5], ["Blue jay feather", 1], ["Peacock feather", 1.5]] },
  { id: "tiny-flower", tags: ["natural", "plant", "tiny"], text: "Find a flower smaller than your fingernail.", kind: "objective", theme: "nature",
    demoAnswers: [["Clover", 22], ["Violet", 10], ["Speedwell", 3], ["Daisy", 14], ["Forget-me-not", 4], ["Herb flower", 3], ["Moss sporophyte", 0.6]] },
  { id: "plant-growing-somewhere-odd", tags: ["natural", "plant", "plant-odd"], text: "Find a plant growing somewhere it shouldn't.", kind: "creative", theme: "nature",
    demoAnswers: [["Sidewalk crack weed", 38], ["Moss on wall", 12], ["Gutter sapling", 5], ["Potato sprout", 6], ["Brick plant", 6], ["Roof grass", 3], ["Mushroom indoors", 1]] },
  { id: "bug-friend", tags: ["animal"], text: "Find a small creature going about its day. Don't disturb it.", kind: "objective", theme: "nature",
    demoAnswers: [["Ant", 26], ["Spider", 18], ["Fly", 12], ["Bee", 7], ["Pigeon", 9], ["Squirrel", 10], ["Snail", 4], ["Ladybug", 3], ["Moth", 3], ["Inchworm", 0.6]] },
  { id: "leaf-not-green", tags: ["natural", "plant"], text: "Find a leaf that isn't green.", kind: "objective", theme: "nature",
    demoAnswers: [["Brown leaf", 34], ["Red maple leaf", 16], ["Yellow leaf", 18], ["Purple basil", 1], ["Variegated leaf", 4], ["Coleus", 2], ["Dried herb", 3]] },
  { id: "rock-with-story", tags: ["natural"], text: "Find a rock that looks like it has a story.", kind: "creative", theme: "nature" },
  { id: "sky-right-now", tags: ["natural"], text: "Find the most interesting part of the sky right now.", kind: "creative", theme: "nature" },
  { id: "something-fuzzy-alive", tags: ["natural", "texture:soft"], text: "Find something alive and fuzzy.", kind: "objective", theme: "nature",
    demoAnswers: [["Dog", 30], ["Cat", 28], ["Moss", 6], ["Peach", 4], ["Lamb's ear plant", 1.5], ["Caterpillar", 0.8], ["Squirrel", 4], ["Kiwi", 3], ["Cactus", 3]] },
  { id: "water-reflection", tags: ["natural"], text: "Find a reflection in water.", kind: "objective", theme: "nature",
    demoAnswers: [["Puddle", 34], ["Glass of water", 16], ["Sink", 8], ["Pond", 10], ["River", 6], ["Fountain", 4], ["Dew drop", 1], ["Pet bowl", 2]] },

  // ── Home & everyday objects ──────────────────────────────────────────
  { id: "older-than-you", text: "Find something that is older than you.", kind: "objective", theme: "time",
    demoAnswers: [["Building", 20], ["Tree", 18], ["Book", 12], ["Furniture", 9], ["Coin", 5], ["Photograph", 6], ["Record", 3], ["Cast iron pan", 2], ["Fossil", 0.3], ["Typewriter", 0.4]] },
  { id: "expensive-but-not", everyday: true, text: "Find something that looks expensive but isn't.", kind: "creative", theme: "home",
    demoAnswers: [["Glass bottle", 12], ["Fake plant", 10], ["Candle", 10], ["Costume jewelry", 9], ["Water in a wine glass", 6], ["Marble contact paper", 3], ["Chocolate in foil", 4]] },
  { id: "childhood", everyday: true, text: "Find something that represents your childhood.", kind: "creative", theme: "feeling",
    demoAnswers: [["Stuffed animal", 22], ["Lego", 14], ["Cereal", 10], ["Crayons", 9], ["Swing", 6], ["Video game", 9], ["Bicycle", 5], ["Juice box", 3], ["Glow stars", 1.5], ["Bubble wand", 1]] },
  { id: "unexpectedly-tiny", tags: ["tiny"], everyday: true, text: "Find something unexpectedly tiny.", kind: "creative", theme: "home",
    demoAnswers: [["Tiny bottle", 10], ["Mini figurine", 12], ["Baby carrot", 6], ["Small pinecone", 5], ["Tiny screw", 8], ["Hotel soap", 4], ["Ant", 5], ["Seedling", 3], ["Mini pencil", 3]] },
  { id: "shouldnt-be-there", tags: ["unexpected"], everyday: true, text: "Find something that shouldn't be there.", kind: "creative", theme: "city" },
  { id: "no-sense-context", tags: ["unexpected"], everyday: true, text: "Find something that makes no sense out of context.", kind: "creative", theme: "imagination" },
  { id: "album-cover", tags: ["creative"], everyday: true, text: "Find something that could be an album cover.", kind: "creative", theme: "imagination" },
  { id: "another-planet", everyday: true, text: "Find something that looks like it belongs on another planet.", kind: "creative", theme: "imagination",
    demoAnswers: [["Succulent", 14], ["Mushroom", 10], ["Lamp", 8], ["Moon surface rock", 6], ["Cauliflower", 5], ["Romanesco", 1], ["Dragon fruit", 2], ["Sea urchin", 0.5], ["Lava lamp", 3]] },
  { id: "beauty-ordinary", tags: ["creative"], everyday: true, text: "Find beauty in something ordinary.", kind: "creative", theme: "feeling" },
  { id: "has-wheels", everyday: true, text: "Find something with wheels that isn't a vehicle.", kind: "objective", theme: "home",
    demoAnswers: [["Office chair", 34], ["Suitcase", 24], ["Shopping cart", 8], ["Toy", 6], ["Trash bin", 9], ["Skateboard", 4], ["Pizza cutter", 1], ["Computer mouse", 0.5]] },
  { id: "has-teeth", everyday: true, text: "Find something with teeth that can't bite.", kind: "creative", theme: "home",
    demoAnswers: [["Comb", 30], ["Zipper", 20], ["Saw", 6], ["Gear", 8], ["Key", 9], ["Fork", 7], ["Grater", 4], ["Stapler", 1]] },
  { id: "has-a-tongue", text: "Find something with a tongue that isn't an animal.", kind: "creative", theme: "home",
    demoAnswers: [["Shoe", 60], ["Bell", 8], ["Wood joint", 1], ["Envelope flap", 3], ["Belt", 2]] },
  { id: "handwritten", text: "Find something handwritten that isn't yours.", kind: "objective", theme: "home",
    demoAnswers: [["Sticky note", 24], ["Whiteboard", 16], ["Recipe card", 6], ["Birthday card", 9], ["Chalk sign", 5], ["Old letter", 3], ["Lab notebook", 1]] },
  { id: "makes-sound", text: "Find something that makes a satisfying sound.", kind: "creative", theme: "home",
    demoAnswers: [["Bubble wrap", 22], ["Click pen", 18], ["Keyboard", 12], ["Wind chime", 4], ["Kettle", 6], ["Leaves", 8], ["Jar lid", 6], ["Snap clip", 2]] },
  { id: "three-identical", everyday: true, text: "Find three things that are exactly the same.", kind: "objective", theme: "home",
    demoAnswers: [["Coins", 14], ["Bottles", 14], ["Chairs", 12], ["Cans", 12], ["Eggs", 8], ["Pens", 9], ["Paper clips", 6], ["Dice", 3]] },
  { id: "melts", text: "Find something that melts.", kind: "objective", theme: "home",
    demoAnswers: [["Ice cube", 30], ["Chocolate", 20], ["Candle", 16], ["Butter", 10], ["Ice cream", 9], ["Crayon", 2], ["Snow", 4], ["Cheese", 5]] },
  { id: "can-float", text: "Find something that floats.", kind: "objective", theme: "home",
    demoAnswers: [["Leaf on water", 12], ["Rubber duck", 10], ["Ice", 8], ["Cork", 7], ["Balloon", 9], ["Boat", 6], ["Bubble", 4], ["Orange", 1]] },
  { id: "smells-good", text: "Find something that smells better than it looks.", kind: "creative", theme: "home" },
  { id: "used-every-day", text: "Find something you use every day, from an angle you never see it.", kind: "creative", theme: "home" },
  { id: "broken-useful", text: "Find something broken that still works.", kind: "creative", theme: "home" },
  { id: "transparent", tags: ["texture:transparent"], everyday: true, text: "Find something transparent that isn't glass.", kind: "objective", theme: "texture",
    demoAnswers: [["Plastic bottle", 30], ["Plastic bag", 14], ["Tape", 10], ["Water", 8], ["Ice", 7], ["Jelly", 2], ["Contact lens", 1], ["Insect wing", 0.5], ["Onion skin", 0.6]] },
  { id: "softest", tags: ["texture:soft"], text: "Find the softest thing within 20 steps.", kind: "objective", theme: "texture",
    demoAnswers: [["Pillow", 28], ["Blanket", 22], ["Pet", 12], ["Stuffed animal", 12], ["Sweater", 8], ["Cotton ball", 4], ["Moss", 1], ["Marshmallow", 1]] },
  { id: "rough-texture", tags: ["texture:rough"], text: "Find the roughest texture you can.", kind: "objective", theme: "texture",
    demoAnswers: [["Brick", 20], ["Tree bark", 20], ["Sandpaper", 6], ["Concrete", 14], ["Rug", 6], ["Pineapple", 2], ["Pumice", 0.8]] },
  { id: "shiny-not-metal", tags: ["texture:shiny"], everyday: true, text: "Find something shiny that isn't metal.", kind: "objective", theme: "texture",
    demoAnswers: [["Apple", 12], ["Phone case", 10], ["Plastic", 10], ["Leaf", 6], ["Glass", 12], ["Nail polish", 6], ["Beetle", 0.5], ["Pearl", 1], ["Soap bubble", 3]] },
  { id: "wrinkled", tags: ["texture:wrinkled"], everyday: true, text: "Find something wrinkled.", kind: "objective", theme: "texture",
    demoAnswers: [["Shirt", 28], ["Paper", 18], ["Hands", 8], ["Raisin", 6], ["Sheets", 10], ["Walnut", 3], ["Elephant", 0.1], ["Dried pepper", 1]] },

  // ── City & campus ────────────────────────────────────────────────────
  { id: "arrow", text: "Find an arrow pointing somewhere interesting.", kind: "creative", theme: "city" },
  { id: "lost-item", tags: ["unexpected"], text: "Find a lost item waiting for its owner. Leave it where it is.", kind: "objective", theme: "city",
    demoAnswers: [["Glove", 26], ["Water bottle", 14], ["Hair tie", 9], ["Key", 4], ["Earbud", 3], ["Umbrella", 6], ["Toy", 5], ["Single sock", 6], ["ID lanyard", 2]] },
  { id: "old-sign", tags: ["architecture"], text: "Find a sign that has seen better days.", kind: "creative", theme: "city" },
  { id: "door-color", tags: ["architecture"], text: "Find a door that isn't brown, white, or gray.", kind: "objective", theme: "city",
    demoAnswers: [["Red door", 30], ["Blue door", 22], ["Green door", 18], ["Yellow door", 9], ["Black door", 12], ["Pink door", 2], ["Purple door", 1]] },
  { id: "bench-view", text: "Find the best view from a place to sit.", kind: "creative", theme: "city" },
  { id: "tiny-door", tags: ["architecture", "tiny"], text: "Find a door too small for a person.", kind: "objective", theme: "city",
    demoAnswers: [["Cabinet door", 30], ["Pet door", 12], ["Mailbox", 14], ["Electrical panel", 10], ["Birdhouse", 5], ["Fairy door", 1], ["Dollhouse", 2]] },
  { id: "street-art", tags: ["creative"], text: "Find art that wasn't made for a museum.", kind: "creative", theme: "city" },
  { id: "stairs", tags: ["architecture"], text: "Find stairs with personality.", kind: "creative", theme: "city" },

  // ── Time & feeling ───────────────────────────────────────────────────
  { id: "makes-you-smile", everyday: true, text: "Find something that made you smile today.", kind: "creative", theme: "feeling" },
  { id: "calm", everyday: true, text: "Find the calmest thing nearby.", kind: "creative", theme: "feeling" },
  { id: "measures-time", everyday: true, text: "Find something that measures time but isn't a clock.", kind: "objective", theme: "time",
    demoAnswers: [["Phone", 20], ["Calendar", 24], ["Watch", 22], ["Hourglass", 4], ["Candle", 2], ["Tree rings", 1.5], ["Microwave", 6], ["Sundial", 0.3], ["Metronome", 0.5]] },
  { id: "almost-gone", everyday: true, text: "Find something that's almost gone.", kind: "creative", theme: "time",
    demoAnswers: [["Toothpaste", 18], ["Candle", 10], ["Soap", 12], ["Pencil", 9], ["Toilet paper", 10], ["Chalk", 2], ["Lip balm", 6], ["Crayon", 2]] },
  { id: "brand-new", text: "Find something that is brand new.", kind: "objective", theme: "time",
    demoAnswers: [["New shoes", 14], ["Notebook", 12], ["Leaf bud", 4], ["Package", 12], ["Groceries", 10], ["Pen", 8], ["Sprout", 3], ["Candle", 3]] },
  { id: "worn-by-hands", text: "Find something worn smooth by many hands.", kind: "creative", theme: "time",
    demoAnswers: [["Door handle", 34], ["Railing", 20], ["Stair step", 8], ["Statue", 4], ["Keyboard", 6], ["Wooden spoon", 3], ["Bench armrest", 3]] },
  { id: "underappreciated", text: "Find something everyone walks past without noticing.", kind: "creative", theme: "feeling" },
  { id: "tells-weather", text: "Find a clue about today's weather that isn't the sky.", kind: "creative", theme: "nature" },

  // ── Imagination ──────────────────────────────────────────────────────
  { id: "tiny-world", tags: ["creative", "tiny"], text: "Find a scene that looks like a tiny world.", kind: "creative", theme: "imagination" },
  { id: "movie-still", tags: ["creative"], text: "Find something that looks like a still from a movie.", kind: "creative", theme: "imagination" },
  { id: "secretly-a-monster", everyday: true, text: "Find an object that is secretly a monster.", kind: "creative", theme: "imagination" },
  { id: "museum-label", text: "Find something that deserves its own museum label.", kind: "creative", theme: "imagination" },
  { id: "two-things-friends", text: "Find two objects that look like they're having a conversation.", kind: "creative", theme: "imagination" },
  { id: "map-of-something", everyday: true, text: "Find something that looks like a map.", kind: "creative", theme: "imagination",
    demoAnswers: [["Cracked paint", 12], ["Leaf veins", 14], ["Stain", 10], ["Rust", 8], ["Marble", 6], ["Tree bark", 6], ["Cheese", 2], ["Lichen", 1]] },
  { id: "camouflage", tags: ["unexpected"], text: "Find something camouflaged against its background.", kind: "creative", theme: "imagination" },
  { id: "appears-alive", everyday: true, text: "Find something that looks alive but isn't.", kind: "creative", theme: "imagination",
    demoAnswers: [["Plastic bag", 10], ["Sock", 6], ["Tree stump", 6], ["Coat on a chair", 9], ["Cable", 5], ["Statue", 8], ["Pinecone", 3], ["Leaf pile", 4]] },
  { id: "found-heart", tags: ["shape:heart"], everyday: true, text: "Find a heart shape that happened by accident.", kind: "objective", theme: "shape",
    demoAnswers: [["Leaf", 22], ["Coffee foam", 8], ["Stain", 10], ["Rock", 7], ["Potato chip", 4], ["Cloud", 3], ["Tangled cable", 3], ["Strawberry", 6]] },
  { id: "musical", text: "Find something that could be a musical instrument with no changes.", kind: "creative", theme: "home",
    demoAnswers: [["Pot and spoon", 18], ["Glass of water", 12], ["Rubber band", 10], ["Bottle", 12], ["Railing", 5], ["Bucket", 6], ["Comb", 2], ["Grass blade", 1]] },
];

/** Campus prompt packs, keyed by campus id. */
export const CAMPUS_PROMPTS: Record<string, Prompt[]> = {
  "boston-college": BOSTON_COLLEGE_PROMPTS,
};

export const PROMPTS_BY_ID: Record<string, Prompt> = Object.fromEntries([...PROMPTS, ...Object.values(CAMPUS_PROMPTS).flat()].map((p) => [p.id, p]));

/** Used for the practice round during onboarding. Not part of daily scheduling. */
export const PRACTICE_PROMPT: Prompt = {
  id: "practice-round",
  text: "Find something round.",
  kind: "objective",
  theme: "shape",
  demoAnswers: [["Ball", 18], ["Plate", 16], ["Clock", 10], ["Coin", 10], ["Orange", 8], ["Cup", 10], ["Button", 4], ["Wheel", 6], ["Moon", 0.5], ["Marble", 1]],
};
