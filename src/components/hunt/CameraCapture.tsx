"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { compressImage, fileToCompressedJpeg } from "@/lib/image";

type CamState = "starting" | "live" | "unavailable";

/**
 * In-app camera. Uses the device camera directly so photos are taken fresh.
 * If the browser blocks camera access, falls back to the phone's own camera
 * app via a capture input. (Browsers can't fully prove a photo is new; see
 * docs/ANTI_CHEAT.md.)
 */
export function CameraCapture({ promptText, onCapture, onClose }: { promptText: string; onCapture: (photo: Blob) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<CamState>("starting");
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [flash, setFlash] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function start() {
      setState("starting");
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("no camera api");
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1440 } },
          audio: false,
        });
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setState("live");
      } catch {
        if (!cancelled) setState("unavailable");
      }
    }
    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [facing]);

  async function shoot() {
    const v = videoRef.current;
    if (!v || !v.videoWidth || busy) return;
    setBusy(true);
    setFlash((f) => f + 1);
    try {
      onCapture(await compressImage(v, v.videoWidth, v.videoHeight));
    } finally {
      setBusy(false);
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      onCapture(await fileToCompressedJpeg(file));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black" role="dialog" aria-label="Camera">
      <div className="safe-top absolute inset-x-0 top-0 z-10 flex items-start gap-3 bg-gradient-to-b from-black/70 to-transparent px-4 pb-10">
        <button onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur" aria-label="Close camera">
          <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" /></svg>
        </button>
        <p className="pt-2 font-display text-lg font-bold leading-snug text-white">{promptText}</p>
      </div>

      <video ref={videoRef} playsInline muted className={`h-full w-full object-cover ${facing === "user" ? "-scale-x-100" : ""}`} />

      {state === "unavailable" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center">
          <p className="font-display text-xl font-bold text-white">Camera access is off</p>
          <p className="text-sm text-white/70">Allow camera access in your browser settings, or take the photo with your phone&apos;s camera app.</p>
          <button onClick={() => fileRef.current?.click()} className="min-h-12 rounded-full pop border-[3px] border-ink bg-lime px-6 font-display font-bold text-ink">
            Open phone camera
          </button>
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />

      {flash > 0 && (
        <motion.div key={flash} className="pointer-events-none absolute inset-0 bg-white" initial={{ opacity: 0.85 }} animate={{ opacity: 0 }} transition={{ duration: 0.35 }} />
      )}

      {state !== "unavailable" && (
        <div className="safe-bottom absolute inset-x-0 bottom-0 flex items-center justify-around bg-gradient-to-t from-black/70 to-transparent px-8 pt-10">
          <span className="w-12" />
          <button
            onClick={shoot}
            disabled={state !== "live" || busy}
            className="group flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/90 transition active:scale-90 disabled:opacity-40"
            aria-label="Take photo"
          >
            <span className="h-15 w-15 rounded-full bg-white transition group-active:bg-lime" />
          </button>
          <button
            onClick={() => setFacing((f) => (f === "environment" ? "user" : "environment"))}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur"
            aria-label="Switch camera"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 9a8 8 0 0 1 14.5-3.5L20 7M20 15a8 8 0 0 1-14.5 3.5L4 17" />
              <path d="M20 3v4h-4M4 21v-4h4" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
