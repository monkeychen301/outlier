"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useGame } from "@/components/useGame";
import { useBlobUrl, usePhotoUrl } from "@/components/hunt/usePhotoUrl";
import { Burst } from "@/components/hunt/Burst";
import { Ollie, OllieAvatar } from "@/components/ollie/Ollie";
import { demoLook } from "@/lib/demo/looks";
import { buildBoard } from "@/lib/demo/leaderboard";
import { reaction } from "@/lib/progression/ollieLines";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/DemoTag";
import { TierBadge } from "@/components/ui/TierBadge";
import { Toggle } from "@/components/ui/Toggle";
import { getState } from "@/lib/store/local";
import { useCountUp } from "./useCountUp";
import { renderShareCard } from "./shareCard";
import { markRevealed, scoreHunt, updateProfile } from "@/lib/game/actions";
import { rarestFinds } from "@/lib/demo/crowd";
import { demoFriendProgress, demoFriends, demoScore } from "@/lib/demo/players";
import { PROMPTS_BY_ID } from "@/lib/prompts/data";
import { TIER_META } from "@/lib/scoring/rarity";
import { getPhoto } from "@/lib/store/photos";
import type { HuntRecord, PromptResult } from "@/lib/store/types";
import { DAY_MS, formatHuntDate, huntEnd, huntNumber, huntStart, now } from "@/lib/time";

function pct(p: PromptResult) {
  if (!p.totalValid) return "";
  const v = (p.categoryCount / p.totalValid) * 100;
  return v < 0.1 ? "<0.1%" : `${v < 1 ? v.toFixed(1) : Math.round(v)}%`;
}

export function ResultsView({ huntId }: { huntId: string }) {
  const state = useGame();
  const hunt = state.hunts[huntId];

  useEffect(() => {
    if (hunt?.completedAt && !hunt.result) scoreHunt(huntId);
  }, [hunt?.completedAt, hunt?.result, huntId]);

  if (!hunt || !hunt.completedAt) {
    return (
      <main className="safe-top flex min-h-[70dvh] flex-col items-center justify-center px-8 text-center">
        <h1 className="font-display text-2xl font-bold">No results yet</h1>
        <p className="mt-2 text-muted">Finish the hunt to unlock your reveal.</p>
        <Link href="/play" className="mt-6 rounded-full bg-lime px-6 py-3 font-display font-bold text-ink">Go hunting</Link>
      </main>
    );
  }
  if (!hunt.result) return null;
  if (!hunt.revealed) return <Reveal hunt={hunt} onDone={() => markRevealed(huntId)} />;
  return <Summary hunt={hunt} />;
}

/* ── Reveal: one card per prompt, then the total ─────────────────────── */

function Reveal({ hunt, onDone }: { hunt: HuntRecord; onDone: () => void }) {
  const [i, setI] = useState(0);
  const prompts = hunt.result!.prompts;
  const last = i >= prompts.length;

  useEffect(() => {
    if (last) return;
    const t = setTimeout(() => setI((x) => x + 1), 2600);
    return () => clearTimeout(t);
  }, [i, last]);

  return (
    <main className="safe-top flex min-h-dvh flex-col px-5 pb-8" onClick={() => !last && setI((x) => x + 1)}>
      <header className="flex items-center justify-between py-2">
        <span className="text-sm font-semibold uppercase tracking-wider text-muted">
          Hunt #{huntNumber(hunt.huntId)} reveal <DemoTag className="ml-1" />
        </span>
        {!last && (
          <button onClick={(e) => { e.stopPropagation(); setI(prompts.length); }} className="min-h-11 px-2 text-sm font-semibold text-muted hover:text-fg">
            Skip
          </button>
        )}
      </header>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {prompts.map((_, k) => <span key={k} className={`h-1 flex-1 rounded-full ${k < i ? "bg-lime" : k === i ? "bg-fg/60" : "bg-line"}`} />)}
      </div>
      <AnimatePresence mode="wait">
        {last ? (
          <TotalReveal key="total" hunt={hunt} onDone={onDone} />
        ) : (
          <RevealCard key={i} hunt={hunt} p={prompts[i]} index={i} />
        )}
      </AnimatePresence>
      {!last && <p className="mt-4 text-center text-xs text-faint">Tap to continue</p>}
    </main>
  );
}

