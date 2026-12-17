"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePhotoUrl } from "./usePhotoUrl";
import { CaptureFlow, type Accepted } from "@/components/capture/CaptureFlow";
import { RewardsScreen } from "@/components/capture/RewardsScreen";
import { Ollie } from "@/components/ollie/Ollie";
import { useGame } from "@/components/useGame";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/DemoTag";
import { TierBadge } from "@/components/ui/TierBadge";
import type { AnalysisResult } from "@/lib/ai";
import { countForAnswer } from "@/lib/demo/crowd";
import { ensureHunt, submitHuntAnswer } from "@/lib/game/actions";
import { PRACTICE_PROMPT, PROMPTS_BY_ID } from "@/lib/prompts/data";
import type { Prompt } from "@/lib/prompts/types";
import { reaction } from "@/lib/progression/ollieLines";
import type { RewardSummary } from "@/lib/progression/rewards";
import { scoreAnswer } from "@/lib/scoring/rarity";
import { savePhoto } from "@/lib/store/photos";
import type { HuntRecord } from "@/lib/store/types";
import { currentHuntId, formatLocalReset } from "@/lib/time";

type Phase = { kind: "intro" } | { kind: "capture" } | { kind: "rewards"; rewards: RewardSummary; say: string } | { kind: "practice-done"; result: AnalysisResult };

function nextOpen(h: HuntRecord): string | null {
  return h.promptIds.find((id) => !h.answers[id]) ?? null;
}

