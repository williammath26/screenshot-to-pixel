import * as Phaser from "phaser";
import { SoundManager } from "../audio/SoundManager";
import { GAME_HEIGHT, PHYSICS, SCENES, TILE } from "../config";
import { REGISTRY_KEYS, type GameBus, type HudState } from "../core/events";
import { Crystal } from "../entities/Crystal";
import { Enemy } from "../entities/Enemy";
import { Player } from "../entities/Player";
import { Portal } from "../entities/Portal";
import { getLevel, type LevelData } from "../levels";
import { setupCollisions } from "../systems/CollisionSystem";
import { Controls, type VirtualInput } from "../systems/Controls";
import { ScoreSystem } from "../systems/ScoreSystem";
import { buildTerrain } from "../world/LevelBuilder";
import { ParallaxBackground } from "../world/ParallaxBackground";

type LevelState = "playing" | "finishing" | "over";
interface TreasureChestState {
  id: string;
  x: number;
  y: number;
  reward: "crystals" | "points" | "sword" | "shield" | "empty";
  amount?: number;
  base: Phaser.GameObjects.Rectangle;
  lid: Phaser.GameObjects.Rectangle;
  prompt: Phaser.GameObjects.Text;
}

interface MovingPlatformState {
  sprite: Phaser.GameObjects.TileSprite;
  body: Phaser.Physics.Arcade.Body;
  lastX: number;
  lastY: number;
}

/** Runs one data-driven level and wires reusable enemies, hazards and moving platforms. */
export class LevelScene extends Phaser.Scene {
  player!: Player;
  private level!: LevelData;
  private bus!: GameBus;
  private controls!: Controls;
  private background!: ParallaxBackground;
  private score!: ScoreSystem;
  private health = 100;
  private maxHealth = 100;
  private defense = 5;
  private strength = 10;
  private agility = 5;
  private magic = 5;
  private potions = 2;
  private defeatedEnemies = 0;
  private checkpointId = "start";
  private checkpointSpots: { id: string; x: number; y: number }[] = [];
  private checkpointObjects: Phaser.GameObjects.GameObject[] = [];
  private checkpointPrompt: Phaser.GameObjects.Text | undefined;
  private portal!: Portal;
  private movingPlatforms: MovingPlatformState[] = [];
  private movingHazards: Phaser.GameObjects.Zone[] = [];
  private safePoint = { x: 0, y: 0 };
  private state: LevelState = "playing";
  private doubleJumpUnlocked = false;
  private weapon: "sword" | "bow" | null = null;
  private weaponSprite: Phaser.GameObjects.Image | undefined;
  private weaponSwinging = false;
  private enemies: Enemy[] = [];
  private chestOpen = false;
  private weaponChoiceObjects: Phaser.GameObjects.GameObject[] = [];
  private weaponChest: Phaser.GameObjects.Image | undefined;
  private weaponPrompt: Phaser.GameObjects.Text | undefined;
  private boss: Phaser.Physics.Arcade.Sprite | undefined;
  private bossHealth = 0;
  private bossMaxHealth = 0;
  private bossBar: Phaser.GameObjects.Graphics | undefined;
  private bossLabel: Phaser.GameObjects.Text | undefined;
  private swordKey: Phaser.Input.Keyboard.Key | undefined;
  private bowKey: Phaser.Input.Keyboard.Key | undefined;
  private bossLastHit = 0;
  private treasureChests: TreasureChestState[] = [];
  private openedChestIds = new Set<string>();
  private hasShield = false;
  private shieldBlocking = false;
  private shieldVisual: Phaser.GameObjects.Rectangle | undefined;

  constructor() {
    super(SCENES.level);
  }

  init(data: {
    levelId?: string;
    doubleJumpUnlocked?: boolean;
    weapon?: "sword" | "bow" | null;
    playerProgress?: { health: number; maxHealth: number; attributes: { defense: number; strength: number; agility: number; magic: number }; inventory?: { healthPotion: number }; hasShield?: boolean };
    checkpoint?: { levelId: string; checkpointId: string } | null;
    openedChests?: string[];
  }): void {
    this.level = getLevel(data.levelId);
    this.doubleJumpUnlocked = data.doubleJumpUnlocked ?? false;
    this.weapon = data.weapon ?? null;
    this.maxHealth = data.playerProgress?.maxHealth ?? 100;
    this.health = Math.max(1, Math.min(this.maxHealth, data.playerProgress?.health ?? this.maxHealth));
    this.defense = data.playerProgress?.attributes.defense ?? 5;
    this.strength = data.playerProgress?.attributes.strength ?? 10;
    this.agility = data.playerProgress?.attributes.agility ?? 5;
    this.magic = data.playerProgress?.attributes.magic ?? 5;
    this.potions = data.playerProgress?.inventory?.healthPotion ?? 2;
    this.hasShield = data.playerProgress?.hasShield ?? false;
    this.openedChestIds = new Set(data.openedChests ?? []);
    this.defeatedEnemies = 0;
    this.checkpointId =
      data.checkpoint?.levelId === this.level.id ? data.checkpoint.checkpointId : "start";
  }

  getEquippedWeapon(): "sword" | "bow" | null {
    return this.weapon;
  }

  get isPlaying(): boolean {
    return this.state === "playing";
  }

  applyPlayerProgress(progress: { health: number; maxHealth: number; attributes: { defense: number; strength: number; agility: number; magic: number }; inventory: { healthPotion: number }; hasShield?: boolean }): void {
    this.maxHealth = progress.maxHealth;
    this.health = Math.max(1, Math.min(this.maxHealth, progress.health));
    this.defense = progress.attributes.defense;
    this.strength = progress.attributes.strength;
    this.agility = progress.attributes.agility;
    this.magic = progress.attributes.magic;
    this.potions = progress.inventory.healthPotion;
    this.hasShield = progress.hasShield ?? false;
    this.player?.setAgility(this.agility);
    this.bus?.emit("healthChanged", { health: this.health, maxHealth: this.maxHealth });
    if (this.score) this.emitHud("hud");
  }

