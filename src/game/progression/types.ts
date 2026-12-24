export interface WorldDefinition {
  id: string;
  name: string;
  description: string;
  levelIds: string[];
}

export interface GameProgress {
  version: 1;
  unlockedWorlds: string[];
  unlockedLevels: string[];
  completedLevels: string[];
  bestScores: Record<string, number>;
  crystalsByLevel: Record<string, number>;
  /** Optional for backwards compatibility with saves created before upgrades existed. */
  upgrades?: string[];
}

export interface LevelResult {
  levelId: string;
  score: number;
  crystals: number;
}

export const PROGRESS_STORAGE_KEY = "crystal-quest-progress";
