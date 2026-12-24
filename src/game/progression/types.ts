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
}

export interface LevelResult {
  levelId: string;
  score: number;
  crystals: number;
}

export const PROGRESS_STORAGE_KEY = "crystal-quest-progress";
