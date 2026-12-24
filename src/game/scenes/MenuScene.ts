import * as Phaser from "phaser";
import { ANIM, TEX } from "../assets/textures";
import { GAME_HEIGHT, GAME_WIDTH, SCENES, TILE } from "../config";
import { ParallaxBackground } from "../world/ParallaxBackground";

const GROUND_Y = 14 * TILE;
const SCROLL_SPEED = 45;

/** Animated forest shown behind the start screen. */
export class MenuScene extends Phaser.Scene {
  private background!: ParallaxBackground;
  private ground: Phaser.GameObjects.TileSprite[] = [];
  private scroll = 0;

  constructor() {
    super(SCENES.menu);
  }

  create(): void {
    this.scroll = 0;
    this.background = new ParallaxBackground(this, GROUND_Y);
    this.ground = [
      this.add
        .tileSprite(0, GROUND_Y + TILE, GAME_WIDTH, GAME_HEIGHT - GROUND_Y, TEX.dirt)
        .setOrigin(0),
      this.add.tileSprite(0, GROUND_Y, GAME_WIDTH, TILE, TEX.grass).setOrigin(0),
    ];
    this.add.sprite(96, GROUND_Y - 8, TEX.heroIdle).play(ANIM.heroRun);
    const crystal = this.add.image(GAME_WIDTH - 96, GROUND_Y - 40, TEX.crystal);
    this.tweens.add({
      targets: crystal,
      y: crystal.y - 6,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  override update(_time: number, delta: number): void {
    this.scroll += (delta / 1000) * SCROLL_SPEED;
    this.background.update(this.scroll, this.time.now);
    for (const strip of this.ground) strip.tilePositionX = Math.floor(this.scroll);
  }
}