function RevealCard({ hunt, p, index }: { hunt: HuntRecord; p: PromptResult; index: number }) {
  const prompt = PROMPTS_BY_ID[p.promptId];
  const answer = hunt.answers[p.promptId];
  const url = usePhotoUrl(answer?.photoId);
  const score = useCountUp(p.score.score, 900, true);
  const tier = p.score.tier;
  const color = tier ? TIER_META[tier].color : "#6F727B";
  const big = tier === "outlier" || tier === "exceptional";

  return (
    <motion.section
      initial={{ opacity: 0, y: 30, rotate: -1.5 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="mt-5 flex flex-1 flex-col"
      aria-live="polite"
    >
      <p className="text-sm text-muted">{index + 1}. {prompt?.text}</p>
      <div className="relative mt-3 flex-1 overflow-hidden rounded-[var(--radius-card)] bg-surface" style={{ boxShadow: `inset 0 0 0 3px ${color}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
        {url ? <img src={url} alt={p.category || "Your photo"} className="absolute inset-0 h-full w-full object-cover" /> : (
          <div className="absolute inset-0 flex items-center justify-center font-display text-2xl text-faint">{!answer ? "Not played" : answer.status === "skipped" ? "Skipped" : "No photo"}</div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-5 pt-20">
          {tier ? (
            <>
              <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.55, type: "spring", stiffness: 300, damping: 15 }}>
                <TierBadge tier={tier} size="lg" />
              </motion.div>
              <div className="mt-2 font-display text-3xl font-bold text-white">{p.category}</div>
              <div className="mt-1 text-sm text-white/70">
                {pct(p)} of players found this · {p.categoryCount.toLocaleString()} of {p.totalValid.toLocaleString()}
                {p.score.provisional && " · provisional, pending review"}
              </div>
            </>
          ) : (
            <div className="font-display text-xl font-bold text-white/80">{!answer ? "Not played" : answer.status === "skipped" ? "Skipped" : "Not accepted"}</div>
          )}
        </div>
        <div className="absolute right-4 top-4 text-right">
          {big && <Burst count={14} radius={70} color={color} />}
          <div className="font-display text-6xl font-bold tabular drop-shadow-lg" style={{ color }}>{score}</div>
        </div>
      </div>
    </motion.section>
  );
}

function TotalReveal({ hunt, onDone }: { hunt: HuntRecord; onDone: () => void }) {
  const r = hunt.result!;
  const main = useCountUp(r.main, 1200, true);
  const tier = r.prompts[0]?.score.tier ?? null;
  return (
    <motion.section initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-1 flex-col items-center justify-center text-center" aria-live="polite">
      <Ollie className="w-56" say={null} mood={tier === "outlier" || tier === "exceptional" || tier === "rare" ? "wow" : "cheer"} expression="expr-excited" />
      <div className="relative mt-4">
        <Burst count={22} radius={140} />
        <div className="font-display text-[6rem] font-bold leading-none text-lime tabular">{main}</div>
      </div>
      <div className="font-display text-xl font-bold text-faint">Daily Hunt score, out of 100</div>
      <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }} className="mt-4 text-lg font-semibold">
        {reaction(tier, r.main > 0)}
      </motion.p>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="text-muted">
        Better than {Math.round(r.percentile)}% of players · rank #{r.rank.toLocaleString()} · extended total {r.total}
      </motion.p>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="mt-8 w-full">
        <Button className="w-full" onClick={onDone}>See full results</Button>
      </motion.div>
    </motion.section>
  );
}

/* ── Summary ─────────────────────────────────────────────────────────── */

function Summary({ hunt }: { hunt: HuntRecord }) {
  const state = useGame();
  const r = hunt.result!;
  const profile = state.profile!;
  const friends = useMemo(() => {
    // Friends who haven't played an open hunt don't get a score yet.
    const isOpen = huntEnd(hunt.huntId) > now();
    const dayFraction = (now() - huntStart(hunt.huntId)) / DAY_MS;
    const rows = demoFriends()
      .filter((f) => !isOpen || demoFriendProgress(f, hunt.huntId, dayFraction) > 0)
      .map((f) => ({ id: f.id, name: f.username, score: demoScore(f, hunt.huntId), look: demoLook(f.id) }))
      .filter((f) => f.score !== null) as Array<{ id: string; name: string; score: number; look: ReturnType<typeof demoLook> }>;
    rows.push({ id: "me", name: profile.username, score: r.main, look: profile.ollie });
    return rows.sort((a, b) => b.score - a.score);
  }, [hunt.huntId, profile, r.main]);
  const uniRank = useMemo(() => (profile.university ? buildBoard(state, hunt.huntId, "university", "daily").find((x) => x.me) : null), [state, hunt.huntId, profile.university]);

  return (
    <main className="safe-top px-5">
      <header className="flex items-center justify-between py-2">
        <Link href="/" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-fg" aria-label="Home">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </Link>
        <span className="text-sm font-semibold text-muted">Hunt #{huntNumber(hunt.huntId)} · {formatHuntDate(hunt.huntId)}</span>
        <span className="w-9" />
      </header>

      <section className="mt-2 rounded-[var(--radius-card)] bg-surface p-6 text-center">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted">Daily Hunt score</div>
        <div className="mt-1 font-display text-7xl font-bold leading-none text-lime tabular">{r.main}<span className="text-2xl text-faint">/100</span></div>
        <p className="mt-3 text-muted">
          Global <span className="font-semibold text-fg">#{r.rank.toLocaleString()}</span> · top {Math.max(1, Math.round(100 - r.percentile))}% of {r.players.toLocaleString()} <DemoTag className="ml-1" />
        </p>
        <p className="mt-1 text-sm text-muted">
          Friends <span className="font-semibold text-fg">#{friends.findIndex((f) => f.id === "me") + 1}</span> of {friends.length}
          {uniRank && <> · {profile.university} <span className="font-semibold text-fg">#{uniRank.rank}</span></>}
          {" "}· extended total {r.total}
        </p>
      </section>

      <section className="mt-6" aria-labelledby="answers">
        <h2 id="answers" className="mb-3 font-display text-lg font-bold">Your finds</h2>
        <ul className="space-y-2">
          {r.prompts.map((p) => <AnswerRow key={p.promptId} hunt={hunt} p={p} />)}
        </ul>
        <p className="mt-2 px-1 text-xs text-faint">
          The first card is today&apos;s main prompt, which sets your rank. Bonus answers add XP and to your extended total. Score = how rare your answer was. <Link href="/how-scoring-works" className="underline">How scoring works</Link>
        </p>
      </section>

      <ShareSection hunt={hunt} includePhotos={profile.settings.sharePhotosInCard} />

      <section className="mt-8" aria-labelledby="friends">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="friends" className="font-display text-lg font-bold">Friends</h2>
          <DemoTag label="Demo friends" />
        </div>
        <ol className="divide-y divide-line/60 rounded-3xl bg-surface">
          {friends.map((f, k) => (
            <li key={f.id} className={`flex items-center gap-3 px-4 py-3 ${f.id === "me" ? "bg-lime/5" : ""}`}>
              <span className="w-5 text-sm font-semibold tabular text-faint">{k + 1}</span>
              <OllieAvatar look={f.look} size={36} ring={f.id === "me"} />
              <span className="flex-1 truncate font-medium">{f.id === "me" ? `${f.name} (you)` : f.name}</span>
              <span className="font-display text-lg font-bold tabular">{f.score}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8" aria-labelledby="rare">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="rare" className="font-display text-lg font-bold">Rarest finds today</h2>
          <DemoTag />
        </div>
        <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-2">
          {hunt.promptIds.flatMap((id) => rarestFinds(hunt.huntId, PROMPTS_BY_ID[id], 1).map((c) => ({ id, c }))).map(({ id, c }) => (
            <div key={id + c.key} className="w-44 shrink-0 rounded-3xl bg-surface p-4">
              <div className="text-xs text-muted line-clamp-2">{PROMPTS_BY_ID[id].text}</div>
              <div className="mt-3 font-display text-xl font-bold">{c.category}</div>
              <div className="mt-1 text-xs text-faint">{c.count} player{c.count === 1 ? "" : "s"}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8 flex gap-3">
        <Link href="/leaderboard" className="flex min-h-12 flex-1 items-center justify-center rounded-full bg-surface-2 font-display font-bold">Leaderboard</Link>
        <Link href="/discover" className="flex min-h-12 flex-1 items-center justify-center rounded-full bg-surface-2 font-display font-bold">Discover</Link>
      </div>
    </main>
  );
}

function AnswerRow({ hunt, p }: { hunt: HuntRecord; p: PromptResult }) {
  const answer = hunt.answers[p.promptId];
  const url = usePhotoUrl(answer?.photoId);
  return (
    <li className="flex items-center gap-3 rounded-3xl bg-surface p-3">
      <div className="h-16 w-14 shrink-0 overflow-hidden rounded-2xl bg-surface-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
        {url && <img src={url} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs text-muted">{PROMPTS_BY_ID[p.promptId]?.text}</div>
        <div className="truncate font-display font-bold">{p.category || (!answer ? "Not played" : answer.status === "skipped" ? "Skipped" : "Not accepted")}</div>
        <div className="mt-0.5 flex items-center gap-2">
          {p.score.tier && <TierBadge tier={p.score.tier} />}
          {p.totalValid > 0 && <span className="text-xs text-faint">{pct(p)}</span>}
        </div>
      </div>
      <div className="font-display text-2xl font-bold tabular" style={{ color: p.score.tier ? TIER_META[p.score.tier].color : "#6F727B" }}>
        {p.score.score}
      </div>
    </li>
  );
}

function ShareSection({ hunt, includePhotos }: { hunt: HuntRecord; includePhotos: boolean }) {
  const [card, setCard] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      const photos = await Promise.all(hunt.promptIds.map((id) => (hunt.answers[id]?.photoId ? getPhoto(hunt.answers[id].photoId!).then((b) => b ?? null).catch(() => null) : null)));
      const blob = await renderShareCard({ huntId: hunt.huntId, result: hunt.result!, photos, includePhotos });
      if (live) setCard(blob);
    })();
    return () => {
      live = false;
    };
  }, [hunt, includePhotos]);

  const url = useBlobUrl(card);

  async function share() {
    if (!card) return;
    setBusy(true);
    const file = new File([card], `outlier-hunt-${huntNumber(hunt.huntId)}.png`, { type: "image/png" });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `I scored ${hunt.result!.main}/100 on today's Outlier hunt.` });
      } else {
        const a = document.createElement("a");
        a.href = url!;
        a.download = file.name;
        a.click();
      }
    } catch {
      // Share sheet dismissed.
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-8" aria-labelledby="share">
      <h2 id="share" className="mb-3 font-display text-lg font-bold">Share your card</h2>
      <div className="rounded-3xl bg-surface p-4">
        <div className="mx-auto aspect-[4/5] w-2/3 overflow-hidden rounded-2xl bg-surface-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- generated blob */}
          {url && <img src={url} alt="Preview of your shareable results card" className="h-full w-full object-cover" />}
        </div>
        <label className="mt-4 flex min-h-12 cursor-pointer items-center justify-between gap-3">
          <span>
            <span className="block font-medium">Show my photos</span>
            <span className="block text-xs text-muted">Off by default. Otherwise the card shows colored tiles.</span>
          </span>
          <Toggle
            checked={includePhotos}
            onChange={(v) => updateProfile({ settings: { ...getState().profile!.settings, sharePhotosInCard: v } })}
            label="Show my photos on the share card"
          />
        </label>
        <Button className="mt-3 w-full" onClick={share} disabled={!card || busy}>Share results</Button>
      </div>
    </section>
  );
}
