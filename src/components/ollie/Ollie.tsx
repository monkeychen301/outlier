"use client";
import { AnimatePresence, motion } from "motion/react";
import { OllieSvg, type Expression, type OllieMood } from "./OllieSvg";
import { useGame } from "@/components/useGame";
import { DEFAULT_LOOK, type OllieLook } from "@/lib/store/types";

/** The player's own Ollie, with an optional speech bubble. */
export function Ollie({
  look, say, mood = "idle", expression, className = "", scene = true, rounded = true,
}: { look?: OllieLook; say?: string | null; mood?: OllieMood; expression?: Expression; className?: string; scene?: boolean; rounded?: boolean }) {
  const state = useGame();
  const l = look ?? state.profile?.ollie ?? DEFAULT_LOOK;
  return (
    <div className={`relative ${className}`}>
      <div className={rounded ? "overflow-hidden rounded-[var(--radius-card)]" : ""}>
        <OllieSvg look={l} mood={mood} expression={expression} scene={scene} className="block h-auto w-full" />
      </div>
      <AnimatePresence mode="wait">
        {say && (
          <motion.div
            key={say}
            role="status"
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
            className="absolute left-3 top-3 max-w-[62%] rounded-2xl rounded-bl-sm bg-fg px-3 py-2 text-sm font-semibold leading-snug text-ink shadow-lg"
          >
            {say}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Head-and-hat avatar, for lists and leaderboards. */
export function OllieAvatar({ look, size = 40, ring = false }: { look: OllieLook; size?: number; ring?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 overflow-hidden rounded-full bg-forest ${ring ? "ring-2 ring-lime ring-offset-2 ring-offset-bg" : ""}`}
      style={{ width: size, height: size }}
    >
      <OllieSvg look={look} mood="still" crop="head" scene={false} className="h-full w-full" />
    </span>
  );
}
