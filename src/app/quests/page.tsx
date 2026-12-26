"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Burst } from "@/components/hunt/Burst";
import { OllieSvg } from "@/components/ollie/OllieSvg";
import { useGame } from "@/components/useGame";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/LevelBar";
import { abandonQuest, claimQuest, startQuest } from "@/lib/game/actions";
import { COSMETICS_BY_ID, lookValue } from "@/lib/progression/cosmetics";
import { allQuestProgress, type QuestProgress } from "@/lib/progression/quests";
import type { RewardSummary } from "@/lib/progression/rewards";
import type { OllieLook } from "@/lib/store/types";

const DIFF_COLORS = { Easy: "text-leaf", Medium: "text-ocean", Hard: "text-orange" };

export default function QuestsPage() {
  const state = useGame();
  const look = state.profile!.ollie;
  const all = useMemo(() => allQuestProgress(state.quests, state.discoveries), [state.quests, state.discoveries]);
  const [claimed, setClaimed] = useState<{ q: QuestProgress; rewards: RewardSummary } | null>(null);
  const active = all.filter((q) => q.status === "active" || q.status === "ready");
  const available = all.filter((q) => q.status === "available");
  const done = all.filter((q) => q.status === "claimed");

  return (
    <main className="safe-top px-5">
      <header className="flex items-center justify-between py-2">
        <h1 className="font-display text-3xl font-bold tracking-tight">SideQuests</h1>
        <Link href="/snap" className="min-h-11 rounded-full pop border-[3px] border-ink bg-lime px-4 py-2.5 text-sm font-bold text-ink">Snap a find</Link>
      </header>
      <p className="text-sm text-muted">Optional missions at your own pace. One photo can count for several quests at once.</p>

      <Section title={`Active (${active.length})`}>
        {active.length === 0 && <p className="rounded-3xl bg-surface p-5 text-sm text-muted">No active quests. Pick one below. You can run as many as you like.</p>}
        {active.map((q) => (
          <QuestCard key={q.quest.id} q={q} look={look}>
            {q.status === "ready" ? (
              <Button className="w-full" onClick={() => setClaimed({ q, rewards: claimQuest(q.quest.id) })}>Claim reward</Button>
            ) : (
              <div className="flex gap-2">
                <Link href={`/snap?quest=${q.quest.id}`} className="flex min-h-12 flex-1 items-center justify-center rounded-full pop border-[3px] border-ink bg-lime font-display font-bold text-ink">Add a find</Link>
                <button onClick={() => abandonQuest(q.quest.id)} className="min-h-12 rounded-full px-4 text-sm font-semibold text-faint hover:text-fg">Drop</button>
              </div>
            )}
          </QuestCard>
        ))}
      </Section>

      <Section title="Available">
        {available.map((q) => (
          <QuestCard key={q.quest.id} q={q} look={look}>
            <Button variant="secondary" className="w-full" onClick={() => startQuest(q.quest.id)}>Start quest</Button>
          </QuestCard>
        ))}
      </Section>

      {done.length > 0 && (
        <Section title={`Completed (${done.length})`}>
          {done.map((q) => <QuestCard key={q.quest.id} q={q} look={look} />)}
        </Section>
      )}

      <p className="mt-8 text-center text-xs text-faint">Quests never need travel, purchases or risky spots. Stay on public paths and keep your distance from wildlife.</p>

      <AnimatePresence>
        {claimed && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setClaimed(null)}>
            <motion.div role="dialog" aria-label="Quest reward" className="w-full max-w-sm rounded-[var(--radius-card)] bg-surface p-6 text-center" initial={{ scale: 0.8, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 18 }} onClick={(e) => e.stopPropagation()}>
              <p className="text-xs font-bold uppercase tracking-widest text-leaf">Quest complete</p>
              <h2 className="mt-1 font-display text-2xl font-bold">{claimed.q.quest.title}</h2>
              <div className="relative mx-auto mt-4 w-56">
                <Burst count={20} radius={120} />
                <div className="overflow-hidden rounded-3xl">
                  <OllieSvg look={withReward(look, claimed.q.quest.reward)} mood="wow" expression="expr-excited" />
                </div>
              </div>
              <p className="mt-4 font-display text-lg font-bold">{COSMETICS_BY_ID[claimed.q.quest.reward]?.name} unlocked</p>
              <p className="text-orange font-display font-bold">+{claimed.rewards.xpGained} XP</p>
              <div className="mt-5 flex gap-2">
                <Button variant="secondary" className="flex-1" onClick={() => setClaimed(null)}>Nice</Button>
                <Link href="/ollie" className="flex min-h-12 flex-1 items-center justify-center rounded-full pop border-[3px] border-ink bg-lime font-display font-bold text-ink">Try it on</Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function withReward(look: OllieLook, itemId: string): OllieLook {
  const item = COSMETICS_BY_ID[itemId];
  return item ? { ...look, [item.slot]: lookValue(item) } : look;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <h2 className="mb-3 font-display text-lg font-bold">{title}</h2>
      <ul className="space-y-3">{children}</ul>
    </section>
  );
}

function QuestCard({ q, look, children }: { q: QuestProgress; look: OllieLook; children?: React.ReactNode }) {
  const reward = COSMETICS_BY_ID[q.quest.reward];
  const head = reward && ["hat", "glasses", "expression"].includes(reward.slot);
  return (
    <li id={q.quest.id} className={`rounded-[var(--radius-card)] p-4 ${q.status === "ready" ? "bg-forest ring-2 ring-lime" : "bg-surface"}`}>
      <div className="flex gap-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-forest">
          {reward && <OllieSvg look={withReward(look, reward.id)} mood="still" crop={head ? "head" : "full"} scene={reward.slot === "scene"} className="h-full w-full" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
            <span className={DIFF_COLORS[q.quest.difficulty]}>{q.quest.difficulty}</span>
            <span className="text-faint">· {q.quest.theme}</span>
          </div>
          <h3 className="font-display text-lg font-bold leading-tight">{q.quest.title}</h3>
          <p className="mt-0.5 text-sm text-muted">{q.quest.description}</p>
          <p className="mt-1 text-xs text-faint">Reward: <span className="font-semibold text-fg">{reward?.name}</span> · {q.quest.xp} XP</p>
        </div>
      </div>
      {q.status !== "available" && (
        <div className="mt-3">
          <div className="mb-1.5 flex justify-between text-xs text-muted">
            <span>{q.status === "claimed" ? "Completed" : "Progress"}</span>
            <span className="tabular">{q.found}/{q.slots.length}</span>
          </div>
          <ProgressBar value={q.found / q.slots.length} label={`${q.quest.title} progress`} />
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {q.slots.map((s) => (
              <li key={s.slot.id} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${s.discovery ? "bg-lime/15 text-leaf" : "bg-surface-2 text-faint"}`}>
                {s.discovery ? `✓ ${s.discovery.category}` : s.slot.label}
              </li>
            ))}
          </ul>
        </div>
      )}
      {children && <div className="mt-3">{children}</div>}
    </li>
  );
}
