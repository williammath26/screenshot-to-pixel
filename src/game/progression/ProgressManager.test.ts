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
  it("registers three worlds and fifteen playable level definitions", () => {
    expect(WORLDS).toHaveLength(3);
    expect(Object.keys(LEVELS)).toHaveLength(15);
    for (const world of WORLDS) {
      expect(world.levelIds).toHaveLength(5);
      for (const id of world.levelIds) expect(LEVELS[id]).toBeDefined();
    }
  });

  it("assigns a visual theme to each world", () => {
    expect(LEVELS["enchanted-forest"]!.theme).toBe("forest");
    expect(LEVELS["crystal-caves-1"]!.theme).toBe("caves");
    expect(LEVELS["frozen-mountains-1"]!.theme).toBe("ice");
  });
  it("unlocks only the first level on a new save", () => {
    const { manager } = createManager();
    const progress = manager.getProgress();
    expect(progress.unlockedLevels).toEqual(["enchanted-forest"]);
    expect(progress.unlockedWorlds).toEqual(["enchanted-forest"]);
  });

  it("unlocks the next level after completing the current one", () => {
    const { manager } = createManager();
    const progress = manager.completeLevel({
      levelId: "enchanted-forest",
      score: 120,
      crystals: 8,
    });
    expect(progress.completedLevels).toContain("enchanted-forest");
    expect(progress.unlockedLevels).toContain("forest-canopy");
  });

  it("unlocks the next world after the last level in a world", () => {
    const { manager } = createManager();
    const ids = [
      "enchanted-forest",
      "forest-canopy",
      "mossy-ruins",
      "moonlit-grove",
      "ancient-tree",
    ];
    ids.forEach((levelId) => manager.completeLevel({ levelId, score: 10, crystals: 1 }));
    expect(manager.isWorldUnlocked("crystal-caves")).toBe(true);
    expect(manager.isLevelUnlocked("crystal-caves-1")).toBe(true);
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
    expect(restored.isLevelUnlocked("forest-canopy")).toBe(true);
    expect(restored.getProgress().bestScores["enchanted-forest"]).toBe(250);
  });

  it("recovers from invalid JSON by starting a fresh save", () => {
    const storage = new MemoryStorage();
    storage.setItem(PROGRESS_STORAGE_KEY, "{invalid");
    const manager = new ProgressManager(new SaveSystem(storage));
    expect(manager.isLevelUnlocked("enchanted-forest")).toBe(true);
    expect(manager.getProgress().version).toBe(1);
  });

  it("does not unlock a level that is not registered in the world catalog", () => {
    const { manager } = createManager();
    const progress = manager.completeLevel({ levelId: "missing-level", score: 999, crystals: 99 });
    expect(progress.completedLevels).toHaveLength(0);
  });
});
