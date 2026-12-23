import * as Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH, PHYSICS } from "../config";
import { REGISTRY_KEYS, type GameBus } from "../core/events";
import { BootScene } from "../scenes/BootScene";
import { LevelScene } from "../scenes/LevelScene";
import { MenuScene } from "../scenes/MenuScene";
import type { VirtualInput } from "../systems/Controls";

export interface GameServices {
  bus: GameBus;
  virtualInput: VirtualInput;
}

/** Creates the Phaser game inside `parent`. Add new scenes to the `scene` list. */
export function createGame(parent: HTMLElement, services: GameServices): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    pixelArt: true,
    banner: false,
    backgroundColor: "#3f9be8",
    audio: { noAudio: true },
    physics: {
      default: "arcade",
      arcade: { gravity: { x: 0, y: PHYSICS.gravity } },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    callbacks: {
      preBoot: (game) => {
        game.registry.set(REGISTRY_KEYS.bus, services.bus);
        game.registry.set(REGISTRY_KEYS.virtualInput, services.virtualInput);
      },
    },
    scene: [BootScene, MenuScene, LevelScene],
  });
}
