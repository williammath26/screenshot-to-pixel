import { SCORING } from "../config";

/** Tracks points and collected crystals for one run of a level. */
export class ScoreSystem {
  score = 0;
  crystals = 0;

  constructor(public totalCrystals: number) {}

  collectCrystal(): void {
    this.crystals += 1;
    this.score += SCORING.crystal;
  }

  collectCrystals(amount: number): void {
    const reward = Math.max(0, Math.floor(amount));
    this.crystals += reward;
    this.totalCrystals += reward;
    this.score += reward * SCORING.crystal;
  }

  addPoints(amount: number): void {
    this.score += Math.max(0, Math.floor(amount));
  }

  defeatEnemy(): void {
    this.score += SCORING.enemy;
  }
}
