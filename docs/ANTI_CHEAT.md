# Fair play and safety

No browser-based system can prove a photo is genuine or newly taken. Outlier aims to make cheating **not worth the effort**, not impossible.

## In the Phase 1 prototype

- **In-app camera first.** The hunt opens the device camera directly. The upload fallback appears only when camera access is blocked, and still requests the phone's camera (`capture="environment"`).
- **Metadata stripped.** Every photo is redrawn on a canvas and re-encoded as a ≤1280px JPEG before it's stored, which removes EXIF data including GPS coordinates.
- **Duplicate detection.** A 64-bit perceptual difference hash (dHash) is computed for every photo; anything within 5 bits of an earlier submission is rejected.
- **Limited checks.** Three AI checks per prompt, so players can't keep fishing for a valid verdict.
- **One final answer per prompt**, and skips are final.
- **Photos are private by default**, stored only on the device.

## Planned for Phase 2+

- Server-side analysis, scoring and timestamps (the client is never trusted for verdicts or points).
- Server-side perceptual hashing across all players, to catch reused or downloaded images.
- Rate limits per account, IP and device on uploads and checks.
- Suspicious-activity signals: implausible submission speed, many near-duplicate hashes, sudden score jumps.
- Moderation queue for flagged/uncertain/reported photos, with strikes and temporary restrictions for repeated abuse.
- AI safety labels to block inappropriate content before it's stored.
