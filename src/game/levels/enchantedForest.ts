import type { LevelData } from "./types";

/** Brumavila is the safe exploration hub and the first playable area. */
export const enchantedForest: LevelData = {
  id: "enchanted-forest",
  name: "Brumavila",
  theme: "village",
  widthTiles: 112,
  groundRow: 14,
  spawn: { x: 4 },
  ground: [{ x: 0, w: 112 }],
  platforms: [],
  blocks: [],
  crystals: [
    { x: 17, y: 12.2 }, { x: 36, y: 12.2 }, { x: 55, y: 12.2 },
    { x: 74, y: 12.2 }, { x: 93, y: 12.2 },
  ],
  enemies: [],
  chests: [
    { id: "brumavila-chest-square", x: 13, reward: "crystals", amount: 3 },
    { id: "brumavila-chest-blacksmith", x: 29, reward: "sword" },
    { id: "brumavila-chest-well", x: 47, reward: "empty" },
    { id: "brumavila-chest-guard", x: 65, reward: "shield" },
    { id: "brumavila-chest-garden", x: 82, reward: "points", amount: 150 },
    { id: "brumavila-chest-east", x: 101, reward: "crystals", amount: 5 },
  ],
  checkpoints: [{ id: "start", x: 4 }, { id: "square", x: 55 }, { id: "east-gate", x: 96 }],
  portal: { x: 108 },
};
