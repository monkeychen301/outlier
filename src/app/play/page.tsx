"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { HuntPlayer } from "@/components/hunt/HuntPlayer";

function Player() {
  const params = useSearchParams();
  const practice = params.get("practice") === "1";
  const prompt = params.get("prompt");
  const camera = params.get("camera") === "1";
  return <HuntPlayer key={practice ? "practice" : `daily-${prompt}`} practice={practice} promptId={prompt} camera={camera} />;
}

export default function PlayPage() {
  return (
    <Suspense>
      <Player />
    </Suspense>
  );
}