  create(): void {
    const level = this.level;
    const worldWidth = level.widthTiles * TILE;
    const groundY = level.groundRow * TILE;

    this.state = "playing";
    this.chestOpen = false;
    this.enemies = [];
    this.weaponSprite = undefined;
    this.weaponSwinging = false;
    this.weaponChoiceObjects = [];
    this.boss = undefined;
    this.bossBar = undefined;
    this.bossLabel = undefined;
    this.weaponChest = undefined;
    this.treasureChests = [];
    this.shieldVisual?.destroy();
    this.shieldVisual = undefined;
    this.shieldBlocking = false;
    this.weaponPrompt = undefined;
    this.bossLastHit = 0;
    this.swordKey = undefined;
    this.bowKey = undefined;
    this.bossHealth = 0;
    this.bossMaxHealth = 0;
    this.bus = this.registry.get(REGISTRY_KEYS.bus) as GameBus;
    this.score = new ScoreSystem(level.crystals.length);
    this.checkpointObjects = [];
    this.checkpointPrompt = undefined;
    this.checkpointSpots = [];
    this.movingPlatforms = [];
    this.movingHazards = [];
    this.physics.world.gravity.set(0, level.theme === "village" ? 0 : PHYSICS.gravity);

    if (level.theme === "village") {
      this.createVillageMode(worldWidth, (level.worldHeightTiles ?? 64) * TILE);
      return;
    }

    this.physics.world.setBounds(0, 0, worldWidth, GAME_HEIGHT);
    this.physics.world.setBoundsCollision(true, true, false, false);

    this.background = new ParallaxBackground(this, groundY, level.theme);
    const solids = buildTerrain(this, level);
    const crystals = level.crystals.map(
      (c, i) => new Crystal(this, c.x * TILE + TILE / 2, c.y * TILE + TILE / 2, i),
    );
    const enemies = level.enemies.map(
      (enemy) =>
        new Enemy(
          this,
          enemy.x * TILE + TILE / 2,
          enemy.y * TILE,
          enemy.patrolFrom * TILE + TILE / 2,
          enemy.patrolTo * TILE - TILE / 2,
          enemy.kind === "bat"
            ? 42
            : enemy.kind === "beast"
              ? 40
              : enemy.kind === "zombie"
                ? 20
                : 28,
          enemy.kind,
        ),
    );

    this.enemies = enemies;
    const spawnX = level.spawn.x * TILE + TILE / 2;
    const altarDefinitions = level.checkpoints ?? this.createCheckpointDefinitions();
    this.checkpointSpots = altarDefinitions.map((point) => ({
      id: point.id,
      x: point.x * TILE + TILE / 2,
      y: groundY - 8,
    }));
    const savedCheckpoint = this.checkpointSpots.find((point) => point.id === this.checkpointId);
    const initialX = savedCheckpoint?.x ?? spawnX;
    this.player = new Player(this, initialX, groundY - 8);
    this.player.setDoubleJumpUnlocked(this.doubleJumpUnlocked);
    this.player.setAgility(this.agility);
    this.safePoint = { x: initialX, y: groundY - 8 };
    this.createCheckpointAltars(groundY);
    this.createTreasureChests(groundY);
    if (this.hasShield) this.shieldVisual = this.add.rectangle(this.player.x + 13, this.player.y - 3, 8, 20, 0x9ed9e8).setStrokeStyle(2, 0xe8f8ff).setDepth(15).setVisible(false);
    this.bus.emit("healthChanged", { health: this.health, maxHealth: this.maxHealth });
    if (this.weapon) {
      this.weaponSprite = this.add
        .image(this.player.x, this.player.y, this.weapon === "sword" ? "sword_icon" : "bow_icon")
        .setDisplaySize(this.weapon === "sword" ? 16 : 20, this.weapon === "sword" ? 16 : 20)
        .setDepth(14);
    }

    if (level.weaponChest) {
      const chestX = level.weaponChest.x * TILE + TILE / 2;
      this.weaponChest = this.add
        .image(chestX, groundY + 1, "weapon_chest")
        .setOrigin(0.5, 1)
        .setDepth(8);
      this.weaponPrompt = this.add
        .text(chestX, groundY - 35, "E  ABRIR BAU", {
          fontFamily: "monospace",
          fontSize: "8px",
          color: "#f3edc6",
          backgroundColor: "#182a2acc",
          padding: { x: 4, y: 3 },
        })
        .setOrigin(0.5)
        .setDepth(20)
        .setVisible(false);
      this.swordKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ONE);
      this.bowKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.TWO);
    }

    if (level.boss) {
      this.bossHealth = level.boss.health;
      this.bossMaxHealth = level.boss.health;
      const bossX = level.boss.x * TILE;
      this.boss = this.physics.add
        .sprite(bossX, groundY, "corrupted_boss")
        .setOrigin(0.5, 1)
        .setDepth(8);
      this.boss.setImmovable(true);
      const bossBody = this.boss.body as Phaser.Physics.Arcade.Body;
      bossBody.setAllowGravity(false).setSize(34, 46).setOffset(11, 8);
      this.bossBar = this.add.graphics().setScrollFactor(0).setDepth(30);
      this.bossLabel = this.add
        .text(12, 32, "GUARDIÃO DA ÁRVORE", {
          fontFamily: "monospace",
          fontSize: "8px",
          color: "#e6e8c4",
        })
        .setScrollFactor(0)
        .setDepth(30);
      this.tweens.add({
        targets: this.boss,
        x: bossX - 46,
        duration: 1700,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }

    const movingBodies: Phaser.Physics.Arcade.Sprite[] = [];
    for (const definition of level.movingPlatforms ?? []) {
      const x = definition.x * TILE;
      const y = definition.y * TILE;
      const platform = this.add
        .tileSprite(
          x + (definition.w * TILE) / 2,
          y + TILE / 2,
          definition.w * TILE,
          TILE,
          level.theme === "caves" ? "cave_moving_platform" : "tile_stone",
        )
        .setDepth(2)
        .setTint(0xaaa3c8);
      this.physics.add.existing(platform);
      const body = platform.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false).setImmovable(true);
      movingBodies.push(platform as unknown as Phaser.Physics.Arcade.Sprite);

      const destination =
        definition.axis === "x"
          ? { x: platform.x + definition.distance * TILE }
          : { y: platform.y - definition.distance * TILE };
      this.tweens.add({
        targets: platform,
        ...destination,
        duration: (definition.distance * TILE * 1000) / definition.speed,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      this.movingPlatforms.push({ sprite: platform, body, lastX: platform.x, lastY: platform.y });
    }

    const hazards: Phaser.GameObjects.Zone[] = [];
    for (const spike of level.spikes ?? []) {
      const x = spike.x * TILE;
      const y = spike.y * TILE;
      const width = spike.w * TILE;
      if (level.theme === "caves") {
        this.add.tileSprite(x + width / 2, y + TILE / 2 - 3, width, TILE, "cave_spike").setDepth(1);
      } else {
        const graphic = this.add.graphics().setDepth(1);
        graphic.fillStyle(0xd8e0ed, 1);
        for (let index = 0; index < spike.w; index++) {
          const left = x + index * TILE;
          graphic.fillTriangle(left, y + TILE, left + TILE / 2, y - 7, left + TILE, y + TILE);
        }
        graphic.lineStyle(1, 0x596078, 1);
        graphic.strokeRect(x, y + TILE - 2, width, 2);
      }
      const zone = this.add.zone(x + width / 2, y + TILE / 2 - 4, width, TILE + 8);
      this.physics.add.existing(zone, true);
      hazards.push(zone);
    }

    // Cave lava vents warn the player before erupting, then become temporary hazards.
    for (const vent of level.lavaVents ?? []) {
      const width = TILE * 2;
      const height = TILE * 3.5;
      const centerX = vent.x * TILE;
      const topY = groundY - height;
      const warningMs = vent.warningMs ?? 1000;
      const activeMs = vent.activeMs ?? 850;
      const cycleMs = vent.cycleMs ?? 1700;
      if (level.theme === "caves") {
        this.add
          .image(centerX, groundY + 2, "cave_vent_crack")
          .setOrigin(0.5, 1)
          .setDisplaySize(width + 8, 16)
          .setDepth(3);
      }
      const graphics = this.add.graphics().setDepth(4);
      const zone = this.add.zone(centerX, topY + height / 2, width * 0.8, height);
      this.physics.add.existing(zone, true);
      const body = zone.body as Phaser.Physics.Arcade.StaticBody;
      body.enable = false;
      hazards.push(zone);

      const scheduleEruption = () => {
        if (!this.sys.isActive() || this.state !== "playing") return;
        graphics.clear();
        graphics.fillStyle(0xff6b1a, 0.45);
        graphics.fillEllipse(centerX, groundY - 3, width * 0.9, 9);

        this.time.delayedCall(warningMs, () => {
          if (!this.sys.isActive() || this.state !== "playing") return;
          graphics.clear();
          graphics.fillStyle(0xb51f16, 1);
          graphics.fillRect(centerX - width * 0.32, topY + 12, width * 0.64, height - 12);
          graphics.fillStyle(0xff5a18, 1);
          graphics.fillTriangle(
            centerX - width * 0.32,
            groundY,
            centerX - 3,
            topY,
            centerX + 2,
            groundY,
          );
          graphics.fillTriangle(
            centerX + 2,
            groundY,
            centerX + 5,
            topY + 8,
            centerX + width * 0.32,
            groundY,
          );
          graphics.fillStyle(0xffd34e, 1);
          graphics.fillRect(centerX - 5, topY + 10, 10, height - 10);
          body.enable = true;
          body.updateFromGameObject();

          this.time.delayedCall(activeMs, () => {
            body.enable = false;
            graphics.clear();
            this.time.delayedCall(cycleMs, scheduleEruption);
          });
        });
      };

      this.time.delayedCall(vent.delayMs ?? 0, scheduleEruption);
    }

    // Falling stalactites: a dust warning is followed by a short falling hitbox.
    for (const definition of level.fallingStalactites ?? []) {
      const x = definition.x * TILE + TILE / 2;
      const startY = definition.y * TILE;
      const endY = groundY - 10;
      if (level.theme === "caves") {
        this.add
          .image(x, 0, "cave_stalactite")
          .setOrigin(0.5, 0)
          .setDisplaySize(20, Math.max(18, startY))
          .setDepth(-2);
      }
      const rock =
        level.theme === "caves"
          ? this.add
              .image(x, startY, "cave_stalactite")
              .setOrigin(0.5, 0)
              .setDisplaySize(14, 22)
              .setDepth(5)
          : this.add
              .triangle(x, startY, 0, 0, 14, 0, 7, 18, 0x9aa4b5)
              .setOrigin(0.5, 0)
              .setDepth(5);
      const zone = this.add.zone(x, startY + 9, 14, 18);
      this.physics.add.existing(zone, true);
      const body = zone.body as Phaser.Physics.Arcade.StaticBody;
      body.enable = false;
      hazards.push(zone);
      this.movingHazards.push(zone);
      const drop = () => {
        if (!this.sys.isActive() || this.state !== "playing") return;
        if (level.theme === "caves") (rock as Phaser.GameObjects.Image).setTint(0xffd166);
        else (rock as Phaser.GameObjects.Triangle).setFillStyle(0xffd166);
        this.time.delayedCall(550, () => {
          if (!this.sys.isActive() || this.state !== "playing") return;
          if (level.theme === "caves") (rock as Phaser.GameObjects.Image).setTint(0xffffff);
          else (rock as Phaser.GameObjects.Triangle).setFillStyle(0x9aa4b5);
          body.enable = true;
          this.tweens.add({
            targets: [rock, zone],
            y: endY,
            duration: 420,
            ease: "Quad.easeIn",
            onUpdate: () => body.updateFromGameObject(),
            onComplete: () => {
              body.enable = false;
              rock.setPosition(x, startY);
              zone.setPosition(x, startY + 9);
              this.time.delayedCall(1600, drop);
            },
          });
        });
      };
      this.time.delayedCall(definition.delayMs ?? 0, drop);
    }

    // Rolling boulders patrol a short stretch of the cave floor.
    for (const definition of level.rollingBoulders ?? []) {
      const x = definition.x * TILE;
      const y = definition.y * TILE;
      const direction = definition.direction ?? 1;
      const distance = TILE * 5 * direction;
      const radius = 11;
      const visual =
        level.theme === "caves"
          ? this.add
              .image(x, y, "cave_boulder")
              .setDisplaySize(radius * 2.5, radius * 2.5)
              .setDepth(5)
          : this.add.circle(x, y, radius, 0x777b86).setStrokeStyle(3, 0x454957).setDepth(5);
      const zone = this.add.zone(x, y, radius * 1.7, radius * 1.7);
      this.physics.add.existing(zone, true);
      const body = zone.body as Phaser.Physics.Arcade.StaticBody;
      body.enable = true;
      hazards.push(zone);
      this.movingHazards.push(zone);
      this.tweens.add({
        targets: [visual, zone],
        x: x + distance,
        duration: (Math.abs(distance) * 1000) / (definition.speed ?? 60),
        yoyo: true,
        repeat: -1,
        ease: "Linear",
        onUpdate: () => body.updateFromGameObject(),
      });
    }

    // Forest thorn vines retract periodically, giving the player a clear crossing window.
    for (const definition of level.thornVines ?? []) {
      const x = definition.x * TILE;
      const y = definition.y * TILE;
      const width = definition.w * TILE;
      const visual = this.add
        .image(x + width / 2, y + 8, "forest_thorn_vine")
        .setDisplaySize(width, 20)
        .setDepth(5)
        .setTint(level.theme === "darkForest" ? 0x9a8b65 : 0xffffff);
      const zone = this.add.zone(x + width / 2, y + 8, width, 16);
      this.physics.add.existing(zone, true);
      const body = zone.body as Phaser.Physics.Arcade.StaticBody;
      body.enable = false;
      hazards.push(zone);
      const cycle = () => {
        if (!this.sys.isActive() || this.state !== "playing") return;
        visual.setVisible(true);
        body.enable = true;
        this.time.delayedCall(1250, () => {
          body.enable = false;
          visual.setVisible(false);
          this.time.delayedCall(1100, cycle);
        });
      };
      this.time.delayedCall(definition.delayMs ?? 0, cycle);
    }

    // Carnivorous plants rise from the grass, bite, then retreat underground.
    for (const definition of level.carnivorousPlants ?? []) {
      const x = definition.x * TILE;
      const y = groundY - 5;
      const visual = this.add
        .image(x, groundY + 1, "forest_carnivorous_plant")
        .setOrigin(0.5, 1)
        .setDepth(5);
      const zone = this.add.zone(x, groundY - 14, 22, 30);
      this.physics.add.existing(zone, true);
      const body = zone.body as Phaser.Physics.Arcade.StaticBody;
      body.enable = false;
      hazards.push(zone);
      this.movingHazards.push(zone);
      visual.setVisible(false);
      const cycle = () => {
        if (!this.sys.isActive() || this.state !== "playing") return;
        visual.setVisible(true);
        visual.setY(groundY + 1);
        zone.setPosition(x, groundY - 14);
        body.enable = true;
        body.updateFromGameObject();
        this.time.delayedCall(900, () => {
          body.enable = false;
          visual.setVisible(false);
          this.time.delayedCall(1700, cycle);
        });
      };
      this.time.delayedCall(definition.delayMs ?? 0, cycle);
    }

    // Swinging forest logs sweep sideways across elevated paths.
    for (const definition of level.swingingLogs ?? []) {
      const x = definition.x * TILE;
      const y = definition.y * TILE;
      const visual = this.add
        .image(x, y, "forest_swinging_log")
        .setDisplaySize(TILE * 2.2, 20)
        .setDepth(5);
      const zone = this.add.zone(x, y, TILE * 2, 12);
      this.physics.add.existing(zone, true);
      const body = zone.body as Phaser.Physics.Arcade.StaticBody;
      body.enable = true;
      hazards.push(zone);
      this.movingHazards.push(zone);
      this.time.delayedCall(definition.delayMs ?? 0, () => {
        this.tweens.add({
          targets: [visual, zone],
          x: x + TILE * 2.5,
          y: y + TILE * 0.6,
          duration: 1100,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
          onUpdate: () => body.updateFromGameObject(),
        });
      });
    }

    this.portal = new Portal(this, level.portal.x * TILE, groundY);
    if (this.boss) {
      (this.portal.trigger.body as Phaser.Physics.Arcade.StaticBody).enable = false;
      this.portal.setAlpha(0.35);
      this.physics.add.overlap(this.player, this.boss, () => this.hurt(false));
    }
    setupCollisions(
      this,
      {
        player: this.player,
        solids: [...solids, ...movingBodies],
        crystals,
        enemies,
        portal: this.portal,
        hazards,
      },
      {
        onCrystal: (crystal) => this.collect(crystal),
        onStomp: (enemy) => this.stomp(enemy),
        onEnemyHit: () => this.hurt(false),
        onHazard: () => this.hurt(false),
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
      SoundManager.stopMusic();
    });

    const camera = this.cameras.main;
    camera.setBounds(0, 0, worldWidth, GAME_HEIGHT);
    camera.setRoundPixels(true);
    camera.startFollow(this.player, true, 0.15, 0.15);
    camera.fadeIn(250);
    this.emitHud("hud");
  }


  private createVillageMode(worldWidth: number, worldHeight: number): void {
    const level = this.level;
    this.physics.world.gravity.set(0, 0);
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);
    this.physics.world.setBoundsCollision(true, true, true, true);

    const ground = this.add.graphics().setDepth(-20);
    ground.fillStyle(0x6f9c50, 1).fillRect(0, 0, worldWidth, worldHeight);
    for (let y = 8; y < worldHeight; y += 32) {
      for (let x = 8; x < worldWidth; x += 32) {
        const seed = ((x * 17 + y * 31) % 11);
        if (seed < 4) {
          ground.fillStyle(seed === 0 ? 0x83ad5c : 0x789f52, 0.7);
          ground.fillRect(x, y, 2, 2);
          ground.fillRect(x + 11, y + 17, 2, 2);
        }
      }
    }

    const paths = this.add.graphics().setDepth(-10);
    paths.fillStyle(0xc6ad78, 1);
    paths.fillRect(0, 475, worldWidth, 78);
    paths.fillRect(710, 0, 86, worldHeight);
    paths.fillRoundedRect(520, 380, 460, 260, 18);
    paths.fillStyle(0xd9c18c, 0.8);
    paths.fillRect(0, 475, worldWidth, 5);
    paths.fillRect(710, 0, 5, worldHeight);

    const solids = this.physics.add.staticGroup();
    const addObstacle = (x: number, y: number, width: number, height: number) => {
      const obstacle = this.add.rectangle(x, y, width, height, 0x000000, 0).setDepth(-1);
      solids.add(obstacle);
      return obstacle;
    };

    const art = this.add.graphics().setDepth(2);
    const addHouse = (x: number, y: number, width: number, height: number, roof: number, label: string) => {
      art.fillStyle(0x3c5032, 0.3).fillEllipse(x + width / 2, y + height + 9, width + 18, 18);
      art.fillStyle(0x8d6849, 1).fillRect(x, y + 25, width, height - 25);
      art.fillStyle(0xe0c69a, 1).fillRect(x + 7, y + 31, width - 14, height - 36);
      art.fillStyle(roof, 1).fillTriangle(x - 12, y + 30, x + width / 2, y - 18, x + width + 12, y + 30);
      art.lineStyle(3, 0x573b32, 1).strokeTriangle(x - 12, y + 30, x + width / 2, y - 18, x + width + 12, y + 30);
      art.fillStyle(0x68452f, 1).fillRect(x + width / 2 - 10, y + height - 31, 20, 31);
      art.fillStyle(0x7ab5c7, 1).fillRect(x + 16, y + 43, 17, 16);
      art.fillStyle(0x7ab5c7, 1).fillRect(x + width - 33, y + 43, 17, 16);
      art.lineStyle(2, 0xf0dfb6, 1);
      art.strokeRect(x + 16, y + 43, 17, 16);
      art.strokeRect(x + width - 33, y + 43, 17, 16);
      art.fillStyle(0x49372e, 1).fillRect(x + 8, y + height - 8, width - 16, 5);
      this.add.text(x + width / 2, y + height + 15, label, {
        fontFamily: "monospace", fontSize: "9px", color: "#fff2ce",
        backgroundColor: "#30442acc", padding: { x: 4, y: 2 },
      }).setOrigin(0.5).setDepth(4);
      addObstacle(x + width / 2, y + height / 2 + 10, width - 8, height - 22);
    };

    addHouse(150, 145, 142, 112, 0x9d5547, "CASA");
    addHouse(485, 105, 142, 112, 0x637f9c, "ALFAIATARIA");
    addHouse(865, 145, 150, 116, 0x9d5547, "CASA");
    addHouse(1110, 360, 150, 112, 0x8c6a9d, "POUSADA");
    addHouse(170, 700, 150, 112, 0x8c6a9d, "CASA");
    addHouse(505, 735, 150, 112, 0x9b7848, "FERREIRO");

    const trees: [number, number][] = [
      [75, 105], [370, 110], [760, 90], [1080, 115], [1380, 130],
      [95, 350], [390, 335], [1190, 260], [1390, 390], [90, 650],
      [390, 850], [760, 900], [940, 835], [1370, 740], [1160, 600],
    ];
    for (const [x, y] of trees) {
      art.fillStyle(0x60462e, 1).fillRect(x - 5, y + 3, 10, 22);
      art.fillStyle(0x2e673d, 1).fillCircle(x, y - 8, 23);
      art.fillStyle(0x4b8b4b, 1).fillCircle(x - 10, y - 17, 13);
      art.fillStyle(0x6ba956, 1).fillCircle(x + 9, y - 20, 11);
      addObstacle(x, y + 3, 19, 18);
    }

    // Central well, pond, bridges and market stalls create distinct landmarks.
    art.fillStyle(0x4b8e9a, 1).fillEllipse(300, 500, 145, 88);
    art.lineStyle(5, 0xe4d6ae, 1).strokeEllipse(300, 500, 145, 88);
    art.fillStyle(0x8d7450, 1).fillRect(278, 478, 44, 34);
    art.fillStyle(0xc9ad76, 1).fillRect(273, 472, 54, 10);
    art.fillStyle(0x397f91, 1).fillRect(285, 487, 30, 20);
    addObstacle(300, 500, 54, 40);

    art.fillStyle(0x805b38, 1).fillRect(850, 650, 92, 10);
    art.fillStyle(0xd7b16c, 1).fillTriangle(842, 650, 896, 600, 950, 650);
    art.fillStyle(0xb94e42, 1).fillRect(860, 650, 72, 22);
    art.fillStyle(0xf1dca7, 1).fillRect(860, 674, 72, 5);
    addObstacle(896, 665, 88, 20);
    art.fillStyle(0x7b5b38, 1).fillRect(700, 470, 100, 10);
    art.fillStyle(0xd4c08f, 1).fillRect(705, 450, 90, 20);
    art.fillStyle(0x7a4f38, 1).fillRect(710, 455, 80, 15);
    art.fillStyle(0xf0d08a, 1).fillRect(710, 435, 80, 20);
    art.fillStyle(0x9c4d43, 1).fillRect(710, 435, 80, 5);
    addObstacle(750, 470, 90, 15);

    // Stone path markers and a few flower patches make exploration readable.
    const decor = this.add.graphics().setDepth(1);
    for (let i = 0; i < 36; i++) {
      const x = 40 + ((i * 173) % (worldWidth - 80));
      const y = 40 + ((i * 97) % (worldHeight - 80));
      decor.fillStyle(i % 2 ? 0xf0d36f : 0xe8a8b5, 1);
      decor.fillCircle(x, y, 2);
      decor.fillStyle(0x3f7b3d, 1).fillRect(x - 1, y + 2, 2, 5);
    }

    this.player = new Player(this, (level.spawn.x * TILE) + TILE / 2, ((level.spawn.y ?? 30) * TILE) + TILE / 2);
    this.player.arcadeBody.setAllowGravity(false).setSize(10, 12).setOffset(3, 3);
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(this.player.y + 8);
    this.player.setAgility(this.agility);
    this.safePoint = { x: this.player.x, y: this.player.y };
    this.physics.add.collider(this.player, solids);

    const crystals = level.crystals.map((point, index) =>
      new Crystal(this, point.x * TILE + TILE / 2, point.y * TILE + TILE / 2, index),
    );
    for (const crystal of crystals) {
      this.physics.add.overlap(this.player, crystal, () => this.collect(crystal));
    }

    this.createTreasureChests(0);
    if (this.hasShield) {
      this.shieldVisual = this.add.rectangle(this.player.x + 13, this.player.y, 8, 16, 0x9ed9e8)
        .setStrokeStyle(2, 0xe8f8ff).setDepth(this.player.y + 10).setVisible(false);
    }
    if (this.weapon) {
      this.weaponSprite = this.add.image(this.player.x, this.player.y, this.weapon === "sword" ? "sword_icon" : "bow_icon")
        .setDisplaySize(this.weapon === "sword" ? 16 : 20, this.weapon === "sword" ? 16 : 20)
        .setDepth(this.player.y + 9);
    }

    const exitX = (level.portal.x * TILE) + TILE / 2;
    const exitY = ((level.portal.y ?? 31) * TILE) + TILE / 2;
    this.portal = new Portal(this, exitX, exitY + 14);
    this.physics.add.overlap(this.player, this.portal.trigger, () => this.finish());

    this.controls = new Controls(this, this.registry.get(REGISTRY_KEYS.virtualInput) as VirtualInput);
    const onResume = () => this.controls.reset();
    this.events.on(Phaser.Scenes.Events.RESUME, onResume);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.RESUME, onResume);
      SoundManager.stopMusic();
    });

    const camera = this.cameras.main;
    camera.setBounds(0, 0, worldWidth, worldHeight);
    camera.setRoundPixels(true);
    camera.startFollow(this.player, true, 0.12, 0.12);
    camera.fadeIn(250);
    this.bus.emit("healthChanged", { health: this.health, maxHealth: this.maxHealth });
    this.emitHud("hud");
  }

  override update(time: number): void {
    if (this.state !== "playing") return;
    if (this.level.theme === "village") {
      const input = this.controls.read();
      this.player.moveTopDown(input, 0);
      this.updateTreasureChests(input);
      this.updateShieldBlock(input.blockHeld);
      this.updateWeaponSprite();
      if (input.potionPressed) this.useHealthPotion();
      if (input.attackPressed) this.attackTargets(time);
      return;
    }
    this.background.update(this.cameras.main.scrollX, time);

    for (const hazard of this.movingHazards) {
      (hazard.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
    }

    for (const platform of this.movingPlatforms) {
      const dx = platform.sprite.x - platform.lastX;
      const dy = platform.sprite.y - platform.lastY;
      const body = this.player.arcadeBody;
      const platformLeft = platform.sprite.x - platform.sprite.displayWidth / 2;
      const platformRight = platform.sprite.x + platform.sprite.displayWidth / 2;
      const standingOnPlatform =
        body.bottom >= platform.sprite.y - TILE / 2 - 3 &&
        body.bottom <= platform.sprite.y + 4 &&
        body.right > platformLeft &&
        body.left < platformRight;
      if (standingOnPlatform && this.player.onGround) {
        this.player.setPosition(this.player.x + dx, this.player.y + dy);
      }
      platform.lastX = platform.sprite.x;
      platform.lastY = platform.sprite.y;
      platform.body.updateFromGameObject();
    }

    const player = this.player;
    const input = this.controls.read();
    player.move(input, time);
    this.updateWeaponChest(input);
    this.updateTreasureChests(input);
    this.updateShieldBlock(input.blockHeld);
    this.updateCheckpoint(input);
    this.updateWeaponSprite();
    if (input.potionPressed) this.useHealthPotion();
    if (input.attackPressed) this.attackTargets(time);
    this.updateBossBar();
    if (player.onGround && !player.invulnerable) {
      this.safePoint = { x: player.x, y: player.y };
    }
    if (player.y > GAME_HEIGHT + 32) this.hurt(true);
  }

  private createTreasureChests(groundY: number): void {
    for (const definition of this.level.chests ?? []) {
      const x = definition.x * TILE + TILE / 2;
      const opened = this.openedChestIds.has(definition.id);
      const chestY = definition.y !== undefined ? definition.y * TILE + TILE / 2 : groundY - 8;
      const base = this.add.rectangle(x, chestY, 17, 12, 0x8b542f).setStrokeStyle(2, 0x3e2b20).setDepth(chestY + 5);
      const lid = this.add.rectangle(x, chestY - 8, 19, 6, opened ? 0x765a42 : 0xc58a43).setStrokeStyle(2, 0x3e2b20).setDepth(chestY + 6);
      this.add.rectangle(x, chestY - 1, 3, 7, 0xf2d36f).setDepth(chestY + 7);
      const prompt = this.add.text(x, chestY - 30, opened ? "BAU ABERTO" : "E  ABRIR BAU", {
        fontFamily: "monospace", fontSize: "7px", color: "#fff0bd",
        backgroundColor: "#182a2acc", padding: { x: 4, y: 3 },
      }).setOrigin(0.5).setDepth(24).setVisible(false);
      if (opened) lid.setAngle(-18).setY(chestY - 12);
      this.treasureChests.push({ id: definition.id, x, y: chestY, reward: definition.reward, ...(definition.amount !== undefined ? { amount: definition.amount } : {}), base, lid, prompt });
    }
  }

  private updateTreasureChests(input: ReturnType<Controls["read"]>): void {
    for (const chest of this.treasureChests) {
      const opened = this.openedChestIds.has(chest.id);
      const close = Phaser.Math.Distance.Between(this.player.x, this.player.y, chest.x, chest.y) < 34;
      chest.prompt.setVisible(close);
      if (!close) continue;
      chest.prompt.setText(opened ? "BAU ABERTO" : "E  ABRIR BAU");
      if (!opened && input.interactPressed) this.openTreasureChest(chest);
    }
  }

  private openTreasureChest(chest: TreasureChestState): void {
    if (this.openedChestIds.has(chest.id)) return;
    this.openedChestIds.add(chest.id);
    chest.lid.setAngle(-24).setY(chest.lid.y - 5).setFillStyle(0x765a42);
    chest.prompt.setText("BAU ABERTO");
    this.bus.emit("chestOpened", { chestId: chest.id, reward: chest.reward });
    let message = "BAU VAZIO!";
    if (chest.reward === "crystals") {
      const amount = chest.amount ?? 1;
      this.score.collectCrystals(amount);
      this.bus.emit("experience", { amount: amount * 5, source: "crystal" });
      message = `+ ${amount} CRISTAIS`;
    } else if (chest.reward === "points") {
      const amount = chest.amount ?? 50;
      this.score.addPoints(amount);
      message = `+ ${amount} PONTOS`;
    } else if (chest.reward === "sword") {
      this.equipWeapon("sword");
      message = "ESPADA ENCONTRADA!";
    } else if (chest.reward === "shield") {
      this.hasShield = true;
      if (!this.shieldVisual) this.shieldVisual = this.add.rectangle(this.player.x + 13, this.player.y - 3, 8, 20, 0x9ed9e8).setStrokeStyle(2, 0xe8f8ff).setDepth(15).setVisible(false);
      message = "ESCUDO ENCONTRADO!";
    }
    const label = this.add.text(chest.x, chest.lid.y - 22, message, {
      fontFamily: "monospace", fontSize: "8px", color: "#fff1a8",
      backgroundColor: "#17251ddd", padding: { x: 4, y: 3 },
    }).setOrigin(0.5).setDepth(28);
    this.tweens.add({ targets: label, y: label.y - 15, alpha: 0, duration: 1200, onComplete: () => label.destroy() });
    this.cameras.main.flash(120, 220, 190, 110);
    SoundManager.play("crystal");
    this.emitHud("hud");
  }

  private updateShieldBlock(blockHeld: boolean): void {
    this.shieldBlocking = this.hasShield && blockHeld;
    if (!this.shieldVisual) return;
    const direction = this.player.flipX ? -1 : 1;
    this.shieldVisual.setPosition(this.player.x + direction * 13, this.player.y - 3)
      .setDepth(this.player.y + 10)
      .setVisible(this.shieldBlocking).setAngle(direction < 0 ? -8 : 8);
  }

  private createCheckpointDefinitions(): { id: string; x: number }[] {
    const spawn = this.level.spawn.x;
    const portal = this.level.portal.x;
    const candidates = this.level.ground
      .map((segment) => ({ x: segment.x + Math.floor(segment.w / 2) }))
      .filter((segment) => segment.x > spawn + 12 && segment.x < portal - 12);
    if (candidates.length < 2) return [];
    const first = candidates[Math.floor(candidates.length / 3)]!;
    const second = candidates[Math.floor((candidates.length * 2) / 3)]!;
    return [
      { id: "altar-1", x: first.x },
      ...(second.x !== first.x ? [{ id: "altar-2", x: second.x }] : []),
    ];
  }

  private createCheckpointAltars(groundY: number): void {
    for (const point of this.checkpointSpots) {
      const glow = this.add.circle(point.x, groundY - 7, 15, 0x76d8d0, 0.13).setDepth(4);
      const base = this.add.rectangle(point.x, groundY - 3, 22, 6, 0x314e4a).setDepth(5);
      const stone = this.add.rectangle(point.x, groundY - 11, 12, 15, 0x78918a).setDepth(6);
      const rune = this.add.star(point.x, groundY - 13, 4, 2, 5, 0xc4f5d7).setDepth(7);
      this.tweens.add({ targets: [glow, rune], alpha: 0.45, scale: 1.18, duration: 900, yoyo: true, repeat: -1 });
      this.checkpointObjects.push(glow, base, stone, rune);
    }
    if (this.checkpointSpots.length) {
      this.checkpointPrompt = this.add.text(0, 0, "E  ATIVAR ALTAR", {
        fontFamily: "monospace", fontSize: "7px", color: "#e4ffe9",
        backgroundColor: "#142b27dd", padding: { x: 4, y: 3 },
      }).setOrigin(0.5).setDepth(25).setVisible(false);
    }
  }

  private updateCheckpoint(input: ReturnType<Controls["read"]>): void {
    if (!this.checkpointPrompt) return;
    const nearby = this.checkpointSpots.find((point) =>
      Math.abs(this.player.x - point.x) < 25 && Math.abs(this.player.y - point.y) < 34,
    );
    if (!nearby) {
      this.checkpointPrompt.setVisible(false);
      return;
    }
    const active = this.checkpointId === nearby.id;
    this.checkpointPrompt.setText(active ? "ALTAR ATIVADO" : "E  ATIVAR ALTAR");
    this.checkpointPrompt.setPosition(nearby.x, nearby.y - 28).setVisible(true);
    if (!active && input.interactPressed) {
      this.checkpointId = nearby.id;
      this.safePoint = { x: nearby.x, y: nearby.y };
      this.bus.emit("checkpointChanged", { levelId: this.level.id, checkpointId: nearby.id });
      this.checkpointPrompt.setText("CHECKPOINT SALVO!");
      this.cameras.main.flash(180, 130, 220, 170);
      SoundManager.play("crystal");
    }
  }

  private updateWeaponChest(input: ReturnType<Controls["read"]>): void {
    if (!this.weaponChest || !this.weaponPrompt) return;
    const close = Math.abs(this.player.x - this.weaponChest.x) < 38 &&
      Math.abs(this.player.y - this.weaponChest.y) < 52;
    if (!close && this.chestOpen) {
      this.chestOpen = false;
      this.weaponChoiceObjects.forEach((object) => object.destroy());
      this.weaponChoiceObjects = [];
    }
    if (!this.weapon && close && !this.chestOpen) {
      this.weaponPrompt.setText("E  ABRIR BAU").setVisible(true);
    } else if (!this.chestOpen && !this.weapon) {
      this.weaponPrompt.setVisible(false);
    }
    if (!this.weapon && close && input.interactPressed) {
      this.chestOpen = true;
      this.showWeaponChoices();
    }
    if (!this.chestOpen) return;
    if (input.swordPressed || (this.swordKey && Phaser.Input.Keyboard.JustDown(this.swordKey))) this.equipWeapon("sword");
    if (input.bowPressed || (this.bowKey && Phaser.Input.Keyboard.JustDown(this.bowKey))) this.equipWeapon("bow");
  }

  private showWeaponChoices(): void {
    if (!this.weaponPrompt || !this.weaponChest) return;
    this.weaponPrompt.setVisible(false);
    this.weaponChoiceObjects.forEach((object) => object.destroy());
    this.weaponChoiceObjects = [];
    const x = this.weaponChest.x;
    const y = this.weaponChest.y - 42;
    const panel = this.add.graphics().setDepth(24);
    panel.fillStyle(0x101b25, 0.96).fillRoundedRect(x - 48, y - 20, 96, 38, 4);
    panel.lineStyle(2, 0xd7bd72, 1).strokeRoundedRect(x - 48, y - 20, 96, 38, 4);
    const sword = this.add.image(x - 23, y - 5, "sword_icon").setDisplaySize(16, 16).setDepth(25);
    const bow = this.add.image(x + 23, y - 5, "bow_icon").setDisplaySize(16, 16).setDepth(25);
    const swordLabel = this.add.text(x - 23, y + 9, "1 ESPADA", { fontFamily: "monospace", fontSize: "5px", color: "#fff0bd" }).setOrigin(0.5).setDepth(25);
    const bowLabel = this.add.text(x + 23, y + 9, "2 ARCO", { fontFamily: "monospace", fontSize: "5px", color: "#fff0bd" }).setOrigin(0.5).setDepth(25);
    this.weaponChoiceObjects = [panel, sword, bow, swordLabel, bowLabel];
    this.cameras.main.flash(90, 180, 210, 150);
  }

  private equipWeapon(weapon: "sword" | "bow"): void {
    this.weapon = weapon;
    this.bus.emit("weaponChanged", { weapon });
    this.chestOpen = false;
    this.weaponChoiceObjects.forEach((object) => object.destroy());
    this.weaponChoiceObjects = [];
    this.weaponChest?.setTint(0x9fce8b);
    this.weaponPrompt?.setText(weapon === "sword" ? "ESPADA EQUIPADA  [J]" : "ARCO EQUIPADO  [J]");
    this.weaponPrompt?.setVisible(true);
    this.weaponSprite?.destroy();
    const weaponSize = weapon === "sword" ? 16 : 20;
    this.weaponSprite = this.add.image(this.player.x, this.player.y, weapon === "sword" ? "sword_icon" : "bow_icon")
      .setDisplaySize(weaponSize, weaponSize).setDepth(14);
    this.cameras.main.flash(120, 150, 210, 120);
  }

  private updateWeaponSprite(): void {
    if (!this.weaponSprite || !this.weapon) return;
    const direction = this.player.flipX ? -1 : 1;
    this.weaponSprite
      .setPosition(this.player.x + direction * 9, this.player.y - 5)
      .setDepth(this.player.y + 9)
      .setFlipX(direction < 0);
    if (!this.weaponSwinging) {
      this.weaponSprite.setAngle(
        this.weapon === "sword" ? (direction < 0 ? 35 : -35) : direction < 0 ? 180 : 0,
      );
    }
  }

  private useHealthPotion(): void {
    if (this.potions <= 0 || this.health >= this.maxHealth) return;
    this.potions -= 1;
    const healing = 30 + this.magic * 2;
    this.health = Math.min(this.maxHealth, this.health + healing);
    this.bus.emit("healthChanged", { health: this.health, maxHealth: this.maxHealth });
    this.bus.emit("potionChanged", { amount: this.potions });
    this.emitHud("hud");
    this.cameras.main.flash(120, 100, 220, 150);
    SoundManager.play("crystal");
    const label = this.add.text(this.player.x, this.player.y - 30, `+${healing} HP`, {
      fontFamily: "monospace", fontSize: "8px", color: "#a8ffba",
      backgroundColor: "#163322dd", padding: { x: 3, y: 2 },
    }).setOrigin(0.5).setDepth(28);
    this.tweens.add({ targets: label, y: label.y - 18, alpha: 0, duration: 550, onComplete: () => label.destroy() });
  }

  private spawnPotionDrop(x: number, y: number): void {
    if (this.potions >= 5) return;
    const icon = this.add.graphics().setDepth(18);
    icon.fillStyle(0x8ce6b2, 1).fillRoundedRect(x - 4, y - 5, 8, 10, 2);
    icon.fillStyle(0xe7fff0, 1).fillRect(x - 2, y - 8, 4, 3);
    icon.fillStyle(0x4f9e78, 1).fillRect(x - 3, y, 6, 3);
    icon.lineStyle(1, 0x183c32, 1).strokeRoundedRect(x - 4, y - 5, 8, 10, 2);
    const pickup = this.add.zone(x, y, 16, 18);
    this.physics.add.existing(pickup, true);
    this.physics.add.overlap(this.player, pickup, () => {
      if (!pickup.active || this.potions >= 5) return;
      this.potions += 1;
      pickup.destroy();
      icon.destroy();
      this.bus.emit("potionChanged", { amount: this.potions });
      this.emitHud("hud");
      SoundManager.play("crystal");
      this.cameras.main.flash(90, 120, 230, 170);
    });
    this.tweens.add({ targets: icon, y: y - 4, duration: 650, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.time.delayedCall(12000, () => { if (pickup.active) pickup.destroy(); if (icon.active) icon.destroy(); });
  }

  private attackTargets(time: number): void {
    if (time - this.bossLastHit < 420) return;
    this.bossLastHit = time;
    const direction = this.player.flipX ? -1 : 1;

    if (!this.weapon) {
      const fist = this.add.circle(this.player.x + direction * 17, this.player.y - 7, 7, 0xe9b98b).setStrokeStyle(2, 0x7a4a34).setDepth(18);
      this.tweens.add({ targets: fist, x: fist.x + direction * 9, scale: 0.4, alpha: 0, duration: 110, onComplete: () => fist.destroy() });
      let hit = false;
      for (const target of this.enemies) {
        const dx = target.x - this.player.x;
        if (target.active && !target.dead && dx * direction > 0 && dx * direction < 29 && Math.abs(target.y - this.player.y) < 27) {
          if (target.takeWeaponHit(direction, 1)) { this.spawnImpact(target.x, target.y - 10); if (target.dead) this.rewardEnemyExperience(target); hit = true; }
        }
      }
      if (hit) this.cameras.main.shake(55, 0.0018);
      return;
    }

    if (this.weapon === "sword") {
      const slashX = this.player.x + direction * 19;
      const slashY = this.player.y - 8;
      const slash = this.add.graphics().setDepth(18);
      slash.lineStyle(5, 0x58cfff, 0.95);
      slash.beginPath();
      slash.arc(slashX, slashY, 20, direction > 0 ? -1.15 : 2.0, direction > 0 ? 1.0 : 4.15, false);
      slash.strokePath();
      slash.lineStyle(2, 0xe8fbff, 1);
      slash.beginPath();
      slash.arc(slashX, slashY, 16, direction > 0 ? -1.05 : 2.1, direction > 0 ? 0.9 : 4.2, false);
      slash.strokePath();
      this.tweens.add({
        targets: slash,
        alpha: 0,
        scale: 1.28,
        duration: 170,
        ease: "Quad.easeOut",
        onComplete: () => slash.destroy(),
      });

      if (this.weaponSprite) {
        this.weaponSwinging = true;
        this.weaponSprite.setVisible(true).setAngle(direction > 0 ? -82 : 82);
        this.tweens.add({
          targets: this.weaponSprite,
          angle: direction > 0 ? 82 : -82,
          scaleX: 1.18,
          scaleY: 1.12,
          duration: 105,
          yoyo: true,
          ease: "Quad.easeOut",
          onComplete: () => {
            this.weaponSwinging = false;
            const weaponSize = this.weapon === "sword" ? 16 : 20;
            this.weaponSprite?.setDisplaySize(weaponSize, weaponSize);
            this.updateWeaponSprite();
          },
        });
      }

      let hitSomething = false;
      for (const target of this.enemies) {
        if (!target.active || target.dead) continue;
        const dx = target.x - this.player.x;
        const dy = Math.abs(target.y - this.player.y);
        if (dx * direction > 0 && dx * direction < 42 && dy < 32) {
          if (target.takeWeaponHit(direction, Math.max(1, Math.floor(this.strength / 10)))) {
            this.spawnImpact(target.x, target.y - 10);
            if (target.dead) this.rewardEnemyExperience(target);
            hitSomething = true;
          }
        }
      }
      if (
        this.boss &&
        this.bossHealth > 0 &&
        (this.boss.x - this.player.x) * direction > 0 &&
        Math.abs(this.boss.x - this.player.x) < 50 &&
        Math.abs(this.boss.y - this.player.y) < 60
      ) {
        this.damageBoss();
        this.spawnImpact(this.boss.x, this.boss.y - 28);
        hitSomething = true;
      }
      if (hitSomething) this.cameras.main.shake(75, 0.0028);
      return;
    }

    // Bow recoil: the weapon bends back briefly, then returns to its ready pose.
    if (this.weaponSprite) {
      this.weaponSwinging = true;
      this.tweens.add({
        targets: this.weaponSprite,
        angle: direction > 0 ? -12 : 192,
        scaleX: 0.88,
        duration: 75,
        yoyo: true,
        onComplete: () => {
          this.weaponSwinging = false;
          const weaponSize = this.weapon === "sword" ? 16 : 20;
          this.weaponSprite?.setDisplaySize(weaponSize, weaponSize);
          this.updateWeaponSprite();
        },
      });
    }

    const arrow = this.add
      .image(this.player.x + direction * 13, this.player.y - 10, "arrow_projectile")
      .setDisplaySize(18, 7)
      .setDepth(16)
      .setFlipX(direction < 0);
    const trail = this.add.graphics().setDepth(15);
    let hit = false;
    this.tweens.add({
      targets: arrow,
      x: arrow.x + direction * 190,
      duration: 430,
      ease: "Linear",
      onUpdate: () => {
        if (hit || !arrow.active) return;
        trail.clear();
        trail.lineStyle(2, 0x9feaff, 0.42);
        trail.lineBetween(arrow.x - direction * 11, arrow.y, arrow.x, arrow.y);
        const target = this.enemies.find(
          (candidate) =>
            candidate.active &&
            !candidate.dead &&
            Math.abs(arrow.x - candidate.x) < 13 &&
            Math.abs(arrow.y - (candidate.y - 10)) < 20,
        );
        if (target && target.takeWeaponHit(direction, Math.max(1, Math.floor(this.strength / 10)))) {
          hit = true;
          this.spawnImpact(target.x, target.y - 10);
          if (target.dead) this.rewardEnemyExperience(target);
          arrow.destroy();
          trail.destroy();
          return;
        }
        if (
          this.boss &&
          this.bossHealth > 0 &&
          Math.abs(arrow.x - this.boss.x) < 23 &&
          Math.abs(arrow.y - (this.boss.y - 28)) < 34
        ) {
          hit = true;
          this.damageBoss();
          this.spawnImpact(this.boss.x, this.boss.y - 28);
          arrow.destroy();
          trail.destroy();
        }
      },
      onComplete: () => {
        if (arrow.active) arrow.destroy();
        if (trail.active) trail.destroy();
      },
    });
  }

  private spawnImpact(x: number, y: number): void {
    const burst = this.add.graphics().setDepth(22);
    burst.lineStyle(2, 0xffe7a0, 1);
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      burst.lineBetween(
        x + Math.cos(angle) * 3,
        y + Math.sin(angle) * 3,
        x + Math.cos(angle) * 10,
        y + Math.sin(angle) * 10,
      );
    }
    burst.fillStyle(0xffffff, 1).fillCircle(x, y, 2);
    this.tweens.add({
      targets: burst,
      alpha: 0,
      scale: 1.7,
      duration: 160,
      ease: "Quad.easeOut",
      onComplete: () => burst.destroy(),
    });

    const colors = [0xfff0a6, 0x9feaff, 0xffffff, 0x83d9ff, 0xffc96b];
    for (let i = 0; i < colors.length; i++) {
      const angle = (Math.PI * 2 * i) / colors.length;
      const distance = 7 + (i % 2) * 5;
      const particle = this.add
        .rectangle(x, y, 2, 2, colors[i]!)
        .setDepth(23);
      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
        alpha: 0,
        scale: 0.35,
        duration: 190 + (i % 3) * 25,
        ease: "Quad.easeOut",
        onComplete: () => particle.destroy(),
      });
    }
  }

  private damageBoss(): void {
    if (!this.boss || this.bossHealth <= 0) return;
    this.bossHealth -= Math.max(1, Math.floor(this.strength / 10));
    this.boss.setTint(0xffffff);
    this.tweens.add({ targets: this.boss, x: this.boss.x + (this.player.flipX ? 7 : -7), duration: 55, yoyo: true });
    this.time.delayedCall(110, () => this.boss?.clearTint());
    this.cameras.main.shake(90, 0.003);
    if (this.bossHealth <= 0) {
      this.bossHealth = 0;
      this.bus.emit("experience", { amount: 100, source: "boss" });
      this.boss.disableBody(true, true);
      this.bossLabel?.setText("GUARDIÃO DERROTADO!");
      const portalBody = this.portal.trigger.body as Phaser.Physics.Arcade.StaticBody;
      portalBody.enable = true;
      this.portal.setAlpha(1);
      this.cameras.main.flash(250, 160, 210, 130);
      this.add.text(this.player.x, this.player.y - 42, "PORTAL LIBERADO!", {
        fontFamily: "monospace", fontSize: "9px", color: "#e8f4b4",
        backgroundColor: "#1c3428", padding: { x: 4, y: 3 },
      }).setOrigin(0.5).setDepth(25);
    }
  }

  private updateBossBar(): void {
    if (!this.bossBar || !this.bossLabel || this.bossHealth <= 0) return;
    this.bossBar.clear();
    this.bossBar.fillStyle(0x17231d, 0.9).fillRoundedRect(12, 43, 112, 7, 2);
    this.bossBar
      .fillStyle(0x9bc46c, 1)
      .fillRoundedRect(13, 44, 110 * (this.bossHealth / this.bossMaxHealth), 5, 2);
  }

  private snapshot(): HudState {
    return {
      lives: 0,
      health: this.health,
      maxHealth: this.maxHealth,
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
    this.bus.emit("experience", { amount: 5, source: "crystal" });
    SoundManager.play("crystal");
    this.emitHud("hud");
  }

  private stomp(enemy: Enemy): void {
    if (this.state !== "playing") return;
    enemy.defeat();
    this.player.bounce(enemy.kind === "bat" ? -430 : undefined);
    this.score.defeatEnemy();
    this.rewardEnemyExperience(enemy);
    SoundManager.play("enemy");
    this.emitHud("hud");
  }

  private rewardEnemyExperience(enemy: Enemy): void {
    const amount =
      enemy.kind === "beast" ? 25 : enemy.kind === "zombie" ? 20 : enemy.kind === "bat" ? 15 : 10;
    this.bus.emit("experience", { amount, source: "enemy" });
    this.defeatedEnemies += 1;
    if (this.defeatedEnemies % 3 === 0 && this.potions < 5) {
      this.spawnPotionDrop(enemy.x, enemy.y - 8);
    }
  }

  private hurt(fell: boolean): void {
    if (this.state !== "playing") return;
    if (!fell && this.shieldBlocking) {
      this.cameras.main.flash(70, 130, 205, 230);
      SoundManager.play("crystal");
      return;
    }
    if (!fell && this.player.invulnerable) return;

    const incomingDamage = fell ? 35 : 25;
    const reducedDamage = Math.max(10, Math.round(incomingDamage - this.defense * 0.5));
    this.health = Math.max(0, this.health - reducedDamage);
    SoundManager.play("damage");
    this.bus.emit("healthChanged", { health: this.health, maxHealth: this.maxHealth });
    this.emitHud("hud");
    this.cameras.main.shake(160, 0.008);

    if (this.health <= 0) {
      // Death costs health, not campaign progress: XP and equipment remain untouched.
      this.health = Math.max(1, Math.ceil(this.maxHealth * 0.5));
      this.bus.emit("healthChanged", { health: this.health, maxHealth: this.maxHealth });
      this.cameras.main.flash(260, 100, 40, 70);
    }
    this.player.respawnAt(this.safePoint.x, this.safePoint.y);
    this.emitHud("hud");
  }

  private finish(): void {
    if (this.state !== "playing") return;
    this.state = "finishing";
    this.player.freeze();
    SoundManager.play("complete");
    SoundManager.stopMusic();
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
