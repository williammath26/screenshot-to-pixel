import * as Phaser from "phaser";
import { ANIM, TEX } from "../assets/textures";
import { PHYSICS } from "../config";
import { SoundManager } from "../audio/SoundManager";
import type { InputState } from "../systems/Controls";

export class Player extends Phaser.Physics.Arcade.Sprite {
  invulnerable = false;
  private lastGroundedAt = -Infinity;
  private jumpQueuedAt = -Infinity;
  private jumpsUsed = 0;
  private doubleJumpUnlocked = false;
  private movementSpeed: number = PHYSICS.playerSpeed;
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
  setDoubleJumpUnlocked(unlocked: boolean): void {
    this.doubleJumpUnlocked = unlocked;
  }
  setAgility(agility: number): void {
    this.movementSpeed = Math.min(150, PHYSICS.playerSpeed + Math.max(0, agility - 5) * 2);
    this.arcadeBody.setMaxVelocity(this.movementSpeed, PHYSICS.maxFallSpeed);
  }
  move(input: InputState, time: number): void {
    const body = this.arcadeBody;
    body.setVelocityX(input.direction * this.movementSpeed);
    if (input.direction !== 0) this.setFlipX(input.direction < 0);
    if (this.onGround) {
      this.lastGroundedAt = time;
      this.jumpsUsed = 0;
    }
    if (input.jumpPressed) this.jumpQueuedAt = time;
    const canGroundJump = time - this.lastGroundedAt <= PHYSICS.coyoteMs;
    if (canGroundJump && time - this.jumpQueuedAt <= PHYSICS.jumpBufferMs) {
      body.setVelocityY(PHYSICS.jumpVelocity);
      this.jumpsUsed = 1;
      this.lastGroundedAt = -Infinity;
      this.jumpQueuedAt = -Infinity;
      SoundManager.play("jump");
    } else if (
      input.jumpPressed &&
      !this.onGround &&
      this.doubleJumpUnlocked &&
      this.jumpsUsed === 1
    ) {
      body.setVelocityY(PHYSICS.jumpVelocity);
      this.jumpsUsed = 2;
      this.jumpQueuedAt = -Infinity;
      SoundManager.play("jump");
    } else if (!input.jumpHeld && body.velocity.y < PHYSICS.jumpCutVelocity) {
      body.setVelocityY(PHYSICS.jumpCutVelocity);
    }
    if (!this.onGround) {
      this.anims.stop();
      this.setTexture(TEX.heroJump);
    } else if (input.direction !== 0) this.anims.play(ANIM.heroRun, true);
    else {
      this.anims.stop();
      this.setTexture(TEX.heroIdle);
    }
  }
  moveTopDown(input: InputState, delta: number): void {
    const horizontal = input.direction;
    const vertical = input.verticalDirection;
    const length = Math.hypot(horizontal, vertical) || 1;
    const speed = this.movementSpeed;
    this.arcadeBody.setAllowGravity(false);
    this.arcadeBody.setVelocity((horizontal / length) * speed, (vertical / length) * speed);
    if (horizontal !== 0) this.setFlipX(horizontal < 0);
    this.setDepth(this.y + 8);
    if (horizontal !== 0 || vertical !== 0) {
      this.anims.play(ANIM.heroRun, true);
    } else {
      this.arcadeBody.setVelocity(0, 0);
      this.anims.stop();
      this.setTexture(TEX.heroIdle);
    }
    void delta;
  }
  bounce(velocity: number = PHYSICS.stompBounce): void {
    this.arcadeBody.setVelocityY(velocity);
    this.lastGroundedAt = -Infinity;
    this.jumpsUsed = 1;
  }
  respawnAt(x: number, y: number): void {
    this.setPosition(x, y);
    this.arcadeBody.reset(x, y);
    this.jumpsUsed = 0;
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
