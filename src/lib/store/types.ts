import type { AnalysisResult } from "../ai/types";
import type { AnswerScore } from "../scoring/rarity";

export interface Settings {
  /** Include photos (not just tiles) in shared results cards. Off by default. */
  sharePhotosInCard: boolean;
  /** Allow photos to appear in Discover. Off by default: photos are private. */
  photosInDiscover: boolean;
  notifications: { dailyReminder: boolean; resultsReady: boolean; friendActivity: boolean };
}

/** What the player's Ollie is wearing. Every value is a cosmetic item id. */
export interface OllieLook {
  skin: string;
  pattern: string;
  hat: string;
  glasses: string;
  backpack: string;
  accessory: string;
  outfit: string;
  expression: string;
  scene: string;
}

export interface Profile {
  username: string;
  country: string | null;
  university: string | null;
  hue: number;
  createdAt: number;
  settings: Settings;
  ollie: OllieLook;
}

export interface Answer {
  promptId: string;
  status: "submitted" | "skipped";
  analysis?: AnalysisResult;
  /** Key of the compressed photo in on-device storage. */
  photoId?: string;
  /** 64-bit difference hash as hex, for duplicate detection. */
  dhash?: string;
  submittedAt: number;
}

export interface PromptResult {
  promptId: string;
  category: string;
  categoryCount: number;
  totalValid: number;
  score: AnswerScore;
}

export interface HuntResult {
  /** Main prompt score (0–100). This is what daily leaderboards rank. */
  main: number;
  /** Main + bonus prompts. Shown as the extended hunt total. */
  total: number;
  prompts: PromptResult[];
  rank: number;
  players: number;
  percentile: number;
  computedAt: number;
}

export interface HuntRecord {
  huntId: string;
  /** promptIds[0] is the main prompt, the rest are bonus prompts. */
  promptIds: string[];
  answers: Record<string, Answer>;
  startedAt: number;
  /** Set when the main prompt is answered (or skipped). */
  completedAt?: number;
  result?: HuntResult;
  /** Results reveal animation has been watched. */
  revealed?: boolean;
}

/** A photographed real-world find. Every accepted photo becomes one. */
export interface Discovery {
  id: string;
  at: number;
  source: "hunt" | "explore";
  huntId?: string;
  promptId?: string;
  questId?: string;
  photoId?: string;
  dhash?: string;
  subject: string;
  category: string;
  categoryKey: string;
  tags: string[];
}

/** Ledger entry. `id` is unique, so awarding the same event twice does nothing. */
export interface XpEvent {
  id: string;
  amount: number;
  reason: string;
  at: number;
}

export interface QuestState {
  startedAt: number;
  claimedAt?: number;
}

export interface LikesAndReports {
  likes: string[];
  reports: string[];
}

export interface GameState {
  version: 2;
  profile: Profile | null;
  hunts: Record<string, HuntRecord>;
  discoveries: Discovery[];
  xp: XpEvent[];
  quests: Record<string, QuestState>;
  /** Cosmetic ids the player has already seen as "new". */
  seenItems: string[];
  discover: LikesAndReports;
  /** DEMO tooling: shift the clock forward to try later hunts. */
  demoDayOffset: number;
}

export const DEFAULT_SETTINGS: Settings = {
  sharePhotosInCard: false,
  photosInDiscover: false,
  notifications: { dailyReminder: false, resultsReady: false, friendActivity: false },
};

export const DEFAULT_LOOK: OllieLook = {
  skin: "skin-original",
  pattern: "pattern-stripes",
  hat: "hat-cap",
  glasses: "none",
  backpack: "none",
  accessory: "none",
  outfit: "none",
  expression: "expr-happy",
  scene: "scene-meadow",
};

export const EMPTY_STATE: GameState = {
  version: 2,
  profile: null,
  hunts: {},
  discoveries: [],
  xp: [],
  quests: {},
  seenItems: [],
  discover: { likes: [], reports: [] },
  demoDayOffset: 0,
};
