import * as Phaser from "phaser";
import { TEX } from "../assets/textures";
import { GAME_HEIGHT, GAME_WIDTH } from "../config";

interface Layer {
  sprite: Phaser.GameObjects.TileSprite;
  factor: number;
  drift: number;
}

/** Forest backdrop: sky, clouds, hills and two rows of trees that scroll at different speeds. */
export class ParallaxBackground {
  private layers: Layer[] = [];

  constructor(scene: Phaser.Scene, groundY: number) {
    scene.add
      .image(0, 0, TEX.sky)
      .setOrigin(0)
      .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
      .setScrollFactor(0)
      .setDepth(-100);

    this.add(scene, TEX.clouds, 8, 80, 0.04, 5, -90, false);
    this.add(scene, TEX.hills, groundY + 6, 120, 0.12, 0, -80);
    this.add(scene, TEX.treesFar, groundY + 4, 110, 0.28, 0, -70);
    this.add(scene, TEX.treesNear, groundY + 2, 140, 0.5, 0, -60);

    // Dark pit colour behind the terrain, visible only inside holes.
    scene.add
      .rectangle(0, groundY + 2, GAME_WIDTH, GAME_HEIGHT - groundY, 0x16302b)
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
  ): void {
    const sprite = scene.add
      .tileSprite(0, y, GAME_WIDTH, height, key)
      .setOrigin(0, anchorBottom ? 1 : 0)
      .setScrollFactor(0)
      .setDepth(depth);
    this.layers.push({ sprite, factor, drift });
  }

  update(scrollX: number, timeMs: number): void {
    for (const layer of this.layers) {
      layer.sprite.tilePositionX = Math.floor(scrollX * layer.factor + (timeMs / 1000) * layer.drift);
    }
  }
}
