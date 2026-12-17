/**
 * DEMO ONLY: a deterministic population of fictional players. Every row built
 * from this file is labeled "Demo" in the UI and is never presented as real.
 */
import { promptsForHunt } from "../prompts/schedule";
import { hashString, normal, seededRandom } from "../random";
import { addDays, huntNumber, LAUNCH_HUNT_ID } from "../time";

export interface DemoPlayer {
  id: string;
  username: string;
  country: string;
  university: string | null;
  hue: number;
  /** 0–1: how good this fictional player tends to be. */
  skill: number;
  /** 0–1: chance they play on a given day. */
  activity: number;
}

const FIRST = ["pixel", "moss", "lumen", "quiet", "neon", "tiny", "wander", "salt", "fern", "comet", "velvet", "static", "amber", "echo", "orbit", "pebble", "cobalt", "maple", "drift", "honey", "jolt", "sable", "rumi", "kite", "hazel", "iris", "zephyr", "basil", "nova", "otter"];
const SECOND = ["hunter", "eyes", "lens", "finder", "fox", "scout", "snap", "seeker", "wren", "moth", "mapper", "glimpse", "sprout", "atlas", "loop", "spark", "shutter", "sketch", "trail", "drifter"];

export const COUNTRIES: Array<{ code: string; name: string; flag: string }> = [
  { code: "US", name: "United States", flag: "🇺🇸" }, { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" }, { code: "IE", name: "Ireland", flag: "🇮🇪" },
  { code: "DE", name: "Germany", flag: "🇩🇪" }, { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "ES", name: "Spain", flag: "🇪🇸" }, { code: "IT", name: "Italy", flag: "🇮🇹" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱" }, { code: "SE", name: "Sweden", flag: "🇸🇪" },
  { code: "BR", name: "Brazil", flag: "🇧🇷" }, { code: "MX", name: "Mexico", flag: "🇲🇽" },
  { code: "IN", name: "India", flag: "🇮🇳" }, { code: "JP", name: "Japan", flag: "🇯🇵" },
  { code: "KR", name: "South Korea", flag: "🇰🇷" }, { code: "CN", name: "China", flag: "🇨🇳" },
  { code: "AU", name: "Australia", flag: "🇦🇺" }, { code: "NZ", name: "New Zealand", flag: "🇳🇿" },
  { code: "NG", name: "Nigeria", flag: "🇳🇬" }, { code: "ZA", name: "South Africa", flag: "🇿🇦" },
  { code: "KE", name: "Kenya", flag: "🇰🇪" }, { code: "SG", name: "Singapore", flag: "🇸🇬" },
  { code: "PH", name: "Philippines", flag: "🇵🇭" }, { code: "AR", name: "Argentina", flag: "🇦🇷" },
];
export const COUNTRY_BY_CODE = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]));

/**
 * Schools players can list. Listing a school is voluntary and does not imply
 * any partnership with or endorsement by that institution.
 */
export const UNIVERSITIES = [
  "Boston College", "Boston University", "Northeastern University", "Harvard University",
  "MIT", "Tufts University", "Emerson College", "Suffolk University", "UMass Boston",
  "Wellesley College", "Brandeis University", "Berklee College of Music",
];

export const DEMO_POPULATION_SIZE = 2400;

let cache: DemoPlayer[] | null = null;

export function demoPlayers(): DemoPlayer[] {
  if (cache) return cache;
  const rand = seededRandom("demo-players-v1");
  const players: DemoPlayer[] = [];
  const used = new Set<string>();
  for (let i = 0; players.length < DEMO_POPULATION_SIZE; i++) {
    let name = `${FIRST[Math.floor(rand() * FIRST.length)]}${SECOND[Math.floor(rand() * SECOND.length)]}`;
    if (used.has(name) || rand() < 0.55) name = `${name}${Math.floor(rand() * 99) + 1}`;
    if (used.has(name)) continue;
    used.add(name);
    const usBias = rand() < 0.55;
    const country = usBias ? "US" : COUNTRIES[Math.floor(rand() * COUNTRIES.length)].code;
    const university = country === "US" && rand() < 0.5 ? UNIVERSITIES[Math.floor(Math.pow(rand(), 1.6) * UNIVERSITIES.length)] : null;
    players.push({
      id: `demo-${i}`,
      username: name,
      country,
      university,
      hue: Math.floor(rand() * 360),
      skill: Math.min(1, Math.max(0, normal(rand, 0.5, 0.18))),
      activity: 0.35 + rand() * 0.6,
    });
  }
  cache = players;
  return players;
}

/** A fictional player's score for a hunt, or null if they sat it out. */
export function demoScore(player: DemoPlayer, huntId: string): number | null {
  const rand = seededRandom(`${player.id}:${huntId}`);
  if (rand() > player.activity) return null;
  const prompts = promptsForHunt(huntId);
  let total = 0;
  for (let i = 0; i < prompts.length; i++) {
    if (rand() < 0.07) continue; // skipped or invalid
    const base = 18 + player.skill * 55 + normal(rand, 0, 20);
    total += Math.round(Math.min(100, Math.max(10, base)));
  }
  return total;
}

export function demoFriends(): DemoPlayer[] {
  const all = demoPlayers();
  return [11, 97, 230, 512, 777, 1404].map((i) => all[i]);
}

/** DEMO: a friend's progress on today's hunt, revealed only as a count. */
export function demoFriendProgress(player: DemoPlayer, huntId: string, dayFraction: number): number {
  const h = hashString(`${player.id}:${huntId}:progress`) / 4294967296;
  if (demoScore(player, huntId) === null) return 0;
  const startAt = h * 0.35;
  if (dayFraction < startAt) return 0;
  return Math.min(5, 1 + Math.floor(((dayFraction - startAt) / 0.15) * 5));
}

export function huntsSinceLaunch(upTo: string): string[] {
  const n = huntNumber(upTo);
  return Array.from({ length: Math.max(0, n) }, (_, i) => addDays(LAUNCH_HUNT_ID, i));
}
