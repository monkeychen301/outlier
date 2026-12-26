/** SideQuests: optional, self-paced exploration missions. */
import { countSlots, fillSlots, type FilledSlot, type Slot } from "./slots";
import type { Discovery, QuestState } from "../store/types";

export interface Quest {
  id: string;
  title: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
  theme: string;
  slots: Slot[];
  reward: string;
  xp: number;
  tip: string;
}

export const QUESTS: Quest[] = [
  { id: "first-steps", title: "First Steps", difficulty: "Easy", theme: "Getting started", reward: "hat-safari", xp: 100,
    description: "Photograph any three different things that catch your eye.", tip: "Anything counts. Start with what's on your desk.", slots: countSlots(3, [], "Find", "fs") },
  { id: "hidden-in-plain-sight", title: "Hidden in Plain Sight", difficulty: "Easy", theme: "Unexpected", reward: "glasses-sun", xp: 150,
    description: "Find three different objects that look like faces.", tip: "Outlets, car fronts and cabinet handles are classics. Find better ones.", slots: countSlots(3, ["face"], "Face", "hips") },
  { id: "urban-jungle", title: "Urban Jungle", difficulty: "Medium", theme: "Nature", reward: "skin-forest", xp: 250,
    description: "Discover five plants growing somewhere they really shouldn't.", tip: "Check sidewalk cracks, gutters and old brick walls.", slots: countSlots(5, ["plant-odd"], "Plant", "uj") },
  { id: "color-collector", title: "Color Collector", difficulty: "Hard", theme: "Colors", reward: "pattern-rainbow", xp: 300,
    description: "Photograph seven naturally occurring colors.", tip: "Fruit bowls and flower beds are color goldmines.",
    slots: ["red", "orange", "yellow", "green", "blue", "purple", "white"].map((c) => ({ id: `cc-${c}`, label: c[0].toUpperCase() + c.slice(1), match: ["natural", `color:${c}`] })) },
  { id: "shape-hunter", title: "Shape Hunter", difficulty: "Medium", theme: "Patterns", reward: "pattern-geo", xp: 250,
    description: "Discover a circle, triangle, square, spiral and hexagon in the wild.", tip: "Pencils are hexagons. Snail shells are spirals.",
    slots: ["circle", "triangle", "square", "spiral", "hexagon"].map((s) => ({ id: `sh-${s}`, label: s[0].toUpperCase() + s.slice(1), match: [`shape:${s}`] })) },
  { id: "campus-spirit", title: "Campus Spirit", difficulty: "Easy", theme: "Campus", reward: "hat-campus", xp: 150,
    description: "Make three campus finds. Campus prompts in the Daily Hunt count too.", tip: "School colors, a favorite study spot, the view from your dorm.", slots: countSlots(3, ["campus"], "Campus find", "cs") },
  { id: "campus-explorer", title: "Campus Explorer", difficulty: "Medium", theme: "Campus", reward: "pack-campus", xp: 250,
    description: "Discover five architectural or natural details around your campus.", tip: "Look up: carvings, weathervanes, odd windows.", slots: countSlots(5, ["campus"], "Detail", "ce") },
  { id: "tiny-wonders", title: "Tiny Wonders", difficulty: "Medium", theme: "Tiny things", reward: "hat-mini", xp: 200,
    description: "Discover five interesting things smaller than a coin.", tip: "Get close. Seeds, screws, buds and bugs all count.", slots: countSlots(5, ["tiny"], "Tiny find", "tw") },
  { id: "window-to-the-world", title: "Window to the World", difficulty: "Medium", theme: "Architecture", reward: "scene-explorer", xp: 250,
    description: "Find five views through windows, arches or doorways, from public places.", tip: "Describe it as a view through something.", slots: countSlots(5, ["frame-view"], "View", "ww") },
  { id: "golden-hour", title: "Golden Hour", difficulty: "Easy", theme: "Light", reward: "scene-sunset", xp: 150,
    description: "Capture something lit by warm, golden natural light.", tip: "The hour after sunrise or before sunset.", slots: countSlots(1, ["light:golden"], "Golden light", "gh") },
  { id: "texture-tour", title: "Texture Tour", difficulty: "Medium", theme: "Patterns", reward: "acc-scarf", xp: 200,
    description: "Find something rough, soft, shiny, transparent and wrinkled.", tip: "Your kitchen has all five.",
    slots: ["rough", "soft", "shiny", "transparent", "wrinkled"].map((t) => ({ id: `tt-${t}`, label: t[0].toUpperCase() + t.slice(1), match: [`texture:${t}`] })) },
  { id: "bird-watcher", title: "Bird Watcher", difficulty: "Hard", theme: "Animals", reward: "acc-binoculars", xp: 250,
    description: "Photograph three different kinds of birds. Keep your distance.", tip: "Patience beats chasing. Never disturb nests.", slots: countSlots(3, ["bird"], "Bird", "bw") },
];

export const QUESTS_BY_ID = Object.fromEntries(QUESTS.map((q) => [q.id, q]));

export type QuestStatus = "available" | "active" | "ready" | "claimed";

export interface QuestProgress {
  quest: Quest;
  status: QuestStatus;
  slots: FilledSlot[];
  found: number;
}

/** Only discoveries made after the quest was started count toward it. */
export function questProgress(quest: Quest, state: QuestState | undefined, discoveries: Discovery[]): QuestProgress {
  if (!state) return { quest, status: "available", slots: quest.slots.map((slot) => ({ slot, discovery: null })), found: 0 };
  const slots = fillSlots(quest.slots, discoveries, state.startedAt);
  const found = slots.filter((s) => s.discovery).length;
  const status: QuestStatus = state.claimedAt ? "claimed" : found === slots.length ? "ready" : "active";
  return { quest, status, slots, found };
}

export function allQuestProgress(quests: Record<string, QuestState>, discoveries: Discovery[]): QuestProgress[] {
  return QUESTS.map((q) => questProgress(q, quests[q.id], discoveries));
}
