import type { LevelData } from "./types";

/** Brumavila is the safe exploration hub and the first playable area. */
export const enchantedForest: LevelData = {
  id: "enchanted-forest",
  name: "Brumavila",
  theme: "village",
  widthTiles: 96,
  groundRow: 56,
  worldHeightTiles: 64,
  spawn: { x: 8, y: 30 },
  ground: [{ x: 0, w: 96 }],
  platforms: [],
  blocks: [],
  crystals: [
    { x: 18, y: 21 }, { x: 43, y: 14 }, { x: 72, y: 24 },
    { x: 26, y: 45 }, { x: 83, y: 43 },
  ],
  enemies: [],
  chests: [
    { id: "brumavila-chest-square", x: 17, y: 29, reward: "crystals", amount: 3 },
    { id: "brumavila-chest-blacksmith", x: 34, y: 17, reward: "sword" },
    { id: "brumavila-chest-well", x: 47, y: 32, reward: "empty" },
    { id: "brumavila-chest-guard", x: 68, y: 16, reward: "shield" },
    { id: "brumavila-chest-garden", x: 78, y: 42, reward: "points", amount: 150 },
    { id: "brumavila-chest-east", x: 86, y: 31, reward: "crystals", amount: 5 },
  ],
  checkpoints: [{ id: "start", x: 8 }, { id: "square", x: 48 }, { id: "east-gate", x: 88 }],
  portal: { x: 91, y: 31 },
};
