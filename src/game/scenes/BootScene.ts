import * as Phaser from "phaser";
import { createGameTextures } from "../assets/textures";
import { createForestArt } from "../assets/forestArt";
import { createCaveArt } from "../assets/caveArt";
import { createDarkForestArt } from "../assets/darkForestArt";
import { createMossyRuinsArt } from "../assets/mossyRuinsArt";
import { createMoonlitArt } from "../assets/moonlitArt";
import { SCENES } from "../config";
import { REGISTRY_KEYS, type GameBus } from "../core/events";

/** Builds all art once, then hands over to the menu. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.boot);
  }

  create(): void {
    createGameTextures(this);
    createForestArt(this);
    createCaveArt(this);
    createDarkForestArt(this);
    createMossyRuinsArt(this);
    createMoonlitArt(this);
    this.scene.start(SCENES.menu);
    (this.registry.get(REGISTRY_KEYS.bus) as GameBus).emit("ready", null);
  }
}
