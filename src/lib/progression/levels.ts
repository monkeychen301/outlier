/**
 * Levels: reaching level L takes 50·L·(L−1) XP in total.
 * L2 = 100, L3 = 300, L5 = 1,000, L10 = 4,500, L20 = 19,000.
 * Early levels arrive within the first few days; later ones are long-term goals.
 */
export function xpForLevel(level: number): number {
  return 50 * level * (level - 1);
}

export function levelForXp(xp: number): number {
  return Math.max(1, Math.floor((1 + Math.sqrt(1 + Math.max(0, xp) / 12.5)) / 2));
}

export function levelProgress(xp: number) {
  const level = levelForXp(xp);
  const floor = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, xp, intoLevel: xp - floor, needed: next - floor, toNext: next - xp, fraction: (xp - floor) / (next - floor) };
}

/** XP values. Kept in one place so balancing is easy. */
export const XP = {
  mainValid: 60,
  bonusValid: 25,
  rarity: { camouflaged: 0, spotted: 10, colorShift: 20, wildFind: 35, standout: 60, outlier: 100 } as Record<string, number>,
  oneOfAFind: 50,
  explorePhoto: 10,
  /** Exploration photos that earn photo XP per day (anti-farming). */
  explorePhotosPerDay: 8,
  newCategory: 15,
  journalSlot: 10,
} as const;
