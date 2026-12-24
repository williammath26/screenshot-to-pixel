import * as Phaser from "phaser";
import { ANIM, TEX } from "../assets/textures";

/** Reusable ground slime or flying bat patrol. Bats provide a stronger bounce. */
export class Enemy extends Phaser.Physics.Arcade.Sprite {
  dead = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    surfaceY: number,
    private minX: number,
    private maxX: number,
    private speed = 28,
    readonly kind: "slime" | "bat" = "slime",
  ) {
    super(scene, x, surfaceY, kind === "bat" ? TEX.bat : TEX.slimeA);
    this.setOrigin(0.5, kind === "bat" ? 0.5 : 1);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(5);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body
      .setSize(kind === "bat" ? 14 : 12, kind === "bat" ? 10 : 9)
      .setOffset(kind === "bat" ? 1 : 2, kind === "bat" ? 3 : 3);
    body.setVelocityX(-this.speed);
    if (kind === "slime") this.anims.play(ANIM.slimeWalk);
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
