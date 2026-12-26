"use client";
import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CaptureFlow, type Accepted } from "@/components/capture/CaptureFlow";
import { RewardsScreen } from "@/components/capture/RewardsScreen";
import { Ollie } from "@/components/ollie/Ollie";
import { useGame } from "@/components/useGame";
import { Button } from "@/components/ui/Button";
import { addExploreDiscovery, startQuest } from "@/lib/game/actions";
import { reaction } from "@/lib/progression/ollieLines";
import { questProgress, QUESTS_BY_ID } from "@/lib/progression/quests";
import type { RewardSummary } from "@/lib/progression/rewards";
import { XP } from "@/lib/progression/levels";
import { savePhoto } from "@/lib/store/photos";

function Snap() {
  const params = useSearchParams();
  const state = useGame();
  const quest = QUESTS_BY_ID[params.get("quest") ?? ""];
  const [capturing, setCapturing] = useState(params.get("camera") === "1");
  const [done, setDone] = useState<{ rewards: RewardSummary; say: string } | null>(null);
  const progress = quest ? questProgress(quest, state.quests[quest.id], state.discoveries) : null;
  const open = useMemo(() => {
    if (!progress) return [];
    const seen = new Set<string>();
    return progress.slots.filter((s) => !s.discovery).filter((s) => {
      const k = s.slot.match.join();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [progress]);
  const [target, setTarget] = useState<string | null>(null);
  const chosen = open.find((s) => s.slot.id === target) ?? open[0];

  async function accept({ photo, hash, result }: Accepted) {
    if (quest && !state.quests[quest.id]) startQuest(quest.id);
    const id = `explore:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    await savePhoto(id, photo).catch(() => undefined);
    const rewards = addExploreDiscovery({
      id, at: Date.now(), photoId: id, dhash: hash || undefined, questId: quest?.id,
      subject: result.subject, category: result.category, categoryKey: result.categoryKey, tags: result.tags,
    });
    setDone({ rewards, say: reaction(null, true) });
  }

  if (done) {
    const after = quest ? questProgress(quest, state.quests[quest.id], state.discoveries) : null;
    return (
      <main className="safe-top safe-bottom flex min-h-dvh flex-col px-5 pb-6">
        <RewardsScreen
          title={after?.status === "ready" ? `${quest!.title} complete! Claim your reward.` : "Added to your Discovery Journal"}
          say={done.say}
          rewards={done.rewards}
          actions={[
            ...(quest ? [{ label: after?.status === "ready" ? "Claim reward" : "Back to quest", href: `/quests#${quest.id}`, primary: true }] : []),
            { label: "Snap another", onClick: () => { setDone(null); setCapturing(true); }, primary: !quest },
            { label: "Open journal", href: "/journal" },
          ]}
        />
      </main>
    );
  }

  return (
    <main className="safe-top flex min-h-dvh flex-col px-5 pb-8">
      <header className="flex items-center gap-3 py-2">
        <Link href={quest ? "/quests" : "/"} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-fg" aria-label="Back">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </Link>
        <span className="rounded-full bg-forest px-3 py-1 text-xs font-bold uppercase tracking-widest text-lime">{quest ? "SideQuest" : "Spotter Mode"}</span>
      </header>
      <h1 className="mt-4 font-display text-[2.1rem] font-bold leading-[1.05] tracking-tight">{quest ? quest.title : "Spotted something cool?"}</h1>
      <p className="mt-2 text-muted">{quest ? quest.description : "Snap anything interesting. It goes in your journal and counts toward SideQuests."}</p>

      {quest && open.length > 1 && !capturing && (
        <div className="mt-5">
          <p className="mb-2 text-sm font-semibold">Which one is this?</p>
          <div className="flex flex-wrap gap-2">
            {open.map((s) => (
              <button key={s.slot.id} onClick={() => setTarget(s.slot.id)} aria-pressed={chosen?.slot.id === s.slot.id} className={`min-h-11 rounded-full border-2 px-4 text-sm font-semibold ${chosen?.slot.id === s.slot.id ? "border-ink bg-lime text-ink" : "border-line bg-surface text-muted"}`}>
                {s.slot.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {capturing ? (
        <div className="mt-6">
          <CaptureFlow
            title={quest ? `${quest.title}${chosen && open.length > 1 ? `: ${chosen.slot.label}` : ""}` : "Spotter Mode: snap anything interesting"}
            questTags={quest && chosen ? chosen.slot.match : undefined}
            acceptLabel="Add to journal"
            onAccept={accept}
            onCancel={() => setCapturing(false)}
          />
        </div>
      ) : (
        <div className="mt-auto space-y-3 pt-8">
          <Ollie say={quest ? quest.tip : "Look for things other people walk past."} mood="think" className="rounded-[var(--radius-card)] border-[3px] border-ink" />
          <Button className="w-full min-h-16 text-xl" onClick={() => setCapturing(true)}>Open camera</Button>
          <p className="text-center text-xs text-faint">The first {XP.explorePhotosPerDay} exploration photos each day earn photo XP. New discoveries, journal entries and quests always count.</p>
        </div>
      )}
    </main>
  );
}

export default function SnapPage() {
  return (
    <Suspense>
      <Snap />
    </Suspense>
  );
}
