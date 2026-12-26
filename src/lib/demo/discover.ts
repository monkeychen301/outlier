/**
 * DEMO ONLY: sample Discover entries. No real players' photos are shown; each
 * entry is an illustrated placeholder card. Only closed hunts appear, so
 * nobody sees answers to a hunt that's still open.
 */
import { PROMPTS, PROMPTS_BY_ID } from "../prompts/data";
import { promptsForHunt } from "../prompts/schedule";
import { hashString, seededRandom } from "../random";
import { addDays, LAUNCH_HUNT_ID } from "../time";
import { rarestFinds } from "./crowd";
import { demoPlayers } from "./players";

export type Collection = "rarest" | "favorites" | "funniest" | "creative" | "unexpected";

export const COLLECTIONS: Array<{ id: Collection; label: string }> = [
  { id: "rarest", label: "Rarest" },
  { id: "favorites", label: "Community favorites" },
  { id: "funniest", label: "Funniest" },
  { id: "creative", label: "Most creative" },
  { id: "unexpected", label: "Unexpected" },
];

export interface DiscoverItem {
  id: string;
  huntId: string;
  promptId: string;
  title: string;
  byline: string;
  bylineHue: number;
  likes: number;
  collection: Collection;
  art: { hue: number; shape: number; rot: number };
}

const CAPTIONS: Record<Exclude<Collection, "rarest">, string[]> = {
  favorites: ["Morning light through a jar of lentils", "Frost drawing ferns on a car window", "A puddle holding the whole sky", "Steam curling off a cold coffee", "Library stairs at golden hour", "One red leaf on a gray bench"],
  funniest: ["A sock that looks personally offended", "Parking cone wearing a leaf hat", "Two outlets gossiping", "A potato with strong opinions", "Pigeon inspecting a parking ticket", "A stapler mid-yawn"],
  creative: ["Shadow of a fork becomes a city skyline", "Spilled rice as a galaxy", "Keyboard keys spelling NOPE", "A colander as a planetarium", "Bubble wrap moonscape", "Tape roll eclipse"],
  unexpected: ["A tiny mushroom growing in a radiator", "A message in a library book from 1974", "A seashell in the middle of campus", "Snow on exactly one flower", "A ladybug on a laptop hinge", "A door painted on a wall"],
};

/** With a campus, entries come from that campus's hunts and players (the campus gallery). */
export function discoverItems(today: string, days = 7, campus?: { id: string; name: string } | null): DiscoverItem[] {
  const everyone = demoPlayers();
  const locals = campus ? everyone.filter((p) => p.university === campus.name) : [];
  const players = locals.length >= 10 ? locals : everyone;
  const items: DiscoverItem[] = [];
  for (let d = 1; d <= days; d++) {
    const huntId = addDays(today, -d);
    if (huntId < LAUNCH_HUNT_ID) continue;
    const prompts = promptsForHunt(huntId, campus?.id);
    for (const p of prompts) {
      for (const c of rarestFinds(huntId, p, 1)) {
        const rand = seededRandom(`disc:${huntId}:${p.id}:${c.key}`);
        const who = players[Math.floor(rand() * players.length)];
        items.push({
          id: `${campus?.id ?? "all"}:${huntId}:${p.id}:${c.key}`, huntId, promptId: p.id, title: c.category, byline: who.username, bylineHue: who.hue,
          likes: 20 + Math.floor(rand() * 400), collection: "rarest",
          art: { hue: Math.floor(rand() * 360), shape: Math.floor(rand() * 4), rot: Math.floor(rand() * 90) },
        });
      }
    }
    for (const col of Object.keys(CAPTIONS) as Array<keyof typeof CAPTIONS>) {
      const rand = seededRandom(`disc:${campus?.id ?? "all"}:${huntId}:${col}`);
      const caption = CAPTIONS[col][(d + hashString(col)) % CAPTIONS[col].length];
      const creative = prompts.filter((p) => p.kind === "creative");
      const prompt = creative[Math.floor(rand() * creative.length)] ?? PROMPTS[0];
      const who = players[Math.floor(rand() * players.length)];
      items.push({
        id: `${campus?.id ?? "all"}:${huntId}:${col}`, huntId, promptId: prompt.id, title: caption, byline: who.username, bylineHue: who.hue,
        likes: 60 + Math.floor(rand() * 900), collection: col,
        art: { hue: Math.floor(rand() * 360), shape: Math.floor(rand() * 4), rot: Math.floor(rand() * 90) },
      });
    }
  }
  return items;
}

export function promptLabel(id: string) {
  return PROMPTS_BY_ID[id]?.text ?? "";
}
