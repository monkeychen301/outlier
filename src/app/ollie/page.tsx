"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { useGame } from "@/components/useGame";
import { Ollie } from "@/components/ollie/Ollie";
import { OllieSvg } from "@/components/ollie/OllieSvg";
import { LevelBar, ProgressBar } from "@/components/ui/LevelBar";
import { equip, markItemsSeen } from "@/lib/game/actions";
import { COSMETICS, lookValue, SLOT_LABELS, type Cosmetic, type CosmeticSlot } from "@/lib/progression/cosmetics";
import { totalXp, unlockedItems, unlockLabel, unlockProgress } from "@/lib/progression/rewards";
import type { OllieLook } from "@/lib/store/types";

const SLOTS = Object.keys(SLOT_LABELS) as CosmeticSlot[];
const HEAD_SLOTS: CosmeticSlot[] = ["hat", "glasses", "expression"];

export default function MyOlliePage() {
  const state = useGame();
  const [slot, setSlot] = useState<CosmeticSlot>("skin");
  const [cheer, setCheer] = useState(0);
  const look = state.profile!.ollie;
  const owned = useMemo(() => unlockedItems(state), [state]);
  const xp = totalXp(state);
  const items = COSMETICS.filter((c) => c.slot === slot);
  const newIds = [...owned].filter((id) => !state.seenItems.includes(id) && COSMETICS.find((c) => c.id === id)?.unlock.type !== "default");
  const upcoming = useMemo(
    () => COSMETICS.filter((c) => !owned.has(c.id)).map((c) => ({ c, p: unlockProgress(c, state) })).sort((a, b) => b.p - a.p).slice(0, 3),
    [owned, state],
  );

  useEffect(() => {
    const seenNow = items.filter((c) => owned.has(c.id) && !state.seenItems.includes(c.id)).map((c) => c.id);
    if (seenNow.length) {
      const t = setTimeout(() => markItemsSeen(seenNow), 1500);
      return () => clearTimeout(t);
    }
  }, [items, owned, state.seenItems]);

  function choose(item: Cosmetic) {
    if (!owned.has(item.id)) return;
    equip(item.slot, lookValue(item));
    setCheer((c) => c + 1);
  }

  return (
    <main className="safe-top px-5">
      <header className="flex items-center justify-between py-2">
        <h1 className="font-display text-3xl font-bold tracking-tight">My Ollie</h1>
        <Link href="/profile" className="min-h-11 rounded-full bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-surface-2">Explorer profile</Link>
      </header>

      <motion.div key={cheer} initial={cheer ? { scale: 0.97 } : false} animate={{ scale: 1 }} className="mt-2">
        <Ollie mood={cheer ? "cheer" : "idle"} say={cheer ? "Looking sharp!" : null} />
      </motion.div>

      <div className="mt-4 rounded-3xl bg-surface p-4">
        <LevelBar xp={xp} />
        <p className="mt-2 text-xs text-muted">{xp.toLocaleString()} XP total · {owned.size} of {COSMETICS.length} items unlocked</p>
      </div>

      <div className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5" role="tablist" aria-label="Customize">
        {SLOTS.map((s) => {
          const hasNew = newIds.some((id) => COSMETICS.find((c) => c.id === id)?.slot === s);
          return (
            <button
              key={s}
              role="tab"
              aria-selected={slot === s}
              onClick={() => setSlot(s)}
              className={`relative min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${slot === s ? "bg-lime text-ink" : "bg-surface text-muted hover:text-fg"}`}
            >
              {SLOT_LABELS[s]}
              {hasNew && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-orange" aria-label="new items" />}
            </button>
          );
        })}
      </div>

      <ul className="mt-4 grid grid-cols-3 gap-2.5" aria-label={`${SLOT_LABELS[slot]} options`}>
        {items.map((item) => (
          <ItemTile key={item.id} item={item} look={look} owned={owned.has(item.id)} isNew={newIds.includes(item.id)} onPick={() => choose(item)} progress={owned.has(item.id) ? 1 : unlockProgress(item, state)} />
        ))}
      </ul>

      <section className="mt-8" aria-labelledby="upcoming">
        <h2 id="upcoming" className="mb-3 font-display text-lg font-bold">Coming up</h2>
        <ul className="space-y-2">
          {upcoming.map(({ c, p }) => (
            <li key={c.id} className="flex items-center gap-3 rounded-3xl bg-surface p-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-forest">
                <OllieSvg look={preview(look, c)} mood="still" crop={HEAD_SLOTS.includes(c.slot) ? "head" : "full"} scene={c.slot === "scene"} className="h-full w-full" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display font-bold">{c.name}</div>
                <div className="truncate text-xs text-muted">{unlockLabel(c.unlock)}</div>
                <div className="mt-1.5"><ProgressBar value={p} color="bg-orange" label={`${c.name} progress`} /></div>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-center text-xs text-faint">Every item is earned by playing. Nothing is for sale, and looks never affect scores.</p>
      </section>

      <div className="mt-6 grid grid-cols-2 gap-2">
        <Link href="/journal" className="flex min-h-12 items-center justify-center rounded-full bg-surface-2 font-display font-bold">Discovery Journal</Link>
        <Link href="/quests" className="flex min-h-12 items-center justify-center rounded-full bg-surface-2 font-display font-bold">SideQuests</Link>
      </div>
    </main>
  );
}

function preview(look: OllieLook, item: Cosmetic): OllieLook {
  return { ...look, [item.slot]: lookValue(item) };
}

function ItemTile({ item, look, owned, isNew, onPick, progress }: { item: Cosmetic; look: OllieLook; owned: boolean; isNew: boolean; onPick: () => void; progress: number }) {
  const equipped = look[item.slot] === lookValue(item);
  const head = HEAD_SLOTS.includes(item.slot);
  return (
    <li>
      <button
        onClick={onPick}
        aria-pressed={equipped}
        aria-disabled={!owned}
        aria-label={`${item.name}${owned ? (equipped ? ", equipped" : "") : `, locked. ${unlockLabel(item.unlock)}`}`}
        className={`relative block w-full overflow-hidden rounded-3xl bg-surface p-1.5 text-left transition ${equipped ? "ring-2 ring-lime" : "hover:bg-surface-2"} ${owned ? "" : "cursor-default"}`}
      >
        <div className={`aspect-square overflow-hidden rounded-2xl bg-forest ${owned ? "" : "opacity-35 grayscale"}`}>
          <OllieSvg look={preview(look, item)} mood="still" crop={head ? "head" : "full"} scene={item.slot === "scene"} className="h-full w-full" />
        </div>
        <div className="px-1 pb-1 pt-1.5">
          <div className="truncate text-xs font-semibold">{item.name}</div>
          {!owned && (
            <>
              <div className="truncate text-[10px] text-faint">{unlockLabel(item.unlock)}</div>
              <div className="mt-1"><ProgressBar value={progress} color="bg-orange" /></div>
            </>
          )}
        </div>
        {!owned && (
          <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-ink/80" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="#FAF9F0" strokeWidth="2"><rect x="3" y="7" width="10" height="7" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
          </span>
        )}
        {isNew && <span className="absolute left-3 top-3 rounded-full bg-orange px-1.5 py-0.5 text-[10px] font-bold uppercase text-ink">New</span>}
      </button>
    </li>
  );
}
