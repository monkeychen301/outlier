"use client";
import Link from "next/link";
import { useMemo } from "react";
import { motion } from "motion/react";
import { Logo } from "@/components/brand/Logo";
import { useGame, useNow } from "@/components/useGame";
import { Avatar } from "@/components/ui/Avatar";
import { DemoTag } from "@/components/ui/DemoTag";
import { ProgressSegments } from "@/components/ui/ProgressSegments";
import { Stat } from "@/components/ui/Stat";
import { demoFriendProgress, demoFriends } from "@/lib/demo/players";
import { completedHunts, personalStats, streak } from "@/lib/game/stats";
import { DAY_MS, formatCountdown, formatHuntDate, formatLocalReset, huntIdFor, huntNumber, huntStart, msUntilReset } from "@/lib/time";

export default function HomePage() {
  const state = useGame();
  const t = useNow();
  const huntId = t ? huntIdFor(t) : null;
  const hunt = huntId ? state.hunts[huntId] : undefined;
  const stats = useMemo(() => personalStats(state), [state]);
  const history = completedHunts(state).filter((h) => h.huntId !== huntId).slice(0, 5);
  const lastRanked = completedHunts(state).find((h) => h.result);

  if (!t || !huntId) return null;

  const answered = hunt ? Object.keys(hunt.answers).length : 0;
  const segs = (hunt?.promptIds ?? Array(5).fill("")).map((id) => {
    const a = hunt?.answers[id];
    return a ? (a.status === "skipped" ? "skipped" : "done") : "todo";
  }) as Array<"done" | "skipped" | "todo">;
  const dayFraction = (t - huntStart(huntId)) / DAY_MS;
  const currentStreak = streak(state, huntId);

  let headline = "Five prompts are waiting.";
  let cta = { href: "/play", label: "Start today's hunt" };
  if (hunt && !hunt.completedAt && answered > 0) {
    headline = `${answered} of 5 done. Keep going.`;
    cta = { href: "/play", label: "Resume hunt" };
  } else if (hunt?.completedAt && !hunt.result) {
    headline = "Hunt complete. Ready to see how rare you were?";
    cta = { href: "/results", label: "Reveal results" };
  } else if (hunt?.result) {
    headline = "";
    cta = { href: "/results", label: "View results" };
  }

  return (
    <main className="safe-top px-5">
      <header className="flex items-center justify-between py-2">
        <Logo size={28} />
        <div className="flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-sm font-semibold" aria-label={`${currentStreak} day streak`}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 1.5 9.6 6l4.4.2-3.5 2.8 1.3 4.5L8 10.8l-3.8 2.7 1.3-4.5L2 6.2 6.4 6z" fill={currentStreak ? "#C6FF3D" : "#6F727B"} />
          </svg>
          <span className="tabular">{currentStreak}</span>
        </div>
      </header>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative mt-4 overflow-hidden rounded-[var(--radius-card)] bg-surface p-6"
        aria-labelledby="today"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-lime/10 blur-2xl" />
        <div className="flex items-baseline justify-between text-xs font-semibold uppercase tracking-wider text-muted">
          <span id="today">Hunt #{huntNumber(huntId)} · {formatHuntDate(huntId, { weekday: "short" })}</span>
          <span className="tabular" aria-label="Time until next hunt">{formatCountdown(msUntilReset(t))}</span>
        </div>

        {hunt?.result ? (
          <div className="mt-5">
            <div className="font-display text-6xl font-bold tabular leading-none">
              {hunt.result.total}
              <span className="text-2xl text-faint">/500</span>
            </div>
            <p className="mt-2 text-muted">
              Rank <span className="font-semibold text-fg">#{hunt.result.rank.toLocaleString()}</span> of {hunt.result.players.toLocaleString()} <DemoTag className="ml-1" />
            </p>
          </div>
        ) : (
          <h1 className="mt-5 font-display text-[2rem] font-bold leading-[1.05] tracking-tight">{headline}</h1>
        )}

        <div className="mt-6">
          <ProgressSegments states={segs} current={hunt?.index} />
        </div>

        <Link
          href={cta.href}
          className="mt-6 flex min-h-14 items-center justify-center rounded-full bg-lime font-display text-lg font-bold text-ink transition active:scale-[0.98]"
        >
          {cta.label}
        </Link>
        <p className="mt-3 text-center text-xs text-faint">Closes at {formatLocalReset(huntId)} your time. Same five prompts for everyone.</p>
      </motion.section>

      <section className="mt-4 flex gap-3" aria-label="Your stats">
        <Stat label="Streak" value={`${currentStreak}`} hint={currentStreak === 1 ? "day" : "days"} />
        <Stat label="Best" value={stats.bestScore !== null ? `${stats.bestScore}` : "–"} hint="of 500" />
        <Stat label="Last rank" value={lastRanked ? `#${lastRanked.result!.rank}` : "–"} hint={lastRanked ? `top ${Math.max(1, Math.round(100 - lastRanked.result!.percentile))}%` : "play to rank"} />
      </section>

      <section className="mt-8" aria-labelledby="friends-today">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="friends-today" className="font-display text-lg font-bold">Friends today</h2>
          <DemoTag label="Demo friends" />
        </div>
        <ul className="divide-y divide-line/60 rounded-3xl bg-surface">
          {demoFriends().map((f) => {
            const p = demoFriendProgress(f, huntId, dayFraction);
            return (
              <li key={f.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar name={f.username} hue={f.hue} size={36} />
                <span className="flex-1 truncate font-medium">{f.username}</span>
                <span className={`text-sm ${p === 5 ? "font-semibold text-lime" : "text-muted"}`}>
                  {p === 5 ? "Finished" : p === 0 ? "Not started" : `${p}/5`}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 px-1 text-xs text-faint">You only see progress. Answers stay hidden until the hunt closes.</p>
      </section>

      {history.length > 0 && (
        <section className="mt-8" aria-labelledby="previous">
          <h2 id="previous" className="mb-3 font-display text-lg font-bold">Previous hunts</h2>
          <ul className="space-y-2">
            {history.map((h) => (
              <li key={h.huntId}>
                <Link href={`/results?hunt=${h.huntId}`} className="flex items-center justify-between rounded-2xl bg-surface px-4 py-3 transition hover:bg-surface-2">
                  <span>
                    <span className="font-semibold">Hunt #{huntNumber(h.huntId)}</span>
                    <span className="ml-2 text-sm text-muted">{formatHuntDate(h.huntId)}</span>
                  </span>
                  <span className="font-display text-lg font-bold tabular">{h.result ? h.result.total : "–"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-10 text-center text-xs leading-relaxed text-faint">
        Phase 1 prototype. Photo checks, other players and rankings are simulated and labeled Demo. Your photos stay on this device.
      </p>
    </main>
  );
}
