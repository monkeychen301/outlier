"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CameraCapture } from "./CameraCapture";
import { useBlobUrl, usePhotoUrl } from "./usePhotoUrl";
import { Burst } from "./Burst";
import { useGame } from "@/components/useGame";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/DemoTag";
import { ProgressSegments } from "@/components/ui/ProgressSegments";
import { TierBadge } from "@/components/ui/TierBadge";
import { getVisionProvider, type AnalysisResult } from "@/lib/ai";
import { countForAnswer } from "@/lib/demo/crowd";
import { completeHunt, ensureHunt, goToPrompt, recordAnswer } from "@/lib/game/actions";
import { dHash, DUPLICATE_THRESHOLD, hammingHex } from "@/lib/image";
import { PRACTICE_PROMPT, PROMPTS_BY_ID } from "@/lib/prompts/data";
import type { Prompt } from "@/lib/prompts/types";
import { scoreAnswer } from "@/lib/scoring/rarity";
import { savePhoto } from "@/lib/store/photos";
import { currentHuntId, formatLocalReset } from "@/lib/time";

/** Photo checks per prompt. Stops players from fishing for a valid verdict. */
export const MAX_CHECKS_PER_PROMPT = 3;

type Step =
  | { kind: "prompt" }
  | { kind: "camera" }
  | { kind: "preview"; photo: Blob; hash: string; duplicate: boolean }
  | { kind: "describe"; photo: Blob; hash: string }
  | { kind: "analyzing"; photo: Blob; hash: string }
  | { kind: "verdict"; photo: Blob; hash: string; result: AnalysisResult }
  | { kind: "submitted" };

