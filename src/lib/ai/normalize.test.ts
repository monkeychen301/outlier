import { describe, expect, it } from "vitest";
import { categoryKey, fallbackCategory, matchCategory } from "./normalize";
import { DemoVisionProvider } from "./demo-provider";
import { PROMPTS_BY_ID } from "../prompts/data";

const RED = ["Apple", "Strawberry", "Maple leaf", "Cardinal", "Red bell pepper"];

describe("answer grouping", () => {
  it("groups synonymous descriptions into one category", () => {
    expect(matchCategory("apple", RED)).toBe("Apple");
    expect(matchCategory("A red apple", RED)).toBe("Apple");
    expect(matchCategory("Macintosh apple", RED)).toBe("Apple");
    expect(matchCategory("granny smith", RED)).toBe("Apple");
    expect(matchCategory("strawberries", RED)).toBe("Strawberry");
  });
  it("prefers the most specific category", () => {
    expect(matchCategory("red bell pepper", [...RED, "Bell pepper"])).toBe("Red bell pepper");
  });
  it("builds stable keys and fallbacks", () => {
    expect(categoryKey("Maple Leaves")).toBe("maple-leaf");
    expect(fallbackCategory("a tiny red tricycle")).toBe("Tricycle");
    expect(fallbackCategory("cardinal on a fence")).toBe("Cardinal");
    expect(fallbackCategory("moss growing in a sidewalk crack")).toBe("Moss");
  });
});

describe("demo provider", () => {
  const ai = new DemoVisionProvider();
  it("enforces letter rules", async () => {
    const p = PROMPTS_BY_ID["letter-z"];
    expect((await ai.analyze({ prompt: p, image: null, playerHint: "zipper" })).verdict).toBe("valid");
    expect((await ai.analyze({ prompt: p, image: null, playerHint: "banana" })).verdict).toBe("invalid");
  });
  it("flags hedged answers for review", async () => {
    const p = PROMPTS_BY_ID["naturally-red"];
    const r = await ai.analyze({ prompt: p, image: null, playerHint: "maybe a cardinal?" });
    expect(r.verdict).toBe("uncertain");
    expect(r.flags.needsReview).toBe(true);
  });
  it("rejects non-answers", async () => {
    const p = PROMPTS_BY_ID["naturally-red"];
    expect((await ai.analyze({ prompt: p, image: null, playerHint: "idk" })).verdict).toBe("invalid");
  });
});
