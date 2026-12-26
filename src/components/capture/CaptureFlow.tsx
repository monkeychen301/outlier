"use client";
/**
 * Camera → preview → (demo) describe → AI check → verdict.
 * Shared by the Daily Hunt and by exploration photos for the journal and
 * SideQuests. One AI call per check feeds every system.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { CameraCapture } from "@/components/hunt/CameraCapture";
import { useBlobUrl } from "@/components/hunt/usePhotoUrl";
import { useGame } from "@/components/useGame";
import { OllieSays } from "@/components/ollie/Ollie";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/DemoTag";
import { getVisionProvider, type AnalysisResult } from "@/lib/ai";
import { dHash, DUPLICATE_THRESHOLD, hammingHex } from "@/lib/image";
import type { Prompt } from "@/lib/prompts/types";

/** Photo checks per prompt or quest photo. Stops fishing for a valid verdict. */
export const MAX_CHECKS = 3;

type Step =
  | { kind: "camera" }
  | { kind: "preview"; photo: Blob; hash: string; duplicate: boolean }
  | { kind: "describe"; photo: Blob; hash: string }
  | { kind: "analyzing"; photo: Blob; hash: string }
  | { kind: "verdict"; photo: Blob; hash: string; result: AnalysisResult };

export interface Accepted {
  photo: Blob;
  hash: string;
  result: AnalysisResult;
}

export function CaptureFlow({
  title, prompt, questTags, acceptLabel, onAccept, onCancel, onSkip,
}: {
  title: string;
  prompt?: Prompt;
  questTags?: string[];
  acceptLabel: string;
  onAccept: (a: Accepted) => void;
  onCancel: () => void;
  onSkip?: () => void;
}) {
  const state = useGame();
  const [step, setStep] = useState<Step>({ kind: "camera" });
  const [checks, setChecks] = useState(0);
  const left = MAX_CHECKS - checks;

  const knownHashes = useMemo(
    () => [
      ...state.discoveries.map((d) => d.dhash),
      ...Object.values(state.hunts).flatMap((h) => Object.values(h.answers).map((a) => a.dhash)),
    ].filter(Boolean) as string[],
    [state.discoveries, state.hunts],
  );

  async function onCapture(photo: Blob) {
    let hash = "";
    try {
      hash = await dHash(photo);
    } catch {
      // Best-effort on the device; the server repeats it in Phase 4.
    }
    const duplicate = !!hash && knownHashes.some((h) => hammingHex(h, hash) <= DUPLICATE_THRESHOLD);
    setStep({ kind: "preview", photo, hash, duplicate });
  }

  async function analyze(photo: Blob, hash: string, hint: string) {
    setStep({ kind: "analyzing", photo, hash });
    setChecks((c) => c + 1);
    const result = await getVisionProvider().analyze({ prompt, questTags, image: photo, playerHint: hint });
    setStep({ kind: "verdict", photo, hash, result });
  }

  if (step.kind === "camera") return <CameraCapture promptText={title} onCapture={onCapture} onClose={onCancel} />;

  return (
    <div>
      {step.kind === "preview" && (
        <div>
          <PhotoFrame photo={step.photo} />
          {step.duplicate && (
            <p role="alert" className="mb-3 rounded-2xl bg-danger/15 px-4 py-3 text-sm text-danger">
              This looks like a photo you&apos;ve already used. Take a new one.
            </p>
          )}
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setStep({ kind: "camera" })}>Retake</Button>
            <Button className="flex-1" onClick={() => setStep({ kind: "describe", photo: step.photo, hash: step.hash })} disabled={step.duplicate || left <= 0}>
              Use photo
            </Button>
          </div>
        </div>
      )}
      {step.kind === "describe" && <Describe photo={step.photo} onRetake={() => setStep({ kind: "camera" })} onSubmit={(h) => analyze(step.photo, step.hash, h)} />}
      {step.kind === "analyzing" && (
        <div aria-live="polite">
          <PhotoFrame photo={step.photo}>
            <motion.div
              aria-hidden="true"
              className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-lime/40 to-transparent"
              initial={{ top: "-25%" }}
              animate={{ top: "100%" }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
            />
          </PhotoFrame>
          <OllieSays say="Hmm, let me take a look…" expression="expr-cool" />
        </div>
      )}
      {step.kind === "verdict" && (
        <Verdict
          step={step}
          left={left}
          acceptLabel={acceptLabel}
          onRetake={() => setStep({ kind: "camera" })}
          onAccept={() => onAccept({ photo: step.photo, hash: step.hash, result: step.result })}
          onSkip={onSkip}
        />
      )}
    </div>
  );
}

