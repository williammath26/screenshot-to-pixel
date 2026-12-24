import { findWorldForLevel, getNextLevelId, WORLDS } from "./worlds";
import { createInitialProgress, SaveSystem } from "./SaveSystem";
import type { GameProgress, LevelResult } from "./types";

export const DOUBLE_JUMP_UPGRADE = "double-jump";

export class ProgressManager {
  private progress: GameProgress;

  constructor(private readonly saveSystem: SaveSystem) {
    const firstWorld = WORLDS[0]!;
    const firstLevelId = firstWorld.levelIds[0]!;
    this.progress = saveSystem.load() ?? createInitialProgress(firstLevelId, firstWorld.id);
    this.progress.upgrades ??= [];
    this.normalize();
    this.persist();
  }

  getProgress(): GameProgress {
    return structuredClone(this.progress);
  }

  hasUpgrade(upgrade: string): boolean {
    return (this.progress.upgrades ?? []).includes(upgrade);
  }

  isWorldUnlocked(worldId: string): boolean {
    return this.progress.unlockedWorlds.includes(worldId);
  }

  isLevelUnlocked(levelId: string): boolean {
    return this.progress.unlockedLevels.includes(levelId);
  }

  completeLevel(result: LevelResult): GameProgress {
    const world = findWorldForLevel(result.levelId);
    if (!world || !this.isLevelUnlocked(result.levelId)) return this.getProgress();

    if (!this.progress.completedLevels.includes(result.levelId)) {
      this.progress.completedLevels.push(result.levelId);
    }

    this.progress.bestScores[result.levelId] = Math.max(
      this.progress.bestScores[result.levelId] ?? 0,
      Math.max(0, Math.floor(result.score)),
    );
    this.progress.crystalsByLevel[result.levelId] = Math.max(
      this.progress.crystalsByLevel[result.levelId] ?? 0,
      Math.max(0, Math.floor(result.crystals)),
    );

    // Completing the very first stage permanently unlocks the double jump.
    if (result.levelId === WORLDS[0]!.levelIds[0] && !this.hasUpgrade(DOUBLE_JUMP_UPGRADE)) {
      this.progress.upgrades ??= [];
      this.progress.upgrades.push(DOUBLE_JUMP_UPGRADE);
    }

    const nextLevelId = getNextLevelId(result.levelId);
    if (nextLevelId && !this.progress.unlockedLevels.includes(nextLevelId)) {
      this.progress.unlockedLevels.push(nextLevelId);
      const nextWorld = findWorldForLevel(nextLevelId);
      if (nextWorld && !this.progress.unlockedWorlds.includes(nextWorld.id)) {
        this.progress.unlockedWorlds.push(nextWorld.id);
      }
    }

    this.persist();
    return this.getProgress();
  }

  reset(): GameProgress {
    const firstWorld = WORLDS[0]!;
    this.progress = createInitialProgress(firstWorld.levelIds[0]!, firstWorld.id);
    this.persist();
    return this.getProgress();
  }

  private normalize(): void {
    const validLevelIds = new Set(WORLDS.flatMap((world) => world.levelIds));
    this.progress.unlockedLevels = this.progress.unlockedLevels.filter((id) =>
      validLevelIds.has(id),
    );
    this.progress.completedLevels = this.progress.completedLevels.filter((id) =>
      validLevelIds.has(id),
    );
    this.progress.unlockedWorlds = this.progress.unlockedWorlds.filter((id) =>
      WORLDS.some((world) => world.id === id),
    );
    const firstWorld = WORLDS[0]!;
    const firstLevelId = firstWorld.levelIds[0]!;
    if (!this.progress.unlockedLevels.includes(firstLevelId))
      this.progress.unlockedLevels.unshift(firstLevelId);
    if (!this.progress.unlockedWorlds.includes(firstWorld.id))
      this.progress.unlockedWorlds.unshift(firstWorld.id);
    this.progress.upgrades = [...new Set(this.progress.upgrades ?? [])];
  }

  private persist(): void {
    this.saveSystem.save(this.progress);
  }
}
