import * as Phaser from "phaser";
import { ANIM, TEX } from "../assets/textures";

export type EnemyKind = "slime" | "bat" | "zombie" | "beast";

/** Reusable ground and flying enemies. Bats provide a stronger bounce. */
export class Enemy extends Phaser.Physics.Arcade.Sprite {
  dead = false;
  private health = 2;
  private hitLocked = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    surfaceY: number,
    private minX: number,
    private maxX: number,
    private speed = 28,
    readonly kind: EnemyKind = "slime",
  ) {
    const texture =
      kind === "bat"
        ? TEX.bat
        : kind === "zombie"
          ? "dark_zombie"
          : kind === "beast"
            ? "dark_beast"
            : TEX.slimeA;
    super(scene, x, surfaceY, texture);
    this.setOrigin(0.5, kind === "bat" ? 0.5 : 1);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(5);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    const size =
      kind === "bat"
        ? [14, 10, 1, 3]
        : kind === "zombie"
          ? [15, 24, 4, 3]
          : kind === "beast"
            ? [24, 15, 3, 4]
            : [12, 9, 2, 3];
    body.setSize(size[0]!, size[1]!).setOffset(size[2]!, size[3]!);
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
    if (this.kind === "zombie") this.setAngle(Math.sin(time / 170) * 3);
    if (this.kind === "beast") this.setAngle(Math.sin(time / 95) * 2);
  }

  takeWeaponHit(direction: number, damage = 1): boolean {
    if (this.dead || this.hitLocked) return false;
    this.health -= Math.max(1, Math.floor(damage));
    this.hitLocked = true;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(direction * 105, 0);
    this.setTint(0xffffff);
    this.scene.time.delayedCall(100, () => {
      if (this.active) this.clearTint();
    });
    this.scene.time.delayedCall(260, () => {
      this.hitLocked = false;
    });
    this.scene.tweens.add({
      targets: this,
      x: this.x + direction * 5,
      y: this.y - 2,
      scaleX: 1.2,
      scaleY: 0.82,
      duration: 65,
      yoyo: true,
      ease: "Quad.easeOut",
    });
    if (this.health <= 0) this.defeat();
    return true;
  }

  defeat(): void {
    if (this.dead) return;
    this.dead = true;
    this.anims.stop();
    (this.body as Phaser.Physics.Arcade.Body).enable = false;
    this.scene.tweens.add({
      targets: this,
      scaleY: 0.12,
      scaleX: 1.5,
      angle: this.flipX ? -24 : 24,
      alpha: 0,
      duration: 300,
      ease: "Back.easeIn",
      onComplete: () => this.destroy(),
    });
  }
}
