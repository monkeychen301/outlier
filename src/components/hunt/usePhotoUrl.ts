"use client";
import { useEffect, useState } from "react";
import { getPhoto } from "@/lib/store/photos";

/** Object URL for a Blob, revoked when the blob changes or the component unmounts. */
export function useBlobUrl(blob: Blob | null | undefined): string | null {
  const [entry, setEntry] = useState<{ blob: Blob; url: string } | null>(null);
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    // Syncing with an external resource (object URLs), which needs cleanup.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntry({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return blob && entry?.blob === blob ? entry.url : null;
}

/** Loads a saved photo from on-device storage. */
export function usePhotoUrl(photoId: string | undefined): string | null {
  const [loaded, setLoaded] = useState<{ id: string; blob: Blob | null } | null>(null);
  useEffect(() => {
    let live = true;
    if (!photoId) return;
    getPhoto(photoId)
      .then((b) => live && setLoaded({ id: photoId, blob: b ?? null }))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [photoId]);
  return useBlobUrl(photoId && loaded?.id === photoId ? loaded.blob : null);
}
