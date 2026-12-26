"use client";
import { motion } from "motion/react";
import { levelProgress } from "@/lib/progression/levels";

export function LevelBar({ xp, compact = false }: { xp: number; compact?: boolean }) {
  const p = levelProgress(xp);
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className={`font-display font-bold ${compact ? "text-sm" : "text-base"}`}>
          Level <span className="tabular text-leaf">{p.level}</span>
        </span>
        <span className="text-xs tabular text-muted">{p.toNext.toLocaleString()} XP to level {p.level + 1}</span>
      </div>
      <div
        className={`mt-1.5 overflow-hidden rounded-full bg-line ${compact ? "h-2" : "h-3"}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={p.needed}
        aria-valuenow={p.intoLevel}
        aria-label={`Level ${p.level} progress`}
      >
        <motion.div className="h-full rounded-full bg-gradient-to-r from-lime to-[#E2FF8F]" initial={{ width: 0 }} animate={{ width: `${Math.max(3, p.fraction * 100)}%` }} transition={{ duration: 0.8, ease: "easeOut" }} />
      </div>
    </div>
  );
}

export function ProgressBar({ value, color = "bg-lime", label }: { value: number; color?: string; label?: string }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} aria-label={label}>
      <motion.div className={`h-full rounded-full ${color}`} initial={{ width: 0 }} animate={{ width: `${Math.max(value > 0 ? 4 : 0, value * 100)}%` }} transition={{ duration: 0.6 }} />
    </div>
  );
}
