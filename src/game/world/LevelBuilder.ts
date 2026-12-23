import * as Phaser from "phaser";
import { TEX } from "../assets/textures";
import { GAME_HEIGHT, TILE } from "../config";
import type { LevelData } from "../levels/types";

/** Draws a level's terrain and returns the solid bodies the player collides with. */
export function buildTerrain(scene: Phaser.Scene, level: LevelData): Phaser.GameObjects.Zone[] {
  const solids: Phaser.GameObjects.Zone[] = [];
  const groundY = level.groundRow * TILE;\n  const tint = level.theme === "caves" ? 0x9b8bb5 : level.theme === "ice" ? 0xa8dff5 : 0xffffff;\n  const groundTint = level.theme === "caves" ? 0x9b8bb5 : level.theme === "ice" ? 0xb4eaff : 0xffffff;

  const solid = (x: number, y: number, w: number, h: number) => {
    const zone = scene.add.zone(x + w / 2, y + h / 2, w, h);
    scene.physics.add.existing(zone, true);
    solids.push(zone);
  };

  level.ground.forEach((segment, index) => {
    const x = segment.x * TILE;
    const w = segment.w * TILE;
    const depthBelow = GAME_HEIGHT - groundY;
    scene.add.tileSprite(x, groundY + TILE, w, depthBelow, TEX.dirt).setOrigin(0).setDepth(-10).setTint(tint);
    scene.add.tileSprite(x, groundY, w, TILE, TEX.grass).setOrigin(0).setDepth(-10).setTint(groundTint);
    // Extends below the screen so nothing can slip under the terrain.
    solid(x, groundY, w, GAME_HEIGHT - groundY + 64);

    // Small plants, placed by a fixed pattern so the level always looks the same.
    for (let tile = segment.x + 2; tile < segment.x + segment.w - 2; tile += 5) {
      const useBush = (tile + index) % 2 === 0;
      scene.add
        .image(tile * TILE + 8, groundY + 1, useBush ? TEX.bush : TEX.flower)
        .setOrigin(0.5, 1)
        .setDepth(-5);
    }
  });

  for (const p of level.platforms) {
    scene.add.tileSprite(p.x * TILE, p.y * TILE, p.w * TILE, TILE, TEX.platform).setOrigin(0).setDepth(-10).setTint(groundTint);
    solid(p.x * TILE, p.y * TILE, p.w * TILE, TILE);
  }

  for (const b of level.blocks) {
    scene.add
      .tileSprite(b.x * TILE, b.y * TILE, b.w * TILE, b.h * TILE, TEX.stone)
      .setOrigin(0)
      .setDepth(-4)\n      .setTint(tint);
    solid(b.x * TILE, b.y * TILE, b.w * TILE, b.h * TILE);
  }

  return solids;
}
