import * as Phaser from "phaser";
import type { Crystal } from "../entities/Crystal";
import type { Enemy } from "../entities/Enemy";
import type { Player } from "../entities/Player";
import type { Portal } from "../entities/Portal";

export interface CollisionTargets {
  player: Player;
  solids: (Phaser.GameObjects.Zone | Phaser.Physics.Arcade.Sprite)[];
  crystals: Crystal[];
  enemies: Enemy[];
  portal: Portal;
  hazards?: Phaser.GameObjects.Zone[];
}
export interface CollisionHandlers {
  onCrystal(crystal: Crystal): void;
  onStomp(enemy: Enemy): void;
  onEnemyHit(enemy: Enemy): void;
  onHazard?(): void;
  onPortal(): void;
}
const STOMP_TOLERANCE = 7;

export function setupCollisions(
  scene: Phaser.Scene,
  { player, solids, crystals, enemies, portal, hazards = [] }: CollisionTargets,
  handlers: CollisionHandlers,
): void {
  scene.physics.add.collider(player, solids);
  scene.physics.add.overlap(player, crystals, (_player, crystal) =>
    handlers.onCrystal(crystal as Crystal),
  );
  scene.physics.add.overlap(player, enemies, (_player, object) => {
    const enemy = object as Enemy;
    if (enemy.dead) return;
    const playerBody = player.arcadeBody;
    const enemyBody = enemy.body as Phaser.Physics.Arcade.Body;
    if (playerBody.velocity.y > 0 && playerBody.bottom - enemyBody.top <= STOMP_TOLERANCE)
      handlers.onStomp(enemy);
    else handlers.onEnemyHit(enemy);
  });
  if (hazards.length) scene.physics.add.overlap(player, hazards, () => handlers.onHazard?.());
  scene.physics.add.overlap(player, portal.trigger, () => handlers.onPortal());
}
