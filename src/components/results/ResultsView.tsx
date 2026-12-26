"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useGame } from "@/components/useGame";
import { useBlobUrl, usePhotoUrl } from "@/components/hunt/usePhotoUrl";
import { OllieAvatar } from "@/components/ollie/Ollie";
import { RarityReveal, TierOllie, type RevealPhase } from "@/components/ollie/RarityReveal";
import { demoLook } from "@/lib/demo/looks";
import { buildBoard } from "@/lib/demo/leaderboard";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/DemoTag";
import { OneOfAFindBadge, TierBadge } from "@/components/ui/TierBadge";
import { Toggle } from "@/components/ui/Toggle";
import { getState } from "@/lib/store/local";
import { useCountUp } from "./useCountUp";
import { renderShareCard } from "./shareCard";
import { markRevealed, scoreHunt, updateProfile } from "@/lib/game/actions";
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
        <Link href="/play" className="mt-6 rounded-full pop border-[3px] border-ink bg-lime px-6 py-3 font-display font-bold text-ink">Go hunting</Link>
      </main>
    );
  }
  if (!hunt.result) return null;
  if (!hunt.revealed) return <Reveal hunt={hunt} onDone={() => markRevealed(huntId)} />;
  return <Summary hunt={hunt} />;
}

/* ── Reveal: Ollie changes color to match the main answer's rarity ───── */

function Reveal({ hunt, onDone }: { hunt: HuntRecord; onDone: () => void }) {
  const state = useGame();
  const r = hunt.result!;
  const p = r.prompts[0];
  const answer = hunt.answers[p.promptId];
  const url = usePhotoUrl(answer?.photoId);
  const [phase, setPhase] = useState<RevealPhase>("blend");
  const onPhase = useCallback((ph: RevealPhase) => setPhase(ph), []);
  const tier = p.score.tier;
  const done = phase === "done";
  const score = useCountUp(p.score.score, 1100, phase !== "blend");
  const bonusPoints = r.total - r.main;

  return (
    <main className="safe-top flex min-h-[calc(100dvh-7.5rem)] flex-col px-5 pb-4">
      <header className="flex items-center justify-between py-2">
        <span className="font-display text-sm font-semibold text-muted">
          Hunt #{huntNumber(hunt.huntId)} results <DemoTag className="ml-1" />
        </span>
        {!done && (
          <button onClick={onDone} className="min-h-11 px-2 font-display text-sm font-semibold text-muted hover:text-fg">Skip</button>
        )}
      </header>

      <RarityReveal tier={tier} look={state.profile!.ollie} onPhase={onPhase} className="mt-2" />

      <section className="mt-5 flex items-center gap-4" aria-live="polite">
        <div className="h-20 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-ink bg-surface-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
          {url && <img src={url} alt={p.category || "Your photo"} className="h-full w-full object-cover" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm text-muted">{PROMPTS_BY_ID[p.promptId]?.text}</p>
          <p className="truncate font-display text-2xl font-semibold">{p.category || (!answer ? "Not played" : answer.status === "skipped" ? "Skipped" : "Not accepted")}</p>
        </div>
        <div className="font-display text-6xl font-bold leading-none tabular" style={{ color: tier ? TIER_META[tier].text : "#8a918b" }}>{score}</div>
      </section>

      <AnimatePresence>
        {done && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 22 }} className="mt-4">
            <div className="flex flex-wrap items-center gap-2">
              {tier && <TierBadge tier={tier} size="lg" />}
              {p.score.oneOfAFind && (
                <motion.span initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.35, type: "spring", stiffness: 300, damping: 12 }}>
                  <OneOfAFindBadge size="lg" />
                </motion.span>
              )}
            </div>
            {p.totalValid > 0 && (
              <p className="mt-2 text-muted">
                {p.categoryCount === 1 ? "Only you" : `${pct(p)} of players`} found this ({p.categoryCount.toLocaleString()} of {p.totalValid.toLocaleString()}). {tier && TIER_META[tier].ollie}
                {p.score.provisional && " Provisional until reviewed."}
              </p>
            )}
            <p className="mt-1 text-sm text-muted">
              Rank <span className="font-semibold text-fg">#{r.rank.toLocaleString()}</span> of {r.players.toLocaleString()}
              {bonusPoints > 0 && <> · bonus prompts +{bonusPoints}</>}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-auto pt-6">
        <Button className="w-full" onClick={onDone} disabled={!done}>See full results</Button>
      </div>
    </main>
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
  const mainTier = r.prompts[0]?.score.tier ?? null;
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

      <section className="mt-2 flex items-center gap-4 rounded-[var(--radius-card)] bg-surface p-5">
        {mainTier ? <TierOllie tier={mainTier} look={profile.ollie} size={84} /> : <OllieAvatar look={profile.ollie} size={84} />}
        <div className="min-w-0 flex-1">
          <div className="font-display text-sm font-semibold text-muted">Daily Hunt score</div>
          <div className="font-display text-6xl font-bold leading-none tabular" style={{ color: mainTier ? TIER_META[mainTier].text : undefined }}>{r.main}<span className="text-xl text-faint">/100</span></div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {mainTier && <TierBadge tier={mainTier} />}
            {r.prompts[0]?.score.oneOfAFind && <OneOfAFindBadge />}
          </div>
        </div>
      </section>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[
          [uniRank ? "Campus" : "Global", `#${(uniRank?.rank ?? r.rank).toLocaleString()}`],
          ["Friends", `#${friends.findIndex((f) => f.id === "me") + 1}`],
          ["With bonus", `${r.total}`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-3xl bg-surface px-2 py-3">
            <div className="font-display text-2xl font-semibold tabular">{value}</div>
            <div className="text-xs text-muted">{label}</div>
          </div>
        ))}
      </div>
      <p className="mt-2 px-1 text-xs text-faint">Global #{r.rank.toLocaleString()} of {r.players.toLocaleString()} <DemoTag className="ml-1" /></p>

      <section className="mt-6" aria-labelledby="answers">
        <h2 id="answers" className="mb-3 font-display text-lg font-bold">Your finds</h2>
        <ul className="space-y-2">
          {r.prompts.map((p) => <AnswerRow key={p.promptId} hunt={hunt} p={p} />)}
        </ul>
        <p className="mt-2 px-1 text-xs text-faint">
          The first find is today&apos;s main prompt and sets your rank. Bonus finds add XP. The rarer the answer, the more points. <Link href="/how-scoring-works" className="underline">How scoring works</Link>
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

      <div className="mt-8 flex gap-3">
        <Link href="/leaderboard" className="flex min-h-12 flex-1 items-center justify-center rounded-full bg-surface-2 font-display font-bold">Leaderboard</Link>
        <Link href="/discover" className="flex min-h-12 flex-1 items-center justify-center rounded-full bg-surface-2 font-display font-bold">Campus gallery</Link>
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
          {p.score.oneOfAFind && <OneOfAFindBadge />}
          {p.totalValid > 0 && <span className="text-xs text-faint">{pct(p)}</span>}
        </div>
      </div>
      <div className="font-display text-2xl font-bold tabular" style={{ color: p.score.tier ? TIER_META[p.score.tier].text : "#8a918b" }}>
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