export function HuntPlayer({ practice = false }: { practice?: boolean }) {
  const state = useGame();
  const router = useRouter();
  const [huntId] = useState(() => currentHuntId());
  const [step, setStep] = useState<Step>({ kind: "prompt" });
  const [checks, setChecks] = useState<Record<string, number>>({});
  const [confirmSkip, setConfirmSkip] = useState(false);
  const [practiceDone, setPracticeDone] = useState<{ result: AnalysisResult } | null>(null);

  useEffect(() => {
    if (!practice) ensureHunt(huntId);
  }, [huntId, practice]);

  const hunt = state.hunts[huntId];
  const prompts: Prompt[] = practice ? [PRACTICE_PROMPT] : (hunt?.promptIds ?? []).map((id) => PROMPTS_BY_ID[id]);
  const index = practice ? 0 : (hunt?.index ?? 0);
  const prompt = prompts[index];
  const allDone = !practice && !!hunt && hunt.promptIds.every((id) => hunt.answers[id]);

  useEffect(() => {
    if (allDone && !hunt?.completedAt) completeHunt(huntId);
  }, [allDone, hunt?.completedAt, huntId]);

  const knownHashes = useMemo(
    () => Object.values(state.hunts).flatMap((h) => Object.values(h.answers).map((a) => a.dhash).filter(Boolean) as string[]),
    [state.hunts],
  );

  if (!practice && !hunt) return null;
  if (allDone || (hunt?.completedAt && !practice)) return <HuntComplete huntId={huntId} />;
  if (practice && practiceDone) return <PracticeResult result={practiceDone.result} />;
  if (!prompt) return null;

  const used = checks[prompt.id] ?? 0;
  const checksLeft = MAX_CHECKS_PER_PROMPT - used;
  const segs = prompts.map((p) => {
    const a = hunt?.answers[p.id];
    return a ? (a.status === "skipped" ? "skipped" : "done") : "todo";
  }) as Array<"done" | "skipped" | "todo">;

  async function onCapture(photo: Blob) {
    let hash = "";
    try {
      hash = await dHash(photo);
    } catch {
      // Hashing is best-effort; the server repeats it in Phase 2.
    }
    const duplicate = !!hash && knownHashes.some((h) => hammingHex(h, hash) <= DUPLICATE_THRESHOLD);
    setStep({ kind: "preview", photo, hash, duplicate });
  }

  async function analyze(photo: Blob, hash: string, hint: string) {
    setStep({ kind: "analyzing", photo, hash });
    setChecks((c) => ({ ...c, [prompt.id]: (c[prompt.id] ?? 0) + 1 }));
    const result = await getVisionProvider().analyze({ prompt, image: photo, playerHint: hint });
    setStep({ kind: "verdict", photo, hash, result });
  }

  async function submit(photo: Blob, hash: string, result: AnalysisResult) {
    if (practice) {
      setPracticeDone({ result });
      return;
    }
    const photoId = `${huntId}:${prompt.id}`;
    await savePhoto(photoId, photo).catch(() => undefined);
    setStep({ kind: "submitted" });
    setTimeout(() => {
      recordAnswer(huntId, { promptId: prompt.id, status: "submitted", analysis: result, photoId, dhash: hash || undefined, submittedAt: Date.now() });
      setStep({ kind: "prompt" });
    }, 1100);
  }

  function skip() {
    setConfirmSkip(false);
    if (practice) return router.replace("/play");
    recordAnswer(huntId, { promptId: prompt.id, status: "skipped", submittedAt: Date.now() });
    setStep({ kind: "prompt" });
  }

  return (
    <main className="safe-top flex min-h-dvh flex-col px-5 pb-8">
      <header className="flex items-center gap-3 py-2">
        <Link href="/" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-fg" aria-label="Back to home (progress is saved)">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </Link>
        <div className="flex-1">
          <ProgressSegments states={segs} current={index} />
        </div>
        <span className="w-12 text-right text-sm font-semibold tabular text-muted">{practice ? "Practice" : `${index + 1}/5`}</span>
      </header>

      <AnimatePresence mode="wait">
        <motion.section
          key={`${prompt.id}-${step.kind === "submitted" ? "s" : "p"}`}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="flex flex-1 flex-col"
        >
          {step.kind === "submitted" ? (
            <Submitted />
          ) : (
            <>
              <div className="mt-6">
                <span className={`text-xs font-bold uppercase tracking-widest ${prompt.kind === "creative" ? "text-tier-rare" : "text-lime"}`}>
                  {prompt.kind === "creative" ? "Open prompt" : "Find it"}
                </span>
                <h1 className="mt-3 font-display text-[2.35rem] font-bold leading-[1.04] tracking-tight">{prompt.text}</h1>
                <p className="mt-3 text-sm text-muted">
                  {prompt.kind === "creative"
                    ? "Any honest interpretation counts. Rarity is based on what you show, so think sideways."
                    : "Rarer valid answers score more. The obvious answer is probably everyone's answer."}
                </p>
              </div>

              <div className="mt-auto pt-8">
                {step.kind === "prompt" || step.kind === "camera" ? (
                  <div className="space-y-3">
                    <Button className="w-full min-h-16 text-lg" onClick={() => setStep({ kind: "camera" })} disabled={checksLeft <= 0}>
                      <CameraGlyph /> Open camera
                    </Button>
                    <Button variant="ghost" className="w-full" onClick={() => setConfirmSkip(true)}>
                      {practice ? "Skip practice" : "Skip this prompt"}
                    </Button>
                  </div>
                ) : step.kind === "preview" ? (
                  <PreviewStep step={step} onRetake={() => setStep({ kind: "camera" })} onUse={() => setStep({ kind: "describe", photo: step.photo, hash: step.hash })} />
                ) : step.kind === "describe" ? (
                  <DescribeStep photo={step.photo} onRetake={() => setStep({ kind: "camera" })} onSubmit={(hint) => analyze(step.photo, step.hash, hint)} />
                ) : step.kind === "analyzing" ? (
                  <Analyzing photo={step.photo} />
                ) : step.kind === "verdict" ? (
                  <VerdictStep
                    photo={step.photo}
                    result={step.result}
                    checksLeft={checksLeft}
                    onRetake={() => setStep({ kind: "camera" })}
                    onSubmit={() => submit(step.photo, step.hash, step.result)}
                    onSkip={() => setConfirmSkip(true)}
                  />
                ) : null}
              </div>
            </>
          )}
        </motion.section>
      </AnimatePresence>

      {step.kind === "camera" && <CameraCapture promptText={prompt.text} onCapture={onCapture} onClose={() => setStep({ kind: "prompt" })} />}

      <AnimatePresence>
        {confirmSkip && (
          <motion.div className="fixed inset-0 z-50 flex items-end bg-black/60 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirmSkip(false)}>
            <motion.div
              role="alertdialog"
              aria-labelledby="skip-title"
              className="safe-bottom mx-auto w-full max-w-md rounded-[var(--radius-card)] bg-surface p-6"
              initial={{ y: 40 }}
              animate={{ y: 0 }}
              exit={{ y: 40 }}
              onClick={(e) => e.stopPropagation()}
            >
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

function CameraGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
      <circle cx="12" cy="12.5" r="3.5" />
    </svg>
  );
}

function PhotoFrame({ photo, children }: { photo: Blob; children?: React.ReactNode }) {
  const url = useBlobUrl(photo);
  return (
    <div className="relative mb-4 aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-card)] bg-surface">
      {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
      {url && <img src={url} alt="Your photo" className="h-full w-full object-cover" />}
      {children}
    </div>
  );
}

function PreviewStep({ step, onRetake, onUse }: { step: { photo: Blob; duplicate: boolean }; onRetake: () => void; onUse: () => void }) {
  return (
    <div>
      <PhotoFrame photo={step.photo} />
      {step.duplicate && (
        <p role="alert" className="mb-3 rounded-2xl bg-danger/15 px-4 py-3 text-sm text-danger">
          This looks like a photo you&apos;ve already submitted. Take a new one.
        </p>
      )}
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onRetake}>Retake</Button>
        <Button className="flex-1" onClick={onUse} disabled={step.duplicate}>Use photo</Button>
      </div>
    </div>
  );
}

function DescribeStep({ photo, onRetake, onSubmit }: { photo: Blob; onRetake: () => void; onSubmit: (hint: string) => void }) {
  const [hint, setHint] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (hint.trim()) onSubmit(hint);
      }}
    >
      <div className="mb-4 flex items-center gap-4">
        <div className="h-20 w-16 shrink-0 overflow-hidden rounded-2xl">
          <ThumbFill photo={photo} />
        </div>
        <div className="text-sm text-muted">
          <div className="mb-1 flex items-center gap-2 font-semibold text-fg">What did you find? <DemoTag label="Demo AI" /></div>
          The prototype can&apos;t see photos yet. Name the subject and the demo checker handles grouping and rules. Real AI arrives in Phase 2.
        </div>
      </div>
      <label htmlFor="hint" className="sr-only">Describe the subject of your photo</label>
      <input
        id="hint"
        ref={inputRef}
        value={hint}
        onChange={(e) => setHint(e.target.value)}
        maxLength={60}
        placeholder="e.g. maple leaf"
        autoComplete="off"
        className="mb-3 h-14 w-full rounded-2xl border border-line bg-surface px-4 text-lg outline-none placeholder:text-faint focus:border-lime"
      />
      <div className="flex gap-3">
        <Button type="button" variant="secondary" className="flex-1" onClick={onRetake}>Retake</Button>
        <Button type="submit" className="flex-1" disabled={!hint.trim()}>Check photo</Button>
      </div>
    </form>
  );
}

