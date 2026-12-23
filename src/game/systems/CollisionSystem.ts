import * as Phaser from "phaser";
import type { Crystal } from "../entities/Crystal";
import type { Enemy } from "../entities/Enemy";
import type { Player } from "../entities/Player";
import type { Portal } from "../entities/Portal";

export interface CollisionTargets {
  player: Player;
  solids: Phaser.GameObjects.Zone[];
  crystals: Crystal[];
  enemies: Enemy[];
  portal: Portal;
}

export interface CollisionHandlers {
  onCrystal(crystal: Crystal): void;
  onStomp(enemy: Enemy): void;
  onEnemyHit(enemy: Enemy): void;
  onPortal(): void;
}

/** How far below the enemy's head the player's feet may be for a hit to count as a stomp. */
const STOMP_TOLERANCE = 7;

/** Wires every collision in a level: terrain, crystals, enemies and the portal. */
export function setupCollisions(
  scene: Phaser.Scene,
  { player, solids, crystals, enemies, portal }: CollisionTargets,
  handlers: CollisionHandlers,
): void {
  scene.physics.add.collider(player, solids);

  scene.physics.add.overlap(player, crystals, (_player, crystal) => {
    handlers.onCrystal(crystal as Crystal);
  });

  scene.physics.add.overlap(player, enemies, (_player, object) => {
    const enemy = object as Enemy;
    if (enemy.dead) return;
    const playerBody = player.arcadeBody;
    const enemyBody = enemy.body as Phaser.Physics.Arcade.Body;
    const falling = playerBody.velocity.y > 0;
    const fromAbove = playerBody.bottom - enemyBody.top <= STOMP_TOLERANCE;
    if (falling && fromAbove) handlers.onStomp(enemy);
    else handlers.onEnemyHit(enemy);
  });

  scene.physics.add.overlap(player, portal.trigger, () => handlers.onPortal());
}
