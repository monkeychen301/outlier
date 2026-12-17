"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { HuntPlayer } from "@/components/hunt/HuntPlayer";

function Player() {
  const params = useSearchParams();
  const practice = params.get("practice") === "1";
  const prompt = params.get("prompt");
  return <HuntPlayer key={practice ? "practice" : `daily-${prompt}`} practice={practice} promptId={prompt} />;
}

export default function PlayPage() {
  return (
    <Suspense>
      <Player />
    </Suspense>
  );
}
