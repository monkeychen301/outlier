/** DEMO ONLY: seeded Ollie outfits for fictional players. */
import { COSMETICS } from "../progression/cosmetics";
import { seededRandom } from "../random";
import { DEFAULT_LOOK, type OllieLook } from "../store/types";

const bySlot = (slot: string) => COSMETICS.filter((c) => c.slot === slot).map((c) => (c.id.startsWith("none-") ? "none" : c.id));

export function demoLook(playerId: string): OllieLook {
  const r = seededRandom(`look:${playerId}`);
  const pick = (slot: string, pNone = 0) => {
    const list = bySlot(slot);
    return r() < pNone ? "none" : list[Math.floor(r() * list.length)];
  };
  return {
    ...DEFAULT_LOOK,
    skin: pick("skin"),
    pattern: pick("pattern"),
    hat: pick("hat", 0.25),
    glasses: pick("glasses", 0.6),
    expression: pick("expression"),
  };
}
