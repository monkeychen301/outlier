/** Discovery Journal collections: curated, expandable field-guide pages. */
import { countSlots, fillSlots, type FilledSlot, type Slot } from "./slots";
import type { Discovery } from "../store/types";

export interface Collection {
  id: string;
  name: string;
  blurb: string;
  theme: "nature" | "animals" | "architecture" | "colors" | "patterns" | "everyday" | "campus" | "creative" | "seasonal" | "unexpected";
  slots: Slot[];
  /** Cosmetic unlocked on completion. */
  reward: string;
  xp: number;
}

const color = (c: string, label: string): Slot => ({ id: `color-${c}`, label, match: ["natural", `color:${c}`] });

export const COLLECTIONS: Collection[] = [
  {
    id: "natural-colors", name: "Natural Colors", theme: "colors", reward: "skin-rainbow", xp: 200,
    blurb: "One of every color, grown not made.",
    slots: [color("red", "Red"), color("orange", "Orange"), color("yellow", "Yellow"), color("green", "Green"), color("blue", "Blue"), color("purple", "Purple"), color("white", "White")],
  },
  { id: "plants", name: "Interesting Plants", theme: "nature", reward: "hat-sprout", xp: 150, blurb: "Leaves, sprouts and stubborn weeds.", slots: countSlots(5, ["plant"], "Plant", "plant") },
  { id: "faces", name: "Hidden Faces", theme: "unexpected", reward: "expr-silly", xp: 150, blurb: "Things that are definitely looking at you.", slots: countSlots(5, ["face"], "Face", "face") },
  {
    id: "shapes", name: "Architectural Shapes", theme: "architecture", reward: "skin-city", xp: 200, blurb: "The geometry hiding in buildings.",
    slots: [
      { id: "arch-circle", label: "Round", match: ["architecture", "shape:circle"] },
      { id: "arch-triangle", label: "Triangle", match: ["architecture", "shape:triangle"] },
      { id: "arch-square", label: "Square", match: ["architecture", "shape:square"] },
      { id: "arch-spiral", label: "Spiral", match: ["architecture", "shape:spiral"] },
      ...countSlots(2, ["architecture"], "Detail", "arch-any"),
    ],
  },
  {
    id: "textures", name: "Unique Textures", theme: "patterns", reward: "pattern-scales", xp: 150, blurb: "Close-ups you can almost feel.",
    slots: ["rough", "soft", "shiny", "transparent", "wrinkled"].map((t) => ({ id: `tex-${t}`, label: t[0].toUpperCase() + t.slice(1), match: [`texture:${t}`] })),
  },
  { id: "shadows", name: "Unusual Shadows", theme: "creative", reward: "skin-midnight", xp: 150, blurb: "Light's more interesting half.", slots: countSlots(4, ["shadow"], "Shadow", "shadow") },
  { id: "everyday", name: "Everyday Objects", theme: "everyday", reward: "acc-camera", xp: 150, blurb: "Ordinary things, seen properly.", slots: countSlots(8, ["object"], "Object", "obj") },
  {
    id: "animals", name: "Neighborhood Animals", theme: "animals", reward: "acc-birdbuddy", xp: 200, blurb: "Photographed from a respectful distance.",
    slots: [
      { id: "an-bird", label: "Bird", match: ["bird"] },
      { id: "an-insect", label: "Bug", match: ["insect"] },
      { id: "an-squirrel", label: "Squirrel", match: ["squirrel"] },
      { id: "an-dog", label: "Dog", match: ["dog"] },
      { id: "an-cat", label: "Cat", match: ["cat"] },
    ],
  },
  { id: "symmetry", name: "Symmetry", theme: "patterns", reward: "scene-lake", xp: 150, blurb: "Perfect halves in an imperfect world.", slots: countSlots(3, ["symmetry"], "Mirror", "sym") },
  { id: "campus", name: "Campus Discoveries", theme: "campus", reward: "skin-campus", xp: 200, blurb: "Details you walk past every day.", slots: countSlots(5, ["campus"], "Find", "campus") },
  { id: "winter", name: "Winter Wonders", theme: "seasonal", reward: "skin-glacier", xp: 150, blurb: "Seasonal: frost, snow and cozy things.", slots: countSlots(4, ["season:winter"], "Wonder", "winter") },
];

export interface CollectionProgress {
  collection: Collection;
  slots: FilledSlot[];
  found: number;
  complete: boolean;
}

export function collectionProgress(discoveries: Discovery[]): CollectionProgress[] {
  return COLLECTIONS.map((collection) => {
    const slots = fillSlots(collection.slots, discoveries);
    const found = slots.filter((s) => s.discovery).length;
    return { collection, slots, found, complete: found === slots.length };
  });
}
