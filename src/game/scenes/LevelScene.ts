import * as Phaser from "phaser";
import { GAME_HEIGHT, SCENES, TILE } from "../config";
import { REGISTRY_KEYS, type GameBus, type HudState } from "../core/events";
import { Crystal } from "../entities/Crystal";
import { Enemy } from "../entities/Enemy";
import { Player } from "../entities/Player";
import { Portal } from "../entities/Portal";
import { getLevel, type LevelData } from "../levels";
import { setupCollisions } from "../systems/CollisionSystem";
import { Controls, type VirtualInput } from "../systems/Controls";
import { LivesSystem } from "../systems/LivesSystem";
import { ScoreSystem } from "../systems/ScoreSystem";
import { buildTerrain } from "../world/LevelBuilder";
import { ParallaxBackground } from "../world/ParallaxBackground";

type LevelState = "playing" | "finishing" | "over";

/** Runs one level from its data: builds the world, then applies the game rules each frame. */
export class LevelScene extends Phaser.Scene {
  player!: Player;
  private level!: LevelData;
  private bus!: GameBus;
  private controls!: Controls;
  private background!: ParallaxBackground;
  private score!: ScoreSystem;
  private lives!: LivesSystem;
  private portal!: Portal;
  private safePoint = { x: 0, y: 0 };
  private state: LevelState = "playing";

  constructor() {
    super(SCENES.level);
  }

  init(data: { levelId?: string }): void {
    this.level = getLevel(data.levelId);
  }

  get isPlaying(): boolean {
    return this.state === "playing";
  }

  create(): void {
    const level = this.level;
    const worldWidth = level.widthTiles * TILE;
    const groundY = level.groundRow * TILE;

    this.state = "playing";
    this.bus = this.registry.get(REGISTRY_KEYS.bus) as GameBus;
    this.score = new ScoreSystem(level.crystals.length);
    this.lives = new LivesSystem();

    this.physics.world.setBounds(0, 0, worldWidth, GAME_HEIGHT);
    this.physics.world.setBoundsCollision(true, true, false, false);

    this.background = new ParallaxBackground(this, groundY, level.theme);
    const solids = buildTerrain(this, level);

    const crystals = level.crystals.map(
      (c, i) => new Crystal(this, c.x * TILE + TILE / 2, c.y * TILE + TILE / 2, i),
    );
    const enemies = level.enemies.map(
      (e) =>
        new Enemy(
          this,
          e.x * TILE + TILE / 2,
          e.y * TILE,
          e.patrolFrom * TILE + TILE / 2,
          e.patrolTo * TILE - TILE / 2,
        ),
    );
    this.portal = new Portal(this, level.portal.x * TILE, groundY);

    const spawnX = level.spawn.x * TILE + TILE / 2;
    this.player = new Player(this, spawnX, groundY - 8);
    this.safePoint = { x: spawnX, y: groundY - 8 };

    setupCollisions(
      this,
      { player: this.player, solids, crystals, enemies, portal: this.portal },
      {
        onCrystal: (crystal) => this.collect(crystal),
        onStomp: (enemy) => this.stomp(enemy),
        onEnemyHit: () => this.hurt(false),
        onPortal: () => this.finish(),
      },
    );

    this.controls = new Controls(
      this,
      this.registry.get(REGISTRY_KEYS.virtualInput) as VirtualInput,
    );
    const onResume = () => this.controls.reset();
    this.events.on(Phaser.Scenes.Events.RESUME, onResume);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.RESUME, onResume);
    });

    const camera = this.cameras.main;
    camera.setBounds(0, 0, worldWidth, GAME_HEIGHT);
    camera.setRoundPixels(true);
    camera.startFollow(this.player, true, 0.15, 0.15);
    camera.fadeIn(250);

    this.emitHud("hud");
  }

  override update(time: number): void {
    this.background.update(this.cameras.main.scrollX, time);
    if (this.state !== "playing") return;

    const player = this.player;
    player.move(this.controls.read(), time);

    if (player.onGround && !player.invulnerable) {
      this.safePoint = { x: player.x, y: player.y };
    }
    if (player.y > GAME_HEIGHT + 32) this.hurt(true);
  }

  private snapshot(): HudState {
    return {
      lives: this.lives.lives,
      score: this.score.score,
      crystals: this.score.crystals,
      totalCrystals: this.score.totalCrystals,
    };
  }

  private emitHud(event: "hud" | "gameover" | "complete"): void {
    const state = this.snapshot();
    if (event === "complete") this.bus.emit("complete", { ...state, levelId: this.level.id });
    else this.bus.emit(event, state);
  }

  private collect(crystal: Crystal): void {
    if (crystal.collected || this.state === "over") return;
    crystal.collect();
    this.score.collectCrystal();
    this.emitHud("hud");
  }

  private stomp(enemy: Enemy): void {
    if (this.state !== "playing") return;
    enemy.defeat();
    this.player.bounce();
    this.score.defeatEnemy();
    this.emitHud("hud");
  }

  /** Costs one life. Falls always count; enemy touches are ignored while blinking. */
  private hurt(fell: boolean): void {
    if (this.state !== "playing") return;
    if (!fell && this.player.invulnerable) return;

    this.lives.lose();
    this.emitHud("hud");
    this.cameras.main.shake(160, 0.008);

    if (this.lives.isDead) {
      this.state = "over";
      this.player.freeze();
      this.tweens.add({
        targets: this.player,
        y: this.player.y - 28,
        angle: 180,
        alpha: 0,
        duration: 600,
        ease: "Quad.easeOut",
      });
      this.time.delayedCall(800, () => this.emitHud("gameover"));
      return;
    }
    this.player.respawnAt(this.safePoint.x, this.safePoint.y);
  }

  private finish(): void {
    if (this.state !== "playing") return;
    this.state = "finishing";
    this.player.freeze();
    this.cameras.main.flash(300, 207, 139, 255);
    this.tweens.add({
      targets: this.player,
      x: this.portal.x,
      y: this.portal.centerY,
      scale: 0,
      angle: 720,
      duration: 900,
      ease: "Quad.easeIn",
    });
    this.tweens.add({
      targets: this.portal,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 300,
      yoyo: true,
      repeat: 1,
    });
    this.time.delayedCall(1100, () => this.emitHud("complete"));
  }
}