export function HuntPlayer({ practice = false, promptId }: { practice?: boolean; promptId?: string | null }) {
  const state = useGame();
  const router = useRouter();
  const [huntId] = useState(() => currentHuntId());
  const [phase, setPhase] = useState<Phase>({ kind: "intro" });
  const [confirmSkip, setConfirmSkip] = useState(false);
  // Which prompt this screen is about. Fixed once chosen so the rewards screen stays put.
  const [currentId, setCurrentId] = useState<string | null>(null);

  useEffect(() => {
    if (!practice) ensureHunt(huntId);
  }, [huntId, practice]);

  const hunt = state.hunts[huntId];
  useEffect(() => {
    if (practice || !hunt || currentId) return;
    const wanted = promptId && hunt.promptIds.includes(promptId) && !hunt.answers[promptId] ? promptId : nextOpen(hunt);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- picks the prompt once the hunt record exists
    setCurrentId(wanted ?? "done");
  }, [practice, hunt, promptId, currentId]);

  if (practice && phase.kind === "practice-done") return <PracticeResult result={phase.result} />;
  if (!practice && (!hunt || !currentId)) return null;
  if (!practice && hunt!.result && phase.kind !== "rewards") return <HuntClosed huntId={huntId} />;
  if (!practice && currentId === "done" && phase.kind !== "rewards") return <HuntComplete huntId={huntId} />;

  const prompt: Prompt = practice ? PRACTICE_PROMPT : PROMPTS_BY_ID[currentId!];
  const isMain = !practice && hunt!.promptIds[0] === prompt.id;
  const bonusIndex = practice ? 0 : hunt!.promptIds.indexOf(prompt.id);

  async function accept({ photo, hash, result }: Accepted) {
    if (practice) return setPhase({ kind: "practice-done", result });
    const photoId = `${huntId}:${prompt.id}`;
    await savePhoto(photoId, photo).catch(() => undefined);
    const rewards = submitHuntAnswer(huntId, { promptId: prompt.id, status: "submitted", analysis: result, photoId, dhash: hash || undefined, submittedAt: Date.now() });
    setPhase({ kind: "rewards", rewards, say: reaction(null, true) });
  }

  function skip() {
    setConfirmSkip(false);
    if (practice) return router.replace("/play");
    submitHuntAnswer(huntId, { promptId: prompt.id, status: "skipped", submittedAt: Date.now() });
    router.push("/");
  }

  if (phase.kind === "rewards") {
    const next = hunt ? nextOpen(hunt) : null;
    return (
      <main className="safe-top safe-bottom flex min-h-dvh flex-col px-5 pb-6">
        <RewardsScreen
          title={isMain ? "Locked in! Rarity is revealed when the hunt closes." : "Bonus find locked in."}
          say={phase.say}
          rewards={phase.rewards}
          actions={[
            ...(next ? [{ label: "Next bonus prompt", href: `/play?prompt=${next}`, primary: true }] : []),
            { label: "Back home", href: "/", primary: !next },
          ]}
        />
      </main>
    );
  }

  return (
    <main className="safe-top flex min-h-dvh flex-col px-5 pb-8">
      <header className="flex items-center gap-3 py-2">
        <Link href="/" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-fg" aria-label="Back to home (progress is saved)">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </Link>
        <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest ${isMain || practice ? "bg-lime text-ink" : "bg-orange text-ink"}`}>
          {practice ? "Practice" : isMain ? "Daily Hunt" : `Bonus ${bonusIndex} of ${hunt!.promptIds.length - 1}`}
        </span>
      </header>

      <AnimatePresence mode="wait">
        <motion.section key={prompt.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.22 }} className="flex flex-1 flex-col">
          <div className="mt-6">
            <span className={`text-xs font-bold uppercase tracking-widest ${prompt.kind === "creative" ? "text-tier-rare" : "text-lime"}`}>
              {prompt.kind === "creative" ? "Open prompt" : "Find it"}
            </span>
            <h1 className="mt-3 font-display text-[2.35rem] font-bold leading-[1.04] tracking-tight">{prompt.text}</h1>
            <p className="mt-3 text-sm text-muted">
              {prompt.kind === "creative"
                ? "Any honest interpretation counts. Rarity is based on what you show, so think sideways."
                : "Rarer valid answers score more. The obvious answer is probably everyone's answer."}
              {isMain && " This prompt decides today's leaderboard."}
            </p>
          </div>

          {phase.kind === "capture" ? (
            <div className="mt-6">
              <CaptureFlow
                title={prompt.text}
                prompt={prompt}
                acceptLabel={practice ? "See my score" : "Submit final answer"}
                onAccept={accept}
                onCancel={() => setPhase({ kind: "intro" })}
                onSkip={() => setConfirmSkip(true)}
              />
            </div>
          ) : (
            <div className="mt-auto space-y-3 pt-8">
              <Ollie say={isMain ? "I believe in your weird ideas." : "Bonus round! Extra XP, no pressure."} mood="think" className="mb-2" />
              <Button className="w-full min-h-16 text-lg" onClick={() => setPhase({ kind: "capture" })}>Open camera</Button>
              <Button variant="ghost" className="w-full" onClick={() => setConfirmSkip(true)}>{practice ? "Skip practice" : "Skip this prompt"}</Button>
            </div>
          )}
        </motion.section>
      </AnimatePresence>

      <AnimatePresence>
        {confirmSkip && (
          <motion.div className="fixed inset-0 z-50 flex items-end bg-black/60 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirmSkip(false)}>
            <motion.div role="alertdialog" aria-labelledby="skip-title" className="safe-bottom mx-auto w-full max-w-md rounded-[var(--radius-card)] bg-surface p-6" initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} onClick={(e) => e.stopPropagation()}>
              <h2 id="skip-title" className="font-display text-xl font-bold">{practice ? "Skip practice?" : "Skip this prompt?"}</h2>
              <p className="mt-2 text-sm text-muted">{practice ? "You can jump straight into today's hunt." : "Skipped prompts score 0 and can't be reopened."}</p>
              <div className="mt-5 flex gap-3">
                <Button variant="secondary" className="flex-1" onClick={() => setConfirmSkip(false)}>Keep hunting</Button>
                <Button className="flex-1" onClick={skip}>Skip</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function HuntComplete({ huntId }: { huntId: string }) {
  const state = useGame();
  const hunt = state.hunts[huntId];
  return (
    <main className="safe-top flex min-h-dvh flex-col px-6 pb-10">
      <Ollie className="mt-6" say="All prompts done. Proud of you!" mood="cheer" expression="expr-excited" />
      <h1 className="mt-6 font-display text-3xl font-bold">Today&apos;s hunt is done</h1>
      <p className="mt-2 text-muted">Final rarity scores lock when the hunt closes at {formatLocalReset(huntId)}. Meanwhile, SideQuests are always open.</p>
      <div className="mt-6 grid grid-cols-4 gap-2">
        {hunt?.promptIds.map((id) => <Thumb key={id} photoId={hunt.answers[id]?.photoId} />)}
      </div>
      <div className="mt-auto w-full space-y-3 pt-10">
        <Link href="/results" className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-lime font-display text-lg font-bold text-ink">
          Reveal now <span className="rounded-full bg-ink/15 px-2 py-0.5 text-[11px] uppercase tracking-wider">demo</span>
        </Link>
        <Link href="/quests" className="flex min-h-14 items-center justify-center rounded-full bg-surface-2 font-display text-lg font-bold">Go on a SideQuest</Link>
        <p className="text-center text-xs text-faint">The prototype lets you reveal early against a simulated crowd. In the live game everyone&apos;s results unlock together.</p>
      </div>
    </main>
  );
}

function HuntClosed({ huntId }: { huntId: string }) {
  return (
    <main className="safe-top flex min-h-dvh flex-col items-center justify-center px-8 text-center">
      <h1 className="font-display text-2xl font-bold">Today&apos;s results are revealed</h1>
      <p className="mt-2 text-muted">You revealed early (demo), so the remaining bonus prompts are closed. A new hunt starts at {formatLocalReset(huntId)}.</p>
      <Link href="/results" className="mt-6 rounded-full bg-lime px-6 py-3 font-display font-bold text-ink">See results</Link>
    </main>
  );
}

function Thumb({ photoId }: { photoId?: string }) {
  const url = usePhotoUrl(photoId);
  return (
    <div className="aspect-[4/5] overflow-hidden rounded-xl bg-surface-2">
      {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
      {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-faint">–</div>}
    </div>
  );
}

function PracticeResult({ result }: { result: AnalysisResult }) {
  const { count, totalValid } = countForAnswer("practice", PRACTICE_PROMPT, result.categoryKey);
  const s = scoreAnswer({ verdict: result.verdict, categoryCount: count, totalValid });
  return (
    <main className="safe-top flex min-h-dvh flex-col px-6 pb-10">
      <div className="mt-16 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted">Practice result <DemoTag className="ml-1" /></p>
        <h1 className="mt-4 font-display text-3xl font-bold">{result.category}</h1>
        <div className="mt-3">{s.tier && <TierBadge tier={s.tier} size="lg" />}</div>
        <div className="mt-6 font-display text-8xl font-bold text-lime tabular">{s.score}</div>
        <p className="mt-2 text-muted">
          {Math.max(0.1, (count / totalValid) * 100).toFixed(1)}% of {totalValid.toLocaleString()} practice players found this.
        </p>
        <p className="mx-auto mt-6 max-w-xs text-sm text-faint">
          That&apos;s the whole idea: a valid answer is worth more the fewer people find it.
        </p>
      </div>
      <div className="mt-auto pt-10">
        <Link href="/play" className="flex min-h-14 items-center justify-center rounded-full bg-lime font-display text-lg font-bold text-ink">
          Start today&apos;s hunt
        </Link>
      </div>
    </main>
  );
}
