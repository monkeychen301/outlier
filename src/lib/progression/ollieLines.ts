/** Ollie's voice: short, warm, never guilt-trippy. */
import { seededRandom } from "../random";

const GREETINGS = {
  morning: ["Morning! Today's prompt is a good one.", "Good morning, explorer.", "Fresh day, fresh finds."],
  afternoon: ["Spotted anything odd today?", "Afternoon light is great for photos.", "Keep your eyes open on the walk back."],
  evening: ["Evening walks are full of surprises.", "Golden hour, anyone?", "Still time for one good find."],
  night: ["Night owl hunt? I'm in.", "Shadows are extra dramatic tonight.", "One good find before bed?"],
};

export function greeting(hour: number, seed: string, done: boolean): string {
  if (done) return pick(["You played today. Want to try a SideQuest?", "Nice hunting today!", "Results unlock when the hunt closes."], seed);
  const bucket = hour < 12 ? "morning" : hour < 17 ? "afternoon" : hour < 21 ? "evening" : "night";
  return pick(GREETINGS[bucket], seed);
}

export function reaction(tier: string | null, valid: boolean): string {
  if (!valid) return "Hmm, that one didn't count. Want to try again?";
  switch (tier) {
    case "outlier": return "I'M EVERY COLOR AT ONCE. Almost nobody found that!";
    case "standout": return "Look at me glow! That's a standout find.";
    case "wildFind": return "Purple AND pink? That's a wild find!";
    case "colorShift": return "Ooh, I'm shifting blue! Nicely spotted.";
    case "spotted": return "Spotted! A little off the beaten path.";
    case "camouflaged": return "Lots of people found this too, so I'm blending in. Points are points!";
    default: return "Great find! I'll remember that one.";
  }
}

function pick(list: string[], seed: string) {
  return list[Math.floor(seededRandom(seed)() * list.length)];
}
