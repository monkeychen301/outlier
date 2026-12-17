"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useGame, useNow } from "@/components/useGame";
import { OllieAvatar } from "@/components/ollie/Ollie";
import { Sheet } from "@/components/ui/Sheet";
import { LevelBar } from "@/components/ui/LevelBar";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/DemoTag";
import { Stat } from "@/components/ui/Stat";
import { Toggle } from "@/components/ui/Toggle";
import { deleteEverything, shiftDemoDay, updateProfile } from "@/lib/game/actions";
import { badges, bestStreak, completedHunts, explorerStats, personalStats, streak } from "@/lib/game/stats";
import { totalXp } from "@/lib/progression/rewards";
import { COUNTRY_BY_CODE } from "@/lib/demo/players";
import type { Settings } from "@/lib/store/types";
import { formatHuntDate, huntIdFor, huntNumber } from "@/lib/time";

export default function ProfilePage() {
  const state = useGame();
  const t = useNow(60_000);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const profile = state.profile!;
  const today = t ? huntIdFor(t) : null;
  const stats = useMemo(() => personalStats(state), [state]);
  const hunts = completedHunts(state);
  if (!today || !t) return null;
  const ex = explorerStats(state, t);

  const set = (patch: Partial<Settings>) => updateProfile({ settings: { ...profile.settings, ...patch } });
  const setNotif = (patch: Partial<Settings["notifications"]>) => set({ notifications: { ...profile.settings.notifications, ...patch } });
  const country = profile.country ? COUNTRY_BY_CODE[profile.country] : null;

  return (
    <main className="safe-top px-5">
      <header className="flex items-center gap-4 py-4">
        <OllieAvatar look={profile.ollie} size={72} ring />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-2xl font-bold">{profile.username}</h1>
          <p className="truncate text-sm text-muted">
            {[country && `${country.flag} ${country.name}`, profile.university].filter(Boolean).join(" · ") || "No country or school set"}
          </p>
        </div>
        <button onClick={() => setEditing(true)} className="min-h-11 rounded-full bg-surface px-4 text-sm font-semibold hover:bg-surface-2">Edit</button>
      </header>

      <div className="rounded-3xl bg-surface p-4"><LevelBar xp={totalXp(state)} /></div>

      <section className="mt-6" aria-labelledby="explorer">
        <h2 id="explorer" className="mb-3 font-display text-lg font-bold">Explorer stats</h2>
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Discoveries" value={`${ex.totalDiscoveries}`} hint={`${ex.uniqueObjects} unique`} />
          <Stat label="This week" value={`${ex.weekDiscoveries}`} hint={`${ex.monthDiscoveries} this month`} />
          <Stat label="Days explored" value={`${ex.daysExplored}`} />
          <Stat label="SideQuests" value={`${ex.questsCompleted}`} hint="completed" />
          <Stat label="Collections" value={`${ex.collectionsCompleted}`} hint="completed" />
          <Stat label="Total XP" value={ex.totalXp.toLocaleString()} />
        </div>
        <div className="mt-3 rounded-3xl bg-surface p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">Last 7 days</div>
          <ol className="grid grid-cols-7 gap-1.5">
            {ex.perDay.map((d) => (
              <li key={d.day} className="text-center">
                <div className={`flex aspect-square items-center justify-center rounded-xl font-display font-bold tabular ${d.count ? "bg-lime text-ink" : "bg-surface-2 text-faint"}`}>{d.count}</div>
                <div className="mt-1 text-[10px] text-faint">{formatHuntDate(d.day, { weekday: "narrow" }).split(" ")[0]}</div>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-faint">Discoveries per day. No step counts, no distance targets.</p>
        </div>
      </section>

      <section className="mt-6" aria-labelledby="records">
        <h2 id="records" className="mb-3 font-display text-lg font-bold">Daily Hunt records</h2>
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Hunts" value={`${stats.huntsPlayed}`} />
          <Stat label="Streak" value={`${streak(state, today)}`} hint={`best ${bestStreak(state)}`} />
          <Stat label="Best" value={stats.bestScore !== null ? `${stats.bestScore}` : "–"} hint="of 100" />
          <Stat label="Average" value={stats.averageScore !== null ? `${stats.averageScore}` : "–"} />
          <Stat label="Rare+" value={`${stats.rare + stats.exceptional + stats.outliers}`} hint={`${stats.outliers} Outlier`} />
          <Stat label="Best rank" value={stats.bestRank ? `#${stats.bestRank}` : "–"} />
        </div>
      </section>

      <section className="mt-8" aria-labelledby="badges">
        <h2 id="badges" className="mb-3 font-display text-lg font-bold">Badges</h2>
        <ul className="grid grid-cols-2 gap-2">
          {badges(state, today).map((b) => (
            <li key={b.id} className={`rounded-3xl p-4 ${b.earned ? "bg-surface" : "bg-surface/40"}`}>
              <div className="flex items-center gap-2">
                <span className={`h-3 w-3 rounded-full ${b.earned ? "bg-lime" : "border border-faint"}`} aria-hidden="true" />
                <span className={`font-display font-bold ${b.earned ? "" : "text-faint"}`}>{b.name}</span>
              </div>
              <p className="mt-1 text-xs text-muted">{b.description}</p>
              <span className="sr-only">{b.earned ? "Earned" : "Not earned yet"}</span>
            </li>
          ))}
        </ul>
      </section>

      <Link href="/journal" className="mt-8 flex items-center justify-between rounded-3xl bg-forest p-5 hover:brightness-110">
        <span>
          <span className="block font-display text-lg font-bold">Discovery Journal</span>
          <span className="text-sm text-muted">{state.discoveries.length} discoveries · private, on this device</span>
        </span>
        <span aria-hidden="true" className="text-2xl text-lime">→</span>
      </Link>

      {hunts.length > 0 && (
        <section className="mt-8" aria-labelledby="history">
          <h2 id="history" className="mb-3 font-display text-lg font-bold">Previous hunts</h2>
          <ul className="space-y-2">
            {hunts.map((h) => (
              <li key={h.huntId}>
                <Link href={`/results?hunt=${h.huntId}`} className="flex items-center justify-between rounded-2xl bg-surface px-4 py-3 hover:bg-surface-2">
                  <span><span className="font-semibold">Hunt #{huntNumber(h.huntId)}</span> <span className="ml-1 text-sm text-muted">{formatHuntDate(h.huntId)}</span></span>
                  <span className="font-display text-lg font-bold tabular">{h.result?.main ?? "–"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8" aria-labelledby="privacy">
        <h2 id="privacy" className="mb-3 font-display text-lg font-bold">Privacy</h2>
        <div className="divide-y divide-line/60 rounded-3xl bg-surface">
          <SettingRow title="Photos on my share card" body="Off by default. When off, share cards show colored tiles." checked={profile.settings.sharePhotosInCard} onChange={(v) => set({ sharePhotosInCard: v })} />
          <SettingRow title="Let my finds appear in Discover" body="Photos are private by default. Publishing arrives with Discover in Phase 3." checked={profile.settings.photosInDiscover} onChange={(v) => set({ photosInDiscover: v })} />
        </div>
        <p className="mt-2 px-1 text-xs text-faint">Photos are re-encoded on your phone, which strips location and camera metadata. Nobody sees your answers before a hunt closes.</p>
      </section>

      <section className="mt-8" aria-labelledby="notifications">
        <h2 id="notifications" className="mb-3 font-display text-lg font-bold">Notifications</h2>
        <div className="divide-y divide-line/60 rounded-3xl bg-surface">
          <SettingRow title="Daily hunt reminder" body="One nudge a day, at most." checked={profile.settings.notifications.dailyReminder} onChange={(v) => setNotif({ dailyReminder: v })} />
          <SettingRow title="Results are ready" checked={profile.settings.notifications.resultsReady} onChange={(v) => setNotif({ resultsReady: v })} />
          <SettingRow title="Friend challenges" checked={profile.settings.notifications.friendActivity} onChange={(v) => setNotif({ friendActivity: v })} />
        </div>
        <p className="mt-2 px-1 text-xs text-faint">All off by default. The prototype saves these choices but doesn&apos;t send notifications yet.</p>
      </section>

      <section className="mt-8" aria-labelledby="demo-tools">
        <div className="mb-3 flex items-center gap-2">
          <h2 id="demo-tools" className="font-display text-lg font-bold">Prototype tools</h2>
          <DemoTag />
        </div>
        <div className="rounded-3xl bg-surface p-4">
          <p className="text-sm text-muted">
            Jump ahead to try tomorrow&apos;s hunt, streaks and weekly rankings without waiting.
            {state.demoDayOffset > 0 && <> Currently <span className="font-semibold text-fg">{state.demoDayOffset} day{state.demoDayOffset > 1 ? "s" : ""} ahead</span>.</>}
          </p>
          <div className="mt-3 flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => shiftDemoDay(1)}>Next day</Button>
            <Button variant="secondary" className="flex-1" onClick={() => shiftDemoDay(-state.demoDayOffset)} disabled={state.demoDayOffset === 0}>Back to today</Button>
          </div>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="account">
        <h2 id="account" className="mb-3 font-display text-lg font-bold">Account &amp; data</h2>
        <div className="rounded-3xl bg-surface p-4">
          <p className="text-sm text-muted">In this prototype your account, scores and photos exist only on this device. Deleting removes all of it permanently.</p>
          <Button variant="secondary" className="mt-3 w-full text-danger" onClick={() => setConfirmDelete(true)}>Delete account and all data</Button>
        </div>
        <p className="mt-4 text-center text-xs text-faint"><Link href="/how-scoring-works" className="underline">How scoring works</Link></p>
      </section>

      <Sheet open={editing} onClose={() => setEditing(false)} title="Edit profile">
        <ProfileForm
          initial={profile}
          submitLabel="Save"
          onSubmit={(v) => {
            updateProfile(v);
            setEditing(false);
          }}
        />
      </Sheet>

      <Sheet open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete everything?">
        <p className="text-sm text-muted">This removes your profile, hunt history, scores and every photo stored by Outlier on this device. It can&apos;t be undone.</p>
        <div className="mt-5 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmDelete(false)}>Cancel</Button>
          <Button className="flex-1 !bg-danger !text-ink" onClick={() => deleteEverything()}>Delete</Button>
        </div>
      </Sheet>

    </main>
  );
}

function SettingRow({ title, body, checked, onChange }: { title: string; body?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-3">
      <div>
        <div className="font-medium">{title}</div>
        {body && <div className="text-xs text-muted">{body}</div>}
      </div>
      <Toggle checked={checked} onChange={onChange} label={title} />
    </div>
  );
}
