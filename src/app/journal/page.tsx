"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { usePhotoUrl } from "@/components/hunt/usePhotoUrl";
import { OllieSvg } from "@/components/ollie/OllieSvg";
import { useGame } from "@/components/useGame";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/LevelBar";
import { Sheet } from "@/components/ui/Sheet";
import { deleteDiscoveryPhoto } from "@/lib/game/actions";
import { TAG_LABELS } from "@/lib/ai/tags";
import { collectionProgress, type CollectionProgress } from "@/lib/progression/collections";
import { COSMETICS_BY_ID, lookValue } from "@/lib/progression/cosmetics";
import { PROMPTS_BY_ID } from "@/lib/prompts/data";
import type { Discovery } from "@/lib/store/types";
import { formatHuntDate, huntIdFor } from "@/lib/time";

export default function JournalPage() {
  const state = useGame();
  const progress = useMemo(() => collectionProgress(state.discoveries), [state.discoveries]);
  const [open, setOpen] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Discovery | null>(null);
  const current = progress.find((p) => p.collection.id === open);
  const recent = [...state.discoveries].sort((a, b) => b.at - a.at);
  const unique = new Set(state.discoveries.map((d) => d.categoryKey)).size;

  return (
    <main className="safe-top px-5">
      <header className="flex items-center gap-2 py-2">
        <Link href="/ollie" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-fg" aria-label="Back">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </Link>
        <h1 className="font-display text-3xl font-bold tracking-tight">Discovery Journal</h1>
      </header>
      <p className="text-sm text-muted">Your field guide to the interesting things around you. {state.discoveries.length} discoveries, {unique} unique.</p>

      <section className="mt-6" aria-labelledby="collections">
        <h2 id="collections" className="mb-3 font-display text-lg font-bold">Collections</h2>
        <ul className="grid grid-cols-2 gap-2.5">
          {progress.map((p) => (
            <li key={p.collection.id}>
              <button onClick={() => setOpen(p.collection.id)} className={`block w-full rounded-3xl p-4 text-left transition hover:bg-surface-2 ${p.complete ? "bg-forest ring-1 ring-lime/60" : "bg-surface"}`}>
                <div className="flex gap-1">
                  {p.slots.slice(0, 7).map((s) => <span key={s.slot.id} className={`h-2 flex-1 rounded-full ${s.discovery ? "bg-lime" : "bg-line"}`} />)}
                </div>
                <div className="mt-3 font-display font-bold leading-tight">{p.collection.name}</div>
                <div className="mt-0.5 text-xs text-muted">{p.complete ? "Complete ✓" : `${p.found} of ${p.slots.length} · ${Math.round((p.found / p.slots.length) * 100)}%`}</div>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="all">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="all" className="font-display text-lg font-bold">All discoveries</h2>
          <Link href="/snap" className="text-sm font-semibold text-leaf">+ Snap a find</Link>
        </div>
        {recent.length === 0 ? (
          <p className="rounded-3xl bg-surface p-6 text-center text-sm text-muted">Every accepted photo lands here: hunt answers and exploration finds.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-1.5">
            {recent.map((d) => (
              <li key={d.id}>
                <button onClick={() => setViewing(d)} className="relative block w-full" aria-label={d.category}>
                  <Thumb d={d} />
                  <span className="absolute inset-x-1 bottom-1 truncate rounded-lg bg-black/60 px-1.5 py-0.5 text-left text-[10px] font-semibold text-white">{d.category}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Sheet open={!!current} onClose={() => setOpen(null)} title={current?.collection.name ?? ""}>
        {current && <CollectionDetail p={current} onView={(d) => { setOpen(null); setViewing(d); }} />}
      </Sheet>
      <Sheet open={!!viewing} onClose={() => setViewing(null)} title={viewing?.category ?? ""}>
        {viewing && <DiscoveryDetail d={viewing} onDeleted={() => setViewing(null)} />}
      </Sheet>
    </main>
  );
}

function Thumb({ d }: { d: Discovery }) {
  const url = usePhotoUrl(d.photoId);
  return (
    <div className="aspect-square overflow-hidden rounded-xl bg-surface">
      {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
      {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center p-2 text-center text-xs text-faint">{d.category}</div>}
    </div>
  );
}

function CollectionDetail({ p, onView }: { p: CollectionProgress; onView: (d: Discovery) => void }) {
  const state = useGame();
  const reward = COSMETICS_BY_ID[p.collection.reward];
  return (
    <div>
      <p className="text-sm text-muted">{p.collection.blurb}</p>
      <div className="mt-3"><ProgressBar value={p.found / p.slots.length} label="Collection progress" /></div>
      <ul className="mt-4 grid grid-cols-3 gap-2">
        {p.slots.map((s) => (
          <li key={s.slot.id}>
            {s.discovery ? (
              <button onClick={() => onView(s.discovery!)} className="block w-full text-left">
                <Thumb d={s.discovery} />
                <div className="mt-1 truncate text-xs font-semibold">{s.discovery.category}</div>
              </button>
            ) : (
              <div>
                <div className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-line text-2xl font-bold text-faint" aria-label={`Undiscovered: ${s.slot.label}`}>?</div>
                <div className="mt-1 truncate text-xs text-faint">{s.slot.label}</div>
              </div>
            )}
          </li>
        ))}
      </ul>
      {reward && (
        <div className="mt-5 flex items-center gap-3 rounded-3xl bg-surface p-3">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-forest">
            <OllieSvg look={{ ...state.profile!.ollie, [reward.slot]: lookValue(reward) }} mood="still" crop={["hat", "glasses", "expression"].includes(reward.slot) ? "head" : "full"} scene={reward.slot === "scene"} className="h-full w-full" />
          </div>
          <div>
            <div className="text-xs text-muted">{p.complete ? "Unlocked" : "Completion reward"}</div>
            <div className="font-display font-bold">{reward.name}</div>
            <div className="text-xs text-orange">+{p.collection.xp} XP</div>
          </div>
        </div>
      )}
      <Link href="/snap" className="mt-4 flex min-h-12 items-center justify-center rounded-full pop border-[3px] border-ink bg-lime font-display font-bold text-ink">Find one</Link>
    </div>
  );
}

function DiscoveryDetail({ d, onDeleted }: { d: Discovery; onDeleted: () => void }) {
  const url = usePhotoUrl(d.photoId);
  return (
    <div>
      <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-surface-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
        {url ? <img src={url} alt={d.category} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-faint">Photo deleted</div>}
      </div>
      <p className="mt-3 text-sm text-muted">{d.promptId ? PROMPTS_BY_ID[d.promptId]?.text : "Exploration find"} · {formatHuntDate(huntIdFor(d.at))}</p>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {d.tags.filter((t) => TAG_LABELS[t]).map((t) => <li key={t} className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted">{TAG_LABELS[t]}</li>)}
      </ul>
      {d.photoId && (
        <Button variant="ghost" className="mt-3 w-full text-danger" onClick={async () => { await deleteDiscoveryPhoto(d.id); onDeleted(); }}>
          Delete photo (keeps the journal entry)
        </Button>
      )}
    </div>
  );
}
