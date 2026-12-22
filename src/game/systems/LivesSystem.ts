import { START_LIVES } from "../config";

/** Tracks the player's remaining lives. */
export class LivesSystem {
  lives: number;

  constructor(initial: number = START_LIVES) {
    this.lives = initial;
  }

  /** Removes one life and returns how many are left. */
  lose(): number {
    this.lives = Math.max(0, this.lives - 1);
    return this.lives;
  }

  get isDead(): boolean {
    return this.lives <= 0;
  }
}
