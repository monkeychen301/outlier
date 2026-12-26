"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { OllieSvg } from "./OllieSvg";
import { Burst } from "@/components/hunt/Burst";
import { TIER_SKINS } from "@/lib/progression/cosmetics";
import { reaction } from "@/lib/progression/ollieLines";
import { TIER_META, type RarityTier } from "@/lib/scoring/rarity";
import type { OllieLook } from "@/lib/store/types";

export type RevealPhase = "blend" | "shift" | "done";

const TIER_BURST: Record<RarityTier, string[]> = {
  camouflaged: ["#9DAA86", "#C3CCAE", "#7A6E54"],
  spotted: ["#5BE36A", "#C6FF37", "#FFD23F"],
  colorShift: ["#3FA9FF", "#2EE6D6", "#C2F4FF"],
  wildFind: ["#A35CFF", "#FF5CC8", "#FFE14D"],
  standout: ["#FFD23F", "#FF7A1C", "#FFF4C4"],
  outlier: ["#FF5E5E", "#FFB347", "#FFE83F", "#6BE36B", "#4FB3FF", "#9C6BFF", "#FF6FB5"],
};

/**
 * Ollie's signature color change. Ollie starts camouflaged, then a wave of
 * color sweeps over him in the shade of the answer's rarity tier. The rarer the
 * answer, the brighter Ollie gets.
 */
export function RarityReveal({
  tier, look, startDelayMs = 1400, onPhase, className = "", speech = true,
}: { tier: RarityTier | null; look: OllieLook; startDelayMs?: number; onPhase?: (p: RevealPhase) => void; className?: string; speech?: boolean }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<RevealPhase>("blend");
  const final = tier ?? "camouflaged";
  const changes = !!tier && tier !== "camouflaged";

  useEffect(() => {
    const a = setTimeout(() => setPhase("shift"), reduce ? 200 : startDelayMs);
    const b = setTimeout(() => setPhase("done"), reduce ? 300 : startDelayMs + 1300);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [startDelayMs, reduce]);
  useEffect(() => { onPhase?.(phase); }, [phase, onPhase]);

  const meta = TIER_META[final];
  const say = !speech ? null : phase === "blend" ? "Blending in… let's see how rare your find was." : phase === "done" ? (tier ? reaction(tier, true) : "That one didn't count, so I'm staying camouflaged.") : null;
  // Only the colors change; the player's pattern, hat and gear stay on.
  const base = look;

  return (
    <div className={`relative ${className}`}>
      <motion.div
        className="relative overflow-hidden rounded-[var(--radius-card)] border-[3px] border-ink"
        animate={phase === "shift" && changes ? { scale: [1, 0.96, 1.05, 1] } : { scale: 1 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        style={{ boxShadow: phase !== "blend" && changes ? `0 0 0 6px ${meta.color}55, 0 6px 0 #13201a` : "0 6px 0 #13201a" }}
      >
        <OllieSvg look={base} skinOverride={TIER_SKINS.camouflaged} mood={phase === "blend" ? "think" : "still"} expression={phase === "blend" ? "expr-sleepy" : "expr-surprised"} className="block h-auto w-full" />
        {changes && phase !== "blend" && (
          <motion.div
            className="absolute inset-0"
            initial={{ clipPath: "circle(0% at 78% 48%)" }}
            animate={{ clipPath: "circle(150% at 78% 48%)" }}
            transition={{ duration: reduce ? 0 : 1.1, ease: [0.3, 0.7, 0.4, 1] }}
          >
            <OllieSvg look={base} skinOverride={TIER_SKINS[final]} mood={phase === "done" ? (final === "spotted" ? "cheer" : "wow") : "still"} expression="expr-excited" className={`block h-auto w-full ${final === "outlier" && phase === "done" ? "hue-cycle" : ""}`} />
          </motion.div>
        )}
        {phase !== "blend" && changes && (
          <div className="absolute left-[72%] top-[46%]"><Burst count={final === "outlier" ? 34 : final === "standout" ? 26 : 18} radius={final === "outlier" ? 170 : 120} colors={TIER_BURST[final]} /></div>
        )}
      </motion.div>
      <AnimatePresence mode="wait">
        {say && (
          <motion.div
            key={say}
            role="status"
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
            className="absolute left-3 top-3 max-w-[64%] rounded-3xl rounded-bl-md border-2 border-ink bg-surface px-3.5 py-2 font-display text-[15px] font-medium leading-snug text-fg shadow-[0_3px_0_rgb(19_32_26)]"
          >
            {say}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Ollie shown in a tier's color, for legends and badges. */
export function TierOllie({ tier, look, size = 64 }: { tier: RarityTier; look: OllieLook; size?: number }) {
  return (
    <span className="inline-block shrink-0 overflow-hidden rounded-2xl border-2 border-ink bg-forest" style={{ width: size, height: size }} aria-hidden="true">
      <OllieSvg look={look} skinOverride={TIER_SKINS[tier]} mood="still" crop="head" scene={false} expression={tier === "camouflaged" ? "expr-sleepy" : "expr-excited"} className={`h-full w-full ${tier === "outlier" ? "hue-cycle" : ""}`} />
    </span>
  );
}
