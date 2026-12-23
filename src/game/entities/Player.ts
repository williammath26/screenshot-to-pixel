import * as Phaser from "phaser";
import { ANIM, TEX } from "../assets/textures";
import { PHYSICS } from "../config";
import type { InputState } from "../systems/Controls";

export class Player extends Phaser.Physics.Arcade.Sprite {
  invulnerable = false;
  private lastGroundedAt = -Infinity;
  private jumpQueuedAt = -Infinity;
  private blink: Phaser.Tweens.Tween | undefined;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, TEX.heroIdle);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(10);
    this.arcadeBody.setSize(10, 14).setOffset(3, 2);
    this.arcadeBody.setMaxVelocity(PHYSICS.playerSpeed, PHYSICS.maxFallSpeed);
    this.setCollideWorldBounds(true);
  }

  get arcadeBody(): Phaser.Physics.Arcade.Body {
    return this.body as Phaser.Physics.Arcade.Body;
  }

  get onGround(): boolean {
    return this.arcadeBody.blocked.down || this.arcadeBody.touching.down;
  }

  move(input: InputState, time: number): void {
    const body = this.arcadeBody;
    body.setVelocityX(input.direction * PHYSICS.playerSpeed);
    if (input.direction !== 0) this.setFlipX(input.direction < 0);

    if (this.onGround) this.lastGroundedAt = time;
    if (input.jumpPressed) this.jumpQueuedAt = time;

    const canJump = time - this.lastGroundedAt <= PHYSICS.coyoteMs;
    if (canJump && time - this.jumpQueuedAt <= PHYSICS.jumpBufferMs) {
      body.setVelocityY(PHYSICS.jumpVelocity);
      this.lastGroundedAt = -Infinity;
      this.jumpQueuedAt = -Infinity;
    } else if (!input.jumpHeld && body.velocity.y < PHYSICS.jumpCutVelocity) {
      // Releasing the button early makes a shorter jump.
      body.setVelocityY(PHYSICS.jumpCutVelocity);
    }

    if (!this.onGround) {
      this.anims.stop();
      this.setTexture(TEX.heroJump);
    } else if (input.direction !== 0) {
      this.anims.play(ANIM.heroRun, true);
    } else {
      this.anims.stop();
      this.setTexture(TEX.heroIdle);
    }
  }

  bounce(): void {
    this.arcadeBody.setVelocityY(PHYSICS.stompBounce);
    this.lastGroundedAt = -Infinity;
  }

  /** Moves the player back to a safe spot and makes them blink, untouchable, for a moment. */
  respawnAt(x: number, y: number): void {
    this.setPosition(x, y);
    this.arcadeBody.reset(x, y);
    this.invulnerable = true;
    this.blink?.stop();
    this.blink = this.scene.tweens.add({
      targets: this,
      alpha: 0.25,
      duration: 100,
      yoyo: true,
      repeat: Math.floor(PHYSICS.invulnerableMs / 200) - 1,
      onComplete: () => {
        this.setAlpha(1);
        this.invulnerable = false;
      },
    });
  }

  freeze(): void {
    this.blink?.stop();
    this.setAlpha(1);
    this.anims.stop();
    this.arcadeBody.setVelocity(0, 0);
    this.arcadeBody.enable = false;
  }
}