function ThumbFill({ photo }: { photo: Blob }) {
  const url = useBlobUrl(photo);
  // eslint-disable-next-line @next/next/no-img-element -- local blob URL
  return url ? <img src={url} alt="" className="h-full w-full object-cover" /> : null;
}

function Analyzing({ photo }: { photo: Blob }) {
  return (
    <div aria-live="polite">
      <PhotoFrame photo={photo}>
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-lime/40 to-transparent"
          initial={{ top: "-25%" }}
          animate={{ top: "100%" }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
        />
      </PhotoFrame>
      <p className="text-center font-display font-semibold text-muted">Checking your photo…</p>
    </div>
  );
}

function VerdictStep({
  photo, result, checksLeft, onRetake, onSubmit, onSkip,
}: { photo: Blob; result: AnalysisResult; checksLeft: number; onRetake: () => void; onSubmit: () => void; onSkip: () => void }) {
  const ok = result.verdict !== "invalid";
  const tone = result.verdict === "valid" ? "text-lime" : result.verdict === "uncertain" ? "text-tier-exceptional" : "text-danger";
  return (
    <div aria-live="polite">
      <PhotoFrame photo={photo}>
        <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-black/65 p-4 backdrop-blur-md">
          <div className={`flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider ${tone}`}>
            {result.verdict === "valid" ? "Valid answer" : result.verdict === "uncertain" ? "Needs a second look" : "Not accepted"}
            {result.provider === "demo" && <DemoTag label="Demo AI" />}
          </div>
          {ok && <div className="mt-1 font-display text-2xl font-bold text-white">{result.category}</div>}
          <p className="mt-1 text-sm text-white/75">{result.message}</p>
          {ok && <p className="mt-1 text-xs text-white/50">Confidence {Math.round(result.confidence * 100)}%</p>}
        </div>
      </PhotoFrame>
      {ok ? (
        <div className="space-y-2">
          <Button className="w-full" onClick={onSubmit}>Submit final answer</Button>
          <Button variant="ghost" className="w-full" onClick={onRetake} disabled={checksLeft <= 0}>
            Retake instead {checksLeft > 0 ? `(${checksLeft} check${checksLeft === 1 ? "" : "s"} left)` : ""}
          </Button>
        </div>
      ) : (
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onSkip}>Skip</Button>
          <Button className="flex-1" onClick={onRetake} disabled={checksLeft <= 0}>
            {checksLeft > 0 ? `Try again (${checksLeft})` : "No checks left"}
          </Button>
        </div>
      )}
    </div>
  );
}

