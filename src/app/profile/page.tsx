"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useGame, useNow } from "@/components/useGame";
import { usePhotoUrl } from "@/components/hunt/usePhotoUrl";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/DemoTag";
import { Stat } from "@/components/ui/Stat";
import { TierBadge } from "@/components/ui/TierBadge";
import { Toggle } from "@/components/ui/Toggle";
import { deleteEverything, deletePhotoFromJournal, shiftDemoDay, updateProfile } from "@/lib/game/actions";
import { badges, bestStreak, completedHunts, personalStats, streak } from "@/lib/game/stats";
import { COUNTRY_BY_CODE } from "@/lib/demo/players";
import { PROMPTS_BY_ID } from "@/lib/prompts/data";
import type { Settings } from "@/lib/store/types";
import { formatHuntDate, huntIdFor, huntNumber } from "@/lib/time";

export default function ProfilePage() {
  const state = useGame();
  const t = useNow(60_000);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [viewing, setViewing] = useState<{ huntId: string; promptId: string } | null>(null);
  const profile = state.profile!;
  const today = t ? huntIdFor(t) : null;
  const stats = useMemo(() => personalStats(state), [state]);
  const hunts = completedHunts(state);
  const journal = hunts.flatMap((h) =>
    h.promptIds
      .filter((id) => h.answers[id]?.photoId)
      .map((id) => ({ huntId: h.huntId, promptId: id, photoId: h.answers[id].photoId!, category: h.answers[id].analysis?.category ?? "", tier: h.result?.prompts.find((p) => p.promptId === id)?.score.tier ?? null })),
  );
  if (!today) return null;

  const set = (patch: Partial<Settings>) => updateProfile({ settings: { ...profile.settings, ...patch } });
  const setNotif = (patch: Partial<Settings["notifications"]>) => set({ notifications: { ...profile.settings.notifications, ...patch } });
  const country = profile.country ? COUNTRY_BY_CODE[profile.country] : null;

  return (
    <main className="safe-top px-5">
      <header className="flex items-center gap-4 py-4">
        <Avatar name={profile.username} hue={profile.hue} size={72} ring />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-2xl font-bold">{profile.username}</h1>
          <p className="truncate text-sm text-muted">
            {[country && `${country.flag} ${country.name}`, profile.university].filter(Boolean).join(" · ") || "No country or school set"}
          </p>
        </div>
        <button onClick={() => setEditing(true)} className="min-h-11 rounded-full bg-surface px-4 text-sm font-semibold hover:bg-surface-2">Edit</button>
      </header>

      <section className="grid grid-cols-3 gap-2" aria-label="Statistics">
        <Stat label="Hunts" value={`${stats.huntsPlayed}`} />
        <Stat label="Streak" value={`${streak(state, today)}`} hint={`best ${bestStreak(state)}`} />
        <Stat label="Best" value={stats.bestScore !== null ? `${stats.bestScore}` : "–"} />
        <Stat label="Average" value={stats.averageScore !== null ? `${stats.averageScore}` : "–"} />
        <Stat label="Outliers" value={`${stats.outliers}`} />
        <Stat label="Best rank" value={stats.bestRank ? `#${stats.bestRank}` : "–"} />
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

      <section className="mt-8" aria-labelledby="journal">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="journal" className="font-display text-lg font-bold">Photo journal</h2>
          <span className="text-xs text-faint">Private · on this device</span>
        </div>
        {journal.length === 0 ? (
          <p className="rounded-3xl bg-surface p-6 text-center text-sm text-muted">Your finds will collect here, one hunt at a time.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-1.5">
            {journal.map((j) => (
              <li key={j.photoId}>
                <button onClick={() => setViewing(j)} className="block w-full" aria-label={`${j.category}, ${PROMPTS_BY_ID[j.promptId]?.text}`}>
                  <JournalThumb photoId={j.photoId} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {hunts.length > 0 && (
        <section className="mt-8" aria-labelledby="history">
          <h2 id="history" className="mb-3 font-display text-lg font-bold">Previous hunts</h2>
          <ul className="space-y-2">
            {hunts.map((h) => (
              <li key={h.huntId}>
                <Link href={`/results?hunt=${h.huntId}`} className="flex items-center justify-between rounded-2xl bg-surface px-4 py-3 hover:bg-surface-2">
                  <span><span className="font-semibold">Hunt #{huntNumber(h.huntId)}</span> <span className="ml-1 text-sm text-muted">{formatHuntDate(h.huntId)}</span></span>
                  <span className="font-display text-lg font-bold tabular">{h.result?.total ?? "–"}</span>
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

      <Sheet open={!!viewing} onClose={() => setViewing(null)} title={viewing ? (state.hunts[viewing.huntId]?.answers[viewing.promptId]?.analysis?.category ?? "") : ""}>
        {viewing && <JournalDetail {...viewing} onDeleted={() => setViewing(null)} />}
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

function JournalThumb({ photoId }: { photoId: string }) {
  const url = usePhotoUrl(photoId);
  return (
    <div className="aspect-square overflow-hidden rounded-xl bg-surface">
      {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
      {url && <img src={url} alt="" className="h-full w-full object-cover transition hover:scale-105" />}
    </div>
  );
}

function JournalDetail({ huntId, promptId, onDeleted }: { huntId: string; promptId: string; onDeleted: () => void }) {
  const state = useGame();
  const answer = state.hunts[huntId]?.answers[promptId];
  const result = state.hunts[huntId]?.result?.prompts.find((p) => p.promptId === promptId);
  const url = usePhotoUrl(answer?.photoId);
  return (
    <div>
      <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-surface-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
        {url && <img src={url} alt={answer?.analysis?.category ?? ""} className="h-full w-full object-cover" />}
      </div>
      <p className="mt-3 text-sm text-muted">{PROMPTS_BY_ID[promptId]?.text}</p>
      <div className="mt-2 flex items-center gap-2">
        {result?.score.tier && <TierBadge tier={result.score.tier} />}
        {result && <span className="font-display font-bold">{result.score.score} pts</span>}
        <span className="ml-auto text-xs text-faint">Hunt #{huntNumber(huntId)} · {formatHuntDate(huntId)}</span>
      </div>
      <Button variant="ghost" className="mt-3 w-full text-danger" onClick={async () => { await deletePhotoFromJournal(huntId, promptId); onDeleted(); }}>
        Delete this photo
      </Button>
    </div>
  );
}

function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end bg-black/60 sm:items-center sm:justify-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="dialog"
            aria-label={title}
            className="safe-bottom max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[var(--radius-card)] bg-bg p-6 sm:rounded-[var(--radius-card)]"
            initial={{ y: 60 }}
            animate={{ y: 0 }}
            exit={{ y: 60 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">{title}</h2>
              <button onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-muted" aria-label="Close">
                <svg width="16" height="16" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" /></svg>
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
