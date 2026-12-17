"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Ollie } from "@/components/ollie/Ollie";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { useGame } from "@/components/useGame";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/DemoTag";
import { TierBadge } from "@/components/ui/TierBadge";
import { useCountUp } from "@/components/results/useCountUp";
import { brand } from "@/config/brand";
import { categoryKey } from "@/lib/ai/normalize";
import { countForAnswer } from "@/lib/demo/crowd";
import { createProfile } from "@/lib/game/actions";
import { PROMPTS_BY_ID } from "@/lib/prompts/data";
import { scoreAnswer } from "@/lib/scoring/rarity";

const EXAMPLE = PROMPTS_BY_ID["naturally-red"];
const CHOICES = ["Apple", "Maple leaf", "Cardinal"];

export default function OnboardingPage() {
  const state = useGame();
  const router = useRouter();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (state.profile && step < 2) router.replace("/");
  }, [state.profile, step, router]);

  return (
    <main className="safe-top safe-bottom flex min-h-dvh flex-col px-6">
      <div className="flex gap-1.5 pt-3" aria-hidden="true">
        {[0, 1, 2].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-lime" : "bg-line"}`} />)}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }} className="flex flex-1 flex-col">
          {step === 0 && <Welcome onNext={() => setStep(1)} />}
          {step === 1 && <ScoringDemo onNext={() => setStep(2)} />}
          {step === 2 && !state.profile && (
            <div className="flex flex-1 flex-col pt-10">
              <Ollie say="What should I call you?" mood="idle" className="mb-6" />
              <h1 className="font-display text-3xl font-bold tracking-tight">Pick your name</h1>
              <p className="mb-6 mt-2 text-muted">That&apos;s all you need to start. Saved on this device for now.</p>
              <ProfileForm submitLabel="Let's go" onSubmit={(v) => createProfile(v)} />
            </div>
          )}
          {step === 2 && state.profile && <Ready />}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

function Welcome({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col justify-center">
        <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }}>
          <Ollie say={`Hi! I'm ${brand.mascot.name}. Let's go find weird stuff.`} mood="cheer" />
        </motion.div>
        <h1 className="mt-8 font-display text-5xl font-bold leading-[0.95] tracking-tight">{brand.tagline}</h1>
        <p className="mt-5 text-lg text-muted">One photo prompt a day, the same for everyone. Find an answer nobody else finds and you score big. Every photo also fills your journal, powers SideQuests and earns gear for me.</p>
      </div>
      <Button className="w-full min-h-14 text-lg" onClick={onNext}>How scoring works</Button>
    </div>
  );
}

function ScoringDemo({ onNext }: { onNext: () => void }) {
  const [pick, setPick] = useState<string | null>(null);
  return (
    <div className="flex flex-1 flex-col pt-10">
      <p className="text-xs font-bold uppercase tracking-widest text-lime">Example prompt</p>
      <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight">{EXAMPLE.text}</h1>
      <p className="mt-2 text-muted">Tap an answer to see what it would score.</p>
      <div className="mt-6 space-y-2">
        {CHOICES.map((c) => <Choice key={c} label={c} active={pick === c} onPick={() => setPick(c)} />)}
      </div>
      <p className="mt-4 text-xs text-faint">Based on a simulated crowd <DemoTag className="ml-1" />. Real scores come from real players after each hunt closes.</p>
      <div className="mt-auto pt-6">
        <Button className="w-full min-h-14 text-lg" onClick={onNext} disabled={!pick}>Got it</Button>
      </div>
    </div>
  );
}

function Choice({ label, active, onPick }: { label: string; active: boolean; onPick: () => void }) {
  const { count, totalValid } = countForAnswer("onboarding", EXAMPLE, categoryKey(label));
  const s = scoreAnswer({ verdict: "valid", categoryCount: count, totalValid });
  const shown = useCountUp(s.score, 700, active);
  return (
    <button onClick={onPick} aria-pressed={active} className={`flex min-h-16 w-full items-center justify-between rounded-3xl px-5 py-3 text-left transition ${active ? "bg-surface-2 ring-2 ring-lime" : "bg-surface hover:bg-surface-2"}`}>
      <span>
        <span className="block font-display text-xl font-bold">{label}</span>
        {active && <span className="text-xs text-muted">{((count / totalValid) * 100).toFixed(count / totalValid < 0.01 ? 1 : 0)}% of players</span>}
      </span>
      {active ? (
        <span className="flex items-center gap-3">
          {s.tier && <TierBadge tier={s.tier} />}
          <span className="font-display text-3xl font-bold tabular text-lime">{shown}</span>
        </span>
      ) : (
        <span className="text-faint">?</span>
      )}
    </button>
  );
}

function Ready() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col justify-center">
        <Ollie say="Partners in exploring!" mood="wow" expression="expr-excited" className="mb-6" />
        <h1 className="font-display text-4xl font-bold tracking-tight">You&apos;re in.</h1>
        <p className="mt-3 text-lg text-muted">Warm up with a practice prompt (it doesn&apos;t count), or jump straight into today&apos;s hunt.</p>
      </div>
      <div className="space-y-3">
        <Link href="/play" className="flex min-h-14 items-center justify-center rounded-full bg-lime font-display text-lg font-bold text-ink">Start today&apos;s hunt</Link>
        <Link href="/play?practice=1" className="flex min-h-14 items-center justify-center rounded-full bg-surface-2 font-display text-lg font-bold">Try a practice prompt</Link>
      </div>
    </div>
  );
}
