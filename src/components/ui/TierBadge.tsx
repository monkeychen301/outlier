import { ONE_OF_A_FIND, TIER_META, type RarityTier } from "@/lib/scoring/rarity";

const RAINBOW = "linear-gradient(90deg,#FF5E5E,#FFB347,#FFE83F,#6BE36B,#4FB3FF,#9C6BFF)";

export function TierBadge({ tier, size = "sm" }: { tier: RarityTier; size?: "sm" | "lg" }) {
  const meta = TIER_META[tier];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink font-display font-semibold text-ink ${size === "lg" ? "px-3.5 py-1 text-base" : "px-2.5 py-0.5 text-xs"}`}
      style={{ background: tier === "outlier" ? RAINBOW : meta.color }}
    >
      {meta.label}
    </span>
  );
}

export function OneOfAFindBadge({ size = "sm" }: { size?: "sm" | "lg" }) {
  return (
    <span
      title={ONE_OF_A_FIND.blurb}
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-ink font-display font-semibold text-sun ${size === "lg" ? "px-3.5 py-1 text-base" : "px-2.5 py-0.5 text-xs"}`}
    >
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 9.6 6l4.4.2-3.5 2.8 1.3 4.5L8 10.8l-3.8 2.7 1.3-4.5L2 6.2 6.4 6z" fill="currentColor" /></svg>
      {ONE_OF_A_FIND.label}
    </span>
  );
}
