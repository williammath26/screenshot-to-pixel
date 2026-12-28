import * as Phaser from "phaser";
import { TEX } from "../assets/textures";
import { GAME_HEIGHT, GAME_WIDTH } from "../config";

interface Layer {
  sprite: Phaser.GameObjects.TileSprite;
  factor: number;
  drift: number;
}

export class ParallaxBackground {
  private layers: Layer[] = [];
  constructor(
    scene: Phaser.Scene,
    groundY: number,
    theme: "forest" | "darkForest" | "ruins" | "moonlit" | "caves" | "ice" | "village" = "forest",
  ) {
    if (theme === "village") {
      scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x9ac9df)
        .setOrigin(0).setScrollFactor(0).setDepth(-110);
      scene.add.circle(390, 42, 22, 0xffe6a3).setScrollFactor(0).setDepth(-105);
      this.add(scene, TEX.clouds, 24, 58, 0.04, 2, -100, false, 0xf7f2df);
      const hills = scene.add.graphics().setScrollFactor(0.12).setDepth(-90);
      hills.fillStyle(0x85ad79, 1);
      for (let x = 0; x < GAME_WIDTH * 5; x += 150) hills.fillEllipse(x + 45, groundY - 28, 190, 72);
      const skyline = scene.add.graphics().setScrollFactor(0.22).setDepth(-80);
      for (let x = 20; x < GAME_WIDTH * 5; x += 125) {
        skyline.fillStyle(0xd4bd98, 1).fillRect(x, groundY - 84, 35, 66);
        skyline.fillStyle(0x925b4b, 1).fillTriangle(x - 6, groundY - 82, x + 41, groundY - 82, x + 17, groundY - 111);
      }
      scene.add.rectangle(0, groundY + 2, GAME_WIDTH, GAME_HEIGHT - groundY, 0x526b45)
        .setOrigin(0).setScrollFactor(0).setDepth(-50);
      return;
    }
    if (theme === "caves") {
      scene.add
        .image(0, 0, "cave_backdrop")
        .setOrigin(0)
        .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
        .setScrollFactor(0)
        .setDepth(-100);
      this.add(scene, "cave_far_layer", groundY + 8, 130, 0.12, 0, -80, true);
      this.add(scene, "cave_mid_layer", groundY + 2, 118, 0.28, 0, -70, true);
      scene.add
        .rectangle(0, groundY + 2, GAME_WIDTH, GAME_HEIGHT - groundY, 0x111326)
        .setOrigin(0)
        .setScrollFactor(0)
        .setDepth(-50);
      return;
    }
    if (theme === "moonlit") {
      scene.add
        .image(0, 0, "moonlit_backdrop")
        .setOrigin(0)
        .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
        .setScrollFactor(0)
        .setDepth(-100);
      this.add(scene, "moonlit_far", groundY + 7, 132, 0.1, 0, -82, true);
      this.add(scene, "moonlit_mid", groundY + 2, 124, 0.26, 0, -72, true);
      scene.add
        .rectangle(0, groundY + 2, GAME_WIDTH, GAME_HEIGHT - groundY, 0x14251f)
        .setOrigin(0)
        .setScrollFactor(0)
        .setDepth(-50);
      const glow = scene.add.graphics().setScrollFactor(0.2).setDepth(-58);
      glow.fillStyle(0xa8d879, 0.12);
      for (let x = 35; x < GAME_WIDTH * 4; x += 150) glow.fillCircle(x, groundY - 34, 24);
      return;
    }
    if (theme === "ruins") {
      scene.add
        .image(0, 0, "ruins_backdrop")
        .setOrigin(0)
        .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
        .setScrollFactor(0)
        .setDepth(-100);
      this.add(scene, "ruins_far", groundY + 7, 132, 0.1, 0, -82, true);
      this.add(scene, "ruins_mid", groundY + 2, 124, 0.26, 0, -72, true);
      scene.add
        .rectangle(0, groundY + 2, GAME_WIDTH, GAME_HEIGHT - groundY, 0x28291f)
        .setOrigin(0)
        .setScrollFactor(0)
        .setDepth(-50);
      return;
    }
    if (theme === "darkForest") {
      scene.add
        .image(0, 0, "dark_forest_backdrop")
        .setOrigin(0)
        .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
        .setScrollFactor(0)
        .setDepth(-100);
      this.add(scene, "dark_forest_far", groundY + 5, 126, 0.12, 0, -80, true);
      this.add(scene, "dark_forest_mid", groundY + 2, 118, 0.3, 0, -70, true);
      scene.add
        .rectangle(0, groundY + 2, GAME_WIDTH, GAME_HEIGHT - groundY, 0x101914)
        .setOrigin(0)
        .setScrollFactor(0)
        .setDepth(-50);
      const fog = scene.add.graphics().setScrollFactor(0.18).setDepth(-55);
      fog.fillStyle(0x9aad78, 0.09);
      for (let x = 0; x < GAME_WIDTH * 4; x += 110) {
        fog.fillEllipse(x + 35, groundY - 22, 90, 15);
        fog.fillEllipse(x + 82, groundY - 12, 72, 11);
      }
      return;
    }
    const palette =
      theme === "ice"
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
    if (theme === "forest") {
      this.add(scene, "forest_mist_layer", groundY + 1, 118, 0.22, 1.5, -55, true);
    }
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
    for (const layer of this.layers)
      layer.sprite.tilePositionX = Math.floor(
        scrollX * layer.factor + (timeMs / 1000) * layer.drift,
      );
  }
}
