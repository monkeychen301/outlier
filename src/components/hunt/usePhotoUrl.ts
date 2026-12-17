"use client";
import { useEffect, useState } from "react";
import { getPhoto } from "@/lib/store/photos";

export function useBlobUrl(blob: Blob | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!blob) return setUrl(null);
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return url;
}

/** Loads a saved photo from on-device storage. */
export function usePhotoUrl(photoId: string | undefined): string | null {
  const [blob, setBlob] = useState<Blob | null>(null);
  useEffect(() => {
    let live = true;
    if (!photoId) return setBlob(null);
    getPhoto(photoId).then((b) => live && setBlob(b ?? null)).catch(() => undefined);
    return () => {
      live = false;
    };
  }, [photoId]);
  return useBlobUrl(blob);
}
