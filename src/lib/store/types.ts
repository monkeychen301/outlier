import type { AnalysisResult } from "../ai/types";
import type { AnswerScore } from "../scoring/rarity";

export interface Settings {
  /** Include photos (not just tiles) in shared results cards. Off by default. */
  sharePhotosInCard: boolean;
  /** Allow photos to appear in Discover. Off by default: photos are private. */
  photosInDiscover: boolean;
  notifications: { dailyReminder: boolean; resultsReady: boolean; friendActivity: boolean };
}

export interface Profile {
  username: string;
  country: string | null;
  university: string | null;
  hue: number;
  createdAt: number;
  settings: Settings;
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
  total: number;
  prompts: PromptResult[];
  rank: number;
  players: number;
  percentile: number;
  computedAt: number;
}

export interface HuntRecord {
  huntId: string;
  promptIds: string[];
  answers: Record<string, Answer>;
  index: number;
  startedAt: number;
  completedAt?: number;
  result?: HuntResult;
  /** Results reveal animation has been watched. */
  revealed?: boolean;
}

export interface LikesAndReports {
  likes: string[];
  reports: string[];
}

export interface GameState {
  version: 1;
  profile: Profile | null;
  hunts: Record<string, HuntRecord>;
  discover: LikesAndReports;
  /** DEMO tooling: shift the clock forward to try later hunts. */
  demoDayOffset: number;
}

export const DEFAULT_SETTINGS: Settings = {
  sharePhotosInCard: false,
  photosInDiscover: false,
  notifications: { dailyReminder: false, resultsReady: false, friendActivity: false },
};

export const EMPTY_STATE: GameState = {
  version: 1,
  profile: null,
  hunts: {},
  discover: { likes: [], reports: [] },
  demoDayOffset: 0,
};