function PhotoFrame({ photo, children }: { photo: Blob; children?: React.ReactNode }) {
  const url = useBlobUrl(photo);
  return (
    <div className="relative mb-4 aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-card)] border-[3px] border-ink bg-surface">
      {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
      {url && <img src={url} alt="Your photo" className="h-full w-full object-cover" />}
      {children}
    </div>
  );
}

function Describe({ photo, onRetake, onSubmit }: { photo: Blob; onRetake: () => void; onSubmit: (hint: string) => void }) {
  const [hint, setHint] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const url = useBlobUrl(photo);
  useEffect(() => inputRef.current?.focus(), []);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (hint.trim()) onSubmit(hint); }}>
      <div className="mb-4 flex items-center gap-4">
        <div className="h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
          {url && <img src={url} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="text-sm text-muted">
          <div className="mb-1 flex items-center gap-2 font-semibold text-fg">What did you find? <DemoTag label="Demo AI" /></div>
          The prototype can&apos;t see photos yet. Name the subject and the demo checker handles the rest. Real AI arrives with the backend.
        </div>
      </div>
      <label htmlFor="hint" className="sr-only">Describe the subject of your photo</label>
      <input
        id="hint"
        ref={inputRef}
        value={hint}
        onChange={(e) => setHint(e.target.value)}
        maxLength={60}
        placeholder="e.g. moss growing in a sidewalk crack"
        autoComplete="off"
        className="mb-3 h-14 w-full rounded-2xl border-2 border-line bg-surface px-4 text-lg outline-none placeholder:text-faint focus:border-leaf"
      />
      <div className="flex gap-3">
        <Button type="button" variant="secondary" className="flex-1" onClick={onRetake}>Retake</Button>
        <Button type="submit" className="flex-1" disabled={!hint.trim()}>Check photo</Button>
      </div>
    </form>
  );
}

function Verdict({
  step, left, acceptLabel, onRetake, onAccept, onSkip,
}: { step: { photo: Blob; result: AnalysisResult }; left: number; acceptLabel: string; onRetake: () => void; onAccept: () => void; onSkip?: () => void }) {
  const { result } = step;
  const ok = result.verdict !== "invalid";
  const tone = result.verdict === "valid" ? "text-leaf" : result.verdict === "uncertain" ? "text-orange" : "text-danger";
  const say = result.verdict === "valid"
    ? `Ooh, ${/^[aeiou]/i.test(result.category) ? "an" : "a"} ${result.category.toLowerCase()}! That counts.`
    : result.verdict === "uncertain"
      ? "I'm not totally sure about this one. It'll count for now, and get a second look."
      : "Hmm, I don't think that matches. Want to try another?";
  return (
    <div aria-live="polite">
      <div className="mb-3">
        <OllieSays say={say} expression={result.verdict === "valid" ? "expr-excited" : result.verdict === "uncertain" ? "expr-surprised" : "expr-sleepy"} bounce={result.verdict === "valid"} />
      </div>
      <PhotoFrame photo={step.photo}>
        <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-black/70 p-4 backdrop-blur-md">
          <div className={`flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider ${tone}`}>
            {result.verdict === "valid" ? "Valid" : result.verdict === "uncertain" ? "Needs a second look" : "Not accepted"}
            {result.provider === "demo" && <DemoTag label="Demo AI" />}
          </div>
          {ok && <div className="mt-1 font-display text-2xl font-bold text-white">{result.category}</div>}
          <p className="mt-1 text-sm text-white/75">{result.message}</p>
          {ok && <p className="mt-1 text-xs text-white/50">Confidence {Math.round(result.confidence * 100)}%</p>}
        </div>
      </PhotoFrame>
      {ok ? (
        <div className="space-y-2">
          <Button className="w-full" onClick={onAccept}>{acceptLabel}</Button>
          <Button variant="ghost" className="w-full" onClick={onRetake} disabled={left <= 0}>
            Retake instead {left > 0 ? `(${left} check${left === 1 ? "" : "s"} left)` : ""}
          </Button>
        </div>
      ) : (
        <div className="flex gap-3">
          {onSkip && <Button variant="secondary" className="flex-1" onClick={onSkip}>Skip</Button>}
          <Button className="flex-1" onClick={onRetake} disabled={left <= 0}>{left > 0 ? `Try again (${left})` : "No checks left"}</Button>
        </div>
      )}
    </div>
  );
}
