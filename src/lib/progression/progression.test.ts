import { describe, expect, it } from "vitest";
import { levelForXp, xpForLevel } from "./levels";
import { fillSlots, countSlots } from "./slots";
import { award, syncDerivedXp, unlockedItems, totalXp, diffRewards } from "./rewards";
import { questProgress, QUESTS_BY_ID } from "./quests";
import { inferTags } from "../ai/tags";
import { EMPTY_STATE, type Discovery, type GameState } from "../store/types";
import { migrate } from "../store/migrate";
import { promptsForHunt } from "../prompts/schedule";

const disc = (id: string, category: string, tags: string[], at = 1000): Discovery => ({
  id, at, source: "explore", subject: category, category, categoryKey: category.toLowerCase(), tags,
});

describe("levels", () => {
  it("round-trips level thresholds", () => {
    for (let l = 1; l < 30; l++) {
      expect(levelForXp(xpForLevel(l))).toBe(l);
      expect(levelForXp(xpForLevel(l + 1) - 1)).toBe(l);
    }
  });
});

describe("slots", () => {
  it("does not let the same answer fill two identical slots", () => {
    const slots = countSlots(3, ["face"], "Face", "f");
    const filled = fillSlots(slots, [disc("a", "Outlet", ["face"], 1), disc("b", "Outlet", ["face"], 2), disc("c", "Car", ["face"], 3)]);
    expect(filled.filter((f) => f.discovery).length).toBe(2);
  });
  it("only counts discoveries after a quest starts", () => {
    const q = QUESTS_BY_ID["hidden-in-plain-sight"];
    const ds = [disc("a", "Outlet", ["face"], 100), disc("b", "Car", ["face"], 300)];
    expect(questProgress(q, { startedAt: 200 }, ds).found).toBe(1);
  });
});

describe("reward ledger", () => {
  it("is idempotent", () => {
    let s: GameState = EMPTY_STATE;
    s = award(s, "x", 50, "test");
    s = award(s, "x", 50, "test");
    expect(totalXp(s)).toBe(50);
    const synced = syncDerivedXp({ ...s, discoveries: [disc("a", "Apple", ["natural", "color:red"])] });
    expect(syncDerivedXp(synced).xp.length).toBe(synced.xp.length);
  });
  it("unlocks a collection reward on completion", () => {
    const colors = ["red", "orange", "yellow", "green", "blue", "purple", "white"];
    const s = syncDerivedXp({ ...EMPTY_STATE, discoveries: colors.map((c, i) => disc(c, `Thing ${c}`, ["natural", `color:${c}`], i)) });
    expect(unlockedItems(s).has("skin-rainbow")).toBe(true);
    const d = diffRewards(EMPTY_STATE, s);
    expect(d.unlocked.map((u) => u.id)).toContain("skin-rainbow");
  });
});

describe("tags", () => {
  it("infers journal tags from descriptions", () => {
    expect(inferTags("moss growing in a sidewalk crack")).toEqual(expect.arrayContaining(["plant", "plant-odd", "natural"]));
    expect(inferTags("a red apple")).toEqual(expect.arrayContaining(["color:red", "natural"]));
    expect(inferTags("coffee mug")).toContain("object");
  });
});

describe("schedule", () => {
  it("gives one main prompt plus three distinct bonus prompts", () => {
    const p = promptsForHunt("2026-12-20");
    expect(p).toHaveLength(4);
    expect(p[0].everyday).toBe(true);
    expect(new Set(p.map((x) => x.id)).size).toBe(4);
  });

  it("gives campus players campus prompts while keeping a general prompt anyone can do", () => {
    for (const day of ["2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"]) {
      const p = promptsForHunt(day, "boston-college");
      expect(p).toHaveLength(4);
      expect(new Set(p.map((x) => x.id)).size).toBe(4);
      expect(p.some((x) => x.campus === "boston-college")).toBe(true);
      expect(p.some((x) => !x.campus)).toBe(true);
      expect(p[0].everyday).toBe(true);
    }
    const mains = ["2026-12-20", "2026-12-21"].map((d) => promptsForHunt(d, "boston-college")[0]);
    expect(mains.filter((m) => m.campus).length).toBe(1);
  });

  it("ignores unknown campuses", () => {
    expect(promptsForHunt("2026-12-20", "nowhere").map((p) => p.id)).toEqual(promptsForHunt("2026-12-20").map((p) => p.id));
  });
});

describe("migration", () => {
  it("upgrades v1 saves and keeps answers as discoveries", () => {
    const v1 = {
      profile: { username: "a", country: null, university: null, hue: 1, createdAt: 1, settings: {} },
      hunts: { "2026-12-17": { promptIds: ["x"], answers: { x: { promptId: "x", status: "submitted", submittedAt: 5, analysis: { verdict: "valid", subject: "Apple", category: "Apple", categoryKey: "apple" } } }, index: 1, startedAt: 1, completedAt: 6 } },
    };
    const s = migrate(v1);
    expect(s.version).toBe(2);
    expect(s.profile?.ollie.skin).toBe("skin-original");
    expect(s.discoveries).toHaveLength(1);
  });
});
