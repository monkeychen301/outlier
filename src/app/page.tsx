"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "@/components/brand/Logo";
import { Ollie, OllieAvatar } from "@/components/ollie/Ollie";
import { TierOllie } from "@/components/ollie/RarityReveal";
import { useGame, useNow } from "@/components/useGame";
import { DemoTag } from "@/components/ui/DemoTag";
import { OneOfAFindBadge, TierBadge } from "@/components/ui/TierBadge";
import { campusFor } from "@/config/campuses";
import { demoLook } from "@/lib/demo/looks";
import { demoFriendProgress, demoFriends } from "@/lib/demo/players";
import { huntPromptIds } from "@/lib/game/actions";
import { streak } from "@/lib/game/stats";
import { levelProgress } from "@/lib/progression/levels";
import { greeting } from "@/lib/progression/ollieLines";
import { allQuestProgress } from "@/lib/progression/quests";
import { totalXp } from "@/lib/progression/rewards";
import { PROMPTS_BY_ID } from "@/lib/prompts/data";
import { DAY_MS, formatLocalReset, huntIdFor, huntStart, msUntilReset } from "@/lib/time";

function timeLeft(ms: number) {
  const h = Math.floor(ms / 3600_000);
  const m = Math.floor((ms % 3600_000) / 60_000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function HomePage() {
  const state = useGame();
  const t = useNow(15_000);
  const [showBonus, setShowBonus] = useState(false);
  const huntId = t ? huntIdFor(t) : null;
  const hunt = huntId ? state.hunts[huntId] : undefined;
  const quests = useMemo(() => allQuestProgress(state.quests, state.discoveries), [state.quests, state.discoveries]);

  if (!t || !huntId) return null;

  const profile = state.profile!;
  const campus = campusFor(profile.university);
  const promptIds = hunt && Object.keys(hunt.answers).length ? hunt.promptIds : huntPromptIds(huntId, profile.university);
  const main = PROMPTS_BY_ID[promptIds[0]];
  const mainAnswer = hunt?.answers[promptIds[0]];
  const result = hunt?.result;
  const mainScore = result?.prompts[0]?.score;
  const bonus = promptIds.slice(1);
  const bonusDone = bonus.filter((id) => hunt?.answers[id]).length;
  const activeQuests = quests.filter((q) => q.status === "active" || q.status === "ready");
  const readyQuests = quests.filter((q) => q.status === "ready").length;
  const friends = demoFriends();
  const dayFraction = (t - huntStart(huntId)) / DAY_MS;
  const friendsPlayed = friends.filter((f) => demoFriendProgress(f, huntId, dayFraction) > 0);
  const level = levelProgress(totalXp(state));
  const currentStreak = streak(state, huntId);
  const hour = new Date(t).getHours();

  const say = result
    ? "Results are in! Tap to see my colors."
    : mainAnswer
      ? mainAnswer.status === "skipped" ? "No worries. Try a bonus prompt or Spotter Mode?" : `Locked in! I'll change color when results drop in ${timeLeft(msUntilReset(t))}.`
      : greeting(hour, `${huntId}:${hour}`, false);

  return (
    <main className="safe-top px-5">
      <header className="flex items-center justify-between py-2">
        <Logo size={30} />
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 rounded-full border-2 border-line bg-surface px-3 py-1 font-display text-sm font-semibold" aria-label={`${currentStreak} day streak`}>
            <motion.span animate={currentStreak ? { rotate: [0, -10, 10, 0] } : undefined} transition={{ duration: 0.6, delay: 0.4 }} aria-hidden="true">🔥</motion.span>
            <span className="tabular">{currentStreak}</span>
          </span>
          <Link href="/ollie" className="flex items-center gap-1.5 rounded-full border-2 border-line bg-surface py-0.5 pl-0.5 pr-3 font-display text-sm font-semibold" aria-label={`Level ${level.level}. My Ollie`}>
            <OllieAvatar look={profile.ollie} size={28} />
            Lv {level.level}
          </Link>
        </div>
      </header>

      {/* The Daily Hunt: Ollie, today's prompt, one big button. */}
      <section aria-labelledby="today" className="mt-2">
        <Link href={result ? "/results" : "/ollie"} aria-label={result ? "See results" : "My Ollie"} className="block">
          {result && mainScore?.tier ? (
            <div className="flex items-center gap-4 rounded-[var(--radius-card)] border-[3px] border-ink bg-forest p-4 text-cream shadow-[0_6px_0_#13201a]">
              <TierOllie tier={mainScore.tier} look={profile.ollie} size={96} />
              <div>
                <p className="font-display text-sm font-medium text-lime">Today&apos;s result</p>
                <p className="font-display text-5xl font-bold leading-none tabular">{result.main}<span className="text-lg text-cream/60">/100</span></p>
                <div className="mt-1.5 flex flex-wrap gap-1.5"><TierBadge tier={mainScore.tier} />{mainScore.oneOfAFind && <OneOfAFindBadge />}</div>
              </div>
            </div>
          ) : (
            <Ollie say={say} mood={mainAnswer ? "idle" : "cheer"} expression={mainAnswer ? "expr-happy" : "expr-excited"} className="rounded-[var(--radius-card)] border-[3px] border-ink shadow-[0_6px_0_#13201a]" />
          )}
        </Link>

        <div className="mt-5 flex items-center gap-2 font-display text-sm font-semibold text-muted">
          <span id="today" className="rounded-full bg-forest px-3 py-1 text-lime">Daily Hunt</span>
          {main.campus && campus && <span className="rounded-full px-3 py-1 text-cream" style={{ background: campus.colors.primary }}>{campus.short} campus prompt</span>}
          <span className="ml-auto tabular" aria-label="Time left">{timeLeft(msUntilReset(t))} left</span>
        </div>
        <h1 className="mt-2 font-display text-[2.15rem] font-semibold leading-[1.05] tracking-tight">{main.text}</h1>

        {!mainAnswer ? (
          <Link href="/play?camera=1" className="pop mt-5 flex min-h-16 items-center justify-center gap-3 rounded-full border-[3px] border-ink bg-lime font-display text-xl font-semibold text-ink">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8l1.4-2h4.6l1.4 2h1.8A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z" />
              <circle cx="12" cy="12.5" r="3.4" />
            </svg>
            Open camera
          </Link>
        ) : result ? (
          <Link href="/results" className="pop mt-5 flex min-h-14 items-center justify-center rounded-full border-[3px] border-ink bg-lime font-display text-lg font-semibold text-ink">See results</Link>
        ) : mainAnswer.status === "submitted" ? (
          <div className="mt-4 rounded-3xl bg-surface p-4">
            <p>Locked in: <span className="font-display text-lg font-semibold">{mainAnswer.analysis?.category}</span></p>
            <p className="mt-0.5 text-sm text-muted">Rarity scores are final when the hunt closes at {formatLocalReset(huntId)}.</p>
            {hunt?.completedAt && (
              <Link href="/results" className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-surface font-display font-semibold">
                Reveal now <DemoTag label="demo shortcut" />
              </Link>
            )}
          </div>
        ) : null}

        {/* Bonus prompts stay out of the way until asked for. */}
        <button onClick={() => setShowBonus((v) => !v)} aria-expanded={showBonus} className="mt-4 flex min-h-12 w-full items-center justify-between rounded-full px-2 font-display font-semibold text-muted hover:text-fg">
          <span>Bonus prompts · {bonusDone}/{bonus.length} done</span>
          <motion.span animate={{ rotate: showBonus ? 180 : 0 }} aria-hidden="true">⌄</motion.span>
        </button>
        <AnimatePresence initial={false}>
          {showBonus && (
            <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="space-y-2 overflow-hidden">
              {bonus.map((id) => {
                const a = hunt?.answers[id];
                const p = PROMPTS_BY_ID[id];
                const body = (
                  <>
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-bold ${a ? "border-ink bg-orange text-ink" : "border-line text-faint"}`}>{a ? (a.status === "skipped" ? "–" : "✓") : "+"}</span>
                    <span className="flex-1">{p.text}{p.campus && campus && <span className="ml-1.5 text-xs font-semibold" style={{ color: campus.colors.primary }}>{campus.short}</span>}</span>
                    {!a && !result && <span className="text-sm font-semibold text-leaf">+XP</span>}
                  </>
                );
                return (
                  <li key={id}>
                    {a || result ? <div className="flex items-center gap-3 rounded-3xl bg-surface px-3 py-2.5 text-muted">{body}</div> : (
                      <Link href={`/play?prompt=${id}`} className="flex min-h-14 items-center gap-3 rounded-3xl bg-surface px-3 py-2.5 active:scale-[0.98]">{body}</Link>
                    )}
                  </li>
                );
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </section>

      {/* Everything else is one tap away, but secondary. */}
      <section className="mt-6" aria-label="More ways to play">
        <div className="grid grid-cols-3 gap-2.5">
          <Tile href="/snap" color="bg-sky" emoji="👀" title="Spotter Mode" sub="Snap anything" />
          <Tile href="/quests" color="bg-orange" emoji="🧭" title="SideQuests" sub={readyQuests ? `${readyQuests} to claim!` : activeQuests.length ? `${activeQuests.length} active` : "Start one"} badge={readyQuests > 0} />
          <Tile href="/journal" color="bg-pink" emoji="📔" title="Journal" sub={`${state.discoveries.length} finds`} />
        </div>
      </section>

      <Link href="/leaderboard?scope=friends" className="mt-3 flex items-center gap-3 rounded-3xl bg-surface p-3.5">
        <span className="flex -space-x-2">
          {friends.slice(0, 4).map((f) => <span key={f.id} className="rounded-full ring-2 ring-surface"><OllieAvatar look={demoLook(f.id)} size={32} /></span>)}
        </span>
        <span className="flex-1 text-sm"><span className="font-semibold">{friendsPlayed.length} of {friends.length} friends</span> played today</span>
        <DemoTag />
      </Link>

      <p className="mt-8 text-center text-xs leading-relaxed text-faint">
        Prototype: photo checks, other players and rankings are simulated (marked Demo). Your photos stay on this device.
        {campus && <><br />{campus.disclaimer}</>}
      </p>
    </main>
  );
}

function Tile({ href, color, emoji, title, sub, badge }: { href: string; color: string; emoji: string; title: string; sub: string; badge?: boolean }) {
  return (
    <Link href={href} className="relative block rounded-3xl bg-surface p-3 text-center transition active:scale-95">
      {badge && <span className="absolute right-2 top-2 h-3 w-3 rounded-full border-2 border-surface bg-orange" aria-hidden="true" />}
      <motion.span whileHover={{ rotate: [0, -8, 8, 0] }} className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-ink text-2xl ${color}`} aria-hidden="true">{emoji}</motion.span>
      <span className="mt-2 block font-display text-[15px] font-semibold leading-tight">{title}</span>
      <span className="block text-xs text-muted">{sub}</span>
    </Link>
  );
}
