"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ResultsView } from "@/components/results/ResultsView";
import { currentHuntId } from "@/lib/time";

function Results() {
  const param = useSearchParams().get("hunt");
  const [huntId, setHuntId] = useState<string | null>(null);
  useEffect(() => {
    setHuntId(param && /^\d{4}-\d{2}-\d{2}$/.test(param) ? param : currentHuntId());
  }, [param]);
  return huntId ? <ResultsView huntId={huntId} /> : null;
}

export default function ResultsPage() {
  return (
    <Suspense>
      <Results />
    </Suspense>
  );
}
