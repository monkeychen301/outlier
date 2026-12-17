/** Ollie's voice: short, warm, never guilt-trippy. */
import { seededRandom } from "../random";

const GREETINGS = {
  morning: ["Morning! Today's prompt is a good one.", "Good morning, explorer.", "Fresh day, fresh finds."],
  afternoon: ["Spotted anything odd today?", "Afternoon light is great for photos.", "Keep your eyes open on the walk back."],
  evening: ["Evening walks are full of surprises.", "Golden hour, anyone?", "Still time for one good find."],
  night: ["Night owl hunt? I'm in.", "Shadows are extra dramatic tonight.", "Rest up. There's a new hunt soon."],
};

export function greeting(hour: number, seed: string, done: boolean): string {
  if (done) return pick(["You played today. Want to try a SideQuest?", "Nice hunting today!", "Results unlock when the hunt closes."], seed);
  const bucket = hour < 12 ? "morning" : hour < 17 ? "afternoon" : hour < 21 ? "evening" : "night";
  return pick(GREETINGS[bucket], seed);
}

export function reaction(tier: string | null, valid: boolean): string {
  if (!valid) return "Hmm, that one didn't count. Want to try again?";
  switch (tier) {
    case "outlier": return "WHOA. Almost nobody found that!";
    case "exceptional": return "That's an incredible find!";
    case "rare": return "Ooh, rare! Nicely spotted.";
    case "unusual": return "Off the beaten path. I like it.";
    case "common": return "A classic! Points are points.";
    default: return "Great find! I'll remember that one.";
  }
}

function pick(list: string[], seed: string) {
  return list[Math.floor(seededRandom(seed)() * list.length)];
}
