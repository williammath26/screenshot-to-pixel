import { describe, expect, it } from "vitest";
import { ProgressManager } from "./ProgressManager";
import { SaveSystem, type KeyValueStorage } from "./SaveSystem";
import { PROGRESS_STORAGE_KEY } from "./types";
import { WORLDS } from "./worlds";
import { LEVELS } from "../levels";

class MemoryStorage implements KeyValueStorage {
  private values = new Map<string, string>();
  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
  removeItem(key: string): void {
    this.values.delete(key);
  }
}
function createManager(storage = new MemoryStorage()) {
  return { manager: new ProgressManager(new SaveSystem(storage)), storage };
}

describe("ProgressManager", () => {
  it("registers the two new stages and keeps the planned future levels", () => {
    expect(LEVELS["enchanted-forest"]?.name).toBe("Brumavila");
    expect(LEVELS["crystal-cave"]?.name).toBe("Caverna dos Cristais");
    expect(LEVELS["crystal-cave"]?.enemies).toHaveLength(5);
    expect(WORLDS[0]!.levelIds.slice(0, 2)).toEqual(["enchanted-forest", "crystal-cave"]);
  });
  it("includes five cave enemies, bats, spikes and moving platforms", () => {
    const cave = LEVELS["crystal-cave"]!;
    expect(cave.widthTiles).toBeGreaterThan(LEVELS["enchanted-forest"]!.widthTiles);
    expect(cave.enemies).toHaveLength(5);
    expect(cave.enemies.filter((enemy) => enemy.kind === "bat")).toHaveLength(2);
    expect(cave.spikes?.length).toBeGreaterThan(0);
    expect(cave.movingPlatforms?.length).toBeGreaterThan(0);
  });

  it("defines Brumavila as a safe village hub with varied treasure chests", () => {
    const village = LEVELS["enchanted-forest"]!;
    expect(village.theme).toBe("village");
    expect(village.enemies).toHaveLength(0);
    expect(village.chests?.map((chest) => chest.reward)).toEqual([
      "crystals", "sword", "empty", "shield", "points", "crystals",
    ]);
  });

  it("persists opened chests and shield ownership without duplicating rewards", () => {
    const { manager, storage } = createManager();
    manager.openChest("brumavila-chest-blacksmith");
    manager.grantShield();
    manager.openChest("brumavila-chest-blacksmith");
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.getProgress().openedChests).toEqual(["brumavila-chest-blacksmith"]);
    expect(restored.getProgress().player.hasShield).toBe(true);
  });

  it("unlocks only the first level on a new save", () => {
    const { manager } = createManager();
    expect(manager.getProgress().unlockedLevels).toEqual(["enchanted-forest"]);
  });
  it("unlocks and persists the double-jump upgrade after the first stage", () => {
    const { manager, storage } = createManager();
    expect(manager.hasUpgrade("double-jump")).toBe(false);
    manager.completeLevel({ levelId: "enchanted-forest", score: 120, crystals: 8 });
    expect(manager.hasUpgrade("double-jump")).toBe(true);
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.hasUpgrade("double-jump")).toBe(true);
  });
  it("unlocks the cave only after completing the forest", () => {
    const { manager } = createManager();
    expect(manager.isLevelUnlocked("crystal-cave")).toBe(false);
    manager.completeLevel({ levelId: "enchanted-forest", score: 120, crystals: 8 });
    expect(manager.isLevelUnlocked("crystal-cave")).toBe(true);
  });
  it("unlocks the next planned stage after completing the cave", () => {
    const { manager } = createManager();
    manager.completeLevel({ levelId: "enchanted-forest", score: 120, crystals: 8 });
    manager.completeLevel({ levelId: "crystal-cave", score: 300, crystals: 20 });
    expect(manager.isLevelUnlocked("forest-canopy")).toBe(true);
  });
  it("keeps the best score and crystal record", () => {
    const { manager } = createManager();
    manager.completeLevel({ levelId: "enchanted-forest", score: 500, crystals: 12 });
    const progress = manager.completeLevel({
      levelId: "enchanted-forest",
      score: 100,
      crystals: 2,
    });
    expect(progress.bestScores["enchanted-forest"]).toBe(500);
    expect(progress.crystalsByLevel["enchanted-forest"]).toBe(12);
  });
  it("persists progress and restores it in a new manager", () => {
    const { manager, storage } = createManager();
    manager.completeLevel({ levelId: "enchanted-forest", score: 250, crystals: 9 });
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.isLevelUnlocked("crystal-cave")).toBe(true);
    expect(restored.getProgress().bestScores["enchanted-forest"]).toBe(250);
  });
  it("persists cave completion, score and crystal record after a reload", () => {
    const { manager, storage } = createManager();
    manager.completeLevel({ levelId: "enchanted-forest", score: 180, crystals: 10 });
    manager.completeLevel({ levelId: "crystal-cave", score: 420, crystals: 21 });
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.getProgress().completedLevels).toContain("crystal-cave");
    expect(restored.isLevelUnlocked("forest-canopy")).toBe(true);
    expect(restored.getProgress().bestScores["crystal-cave"]).toBe(420);
    expect(restored.getProgress().crystalsByLevel["crystal-cave"]).toBe(21);
  });

  it("clears saved progress and returns to the first stage", () => {
    const { manager } = createManager();
    manager.completeLevel({ levelId: "enchanted-forest", score: 300, crystals: 15 });
    const reset = manager.reset();
    expect(reset.unlockedLevels).toEqual(["enchanted-forest"]);
    expect(reset.completedLevels).toEqual([]);
    expect(reset.bestScores).toEqual({});
    expect(reset.crystalsByLevel).toEqual({});
  });

  it("recovers from invalid JSON by starting a fresh save", () => {
    const storage = new MemoryStorage();
    storage.setItem(PROGRESS_STORAGE_KEY, "{invalid");
    const manager = new ProgressManager(new SaveSystem(storage));
    expect(manager.isLevelUnlocked("enchanted-forest")).toBe(true);
    expect(manager.getProgress().version).toBe(2);
  });

  it("awards three unspent attribute points on level-up without auto-changing attributes", () => {
    const { manager } = createManager();
    const updated = manager.awardExperience(100);
    expect(updated.player.level).toBe(2);
    expect(updated.player.experience).toBe(0);
    expect(updated.player.maxHealth).toBe(110);
    expect(updated.player.health).toBe(110);
    expect(updated.player.attributes).toEqual({ strength: 10, defense: 5, agility: 5, magic: 5 });
    expect(updated.player.unspentAttributePoints).toBe(3);
  });

  it("keeps remaining experience and supports multiple level-ups in one reward", () => {
    const { manager } = createManager();
    const updated = manager.awardExperience(350);
    expect(updated.player.level).toBe(3);
    expect(updated.player.experience).toBe(50);
  });

  it("awards three points for each level when one reward grants multiple levels", () => {
    const { manager } = createManager();
    const updated = manager.awardExperience(350);
    expect(updated.player.attributes).toEqual({ strength: 10, defense: 5, agility: 5, magic: 5 });
    expect(updated.player.unspentAttributePoints).toBe(6);
  });

  it("allocates attribute points, persists the choice and blocks spending without points", () => {
    const { manager, storage } = createManager();
    manager.awardExperience(100);
    const allocated = manager.allocateAttributePoint("strength");
    expect(allocated.player.attributes.strength).toBe(11);
    expect(allocated.player.unspentAttributePoints).toBe(2);
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.getProgress().player.attributes.strength).toBe(11);
    expect(restored.getProgress().player.unspentAttributePoints).toBe(2);
    restored.allocateAttributePoint("defense");
    restored.allocateAttributePoint("agility");
    restored.allocateAttributePoint("magic");
    const exhausted = restored.allocateAttributePoint("strength");
    expect(exhausted.player.unspentAttributePoints).toBe(0);
    expect(exhausted.player.attributes.strength).toBe(11);
  });

  it("recovers unspent points for levels earned before the attribute-point migration", () => {
    const { manager, storage } = createManager();
    const oldSave = manager.getProgress();
    const legacyV2 = {
      ...oldSave,
      player: {
        ...oldSave.player,
        level: 3,
        unspentAttributePoints: 0,
        attributePointsMigrationVersion: undefined,
        attributes: { strength: 14, defense: 7, agility: 7, magic: 7 },
      },
    };
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(legacyV2));
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.getProgress().player.unspentAttributePoints).toBe(6);
    expect(restored.getProgress().player.attributes).toEqual({
      strength: 14, defense: 7, agility: 7, magic: 7,
    });
    const reloaded = new ProgressManager(new SaveSystem(storage));
    expect(reloaded.getProgress().player.unspentAttributePoints).toBe(6);
  });

  it("recovers points for levels earned after the new system when the save was already normalized", () => {
    const { manager, storage } = createManager();
    const oldSave = manager.getProgress();
    const legacyV2 = {
      ...oldSave,
      player: {
        ...oldSave.player,
        level: 2,
        unspentAttributePoints: 0,
        attributePointsMigrationVersion: undefined,
      },
    };
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(legacyV2));
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.getProgress().player.unspentAttributePoints).toBe(3);
  });

  it("does not recreate points already spent on attributes", () => {
    const { manager, storage } = createManager();
    const oldSave = manager.getProgress();
    const legacyV2 = {
      ...oldSave,
      player: {
        ...oldSave.player,
        level: 2,
        unspentAttributePoints: 0,
        attributePointsMigrationVersion: undefined,
        attributes: { strength: 11, defense: 5, agility: 5, magic: 5 },
      },
    };
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(legacyV2));
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.getProgress().player.unspentAttributePoints).toBe(0);
  });

  it("persists potion inventory and enforces the five-potion limit", () => {
    const { manager, storage } = createManager();
    manager.setHealthPotions(4);
    manager.addHealthPotions(8);
    expect(manager.getProgress().player.inventory.healthPotion).toBe(5);
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.getProgress().player.inventory.healthPotion).toBe(5);
    restored.setHealthPotions(-4);
    expect(restored.getProgress().player.inventory.healthPotion).toBe(0);
  });

  it("adds the default potion inventory to existing version 2 saves", () => {
    const { manager, storage } = createManager();
    const oldSave = manager.getProgress();
    const legacyV2 = {
      ...oldSave,
      player: {
        ...oldSave.player,
        inventory: undefined,
      },
    };
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(legacyV2));
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.getProgress().player.inventory.healthPotion).toBe(2);
    expect(JSON.parse(storage.getItem(PROGRESS_STORAGE_KEY)!).player.inventory.healthPotion).toBe(2);
  });

  it("persists health and clamps it to the player's maximum", () => {
    const { manager, storage } = createManager();
    manager.setHealth(72);
    expect(manager.getProgress().player.health).toBe(72);
    manager.setHealth(999);
    expect(manager.getProgress().player.health).toBe(100);
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.getProgress().player.health).toBe(100);
  });

  it("saves and restores an activated checkpoint", () => {
    const { manager, storage } = createManager();
    manager.completeLevel({ levelId: "enchanted-forest", score: 10, crystals: 1 });
    const updated = manager.setCheckpoint("crystal-cave", "altar-1");
    expect(updated.checkpoint).toEqual({ levelId: "crystal-cave", checkpointId: "altar-1" });
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.getProgress().checkpoint).toEqual({
      levelId: "crystal-cave",
      checkpointId: "altar-1",
    });
  });

  it("persists experience and equipped weapons between sessions", () => {
    const { manager, storage } = createManager();
    manager.awardExperience(65);
    manager.setEquippedWeapon("sword");
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.getProgress().player.experience).toBe(65);
    expect(restored.getProgress().player.equippedWeapon).toBe("sword");
  });

  it("migrates legacy version 1 saves without losing campaign progress", () => {
    const storage = new MemoryStorage();
    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        unlockedWorlds: ["enchanted-forest"],
        unlockedLevels: ["enchanted-forest", "crystal-cave"],
        completedLevels: ["enchanted-forest"],
        bestScores: { "enchanted-forest": 420 },
        crystalsByLevel: { "enchanted-forest": 8 },
        upgrades: ["double-jump"],
      }),
    );
    const restored = new ProgressManager(new SaveSystem(storage));
    expect(restored.getProgress().version).toBe(2);
    expect(restored.isLevelUnlocked("crystal-cave")).toBe(true);
    expect(restored.getProgress().bestScores["enchanted-forest"]).toBe(420);
    expect(restored.hasUpgrade("double-jump")).toBe(true);
    expect(restored.getProgress().player.level).toBe(1);
    expect(JSON.parse(storage.getItem(PROGRESS_STORAGE_KEY)!).version).toBe(2);
  });

  it("does not unlock an unregistered level", () => {
    const { manager } = createManager();
    const progress = manager.completeLevel({ levelId: "missing-level", score: 999, crystals: 99 });
    expect(progress.completedLevels).toHaveLength(0);
  });
});
