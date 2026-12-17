"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ResultsView } from "@/components/results/ResultsView";
import { currentHuntId } from "@/lib/time";

function Results() {
  const param = useSearchParams().get("hunt");
  // AppShell only renders pages after mount, so reading the clock here is safe.
  const huntId = param && /^\d{4}-\d{2}-\d{2}$/.test(param) ? param : currentHuntId();
  return <ResultsView huntId={huntId} />;
}

export default function ResultsPage() {
  return (
    <Suspense>
      <Results />
    </Suspense>
  );
}
