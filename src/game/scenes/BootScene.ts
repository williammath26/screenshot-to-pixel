import * as Phaser from "phaser";
import { createGameTextures } from "../assets/textures";
import { createForestArt } from "../assets/forestArt";
import { createCaveArt } from "../assets/caveArt";
import { createDarkForestArt } from "../assets/darkForestArt";
import { createMossyRuinsArt } from "../assets/mossyRuinsArt";
import { createMoonlitArt } from "../assets/moonlitArt";
import { SCENES } from "../config";
import { REGISTRY_KEYS, type GameBus } from "../core/events";

/** Loads the Brumavila art pack before building the shared game textures. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.boot);
  }

  preload(): void {
    this.load.image(
      "serene_village_atlas",
      "/assets/serene-village/brumavila-atlas.png",
    );
    this.load.spritesheet(
      "serene_water",
      "/assets/serene-village/water-waves-16.png",
      { frameWidth: 16, frameHeight: 16 },
    );
  }

  create(): void {
    createGameTextures(this);
    this.createVillageCanvasTexture();
    this.registerVillageFrames();
    createForestArt(this);
    createCaveArt(this);
    createDarkForestArt(this);
    createMossyRuinsArt(this);
    createMoonlitArt(this);
    this.scene.start(SCENES.menu);
    (this.registry.get(REGISTRY_KEYS.bus) as GameBus).emit("ready", null);
  }

  private createVillageCanvasTexture(): void {
    const sourceTexture = this.textures.get("serene_village_atlas");
    const sourceImage = sourceTexture.getSourceImage();
    const canvasTexture = this.textures.createCanvas(
      "serene_village_rgba",
      sourceImage.width,
      sourceImage.height,
    );
    canvasTexture.context.clearRect(0, 0, sourceImage.width, sourceImage.height);
    canvasTexture.context.drawImage(sourceImage, 0, 0);
    canvasTexture.refresh();
  }

  private registerVillageFrames(): void {
    const atlas = this.textures.get("serene_village_rgba");
    const frames: [string, number, number, number, number][] = [
      ["grass", 48, 0, 16, 16],
      ["grass_alt", 64, 0, 16, 16],
      ["dirt", 80, 0, 16, 16],
      ["dirt_alt", 96, 0, 16, 16],
      ["stone", 0, 48, 16, 16],
      ["flower", 208, 112, 16, 16],
      ["fence", 224, 112, 48, 16],
      ["house_red_a", 0, 160, 48, 64],
      ["house_red_b", 64, 160, 48, 64],
      ["house_red_c", 128, 160, 48, 64],
      ["house_green_a", 0, 224, 48, 64],
      ["house_green_b", 64, 224, 48, 64],
      ["house_blue_a", 128, 224, 48, 64],
      ["tree_0", 0, 112, 24, 48],
      ["tree_1", 24, 112, 24, 48],
      ["tree_2", 48, 112, 24, 48],
      ["tree_3", 72, 112, 24, 48],
    ];

    for (const [name, x, y, width, height] of frames) {
      if (!atlas.has(name)) atlas.add(name, 0, x, y, width, height);
    }

    if (!this.anims.exists("serene_water_loop")) {
      this.anims.create({
        key: "serene_water_loop",
        frames: this.anims.generateFrameNumbers("serene_water", {
          start: 0,
          end: 13,
        }),
        frameRate: 8,
        repeat: -1,
      });
    }
  }
}
