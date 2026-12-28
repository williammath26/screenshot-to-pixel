import {
  PROGRESS_STORAGE_KEY,
  type GameProgress,
  type LegacyGameProgress,
  type PlayerProgress,
} from "./types";

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createInitialPlayerProgress(): PlayerProgress {
  return {
    level: 1,
    unspentAttributePoints: 0,
    attributePointsMigrationVersion: 1,
    experience: 0,
    health: 100,
    maxHealth: 100,
    attributes: { strength: 10, defense: 5, agility: 5, magic: 5 },
    equippedWeapon: null,
    hasShield: false,
    inventory: { healthPotion: 2 },
  };
}

export function createInitialProgress(firstLevelId: string, firstWorldId: string): GameProgress {
  return {
    version: 2,
    unlockedWorlds: [firstWorldId],
    unlockedLevels: [firstLevelId],
    completedLevels: [],
    bestScores: {},
    crystalsByLevel: {},
    upgrades: [],
    openedChests: [],
    player: createInitialPlayerProgress(),
    checkpoint: { levelId: firstLevelId, checkpointId: "start" },
  };
}

function isRecordOfNumbers(value: unknown): value is Record<string, number> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(
      (item) => typeof item === "number" && Number.isFinite(item) && item >= 0,
    )
  );
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isLegacyProgress(value: unknown): value is LegacyGameProgress {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate["version"] === 1 &&
    isStringArray(candidate["unlockedWorlds"]) &&
    isStringArray(candidate["unlockedLevels"]) &&
    isStringArray(candidate["completedLevels"]) &&
    isRecordOfNumbers(candidate["bestScores"]) &&
    isRecordOfNumbers(candidate["crystalsByLevel"]) &&
    (candidate["upgrades"] === undefined || isStringArray(candidate["upgrades"]))
  );
}

function isPlayerProgress(value: unknown): value is PlayerProgress {
  if (typeof value !== "object" || value === null) return false;
  const player = value as Record<string, unknown>;
  const attributes = player["attributes"];
  if (typeof attributes !== "object" || attributes === null) return false;
  const stats = attributes as Record<string, unknown>;
  return (
    Number.isInteger(player["level"]) &&
    (player["level"] as number) >= 1 &&
    (player["unspentAttributePoints"] === undefined ||
      (Number.isInteger(player["unspentAttributePoints"]) && (player["unspentAttributePoints"] as number) >= 0)) &&
    (player["attributePointsMigrationVersion"] === undefined || player["attributePointsMigrationVersion"] === 1) &&
    typeof player["experience"] === "number" &&
    Number.isFinite(player["experience"]) &&
    (player["experience"] as number) >= 0 &&
    typeof player["health"] === "number" &&
    typeof player["maxHealth"] === "number" &&
    (player["maxHealth"] as number) > 0 &&
    (player["health"] as number) >= 0 &&
    (player["health"] as number) <= (player["maxHealth"] as number) &&
    ["strength", "defense", "agility", "magic"].every(
      (key) => typeof stats[key] === "number" && Number.isFinite(stats[key]) && (stats[key] as number) >= 0,
    ) &&
    (player["equippedWeapon"] === null ||
      player["equippedWeapon"] === "sword" ||
      player["equippedWeapon"] === "bow") &&
    (player["hasShield"] === undefined || typeof player["hasShield"] === "boolean") &&
    (player["inventory"] === undefined ||
      (typeof player["inventory"] === "object" && player["inventory"] !== null &&
        Number.isInteger((player["inventory"] as Record<string, unknown>)["healthPotion"]) &&
        ((player["inventory"] as Record<string, number>)["healthPotion"]! >= 0) &&
        ((player["inventory"] as Record<string, number>)["healthPotion"]! <= 5)))
  );
}

export function isGameProgress(value: unknown): value is GameProgress {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  const checkpoint = candidate["checkpoint"];
  return (
    candidate["version"] === 2 &&
    isStringArray(candidate["unlockedWorlds"]) &&
    isStringArray(candidate["unlockedLevels"]) &&
    isStringArray(candidate["completedLevels"]) &&
    isRecordOfNumbers(candidate["bestScores"]) &&
    isRecordOfNumbers(candidate["crystalsByLevel"]) &&
    isStringArray(candidate["upgrades"]) &&
    (candidate["openedChests"] === undefined || isStringArray(candidate["openedChests"])) &&
    isPlayerProgress(candidate["player"]) &&
    typeof checkpoint === "object" &&
    checkpoint !== null &&
    typeof (checkpoint as Record<string, unknown>)["levelId"] === "string" &&
    typeof (checkpoint as Record<string, unknown>)["checkpointId"] === "string"
  );
}

function migrateLegacyProgress(progress: LegacyGameProgress): GameProgress {
  const firstLevelId = progress.unlockedLevels[0] ?? "enchanted-forest";
  return {
    ...progress,
    version: 2,
    upgrades: [...(progress.upgrades ?? [])],
    openedChests: [],
    player: createInitialPlayerProgress(),
    checkpoint: { levelId: firstLevelId, checkpointId: "start" },
  };
}

export class SaveSystem {
  constructor(
    private readonly storage: KeyValueStorage,
    private readonly key = PROGRESS_STORAGE_KEY,
  ) {}

  load(): GameProgress | null {
    try {
      const raw = this.storage.getItem(this.key);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      if (isGameProgress(parsed)) {
        const player = parsed.player;
        const levelUps = Math.max(0, player.level - 1);
        const baseAttributes = { strength: 10, defense: 5, agility: 5, magic: 5 };
        const previousAutomaticAttributes = {
          strength: 10 + levelUps * 2,
          defense: 5 + levelUps,
          agility: 5 + levelUps,
          magic: 5 + levelUps,
        };
        const matchesAttributes = (expected: typeof baseAttributes) =>
          player.attributes.strength === expected.strength &&
          player.attributes.defense === expected.defense &&
          player.attributes.agility === expected.agility &&
          player.attributes.magic === expected.magic;
        const isUnspentPointsMigrationPending =
          player.attributePointsMigrationVersion === undefined;
        const canRecoverPreviousLevelPoints =
          isUnspentPointsMigrationPending &&
          (player.unspentAttributePoints ?? 0) === 0 &&
          levelUps > 0 &&
          (matchesAttributes(baseAttributes) || matchesAttributes(previousAutomaticAttributes));
        const normalized = {
          ...parsed,
          openedChests: parsed.openedChests ?? [],
          player: {
            ...player,
            unspentAttributePoints: canRecoverPreviousLevelPoints
              ? levelUps * 3
              : (player.unspentAttributePoints ?? 0),
            attributePointsMigrationVersion: 1 as const,
            hasShield: player.hasShield ?? false,
            inventory: player.inventory ?? { healthPotion: 2 },
          },
        };
        this.save(normalized);
        return normalized;
      }
      if (isLegacyProgress(parsed)) {
        const migrated = migrateLegacyProgress(parsed);
        this.save(migrated);
        return migrated;
      }
      return null;
    } catch {
      return null;
    }
  }

  save(progress: GameProgress): void {
    this.storage.setItem(this.key, JSON.stringify(progress));
  }

  clear(): void {
    this.storage.removeItem(this.key);
  }
}
