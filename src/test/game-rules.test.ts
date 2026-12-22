import { describe, expect, it } from "vitest";
import { PHYSICS, TILE } from "@/game/config";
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

describe("Floresta Encantada", () => {
  it("has three patrolling enemies and a portal at the end", () => {
    expect(enchantedForest.enemies).toHaveLength(3);
    const lastGround = enchantedForest.ground.at(-1);
    expect(lastGround).toBeDefined();
    expect(enchantedForest.portal.x).toBeGreaterThan(lastGround?.x ?? Infinity);
    expect(enchantedForest.portal.x).toBeLessThan(enchantedForest.widthTiles);
  });

  it("only has holes the hero can jump across", () => {
    const airTime = (2 * Math.abs(PHYSICS.jumpVelocity)) / PHYSICS.gravity;
    const reachTiles = (airTime * PHYSICS.playerSpeed) / TILE;
    const ground = enchantedForest.ground;
    for (let i = 1; i < ground.length; i++) {
      const previous = ground[i - 1];
      const current = ground[i];
      if (!previous || !current) continue;
      const gap = current.x - (previous.x + previous.w);
      expect(gap).toBeGreaterThan(0);
      expect(gap).toBeLessThan(reachTiles);
    }
  });
});
