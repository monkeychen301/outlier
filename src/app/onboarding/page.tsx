"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Ollie } from "@/components/ollie/Ollie";
import { TierOllie } from "@/components/ollie/RarityReveal";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { useGame } from "@/components/useGame";
import { Button } from "@/components/ui/Button";
import { brand } from "@/config/brand";
import { createProfile } from "@/lib/game/actions";
import { TIER_ORDER } from "@/lib/scoring/rarity";
import { DEFAULT_LOOK } from "@/lib/store/types";

/** Two screens: what the game is, then a name. Then straight into today's hunt. */
export default function OnboardingPage() {
  const state = useGame();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    if (state.profile) router.replace(joined ? "/play" : "/");
  }, [state.profile, joined, router]);

  return (
    <main className="safe-top safe-bottom flex min-h-dvh flex-col px-6">
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }} className="flex flex-1 flex-col">
          {step === 0 && <Welcome onNext={() => setStep(1)} />}
          {step === 1 && (
            <div className="flex flex-1 flex-col pt-6">
              <Ollie say="What should I call you?" mood="idle" className="mb-6 rounded-[var(--radius-card)] border-[3px] border-ink" />
              <h1 className="font-display text-3xl font-semibold tracking-tight">Pick a name</h1>
              <p className="mb-5 mt-1 text-muted">That&apos;s it. Saved on this device for now.</p>
              <ProfileForm submitLabel="Start today's hunt" onSubmit={(v) => { setJoined(true); createProfile(v); }} simple />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

function Welcome({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col justify-center">
        <motion.div initial={{ scale: 0.85, opacity: 0, rotate: -3 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 12 }}>
          <Ollie say={`Hi! I'm ${brand.mascot.name}.`} mood="cheer" expression="expr-excited" className="rounded-[var(--radius-card)] border-[3px] border-ink shadow-[0_6px_0_#13201a]" />
        </motion.div>
        <h1 className="mt-7 font-display text-[2.6rem] font-bold leading-[0.95] tracking-tight">Born to blend in.<br /><span className="text-leaf">Built to stand out.</span></h1>
        <ol className="mt-5 space-y-2 text-lg">
          <li><span className="mr-2" aria-hidden="true">📸</span>One photo prompt a day.</li>
          <li><span className="mr-2" aria-hidden="true">🦎</span>The fewer people who find what you found, the more points.</li>
          <li><span className="mr-2" aria-hidden="true">🌈</span>Rare finds make me change color.</li>
        </ol>
        <div className="mt-4 flex gap-1.5" aria-hidden="true">
          {TIER_ORDER.map((t, i) => (
            <motion.span key={t} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 + i * 0.08 }}>
              <TierOllie tier={t} look={DEFAULT_LOOK} size={46} />
            </motion.span>
          ))}
        </div>
      </div>
      <Button className="mt-6 w-full min-h-16 text-xl" onClick={onNext}>Let&apos;s play</Button>
    </div>
  );
}
