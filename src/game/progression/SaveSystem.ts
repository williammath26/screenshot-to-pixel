import { PROGRESS_STORAGE_KEY, type GameProgress } from "./types";

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createInitialProgress(firstLevelId: string, firstWorldId: string): GameProgress {
  return {
    version: 1,
    unlockedWorlds: [firstWorldId],
    unlockedLevels: [firstLevelId],
    completedLevels: [],
    bestScores: {},
    crystalsByLevel: {},
    upgrades: [],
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

export function isGameProgress(value: unknown): value is GameProgress {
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
      if (!isGameProgress(parsed)) return null;
      // Old v1 saves remain valid; missing upgrade data is initialized safely.
      return { ...parsed, upgrades: parsed.upgrades ?? [] };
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
