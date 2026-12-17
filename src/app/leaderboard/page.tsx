"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useGame, useNow } from "@/components/useGame";
import { Avatar } from "@/components/ui/Avatar";
import { DemoTag } from "@/components/ui/DemoTag";
import { buildBoard, type BoardRow, type Period, type Scope } from "@/lib/demo/leaderboard";
import { COUNTRY_BY_CODE } from "@/lib/demo/players";
import { huntIdFor } from "@/lib/time";

const SCOPES: Array<{ id: Scope; label: string }> = [
  { id: "global", label: "Global" },
  { id: "friends", label: "Friends" },
  { id: "university", label: "University" },
  { id: "country", label: "Country" },
];
const PERIODS: Array<{ id: Period; label: string }> = [
  { id: "daily", label: "Today" },
  { id: "weekly", label: "This week" },
  { id: "alltime", label: "All time" },
];
const PAGE = 25;

export default function LeaderboardPage() {
  const state = useGame();
  const t = useNow(60_000);
  const [scope, setScope] = useState<Scope>("global");
  const [period, setPeriod] = useState<Period>("daily");
  const [shown, setShown] = useState(PAGE);
  const today = t ? huntIdFor(t) : null;
  const rows = useMemo(() => (today ? buildBoard(state, today, scope, period) : []), [state, today, scope, period]);
  const me = rows.find((r) => r.me);
  const visible = rows.slice(0, shown);
  const profile = state.profile;
  const subtitle =
    scope === "university" ? (profile?.university ?? "Boston College (example)") : scope === "country" ? (COUNTRY_BY_CODE[profile?.country ?? "US"]?.name ?? "") : null;

  return (
    <main className="safe-top px-5">
      <header className="flex items-center justify-between py-2">
        <h1 className="font-display text-3xl font-bold tracking-tight">Leaderboard</h1>
        <DemoTag label="Demo players" />
      </header>

      <div role="tablist" aria-label="Scope" className="mt-3 grid grid-cols-4 gap-1 rounded-full bg-surface p-1">
        {SCOPES.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={scope === s.id}
            onClick={() => { setScope(s.id); setShown(PAGE); }}
            className={`relative min-h-10 rounded-full text-sm font-semibold transition-colors ${scope === s.id ? "text-ink" : "text-muted hover:text-fg"}`}
          >
            {scope === s.id && <motion.span layoutId="scope-pill" className="absolute inset-0 rounded-full bg-lime" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
            <span className="relative">{s.label}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex gap-2" role="tablist" aria-label="Period">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={period === p.id}
            onClick={() => { setPeriod(p.id); setShown(PAGE); }}
            className={`min-h-9 rounded-full border px-3.5 text-sm font-medium transition-colors ${period === p.id ? "border-fg text-fg" : "border-line text-muted hover:text-fg"}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {subtitle && (
        <p className="mt-3 text-sm text-muted">
          {subtitle}
          {scope === "university" && !profile?.university && (
            <> · <Link href="/profile" className="text-lime underline">add your school</Link></>
          )}
          {scope === "country" && !profile?.country && (
            <> · <Link href="/profile" className="text-lime underline">add your country</Link></>
          )}
        </p>
      )}

      {rows.length >= 3 && <Podium rows={rows.slice(0, 3)} />}

      <ol className="mt-4 space-y-1.5" aria-label="Rankings">
        {visible.map((r) => <Row key={r.id} r={r} />)}
      </ol>
      {rows.length === 0 && <p className="mt-10 text-center text-muted">No scores here yet.</p>}
      {shown < rows.length && (
        <button onClick={() => setShown((n) => n + PAGE)} className="mt-3 min-h-12 w-full rounded-full bg-surface font-display font-semibold text-muted hover:text-fg">
          Show more ({(rows.length - shown).toLocaleString()} left)
        </button>
      )}

      {me && me.rank > shown && (
        <div className="fixed inset-x-0 bottom-[84px] z-30 px-5">
          <div className="mx-auto max-w-md"><Row r={me} floating /></div>
        </div>
      )}
      <p className="mt-8 text-center text-xs text-faint">
        Everyone except you is a fictional demo player. School names are for grouping only and don&apos;t imply any affiliation or endorsement.
      </p>
    </main>
  );
}

function Podium({ rows }: { rows: BoardRow[] }) {
  const order = [rows[1], rows[0], rows[2]];
  const heights = ["h-20", "h-28", "h-16"];
  return (
    <div className="mt-6 grid grid-cols-3 items-end gap-2" aria-hidden="true">
      {order.map((r, i) => (
        <div key={r.id} className="flex flex-col items-center">
          <Avatar name={r.username} hue={r.hue} size={i === 1 ? 56 : 44} ring={r.me} />
          <div className="mt-2 w-full truncate text-center text-xs font-semibold">{r.username}</div>
          <div className="font-display text-sm font-bold tabular text-muted">{r.score.toLocaleString()}</div>
          <div className={`mt-2 flex w-full items-start justify-center rounded-t-2xl pt-2 font-display text-xl font-bold ${heights[i]} ${i === 1 ? "bg-lime text-ink" : "bg-surface-2"}`}>
            {r.rank}
          </div>
        </div>
      ))}
    </div>
  );
}

function Row({ r, floating = false }: { r: BoardRow; floating?: boolean }) {
  const flag = r.country ? COUNTRY_BY_CODE[r.country]?.flag : null;
  return (
    <li className={`flex list-none items-center gap-3 rounded-2xl px-3 py-2.5 ${r.me ? "bg-lime/10 ring-1 ring-lime/50" : "bg-surface"} ${floating ? "shadow-2xl shadow-black backdrop-blur" : ""}`}>
      <span className="w-9 text-center font-display font-bold tabular text-muted">{r.rank}</span>
      <Avatar name={r.username} hue={r.hue} size={36} ring={r.me} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate font-semibold">{r.me ? `${r.username} (you)` : r.username}</span>
          {r.demo && <DemoTag />}
        </div>
        <div className="truncate text-xs text-faint">
          {flag && <span aria-hidden="true">{flag} </span>}
          {r.university ?? (r.country ? COUNTRY_BY_CODE[r.country]?.name : "")}
        </div>
      </div>
      {r.change !== null && r.change !== 0 && (
        <span className={`text-xs font-semibold tabular ${r.change > 0 ? "text-lime" : "text-danger"}`} aria-label={`${r.change > 0 ? "up" : "down"} ${Math.abs(r.change)}`}>
          {r.change > 0 ? "▲" : "▼"}{Math.abs(r.change)}
        </span>
      )}
      <span className="w-16 text-right font-display text-lg font-bold tabular">{r.score.toLocaleString()}</span>
    </li>
  );
}
