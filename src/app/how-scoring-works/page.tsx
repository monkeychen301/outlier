import Link from "next/link";
import { TierOllie } from "@/components/ollie/RarityReveal";
import { DEFAULT_SCORING as C, ONE_OF_A_FIND, TIER_META, TIER_ORDER, type RarityTier } from "@/lib/scoring/rarity";
import { DEFAULT_LOOK } from "@/lib/store/types";

const pctText = (x: number) => `${+(x * 100).toFixed(1)}%`;

function tierRange(tier: RarityTier) {
  const t = C.tierThresholds;
  switch (tier) {
    case "camouflaged": return `More than ${pctText(t.spotted)} of players`;
    case "spotted": return `${pctText(t.colorShift)} to ${pctText(t.spotted)} of players`;
    case "colorShift": return `${pctText(t.wildFind)} to ${pctText(t.colorShift)}`;
    case "wildFind": return `${pctText(t.standout)} to ${pctText(t.wildFind)}`;
    case "standout": return `Under ${pctText(t.standout)}`;
    case "outlier": return `${pctText(C.outlierMaxFrequency)} or fewer, on prompts with at least ${C.outlierMinSample} valid answers`;
  }
}

export const metadata = { title: "How scoring works" };

export default function HowScoringWorks() {
  return (
    <main className="safe-top px-6 pb-12">
      <Link href="/" className="inline-flex min-h-11 items-center text-sm font-semibold text-muted hover:text-fg">← Home</Link>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">How scoring works</h1>
      <div className="mt-6 space-y-5 leading-relaxed text-muted [&_strong]:text-fg">
        <p><strong>Rarity, not taste.</strong> Each photo is checked against the prompt and grouped with similar answers (&ldquo;red apple&rdquo; and &ldquo;Macintosh apple&rdquo; are both <em>Apple</em>). Your score depends on how many players landed in the same group.</p>
        <p><strong>Every valid answer earns {C.minValidScore}–{C.maxScore} points.</strong> Answers given by {(C.fullScoreFrequency * 100).toFixed(1)}% of players or fewer earn the full {C.maxScore}. The curve is logarithmic, so going from 20% to 10% is worth as much as going from 2% to 1%.</p>
        <p><strong>Small hunts stay fair.</strong> Until lots of people have played, every group is treated as if it already had a few extra answers. That stops a quiet day from handing out perfect scores.</p>
        <p><strong>Unsure checks are capped.</strong> If the AI isn&apos;t confident, your answer is scored provisionally (up to {C.uncertainCap}) and sent for review. Invalid, duplicate or skipped answers score 0.</p>
        <p><strong>Scores are final when the hunt closes.</strong> Official scoring runs on the server after the deadline, so everyone is scored against the same crowd. Ties share a rank.</p>
        <div className="rounded-3xl bg-surface p-5">
          <h2 className="mb-1 font-display text-lg font-bold text-fg">Ollie&apos;s rarity colors</h2>
          <p className="mb-3 text-sm">When results come out, Ollie changes color to match your answer. The rarer it is, the brighter he gets.</p>
          <ul className="space-y-2.5 text-sm">
            {TIER_ORDER.map((tier) => (
              <li key={tier} className="flex items-center gap-3">
                <TierOllie tier={tier} look={DEFAULT_LOOK} size={44} />
                <span>
                  <span className="block font-display text-base font-semibold" style={{ color: TIER_META[tier].text }}>{TIER_META[tier].label}</span>
                  <span className="block text-xs">{tierRange(tier)}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm"><strong>{ONE_OF_A_FIND.label}:</strong> you were the only player with a valid answer, on a prompt with at least {C.oneOfAFindMinSample} valid answers. Worth a special badge and bonus XP.</p>
        </div>
        <p><strong>Open prompts</strong> (&ldquo;beauty in something ordinary&rdquo;) are judged leniently and scored on how rare your idea was, never on how good someone thinks it is. Community voting for creativity will be a separate award.</p>
      </div>
    </main>
  );
}
