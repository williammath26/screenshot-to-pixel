import * as Phaser from "phaser";
import { TEX } from "../assets/textures";
import { GAME_HEIGHT, TILE } from "../config";
import type { LevelData } from "../levels/types";

/** Draws stage terrain as reusable tile-based geometry and returns solid bodies. */
export function buildTerrain(scene: Phaser.Scene, level: LevelData): Phaser.GameObjects.Zone[] {
  const solids: Phaser.GameObjects.Zone[] = [];
  const cave = level.theme === "caves";
  const darkForest = level.theme === "darkForest";
  const ruins = level.theme === "ruins";
  const moonlit = level.theme === "moonlit";
  const tint = moonlit
    ? 0x9aa77b
    : ruins
      ? 0xb2aa82
      : cave
        ? 0xaaa3c8
        : darkForest
          ? 0x9a9a7a
          : level.theme === "ice"
            ? 0xa8dff5
            : 0xffffff;
  const groundTint = moonlit
    ? 0xa8b77a
    : ruins
      ? 0xc0b58a
      : cave
        ? 0xaaa3c8
        : darkForest
          ? 0x9a9a78
          : level.theme === "ice"
            ? 0xb4eaff
            : 0xffffff;
  const solid = (x: number, y: number, w: number, h: number) => {
    const zone = scene.add.zone(x + w / 2, y + h / 2, w, h);
    scene.physics.add.existing(zone, true);
    solids.push(zone);
  };
  level.ground.forEach((segment, index) => {
    const x = segment.x * TILE;
    const w = segment.w * TILE;
    const depthBelow = GAME_HEIGHT - level.groundRow * TILE;
    scene.add
      .tileSprite(
        x,
        level.groundRow * TILE + TILE,
        w,
        depthBelow,
        cave
          ? "cave_stone_fill"
          : ruins
            ? "ruins_stone_fill"
            : moonlit
              ? "moonlit_stone"
              : TEX.dirt,
      )
      .setOrigin(0)
      .setDepth(-10)
      .setTint(tint);
    scene.add
      .tileSprite(
        x,
        level.groundRow * TILE,
        w,
        TILE,
        cave
          ? "cave_ground_top"
          : moonlit
            ? "moonlit_ground"
            : ruins
              ? "ruins_ground_top"
              : darkForest
                ? "dark_forest_ground"
                : level.theme === "forest"
                  ? "forest_ground_top"
                  : TEX.grass,
      )
      .setOrigin(0)
      .setDepth(-10)
      .setTint(groundTint);
    solid(x, level.groundRow * TILE, w, GAME_HEIGHT - level.groundRow * TILE + 64);
    if (cave && index % 2 === 0 && segment.w > 8) {
      scene.add
        .image((segment.x + 4) * TILE, level.groundRow * TILE + 1, "cave_stalagmite")
        .setOrigin(0.5, 1)
        .setDepth(-8);
    }
    if (moonlit && segment.w > 5) {
      for (let tile = segment.x + 2; tile < segment.x + segment.w - 2; tile += 6) {
        scene.add
          .image(tile * TILE + 8, level.groundRow * TILE + 1, "ruins_moss")
          .setOrigin(0.5, 1)
          .setDepth(-5)
          .setTint(0x9dbb78);
      }
    }
    if (ruins && segment.w > 5) {
      for (let tile = segment.x + 3; tile < segment.x + segment.w - 2; tile += 7) {
        scene.add
          .image(tile * TILE + 8, level.groundRow * TILE + 1, "ruins_moss")
          .setOrigin(0.5, 1)
          .setDepth(-5);
      }
    }
    if (!cave && !ruins) {
      for (let tile = segment.x + 2; tile < segment.x + segment.w - 2; tile += 5) {
        const useBush = (tile + index) % 2 === 0;
        scene.add
          .image(
            tile * TILE + 8,
            level.groundRow * TILE + 1,
            darkForest && tile % 3 === 0 ? "dark_mushroom" : useBush ? TEX.bush : TEX.flower,
          )
          .setOrigin(0.5, 1)
          .setDepth(-5)
          .setTint(darkForest ? 0xb0b58b : groundTint);
      }
    }
  });
  for (const p of level.platforms) {
    scene.add
      .tileSprite(
        p.x * TILE,
        p.y * TILE,
        p.w * TILE,
        TILE,
        cave
          ? "cave_platform"
          : moonlit
            ? "moonlit_platform"
            : ruins
              ? "ruins_platform"
              : darkForest
                ? "dark_forest_platform"
                : level.theme === "forest"
                  ? "forest_platform"
                  : TEX.platform,
      )
      .setOrigin(0)
      .setDepth(-10)
      .setTint(groundTint);
    solid(p.x * TILE, p.y * TILE, p.w * TILE, TILE);
  }
  for (const b of level.blocks) {
    scene.add
      .tileSprite(
        b.x * TILE,
        b.y * TILE,
        b.w * TILE,
        b.h * TILE,
        cave
          ? "cave_stone_fill"
          : ruins
            ? "ruins_stone_fill"
            : moonlit
              ? "moonlit_stone"
              : TEX.stone,
      )
      .setOrigin(0)
      .setDepth(-4)
      .setTint(tint);
    solid(b.x * TILE, b.y * TILE, b.w * TILE, b.h * TILE);
  }
  return solids;
}
