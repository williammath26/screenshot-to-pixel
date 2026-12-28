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
  const village = level.theme === "village";
  const tint = moonlit
    ? 0x9aa77b
    : ruins
      ? 0xb2aa82
      : cave
        ? 0xaaa3c8
        : village
          ? 0xb69b73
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
        : village
          ? 0x9bb66a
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
    if (!cave && !ruins && !village) {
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
  if (village) {
    const house = (tileX: number, width: number, wall: number, roof: number) => {
      const x = tileX * TILE;
      const baseY = level.groundRow * TILE;
      scene.add.rectangle(x + width * TILE / 2, baseY - 31, width * TILE, 42, wall)
        .setDepth(-7).setStrokeStyle(2, 0x493b35);
      scene.add.triangle(x + width * TILE / 2, baseY - 57,
        -width * TILE / 2 - 5, 26, width * TILE / 2 + 5, 26, 0, -12, roof)
        .setDepth(-6).setStrokeStyle(2, 0x493b35);
      scene.add.rectangle(x + width * TILE / 2, baseY - 8, width * TILE + 4, 5, 0x6d5140).setDepth(-5);
      for (let wx = tileX + 1; wx < tileX + width; wx += 3) {
        scene.add.rectangle(wx * TILE + 8, baseY - 39, 8, 10, 0x9ed8d2).setDepth(-4).setStrokeStyle(1, 0x4a3932);
      }
      scene.add.rectangle(x + width * TILE / 2, baseY - 14, 11, 27, 0x53382c).setDepth(-4).setStrokeStyle(1, 0x30241f);
    };
    house(7, 7, 0xd9b78b, 0x9a5547);
    house(25, 8, 0xc7d0a0, 0x6d8c63);
    house(43, 9, 0xd9c49a, 0x8b5546);
    house(62, 8, 0xc6b4a0, 0x596f8e);
    house(81, 9, 0xd9b78b, 0x9a5547);
    house(99, 7, 0xc7d0a0, 0x6d8c63);
    for (const x of [19, 53, 74]) {
      scene.add.rectangle(x * TILE, level.groundRow * TILE - 19, 25, 15, 0x8b5d3c).setDepth(-3);
      scene.add.triangle(x * TILE, level.groundRow * TILE - 31, -18, 12, 18, 12, 0, -9, 0xb94f45).setDepth(-2);
    }
    for (const x of [4, 23, 40, 59, 78, 97, 109]) {
      scene.add.rectangle(x * TILE, level.groundRow * TILE - 12, 5, 24, 0x65442e).setDepth(-4);
      scene.add.circle(x * TILE, level.groundRow * TILE - 27, 13, 0x4f8650).setDepth(-5);
      scene.add.circle(x * TILE - 7, level.groundRow * TILE - 20, 8, 0x659a57).setDepth(-5);
    }
    for (const x of [16, 38, 60, 84, 106]) {
      scene.add.rectangle(x * TILE, level.groundRow * TILE - 24, 3, 22, 0x51443a).setDepth(-2);
      scene.add.rectangle(x * TILE, level.groundRow * TILE - 36, 8, 8, 0xffd77a).setDepth(-1).setStrokeStyle(1, 0x765b34);
      scene.add.circle(x * TILE, level.groundRow * TILE - 36, 10, 0xffd77a, 0.12).setDepth(-3);
    }
    for (let x = 0; x < level.widthTiles; x += 2) {
      scene.add.rectangle(x * TILE + 8, level.groundRow * TILE - 1, 15, 3, x % 4 === 0 ? 0xb8a58a : 0x9f9079).setDepth(-8);
    }
  }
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
