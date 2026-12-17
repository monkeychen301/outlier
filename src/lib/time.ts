/**
 * Every hunt resets at the same global moment: 00:00 UTC.
 * Deadlines are shown to each player in their own local time zone.
 */
export const RESET_HOUR_UTC = 0;
export const DAY_MS = 24 * 60 * 60 * 1000;

/** Demo-only offset (in days) so testers can step through several hunts. */
let demoDayOffset = 0;
export function setDemoDayOffset(days: number) {
  demoDayOffset = days;
}
export function getDemoDayOffset() {
  return demoDayOffset;
}

export function now(): number {
  return Date.now() + demoDayOffset * DAY_MS;
}

/** Hunt id for a timestamp, formatted YYYY-MM-DD (UTC). */
export function huntIdFor(ts: number): string {
  const d = new Date(ts - RESET_HOUR_UTC * 3600_000);
  return d.toISOString().slice(0, 10);
}

export function currentHuntId(): string {
  return huntIdFor(now());
}

export function huntStart(huntId: string): number {
  return Date.parse(`${huntId}T00:00:00Z`) + RESET_HOUR_UTC * 3600_000;
}

export function huntEnd(huntId: string): number {
  return huntStart(huntId) + DAY_MS;
}

export function addDays(huntId: string, days: number): string {
  return huntIdFor(huntStart(huntId) + days * DAY_MS + 1);
}

export function msUntilReset(ts = now()): number {
  return huntEnd(huntIdFor(ts)) - ts;
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Local-time label for when a hunt closes, e.g. "7:00 PM". */
export function formatLocalReset(huntId: string): string {
  return new Date(huntEnd(huntId)).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatHuntDate(huntId: string, opts?: Intl.DateTimeFormatOptions): string {
  return new Date(`${huntId}T12:00:00Z`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
    ...opts,
  });
}

/** Sequential hunt number since launch, used in share cards ("Hunt #12"). */
export const LAUNCH_HUNT_ID = "2026-12-01";
export function huntNumber(huntId: string): number {
  return Math.round((huntStart(huntId) - huntStart(LAUNCH_HUNT_ID)) / DAY_MS) + 1;
}
