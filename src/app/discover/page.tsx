"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useGame, useNow } from "@/components/useGame";
import { OllieAvatar } from "@/components/ollie/Ollie";
import { demoLook } from "@/lib/demo/looks";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/DemoTag";
import { reportItem, toggleLike } from "@/lib/game/actions";
import { COLLECTIONS, discoverItems, promptLabel, type Collection, type DiscoverItem } from "@/lib/demo/discover";
import { formatHuntDate, huntIdFor } from "@/lib/time";

const REPORT_REASONS = ["Shows a person without consent", "Private information", "Inappropriate or unsafe", "Copyright", "Spam or not a real answer"];

export default function DiscoverPage() {
  const state = useGame();
  const t = useNow(60_000);
  const today = t ? huntIdFor(t) : null;
  const [collection, setCollection] = useState<Collection>("rarest");
  const [day, setDay] = useState<string>("all");
  const [prompt, setPrompt] = useState<string>("all");
  const [reporting, setReporting] = useState<DiscoverItem | null>(null);

  const all = useMemo(() => (today ? discoverItems(today) : []), [today]);
  const days = [...new Set(all.map((i) => i.huntId))];
  const promptIds = [...new Set(all.filter((i) => day === "all" || i.huntId === day).map((i) => i.promptId))];
  const items = all.filter(
    (i) => i.collection === collection && (day === "all" || i.huntId === day) && (prompt === "all" || i.promptId === prompt) && !state.discover.reports.includes(i.id),
  );

  return (
    <main className="safe-top px-5">
      <header className="flex items-center justify-between py-2">
        <h1 className="font-display text-3xl font-bold tracking-tight">Discover</h1>
        <DemoTag label="Demo gallery" />
      </header>
      <p className="text-sm text-muted">Standout finds from closed hunts. Today&apos;s answers stay hidden until the hunt closes.</p>

      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5" role="tablist" aria-label="Collections">
        {COLLECTIONS.map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={collection === c.id}
            onClick={() => setCollection(c.id)}
            className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${collection === c.id ? "bg-lime text-ink" : "bg-surface text-muted hover:text-fg"}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="sr-only" htmlFor="f-day">Date</label>
        <select id="f-day" value={day} onChange={(e) => { setDay(e.target.value); setPrompt("all"); }} className="min-h-11 rounded-2xl border border-line bg-surface px-3 text-sm">
          <option value="all">All dates</option>
          {days.map((d) => <option key={d} value={d}>{formatHuntDate(d, { weekday: "short" })}</option>)}
        </select>
        <label className="sr-only" htmlFor="f-prompt">Prompt</label>
        <select id="f-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} className="min-h-11 rounded-2xl border border-line bg-surface px-3 text-sm">
          <option value="all">All prompts</option>
          {promptIds.map((p) => <option key={p} value={p}>{promptLabel(p).replace(/^Find /, "")}</option>)}
        </select>
      </div>

      <ul className="mt-4 columns-2 gap-3 [&>li]:mb-3">
        {items.map((item, k) => (
          <Card key={item.id} item={item} tall={k % 3 === 0} liked={state.discover.likes.includes(item.id)} onReport={() => setReporting(item)} />
        ))}
      </ul>
      {items.length === 0 ? (
        <p className="py-10 text-center text-muted">Nothing here for these filters.</p>
      ) : (
        <p className="py-8 text-center text-sm text-faint">You&apos;re all caught up. Go find something new.</p>
      )}

      <AnimatePresence>
        {reporting && (
          <motion.div className="fixed inset-0 z-50 flex items-end bg-black/60 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setReporting(null)}>
            <motion.div role="dialog" aria-labelledby="report-title" className="safe-bottom mx-auto w-full max-w-md rounded-[var(--radius-card)] bg-surface p-6" initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} onClick={(e) => e.stopPropagation()}>
              <h2 id="report-title" className="font-display text-xl font-bold">Report this find</h2>
              <p className="mt-1 text-sm text-muted">Reports are reviewed by a moderator. The post is hidden for you right away.</p>
              <div className="mt-4 space-y-2">
                {REPORT_REASONS.map((r) => (
                  <button key={r} onClick={() => { reportItem(reporting.id); setReporting(null); }} className="min-h-12 w-full rounded-2xl bg-surface-2 px-4 text-left font-medium hover:bg-line">
                    {r}
                  </button>
                ))}
              </div>
              <Button variant="ghost" className="mt-2 w-full" onClick={() => setReporting(null)}>Cancel</Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function Art({ art, tall }: { art: DiscoverItem["art"]; tall: boolean }) {
  const fg = `oklch(0.82 0.16 ${art.hue})`;
  const bg = `oklch(0.3 0.05 ${art.hue})`;
  const shapes = [
    <circle key="c" cx="50" cy="55" r="26" fill={fg} />,
    <rect key="r" x="26" y="30" width="48" height="48" rx="10" fill={fg} transform={`rotate(${art.rot} 50 54)`} />,
    <path key="t" d="M50 22 80 80H20z" fill={fg} transform={`rotate(${art.rot / 3} 50 55)`} />,
    <g key="d">{[0, 1, 2].map((i) => <circle key={i} cx={28 + i * 22} cy={40 + i * 14} r={10 + i * 3} fill={fg} opacity={1 - i * 0.2} />)}</g>,
  ];
  return (
    <svg viewBox={`0 0 100 ${tall ? 130 : 100}`} className="block w-full" role="img" aria-label="Illustrated placeholder for a demo photo">
      <rect width="100" height={tall ? 130 : 100} fill={bg} />
      <g transform={tall ? "translate(0 15)" : undefined}>{shapes[art.shape]}</g>
    </svg>
  );
}

function Card({ item, tall, liked, onReport }: { item: DiscoverItem; tall: boolean; liked: boolean; onReport: () => void }) {
  return (
    <li className="break-inside-avoid overflow-hidden rounded-3xl bg-surface">
      <Art art={item.art} tall={tall} />
      <div className="p-3">
        <div className="text-[11px] text-faint line-clamp-1">{promptLabel(item.promptId)}</div>
        <div className="mt-1 font-display font-bold leading-tight">{item.title}</div>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-muted">
          <OllieAvatar look={demoLook(item.byline)} size={20} />
          <span className="truncate">{item.byline}</span>
          <span className="ml-auto shrink-0 text-faint">{formatHuntDate(item.huntId)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <button
            onClick={() => toggleLike(item.id)}
            aria-pressed={liked}
            aria-label={liked ? "Unlike" : "Like"}
            className={`flex min-h-10 items-center gap-1.5 rounded-full px-2 text-sm font-semibold transition ${liked ? "text-lime" : "text-muted hover:text-fg"}`}
          >
            <motion.svg width="18" height="18" viewBox="0 0 24 24" animate={{ scale: liked ? [1, 1.35, 1] : 1 }} transition={{ duration: 0.3 }} aria-hidden="true">
              <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" />
            </motion.svg>
            <span className="tabular">{item.likes + (liked ? 1 : 0)}</span>
          </button>
          <button onClick={onReport} className="min-h-10 rounded-full px-2 text-xs text-faint hover:text-fg" aria-label="Report">
            Report
          </button>
        </div>
      </div>
    </li>
  );
}
