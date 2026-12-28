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

  collectCrystals(amount: number): void {\n    const reward = Math.max(0, Math.floor(amount));\n    this.crystals += reward;\n    this.totalCrystals += reward;\n    this.score += reward * SCORING.crystal;\n  }\n\n  addPoints(amount: number): void {\n    this.score += Math.max(0, Math.floor(amount));\n  }\n\n  defeatEnemy(): void {
    this.score += SCORING.enemy;
  }
}
