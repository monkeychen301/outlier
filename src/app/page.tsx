"use client";
import Link from "next/link";
import { useMemo } from "react";
import { Logo } from "@/components/brand/Logo";
import { usePhotoUrl } from "@/components/hunt/usePhotoUrl";
import { Ollie, OllieAvatar } from "@/components/ollie/Ollie";
import { OllieSvg } from "@/components/ollie/OllieSvg";
import { useGame, useNow } from "@/components/useGame";
import { DemoTag } from "@/components/ui/DemoTag";
import { LevelBar, ProgressBar } from "@/components/ui/LevelBar";
import { TierBadge } from "@/components/ui/TierBadge";
import { demoLook } from "@/lib/demo/looks";
import { demoFriendProgress, demoFriends } from "@/lib/demo/players";
import { completedHunts, streak } from "@/lib/game/stats";
import { COSMETICS, lookValue } from "@/lib/progression/cosmetics";
import { greeting } from "@/lib/progression/ollieLines";
import { allQuestProgress } from "@/lib/progression/quests";
import { totalXp, unlockedItems, unlockLabel, unlockProgress } from "@/lib/progression/rewards";
import { PROMPTS_BY_ID } from "@/lib/prompts/data";
import { promptsForHunt } from "@/lib/prompts/schedule";
import type { Discovery } from "@/lib/store/types";
import { DAY_MS, formatCountdown, formatHuntDate, formatLocalReset, huntIdFor, huntNumber, huntStart, msUntilReset } from "@/lib/time";

