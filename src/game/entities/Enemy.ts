import * as Phaser from "phaser";
import { ANIM, TEX } from "../assets/textures";

/** A small monster that walks back and forth between two x positions. */
export class Enemy extends Phaser.Physics.Arcade.Sprite {
  dead = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    surfaceY: number,
    private minX: number,
    private maxX: number,
    private speed = 28,
  ) {
    super(scene, x, surfaceY, TEX.slimeA);
    this.setOrigin(0.5, 1);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(5);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(12, 9).setOffset(2, 3);
    body.setVelocityX(-this.speed);
    this.anims.play(ANIM.slimeWalk);
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (this.dead) return;
    if (this.x <= this.minX) {
      this.setVelocityX(this.speed);
      this.setFlipX(true);
    } else if (this.x >= this.maxX) {
      this.setVelocityX(-this.speed);
      this.setFlipX(false);
    }
  }

  /** Squashes the enemy flat and removes it. */
  defeat(): void {
    if (this.dead) return;
    this.dead = true;
    this.anims.stop();
    (this.body as Phaser.Physics.Arcade.Body).enable = false;
    this.scene.tweens.add({
      targets: this,
      scaleY: 0.15,
      scaleX: 1.4,
      alpha: 0,
      duration: 260,
      onComplete: () => this.destroy(),
    });
  }
}
