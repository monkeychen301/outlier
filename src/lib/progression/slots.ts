import type { Discovery } from "../store/types";

/** One thing to find: a discovery fills it when it carries all `match` tags. */
export interface Slot {
  id: string;
  label: string;
  match: string[];
}

export interface FilledSlot {
  slot: Slot;
  discovery: Discovery | null;
}

/**
 * Fills slots from discoveries in the order they were made. Each discovery
 * fills at most one slot per set, and the same answer category can't fill two
 * slots that ask for the same thing, so photographing the same mug five times
 * doesn't complete "five everyday objects".
 */
export function fillSlots(slots: Slot[], discoveries: Discovery[], since = 0): FilledSlot[] {
  const filled: FilledSlot[] = slots.map((slot) => ({ slot, discovery: null }));
  const ordered = discoveries.filter((d) => d.at >= since).sort((a, b) => a.at - b.at);
  for (const d of ordered) {
    const tags = new Set(d.tags);
    for (const f of filled) {
      if (f.discovery || !f.slot.match.every((t) => tags.has(t))) continue;
      const sameAsk = filled.some(
        (o) => o.discovery && o.discovery.categoryKey === d.categoryKey && o.slot.match.join() === f.slot.match.join(),
      );
      if (sameAsk) continue;
      f.discovery = d;
      break;
    }
  }
  return filled;
}

export function countSlots(n: number, match: string[], label: string, prefix: string): Slot[] {
  return Array.from({ length: n }, (_, i) => ({ id: `${prefix}-${i + 1}`, label: `${label} ${i + 1}`, match }));
}
