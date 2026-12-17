import Link from "next/link";
import { DEFAULT_SCORING as C, TIER_META } from "@/lib/scoring/rarity";

export const metadata = { title: "How scoring works" };

export default function HowScoringWorks() {
  const t = C.tierThresholds;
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
          <h2 className="mb-3 font-display text-lg font-bold text-fg">Rarity tiers</h2>
          <ul className="space-y-2 text-sm">
            <li><span style={{ color: TIER_META.common.color }} className="font-bold">Common</span>: more than {t.unusual * 100}% of players</li>
            <li><span style={{ color: TIER_META.unusual.color }} className="font-bold">Unusual</span>: {t.rare * 100}–{t.unusual * 100}%</li>
            <li><span style={{ color: TIER_META.rare.color }} className="font-bold">Rare</span>: {t.exceptional * 100}–{t.rare * 100}%</li>
            <li><span style={{ color: TIER_META.exceptional.color }} className="font-bold">Exceptional</span>: under {t.exceptional * 100}%</li>
            <li><span style={{ color: TIER_META.outlier.color }} className="font-bold">Outlier</span>: {(C.outlierMaxFrequency * 100).toFixed(1)}% or fewer, only on prompts with at least {C.outlierMinSample} valid answers</li>
          </ul>
        </div>
        <p><strong>Open prompts</strong> (&ldquo;beauty in something ordinary&rdquo;) are judged leniently and scored on how rare your idea was, never on how good someone thinks it is. Community voting for creativity will be a separate award.</p>
      </div>
    </main>
  );
}
