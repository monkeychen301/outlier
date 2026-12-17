import { TIER_META, type RarityTier } from "@/lib/scoring/rarity";

export function TierBadge({ tier, size = "sm" }: { tier: RarityTier; size?: "sm" | "lg" }) {
  const meta = TIER_META[tier];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-display font-bold uppercase tracking-wider ${size === "lg" ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-[11px]"}`}
      style={{ color: meta.color, background: `color-mix(in oklab, ${meta.color} 16%, transparent)` }}
    >
      <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: meta.color }} />
      {meta.label}
    </span>
  );
}
