"use client";
import { motion } from "motion/react";

/** Small particle burst used for submissions and big reveals. */
export function Burst({ count = 12, radius = 80, color = "#C6FF37" }: { count?: number; radius?: number; color?: string }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2">
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const r = radius * (0.75 + ((i * 37) % 10) / 40);
        return (
          <motion.span
            key={i}
            className="absolute h-2 w-2 rounded-full"
            style={{ background: i % 3 === 0 ? "#FAF9F0" : color }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(angle) * r, y: Math.sin(angle) * r, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
}
