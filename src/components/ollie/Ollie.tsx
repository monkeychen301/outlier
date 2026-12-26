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
            className="absolute left-3 top-3 max-w-[62%] rounded-3xl rounded-bl-md border-2 border-ink bg-surface px-3.5 py-2 font-display text-[15px] font-medium leading-snug text-fg shadow-[0_3px_0_rgb(19_32_26)]"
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

/** Ollie's head with a speech bubble beside it, for in-flow reactions. */
export function OllieSays({ say, expression = "expr-happy", bounce = false }: { say: string; expression?: Expression; bounce?: boolean }) {
  const state = useGame();
  const look = state.profile?.ollie ?? DEFAULT_LOOK;
  return (
    <div className="flex items-end gap-2" role="status">
      <motion.span
        className="inline-block shrink-0 overflow-hidden rounded-full border-2 border-ink bg-forest"
        style={{ width: 56, height: 56 }}
        initial={{ scale: 0.6, rotate: -10 }}
        animate={bounce ? { scale: [0.6, 1.15, 1], rotate: [-10, 6, 0], y: [0, -6, 0] } : { scale: 1, rotate: 0 }}
        transition={{ duration: 0.5 }}
        aria-hidden="true"
      >
        <OllieSvg look={look} mood="still" crop="head" scene={false} expression={expression} className="h-full w-full" />
      </motion.span>
      <AnimatePresence mode="wait">
        <motion.p
          key={say}
          initial={{ opacity: 0, x: -6, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          className="mb-2 rounded-3xl rounded-bl-md border-2 border-ink bg-surface px-3.5 py-2 font-display text-[15px] font-medium leading-snug"
        >
          {say}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
