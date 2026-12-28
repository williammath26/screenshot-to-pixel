import { findWorldForLevel, getNextLevelId, WORLDS } from "./worlds";
import { createInitialProgress, SaveSystem } from "./SaveSystem";
import type { EquippedWeapon, GameProgress, LevelResult, PlayerAttributes } from "./types";

export const DOUBLE_JUMP_UPGRADE = "double-jump";
export const ATTRIBUTE_POINTS_PER_LEVEL = 3;

export function experienceRequiredForLevel(level: number): number {
  return Math.max(100, level * 100);
}

export class ProgressManager {
  private progress: GameProgress;

  constructor(private readonly saveSystem: SaveSystem) {
    const firstWorld = WORLDS[0]!;
    const firstLevelId = firstWorld.levelIds[0]!;
    this.progress = saveSystem.load() ?? createInitialProgress(firstLevelId, firstWorld.id);
    this.normalize();
    this.persist();
  }

  getProgress(): GameProgress {
    return structuredClone(this.progress);
  }

  hasUpgrade(upgrade: string): boolean {
    return this.progress.upgrades.includes(upgrade);
  }

  isWorldUnlocked(worldId: string): boolean {
    return this.progress.unlockedWorlds.includes(worldId);
  }

  isLevelUnlocked(levelId: string): boolean {
    return this.progress.unlockedLevels.includes(levelId);
  }

  awardExperience(amount: number): GameProgress {
    const reward = Math.max(0, Math.floor(amount));
    if (reward === 0) return this.getProgress();

    this.progress.player.experience += reward;
    while (
      this.progress.player.experience >=
      experienceRequiredForLevel(this.progress.player.level)
    ) {
      this.progress.player.experience -= experienceRequiredForLevel(this.progress.player.level);
      this.progress.player.level += 1;
      this.progress.player.maxHealth += 10;
      this.progress.player.health = this.progress.player.maxHealth;
      this.progress.player.unspentAttributePoints += ATTRIBUTE_POINTS_PER_LEVEL;
    }
    this.persist();
    return this.getProgress();
  }

  allocateAttributePoint(attribute: keyof PlayerAttributes): GameProgress {
    const allowedAttributes: (keyof PlayerAttributes)[] = ["strength", "defense", "agility", "magic"];
    if (!allowedAttributes.includes(attribute) || this.progress.player.unspentAttributePoints <= 0) {
      return this.getProgress();
    }
    this.progress.player.attributes[attribute] += 1;
    this.progress.player.unspentAttributePoints -= 1;
    this.persist();
    return this.getProgress();
  }

  setHealthPotions(amount: number): GameProgress {
    this.progress.player.inventory.healthPotion = Math.max(0, Math.min(5, Math.floor(amount)));
    this.persist();
    return this.getProgress();
  }

  addHealthPotions(amount: number): GameProgress {
    const current = this.progress.player.inventory.healthPotion;
    this.progress.player.inventory.healthPotion = Math.min(5, current + Math.max(0, Math.floor(amount)));
    this.persist();
    return this.getProgress();
  }

  setEquippedWeapon(weapon: EquippedWeapon): GameProgress {
    this.progress.player.equippedWeapon = weapon;
    this.persist();
    return this.getProgress();
  }

  openChest(chestId: string): GameProgress {\n    if (chestId.trim() && !this.progress.openedChests.includes(chestId)) {\n      this.progress.openedChests.push(chestId);\n      this.persist();\n    }\n    return this.getProgress();\n  }\n\n  grantShield(): GameProgress {\n    this.progress.player.hasShield = true;\n    this.persist();\n    return this.getProgress();\n  }\n\n  setHealth(health: number): GameProgress {
    const maxHealth = this.progress.player.maxHealth;
    this.progress.player.health = Math.max(0, Math.min(maxHealth, Math.floor(health)));
    this.persist();
    return this.getProgress();
  }

  setCheckpoint(levelId: string, checkpointId: string): GameProgress {
    if (this.isLevelUnlocked(levelId) && checkpointId.trim()) {
      this.progress.checkpoint = { levelId, checkpointId };
      this.persist();
    }
    return this.getProgress();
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

    if (result.levelId === WORLDS[0]!.levelIds[0] && !this.hasUpgrade(DOUBLE_JUMP_UPGRADE)) {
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
    this.progress.upgrades = [...new Set(this.progress.upgrades)];\n    this.progress.openedChests = [...new Set(this.progress.openedChests ?? [])];\n    this.progress.player.hasShield = this.progress.player.hasShield ?? false;
    if (!validLevelIds.has(this.progress.checkpoint.levelId)) {
      this.progress.checkpoint = { levelId: firstLevelId, checkpointId: "start" };
    }
    if (!this.isLevelUnlocked(this.progress.checkpoint.levelId)) {
      this.progress.checkpoint = { levelId: firstLevelId, checkpointId: "start" };
    }
  }

  private persist(): void {
    this.saveSystem.save(this.progress);
  }
}