function Submitted() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4" aria-live="polite">
      <div className="relative">
        <Burst />
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 380, damping: 18 }}
          className="flex h-24 w-24 items-center justify-center rounded-full bg-lime"
        >
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#0E0F11" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.15, duration: 0.3 }} />
          </svg>
        </motion.div>
      </div>
      <p className="font-display text-2xl font-bold">Locked in</p>
      <p className="text-sm text-muted">Rarity is revealed when the hunt closes.</p>
    </div>
  );
}

function HuntComplete({ huntId }: { huntId: string }) {
  const state = useGame();
  const hunt = state.hunts[huntId];
  const found = hunt ? Object.values(hunt.answers).filter((a) => a.status === "submitted").length : 0;
  return (
    <main className="safe-top flex min-h-dvh flex-col items-center px-6 pb-10 text-center">
      <div className="relative mt-16">
        <Burst count={18} radius={110} />
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}>
          <div className="font-display text-7xl font-bold text-lime tabular">{found}/5</div>
        </motion.div>
      </div>
      <h1 className="mt-6 font-display text-3xl font-bold">Hunt complete</h1>
      <p className="mt-2 max-w-xs text-muted">
        Final rarity scores lock when the hunt closes at {formatLocalReset(huntId)}. Come back then to see how unusual your finds were.
      </p>
      <div className="mt-6 grid w-full grid-cols-5 gap-2">
        {hunt?.promptIds.map((id) => <Thumb key={id} photoId={hunt.answers[id]?.photoId} />)}
      </div>
      <div className="mt-auto w-full space-y-3 pt-10">
        <Link href="/results" className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-lime font-display text-lg font-bold text-ink">
          Reveal now <span className="rounded-full bg-ink/15 px-2 py-0.5 text-[11px] uppercase tracking-wider">demo</span>
        </Link>
        <Link href="/" className="flex min-h-12 items-center justify-center font-display font-semibold text-muted">Back to home</Link>
        <p className="text-xs text-faint">The prototype lets you reveal early against a simulated crowd. In the live game everyone&apos;s results unlock together.</p>
      </div>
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
