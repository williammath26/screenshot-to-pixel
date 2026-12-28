import { describe, expect, it } from "vitest";
import { enchantedForest } from "@/game/levels/enchantedForest";
import { LivesSystem } from "@/game/systems/LivesSystem";
import { ScoreSystem } from "@/game/systems/ScoreSystem";

describe("Crystal Quest rules", () => {
  it("adds 10 points and one crystal for each crystal collected", () => {
    const score = new ScoreSystem(5);
    score.collectCrystal();
    score.collectCrystal();
    score.collectCrystal();
    expect(score.crystals).toBe(3);
    expect(score.score).toBe(30);
  });

  it("adds crystal bundles and point rewards from chests", () => {
    const score = new ScoreSystem(5);
    score.collectCrystals(3);
    score.addPoints(150);
    expect(score.crystals).toBe(3);
    expect(score.totalCrystals).toBe(8);
    expect(score.score).toBe(180);
  });

  it("starts with 3 lives and is game over after losing all of them", () => {
    const lives = new LivesSystem();
    expect(lives.lives).toBe(3);
    lives.lose();
    lives.lose();
    expect(lives.isDead).toBe(false);
    lives.lose();
    expect(lives.lives).toBe(0);
    expect(lives.isDead).toBe(true);
    lives.lose();
    expect(lives.lives).toBe(0);
  });
});

describe("Brumavila", () => {
  it("is a safe first hub with varied treasure chests and a portal at the end", () => {
    expect(enchantedForest.name).toBe("Brumavila");
    expect(enchantedForest.theme).toBe("village");
    expect(enchantedForest.enemies).toHaveLength(0);
    expect(enchantedForest.chests).toHaveLength(6);
    const lastGround = enchantedForest.ground.at(-1);
    expect(lastGround).toBeDefined();
    expect(enchantedForest.portal.x).toBeGreaterThan(lastGround?.x ?? Infinity);
    expect(enchantedForest.portal.x).toBeLessThan(enchantedForest.widthTiles);
  });

  it("provides one continuous, safe ground path through the village", () => {
    expect(enchantedForest.ground).toHaveLength(1);
    expect(enchantedForest.ground[0]).toEqual({ x: 0, w: enchantedForest.widthTiles });
  });
});
