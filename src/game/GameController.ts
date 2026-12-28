import type * as Phaser from "phaser";
import { SCENES } from "./config";
import { EventBus, type GameEvents } from "./core/events";
import { createGame } from "./engine/createGame";
import { FIRST_LEVEL_ID } from "./levels";
import type { LevelScene } from "./scenes/LevelScene";
import type { VirtualInput } from "./systems/Controls";
import type { CheckpointProgress, PlayerProgress } from "./progression/types";

/** The interface's only door into the game: start, pause, restart and on-screen buttons. */
export class GameController {
  readonly bus = new EventBus<GameEvents>();
  readonly game: Phaser.Game;
  private readonly virtualInput: VirtualInput = {
    left: false,
    right: false,
    up: false,
    down: false,
    interact: false,
    jump: false,
    attack: false,
    sword: false,
    bow: false,
    potion: false,
    block: false,
  };
  private currentLevelId = FIRST_LEVEL_ID;
  private doubleJumpUnlocked = false;
  private equippedWeapon: "sword" | "bow" | null = null;
  private playerProgress: PlayerProgress | null = null;
  private checkpoint: CheckpointProgress | null = null;
  private openedChests: string[] = [];

  constructor(parent: HTMLElement) {
    this.game = createGame(parent, { bus: this.bus, virtualInput: this.virtualInput });
    this.bus.on("complete", () => {
      this.equippedWeapon = this.levelScene.getEquippedWeapon();
    });
    this.bus.on("weaponChanged", ({ weapon }) => {
      this.equippedWeapon = weapon;
    });
    if (import.meta.env.DEV) {
      (window as unknown as { __crystalQuest?: GameController }).__crystalQuest = this;
    }
  }

  private get levelScene(): LevelScene {
    return this.game.scene.getScene(SCENES.level) as LevelScene;
  }

  private releaseButtons(): void {
    this.virtualInput.left = false;
    this.virtualInput.right = false;
    this.virtualInput.up = false;
    this.virtualInput.down = false;
    this.virtualInput.interact = false;
    this.virtualInput.jump = false;
    this.virtualInput.attack = false;
    this.virtualInput.sword = false;
    this.virtualInput.bow = false;
    this.virtualInput.potion = false;
    this.virtualInput.block = false;
  }

  setDoubleJumpUnlocked(unlocked: boolean): void {
    this.doubleJumpUnlocked = unlocked;
  }

  setEquippedWeapon(weapon: "sword" | "bow" | null): void {
    this.equippedWeapon = weapon;
  }

  setPlayerProgress(progress: PlayerProgress): void {
    this.playerProgress = structuredClone(progress);
    this.equippedWeapon = progress.equippedWeapon;
    if (this.game.scene.isActive(SCENES.level)) {
      this.levelScene.applyPlayerProgress(progress);
    }
  }

  setOpenedChests(chestIds: string[]): void {
    this.openedChests = [...chestIds];
  }

  setCheckpoint(checkpoint: CheckpointProgress): void {
    this.checkpoint = { ...checkpoint };
  }

  clearEquippedWeapon(): void {
    this.equippedWeapon = null;
  }

  startLevel(levelId: string = this.currentLevelId): void {
    this.currentLevelId = levelId;
    this.releaseButtons();
    this.game.scene.stop(SCENES.menu);
    this.game.scene.start(SCENES.level, {
      levelId,
      doubleJumpUnlocked: this.doubleJumpUnlocked,
      weapon: this.equippedWeapon,
      playerProgress: this.playerProgress,
      checkpoint: this.checkpoint,
      openedChests: this.openedChests,
    });
  }

  restartLevel(): void {
    this.startLevel(this.currentLevelId);
  }

  /** Pauses the level. Returns false when there is nothing to pause. */
  pause(): boolean {
    const scene = this.levelScene;
    if (!scene.sys.isActive() || !scene.isPlaying) return false;
    this.releaseButtons();
    this.game.scene.pause(SCENES.level);
    return true;
  }

  resume(): void {
    if (this.levelScene.sys.isPaused()) this.game.scene.resume(SCENES.level);
  }

  goToMenu(): void {
    this.releaseButtons();
    this.game.scene.stop(SCENES.level);
    this.game.scene.start(SCENES.menu);
  }

  setButton(button: keyof VirtualInput, down: boolean): void {
    this.virtualInput[button] = down;
  }

  destroy(): void {
    this.bus.clear();
    this.game.destroy(true);
  }
}