export default function HomePage() {
  const state = useGame();
  const t = useNow();
  const huntId = t ? huntIdFor(t) : null;
  const hunt = huntId ? state.hunts[huntId] : undefined;
  const quests = useMemo(() => allQuestProgress(state.quests, state.discoveries), [state.quests, state.discoveries]);
  const upcoming = useMemo(() => {
    const owned = unlockedItems(state);
    return COSMETICS.filter((c) => !owned.has(c.id)).map((c) => ({ c, p: unlockProgress(c, state) })).sort((a, b) => b.p - a.p).slice(0, 2);
  }, [state]);

  if (!t || !huntId) return null;

  const promptIds = hunt?.promptIds ?? promptsForHunt(huntId).map((p) => p.id);
  const main = PROMPTS_BY_ID[promptIds[0]];
  const mainAnswer = hunt?.answers[promptIds[0]];
  const bonus = promptIds.slice(1);
  const active = quests.filter((q) => q.status === "active" || q.status === "ready");
  const recent = [...state.discoveries].sort((a, b) => b.at - a.at).slice(0, 8);
  const history = completedHunts(state).filter((h) => h.huntId !== huntId && h.result).slice(0, 4);
  const dayFraction = (t - huntStart(huntId)) / DAY_MS;
  const currentStreak = streak(state, huntId);
  const say = greeting(new Date(t).getHours(), `${huntId}:${new Date(t).getHours()}`, !!mainAnswer);
  const look = state.profile!.ollie;

  return (
    <main className="safe-top px-5">
      <header className="flex items-center justify-between py-2">
        <Logo size={30} />
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-sm font-semibold" aria-label={`${currentStreak} day streak`}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 9.6 6l4.4.2-3.5 2.8 1.3 4.5L8 10.8l-3.8 2.7 1.3-4.5L2 6.2 6.4 6z" fill={currentStreak ? "#C6FF37" : "#737C76"} /></svg>
            <span className="tabular">{currentStreak}</span>
          </div>
          <Link href="/profile" aria-label="Explorer profile"><OllieAvatar look={look} size={36} /></Link>
        </div>
      </header>

      <Link href="/ollie" className="mt-2 block" aria-label="My Ollie">
        <Ollie say={say} />
      </Link>
      <div className="mt-3 rounded-3xl bg-surface p-4"><LevelBar xp={totalXp(state)} compact /></div>

      {/* Daily Hunt */}
      <section className="relative mt-4 overflow-hidden rounded-[var(--radius-card)] bg-surface p-5" aria-labelledby="today">
        <div className="flex items-baseline justify-between text-xs font-semibold uppercase tracking-wider text-muted">
          <span id="today">Daily Hunt #{huntNumber(huntId)} · {formatHuntDate(huntId, { weekday: "short" })}</span>
          <span className="tabular" aria-label="Time left">{formatCountdown(msUntilReset(t))}</span>
        </div>
        <h1 className="mt-3 font-display text-[1.9rem] font-bold leading-[1.05] tracking-tight">{main.text}</h1>

        {hunt?.result ? (
          <div className="mt-4 flex items-end justify-between">
            <div>
              <div className="font-display text-5xl font-bold tabular leading-none text-lime">{hunt.result.main}<span className="text-xl text-faint">/100</span></div>
              <p className="mt-1 text-sm text-muted">Rank #{hunt.result.rank.toLocaleString()} of {hunt.result.players.toLocaleString()} <DemoTag className="ml-1" /></p>
            </div>
            {hunt.result.prompts[0]?.score.tier && <TierBadge tier={hunt.result.prompts[0].score.tier} size="lg" />}
          </div>
        ) : mainAnswer ? (
          <p className="mt-3 rounded-2xl bg-forest px-4 py-3 text-sm">
            {mainAnswer.status === "skipped" ? "Skipped today's main prompt." : <>Locked in: <span className="font-semibold text-lime">{mainAnswer.analysis?.category}</span>. Rarity is revealed when the hunt closes.</>}
          </p>
        ) : null}

        {!mainAnswer && (
          <Link href="/play" className="mt-5 flex min-h-14 items-center justify-center rounded-full bg-lime font-display text-lg font-bold text-ink transition active:scale-[0.98]">
            Open camera
          </Link>
        )}
        {mainAnswer && !hunt?.result && hunt?.completedAt && (
          <Link href="/results" className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-surface-2 font-display font-bold">
            Reveal now <span className="rounded-full bg-fg/10 px-2 py-0.5 text-[10px] uppercase tracking-wider">demo</span>
          </Link>
        )}
        {hunt?.result && <Link href="/results" className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-lime font-display font-bold text-ink">View results</Link>}

        <div className="mt-5">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">Bonus prompts · optional XP</div>
          <ul className="space-y-1.5">
            {bonus.map((id) => {
              const a = hunt?.answers[id];
              const closed = !!hunt?.result;
              const content = (
                <>
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${a ? (a.status === "skipped" ? "bg-line text-faint" : "bg-orange text-ink") : "border border-line text-faint"}`}>{a ? (a.status === "skipped" ? "–" : "✓") : "+"}</span>
                  <span className={`flex-1 text-sm ${a ? "text-muted" : ""}`}>{PROMPTS_BY_ID[id].text}</span>
                </>
              );
              return (
                <li key={id}>
                  {a || closed ? <div className="flex items-center gap-3 rounded-2xl px-2 py-2">{content}</div> : (
                    <Link href={`/play?prompt=${id}`} className="flex min-h-11 items-center gap-3 rounded-2xl px-2 py-2 hover:bg-surface-2">{content}</Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        <p className="mt-3 text-xs text-faint">Closes at {formatLocalReset(huntId)} your time. Same prompts for everyone.</p>
      </section>

      <Link href="/snap" className="mt-4 flex min-h-14 items-center justify-center gap-2 rounded-full border border-lime/50 font-display text-lg font-bold text-lime hover:bg-lime/10">
        Spotted something? Snap a find
      </Link>

      {/* SideQuests */}
      <section className="mt-8" aria-labelledby="quests-h">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="quests-h" className="font-display text-lg font-bold">Your SideQuests</h2>
          <Link href="/quests" className="text-sm font-semibold text-lime">See all</Link>
        </div>
        {active.length === 0 ? (
          <Link href="/quests" className="block rounded-3xl bg-surface p-5 text-sm text-muted hover:bg-surface-2">No quests running. Start one and every photo you take can count toward it.</Link>
        ) : (
          <ul className="space-y-2">
            {active.slice(0, 3).map((q) => (
              <li key={q.quest.id}>
                <Link href={q.status === "ready" ? `/quests#${q.quest.id}` : `/snap?quest=${q.quest.id}`} className={`block rounded-3xl p-4 ${q.status === "ready" ? "bg-forest ring-1 ring-lime" : "bg-surface hover:bg-surface-2"}`}>
                  <div className="flex items-baseline justify-between">
                    <span className="font-display font-bold">{q.quest.title}</span>
                    <span className="text-xs tabular text-muted">{q.status === "ready" ? "Claim reward!" : `${q.found}/${q.slots.length}`}</span>
                  </div>
                  <div className="mt-2"><ProgressBar value={q.found / q.slots.length} label={`${q.quest.title} progress`} /></div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Upcoming rewards */}
      {upcoming.length > 0 && (
        <section className="mt-8" aria-labelledby="rewards-h">
          <h2 id="rewards-h" className="mb-3 font-display text-lg font-bold">Next for Ollie</h2>
          <div className="grid grid-cols-2 gap-2">
            {upcoming.map(({ c, p }) => (
              <Link key={c.id} href="/ollie" className="rounded-3xl bg-surface p-3 hover:bg-surface-2">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-forest">
                  <OllieSvg look={{ ...look, [c.slot]: lookValue(c) }} mood="still" crop={["hat", "glasses", "expression"].includes(c.slot) ? "head" : "full"} scene={c.slot === "scene"} className="h-full w-full" />
                </div>
                <div className="mt-2 truncate text-sm font-bold">{c.name}</div>
                <div className="truncate text-[11px] text-faint">{unlockLabel(c.unlock)}</div>
                <div className="mt-1.5"><ProgressBar value={p} color="bg-orange" /></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recent discoveries */}
      {recent.length > 0 && (
        <section className="mt-8" aria-labelledby="recent-h">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="recent-h" className="font-display text-lg font-bold">Recent discoveries</h2>
            <Link href="/journal" className="text-sm font-semibold text-lime">Journal</Link>
          </div>
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
            {recent.map((d) => <RecentCard key={d.id} d={d} />)}
          </div>
        </section>
      )}

      {/* Friends */}
      <section className="mt-8" aria-labelledby="friends-today">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="friends-today" className="font-display text-lg font-bold">Friends today</h2>
          <DemoTag label="Demo friends" />
        </div>
        <ul className="divide-y divide-line/60 rounded-3xl bg-surface">
          {demoFriends().map((f) => {
            const played = demoFriendProgress(f, huntId, dayFraction) > 0;
            return (
              <li key={f.id} className="flex items-center gap-3 px-4 py-3">
                <OllieAvatar look={demoLook(f.id)} size={38} />
                <span className="flex-1 truncate font-medium">{f.username}</span>
                <span className={`text-sm ${played ? "font-semibold text-lime" : "text-muted"}`}>{played ? "Played ✓" : "Not yet"}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 px-1 text-xs text-faint">You only see who played. Answers stay hidden until the hunt closes.</p>
      </section>

      {history.length > 0 && (
        <section className="mt-8" aria-labelledby="previous">
          <h2 id="previous" className="mb-3 font-display text-lg font-bold">Previous hunts</h2>
          <ul className="space-y-2">
            {history.map((h) => (
              <li key={h.huntId}>
                <Link href={`/results?hunt=${h.huntId}`} className="flex items-center justify-between rounded-2xl bg-surface px-4 py-3 hover:bg-surface-2">
                  <span><span className="font-semibold">Hunt #{huntNumber(h.huntId)}</span><span className="ml-2 text-sm text-muted">{formatHuntDate(h.huntId)}</span></span>
                  <span className="font-display text-lg font-bold tabular">{h.result!.main}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-10 text-center text-xs leading-relaxed text-faint">
        Prototype. Photo checks, other players and rankings are simulated and labeled Demo. Your photos and progress stay on this device.
      </p>
    </main>
  );
}

function RecentCard({ d }: { d: Discovery }) {
  const url = usePhotoUrl(d.photoId);
  return (
    <Link href="/journal" className="w-28 shrink-0">
      <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
        {url && <img src={url} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="mt-1 truncate text-xs font-semibold">{d.category}</div>
    </Link>
  );
}
