export interface WorldDefinition {
  id: string;
  name: string;
  description: string;
  levelIds: string[];
}

export type EquippedWeapon = "sword" | "bow" | null;

export interface PlayerAttributes {
  strength: number;
  defense: number;
  agility: number;
  magic: number;
}

export interface PlayerProgress {
  level: number;
  /** Attribute points waiting to be assigned by the player. */
  unspentAttributePoints: number;
  /** One-time migration marker for attribute-point progression. */
  attributePointsMigrationVersion: 1;
  /** Experience earned toward the next level. */
  experience: number;
  health: number;
  maxHealth: number;
  attributes: PlayerAttributes;
  equippedWeapon: EquippedWeapon;
  hasShield: boolean;
  inventory: { healthPotion: number };
}

export interface CheckpointProgress {
  levelId: string;
  checkpointId: string;
}

export interface GameProgress {
  version: 2;
  unlockedWorlds: string[];
  unlockedLevels: string[];
  completedLevels: string[];
  bestScores: Record<string, number>;
  crystalsByLevel: Record<string, number>;
  upgrades: string[];
  openedChests: string[];
  player: PlayerProgress;
  checkpoint: CheckpointProgress;
}

export interface LegacyGameProgress {
  version: 1;
  unlockedWorlds: string[];
  unlockedLevels: string[];
  completedLevels: string[];
  bestScores: Record<string, number>;
  crystalsByLevel: Record<string, number>;
  upgrades?: string[];
}

export interface LevelResult {
  levelId: string;
  score: number;
  crystals: number;
}

export const PROGRESS_STORAGE_KEY = "crystal-quest-progress";
