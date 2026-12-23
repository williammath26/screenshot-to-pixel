import * as Phaser from "phaser";
import { TEX } from "../assets/textures";

export class Crystal extends Phaser.Physics.Arcade.Sprite {
  collected = false;

  constructor(scene: Phaser.Scene, x: number, y: number, index: number) {
    super(scene, x, y, TEX.crystal);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(4);
    (this.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    scene.tweens.add({
      targets: this,
      y: y - 3,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
      delay: (index % 5) * 120,
    });
  }

  /** Plays the pick-up animation and removes the crystal. */
  collect(): void {
    if (this.collected) return;
    this.collected = true;
    const scene = this.scene;
    (this.body as Phaser.Physics.Arcade.Body).enable = false;
    scene.tweens.killTweensOf(this);
    scene.tweens.add({
      targets: this,
      y: this.y - 18,
      scale: 1.6,
      alpha: 0,
      duration: 280,
      ease: "Quad.easeOut",
      onComplete: () => this.destroy(),
    });
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI / 2) * i + Math.PI / 4;
      const spark = scene.add.image(this.x, this.y, TEX.spark).setDepth(6);
      scene.tweens.add({
        targets: spark,
        x: this.x + Math.cos(angle) * 16,
        y: this.y + Math.sin(angle) * 16,
        alpha: 0,
        duration: 320,
        onComplete: () => spark.destroy(),
      });
    }
  }
}
