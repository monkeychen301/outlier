import { describe, expect, it } from "vitest";
import { competitionRanks, DEFAULT_SCORING, percentileBeaten, roundScore, scoreAnswer } from "./rarity";

describe("scoreAnswer", () => {
  it("gives zero for invalid and skipped answers", () => {
    expect(scoreAnswer({ verdict: "invalid", categoryCount: 1, totalValid: 1000 }).score).toBe(0);
    expect(scoreAnswer({ verdict: "skipped", categoryCount: 0, totalValid: 1000 }).score).toBe(0);
  });

  it("rewards rarer answers with more points", () => {
    const common = scoreAnswer({ verdict: "valid", categoryCount: 600, totalValid: 2000 });
    const uncommon = scoreAnswer({ verdict: "valid", categoryCount: 80, totalValid: 2000 });
    const rare = scoreAnswer({ verdict: "valid", categoryCount: 2, totalValid: 2000 });
    expect(common.score).toBeLessThan(uncommon.score);
    expect(uncommon.score).toBeLessThan(rare.score);
    expect(rare.score).toBeGreaterThanOrEqual(95);
    expect(rare.tier).toBe("outlier");
    expect(common.tier).toBe("camouflaged");
  });

  it("never drops a valid answer below the minimum", () => {
    const s = scoreAnswer({ verdict: "valid", categoryCount: 1000, totalValid: 1000 });
    expect(s.score).toBeGreaterThanOrEqual(DEFAULT_SCORING.minValidScore);
  });

  it("does not hand out max scores when only a few people played", () => {
    const lonely = scoreAnswer({ verdict: "valid", categoryCount: 1, totalValid: 1 });
    expect(lonely.score).toBeLessThan(60);
    expect(lonely.tier).not.toBe("outlier");
  });

  it("reserves Outlier for meaningful sample sizes", () => {
    expect(scoreAnswer({ verdict: "valid", categoryCount: 1, totalValid: 200 }).tier).not.toBe("outlier");
    expect(scoreAnswer({ verdict: "valid", categoryCount: 1, totalValid: 800 }).tier).toBe("outlier");
  });

  it("orders the six Ollie tiers by rarity", () => {
    const tiers = [600, 150, 70, 30, 10, 1].map((c) => scoreAnswer({ verdict: "valid", categoryCount: c, totalValid: 2000 }).tier);
    expect(tiers).toEqual(["camouflaged", "spotted", "colorShift", "wildFind", "standout", "outlier"]);
  });

  it("awards One of a Find only for unique, confident answers in a big enough crowd", () => {
    expect(scoreAnswer({ verdict: "valid", categoryCount: 1, totalValid: 400 }).oneOfAFind).toBe(true);
    expect(scoreAnswer({ verdict: "valid", categoryCount: 1, totalValid: 50 }).oneOfAFind).toBe(false);
    expect(scoreAnswer({ verdict: "valid", categoryCount: 2, totalValid: 4000 }).oneOfAFind).toBe(false);
    expect(scoreAnswer({ verdict: "uncertain", categoryCount: 1, totalValid: 4000 }).oneOfAFind).toBe(false);
  });

  it("caps uncertain answers until reviewed", () => {
    const s = scoreAnswer({ verdict: "uncertain", categoryCount: 1, totalValid: 2000 });
    expect(s.score).toBe(DEFAULT_SCORING.uncertainCap);
    expect(s.provisional).toBe(true);
  });

  it("gives identical scores to players in the same category", () => {
    const a = scoreAnswer({ verdict: "valid", categoryCount: 37, totalValid: 1500 });
    const b = scoreAnswer({ verdict: "valid", categoryCount: 37, totalValid: 1500 });
    expect(a).toEqual(b);
  });

  it("is always an integer between 0 and 100", () => {
    for (let c = 1; c <= 3000; c += 97) {
      const s = scoreAnswer({ verdict: "valid", categoryCount: c, totalValid: 3000 }).score;
      expect(Number.isInteger(s)).toBe(true);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
    }
  });
});

describe("ranking helpers", () => {
  it("rounds half up", () => {
    expect(roundScore(49.5)).toBe(50);
    expect(roundScore(49.49)).toBe(49);
  });
  it("uses competition ranking for ties", () => {
    expect(competitionRanks([300, 450, 300, 120])).toEqual([2, 1, 2, 4]);
  });
  it("counts ties as half when computing percentile", () => {
    expect(percentileBeaten(200, [100, 200, 300, 400])).toBe(37.5);
  });
});
