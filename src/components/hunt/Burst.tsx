"use client";
import { motion } from "motion/react";

/** Small particle burst used for submissions and big reveals. */
export function Burst({ count = 12, radius = 80, color = "#C6FF37", colors }: { count?: number; radius?: number; color?: string; colors?: string[] }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2">
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const r = radius * (0.75 + ((i * 37) % 10) / 40);
        return (
          <motion.span
            key={i}
            className={`absolute rounded-full ${i % 4 === 0 ? "h-3 w-3" : "h-2 w-2"}`}
            style={{ background: colors ? colors[i % colors.length] : i % 3 === 0 ? "#FFD23F" : color }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(angle) * r, y: Math.sin(angle) * r, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
}
