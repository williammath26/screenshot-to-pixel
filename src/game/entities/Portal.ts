import * as Phaser from "phaser";
import { ANIM, TEX } from "../assets/textures";

/** The exit of a level. `trigger` is the area the player must touch. */
export class Portal extends Phaser.GameObjects.Sprite {
  readonly trigger: Phaser.GameObjects.Zone;

  constructor(scene: Phaser.Scene, x: number, groundY: number) {
    super(scene, x, groundY, TEX.portal[0]);
    this.setOrigin(0.5, 1).setDepth(3);
    scene.add.existing(this);
    this.anims.play(ANIM.portalSpin);
    this.trigger = scene.add.zone(x, groundY - 12, 8, 24);
    scene.physics.add.existing(this.trigger, true);
  }

  get centerY(): number {
    return this.y - 14;
  }
}
