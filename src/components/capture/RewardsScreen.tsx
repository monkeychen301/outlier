"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { Burst } from "@/components/hunt/Burst";
import { Ollie } from "@/components/ollie/Ollie";
import { OllieSvg } from "@/components/ollie/OllieSvg";
import { useGame } from "@/components/useGame";
import { LevelBar } from "@/components/ui/LevelBar";
import type { RewardSummary } from "@/lib/progression/rewards";
import { totalXp } from "@/lib/progression/rewards";
import { lookValue } from "@/lib/progression/cosmetics";

/** The moment right after a photo is accepted: Ollie reacts, XP and progress tick up. */
export function RewardsScreen({ title, say, rewards, actions }: { title: string; say: string; rewards: RewardSummary; actions: Array<{ label: string; href?: string; onClick?: () => void; primary?: boolean }> }) {
  const state = useGame();
  const look = state.profile!.ollie;
  const levelUp = rewards.levelAfter > rewards.levelBefore;
  return (
    <div className="flex flex-1 flex-col" aria-live="polite">
      <div className="relative">
        <Ollie say={levelUp ? `Level ${rewards.levelAfter}! Look at us go.` : say} mood={levelUp || rewards.unlocked.length ? "wow" : "cheer"} expression="expr-excited" className="rounded-[var(--radius-card)] border-[3px] border-ink shadow-[0_6px_0_#13201a]" />
        <div className="absolute bottom-6 right-6">
          <Burst count={14} radius={70} />
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 14, delay: 0.2 }}
            className="rounded-full border-[3px] border-ink bg-orange px-4 py-2 font-display text-2xl font-bold text-ink shadow-[0_4px_0_#13201a]"
          >
            +{rewards.xpGained} XP
          </motion.div>
        </div>
      </div>

      <h1 className="mt-5 font-display text-2xl font-bold">{title}</h1>
      <div className="mt-3 rounded-3xl bg-surface p-4"><LevelBar xp={totalXp(state)} compact /></div>

      <ul className="mt-3 space-y-1.5">
        {rewards.xp.map((e, i) => (
          <motion.li key={e.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.08 }} className="flex justify-between rounded-2xl bg-surface px-4 py-2.5">
            <span>{e.reason}</span>
            <span className="font-display font-bold text-[#c45f00] tabular">+{e.amount}</span>
          </motion.li>
        ))}
        {rewards.questSlots.map((q, i) => (
          <motion.li key={`q${i}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.08 }} className="flex justify-between rounded-2xl bg-forest px-4 py-2.5 text-sm text-cream">
            <span>SideQuest progress: {q.questTitle}</span>
            <span className="font-semibold text-lime">{q.label} ✓</span>
          </motion.li>
        ))}
      </ul>

      {rewards.unlocked.length > 0 && (
        <motion.section initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.7 }} className="mt-4 rounded-3xl border border-lime/40 bg-lime/10 p-4">
          <h2 className="font-display font-bold text-leaf">Unlocked for Ollie</h2>
          <div className="mt-3 flex gap-3 overflow-x-auto">
            {rewards.unlocked.map((c) => (
              <div key={c.id} className="w-24 shrink-0 text-center">
                <div className="aspect-square overflow-hidden rounded-2xl bg-forest">
                  <OllieSvg look={{ ...look, [c.slot]: lookValue(c) }} mood="still" crop={["hat", "glasses", "expression"].includes(c.slot) ? "head" : "full"} scene={c.slot === "scene"} className="h-full w-full" />
                </div>
                <div className="mt-1 text-xs font-semibold">{c.name}</div>
              </div>
            ))}
          </div>
          <Link href="/ollie" className="mt-3 inline-block text-sm font-semibold text-leaf underline">Try it on</Link>
        </motion.section>
      )}

      <div className="mt-auto space-y-2 pt-6">
        {actions.map((a) =>
          a.href ? (
            <Link key={a.label} href={a.href} className={`flex min-h-14 items-center justify-center rounded-full font-display text-lg font-bold ${a.primary ? "pop border-[3px] border-ink bg-lime text-ink" : "border-2 border-line bg-surface"}`}>{a.label}</Link>
          ) : (
            <button key={a.label} onClick={a.onClick} className={`flex min-h-14 w-full items-center justify-center rounded-full font-display text-lg font-bold ${a.primary ? "pop border-[3px] border-ink bg-lime text-ink" : "border-2 border-line bg-surface"}`}>{a.label}</button>
          ),
        )}
      </div>
    </div>
  );
}
