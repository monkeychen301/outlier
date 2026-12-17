"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { HuntPlayer } from "@/components/hunt/HuntPlayer";

function Player() {
  const practice = useSearchParams().get("practice") === "1";
  return <HuntPlayer key={practice ? "practice" : "daily"} practice={practice} />;
}

export default function PlayPage() {
  return (
    <Suspense>
      <Player />
    </Suspense>
  );
}
