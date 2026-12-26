import type { Prompt } from "../types";

/**
 * Boston College prompt pack. Written around things any BC student passes in a
 * normal day: maroon and gold, the Collegiate Gothic buildings, the Heights,
 * study spots, dining halls, game days and finals.
 *
 * Rules: no named people, no ID cards or screens, nothing that needs special
 * access, and nothing that implies the school endorses Outlier.
 * `everyday` prompts can be the main prompt; the rest show up as bonus prompts.
 * demoAnswers only drive the simulated crowd until real players exist.
 */
const C = "boston-college";

export const BOSTON_COLLEGE_PROMPTS: Prompt[] = [
  { id: "bc-maroon-gold", campus: C, everyday: true, tags: ["campus", "color:red"], text: "Find something maroon and gold.", kind: "objective", theme: "color",
    demoAnswers: [["Sweatshirt", 30], ["Banner", 12], ["Water bottle", 10], ["Lanyard", 8], ["Baseball cap", 9], ["Sticker", 8], ["Mug", 5], ["Scarf", 4], ["Autumn leaves", 2], ["Candy wrapper", 0.4]] },
  { id: "bc-architecture", campus: C, everyday: true, tags: ["campus", "architecture"], text: "Capture an interesting architectural detail.", kind: "creative", theme: "city",
    demoAnswers: [["Gothic arch", 20], ["Stained glass", 14], ["Stone carving", 10], ["Tower", 14], ["Window tracery", 6], ["Lamp post", 5], ["Brick pattern", 4], ["Gargoyle", 3], ["Door hinge", 1], ["Drainpipe", 0.4]] },
  { id: "bc-everyone-knows", campus: C, everyday: true, tags: ["campus"], text: "Find something every BC student recognizes.", kind: "creative", theme: "city",
    demoAnswers: [["Gothic tower", 26], ["Eagle statue", 18], ["Library", 10], ["Green Line train", 8], ["Football stadium", 8], ["Campus shuttle", 6], ["Reservoir", 5], ["Dining hall", 6], ["Squirrel", 2], ["Tray return", 0.4]] },
  { id: "bc-study-spot", campus: C, everyday: true, tags: ["campus"], text: "Photograph your favorite study spot.", kind: "creative", theme: "city",
    demoAnswers: [["Library table", 30], ["Dorm desk", 18], ["Coffee shop", 12], ["Dining hall", 10], ["Quad bench", 8], ["Window seat", 6], ["Empty classroom", 6], ["Reading room", 6], ["Under a tree", 2], ["Stairwell", 0.5]] },
  { id: "bc-finals", campus: C, everyday: true, tags: ["campus"], text: "Capture something that represents finals week.", kind: "creative", theme: "feeling",
    demoAnswers: [["Coffee cup", 28], ["Stack of books", 16], ["Laptop at night", 12], ["Energy drink", 10], ["Flashcards", 8], ["Messy desk", 8], ["Highlighters", 6], ["Pizza box", 4], ["Candy stash", 3], ["Therapy dog", 0.6]] },
  { id: "bc-overlooked", campus: C, everyday: true, tags: ["campus", "unexpected"], text: "Find beauty in an overlooked part of campus.", kind: "creative", theme: "feeling",
    demoAnswers: [["Ivy", 12], ["Moss", 10], ["Sunlight on stairs", 9], ["Puddle reflection", 8], ["Wildflower", 7], ["Old door", 6], ["Shadow", 6], ["Cracked step", 5], ["Rust", 3], ["Drain cover", 0.6]] },
  { id: "bc-eagle", campus: C, everyday: true, tags: ["campus", "animal"], text: "Find an eagle that isn't a real bird.", kind: "objective", theme: "imagination",
    demoAnswers: [["Logo on clothing", 34], ["Statue", 14], ["Sticker", 12], ["Flag", 8], ["Drawing", 4], ["Mural", 4], ["Coin", 3], ["Pin", 3], ["Stamp", 0.6], ["Cloud", 0.2]] },
  { id: "bc-pointed-arch", campus: C, tags: ["campus", "architecture", "shape"], text: "Find a pointed arch.", kind: "objective", theme: "shape",
    demoAnswers: [["Doorway", 30], ["Window", 28], ["Hallway", 10], ["Stained glass", 8], ["Gate", 6], ["Bridge", 2], ["Bookshelf", 1], ["Tree branches", 0.5], ["Chair back", 0.3]] },
  { id: "bc-heights-view", campus: C, tags: ["campus"], text: "Show the best view from the Heights.", kind: "creative", theme: "city",
    demoAnswers: [["Boston skyline", 20], ["Reservoir", 18], ["Quad", 14], ["Sunset", 12], ["Trees", 8], ["Football field", 6], ["Rooftops", 5], ["Green Line", 3]] },
  { id: "bc-game-day", campus: C, tags: ["campus"], text: "Find something that says game day.", kind: "creative", theme: "feeling",
    demoAnswers: [["Gold shirt", 26], ["Football", 14], ["Tailgate grill", 10], ["Ticket", 8], ["Pennant", 6], ["Stadium lights", 6], ["Foam finger", 4], ["Face paint", 3]] },
  { id: "bc-only-on-campus", campus: C, tags: ["campus"], text: "Find something that would only make sense on a college campus.", kind: "creative", theme: "city",
    demoAnswers: [["Flyers on a board", 20], ["Chalk sidewalk ad", 12], ["Laundry room", 12], ["Backpack pile", 10], ["Lanyard", 8], ["Scooter", 6], ["Shower caddy", 6], ["Ramen stack", 6], ["Bike rack", 8]] },
  { id: "bc-dining-creation", campus: C, tags: ["campus", "food"], text: "Build the most creative plate you can in a dining hall.", kind: "creative", theme: "home",
    demoAnswers: [["Soft serve", 14], ["Stir fry", 12], ["Salad mountain", 10], ["Waffle", 10], ["Cereal mix", 8], ["Wrap", 8], ["Sushi", 4], ["Pizza bagel", 4]] },
];
