import { SCORING } from "../config";

/** Tracks points and collected crystals for one run of a level. */
export class ScoreSystem {
  score = 0;
  crystals = 0;

  constructor(readonly totalCrystals: number) {}

  collectCrystal(): void {
    this.crystals += 1;
    this.score += SCORING.crystal;
  }

  defeatEnemy(): void {
    this.score += SCORING.enemy;
  }
}
