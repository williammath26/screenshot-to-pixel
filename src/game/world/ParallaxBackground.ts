import * as Phaser from "phaser";
import { TEX } from "../assets/textures";
import { GAME_HEIGHT, GAME_WIDTH } from "../config";

interface Layer {
  sprite: Phaser.GameObjects.TileSprite;
  factor: number;
  drift: number;
}

/** Parallax scenery with a palette tuned to the selected world. */
export class ParallaxBackground {
  private layers: Layer[] = [];

  constructor(scene: Phaser.Scene, groundY: number, theme: "forest" | "caves" | "ice" = "forest") {
    const palette =
      theme === "caves"
        ? {
            sky: 0x51456f,
            clouds: 0x9386ad,
            hills: 0x55456f,
            far: 0x403452,
            near: 0x29233b,
            pit: 0x100e20,
          }
        : theme === "ice"
          ? {
              sky: 0xc2eaff,
              clouds: 0xffffff,
              hills: 0x8bc8e8,
              far: 0x6eabc8,
              near: 0x3f7898,
              pit: 0x18384e,
            }
          : {
              sky: 0xffffff,
              clouds: 0xffffff,
              hills: 0xffffff,
              far: 0xffffff,
              near: 0xffffff,
              pit: 0x16302b,
            };

    scene.add
      .image(0, 0, TEX.sky)
      .setOrigin(0)
      .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
      .setScrollFactor(0)
      .setDepth(-100)
      .setTint(palette.sky);

    this.add(scene, TEX.clouds, 8, 80, 0.04, 5, -90, false, palette.clouds);
    this.add(scene, TEX.hills, groundY + 6, 120, 0.12, 0, -80, true, palette.hills);
    this.add(scene, TEX.treesFar, groundY + 4, 110, 0.28, 0, -70, true, palette.far);
    this.add(scene, TEX.treesNear, groundY + 2, 140, 0.5, 0, -60, true, palette.near);

    scene.add
      .rectangle(0, groundY + 2, GAME_WIDTH, GAME_HEIGHT - groundY, palette.pit)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(-50);
  }

  private add(
    scene: Phaser.Scene,
    key: string,
    y: number,
    height: number,
    factor: number,
    drift: number,
    depth: number,
    anchorBottom = true,
    tint = 0xffffff,
  ): void {
    const sprite = scene.add
      .tileSprite(0, y, GAME_WIDTH, height, key)
      .setOrigin(0, anchorBottom ? 1 : 0)
      .setScrollFactor(0)
      .setDepth(depth)
      .setTint(tint);
    this.layers.push({ sprite, factor, drift });
  }

  update(scrollX: number, timeMs: number): void {
    for (const layer of this.layers) {
      layer.sprite.tilePositionX = Math.floor(
        scrollX * layer.factor + (timeMs / 1000) * layer.drift,
      );
    }
  }
}
