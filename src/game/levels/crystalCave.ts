import type { LevelData } from "./types";

/** The second stage: longer cave route with moving stone lifts, spikes and bats. */
export const crystalCave: LevelData = {
  id: "crystal-cave",
  name: "Caverna dos Cristais",
  theme: "caves",
  widthTiles: 230,
  groundRow: 14,
  spawn: { x: 3 },
  ground: [
    { x: 0, w: 24 }, { x: 28, w: 20 }, { x: 52, w: 22 },
    { x: 78, w: 18 }, { x: 100, w: 24 }, { x: 128, w: 20 },
    { x: 152, w: 22 }, { x: 178, w: 18 }, { x: 200, w: 30 },
  ],
  platforms: [
    { x: 12, y: 10, w: 4 }, { x: 34, y: 10, w: 4 }, { x: 43, y: 8, w: 3 },
    { x: 58, y: 10, w: 4 }, { x: 68, y: 8, w: 3 }, { x: 84, y: 10, w: 4 },
    { x: 108, y: 10, w: 4 }, { x: 118, y: 8, w: 3 }, { x: 136, y: 10, w: 4 },
    { x: 160, y: 10, w: 4 }, { x: 170, y: 8, w: 3 }, { x: 184, y: 10, w: 4 },
    { x: 208, y: 10, w: 4 }, { x: 218, y: 8, w: 4 },
  ],
  blocks: [
    { x: 39, y: 13, w: 2, h: 1 }, { x: 91, y: 12, w: 2, h: 2 },
    { x: 145, y: 13, w: 2, h: 1 }, { x: 193, y: 12, w: 2, h: 2 },
  ],
  crystals: [
    { x: 12, y: 8.5 }, { x: 13, y: 8.5 }, { x: 35, y: 8.5 }, { x: 36, y: 8.5 },
    { x: 44, y: 6.5 }, { x: 59, y: 8.5 }, { x: 60, y: 8.5 }, { x: 69, y: 6.5 },
    { x: 85, y: 8.5 }, { x: 86, y: 8.5 }, { x: 109, y: 8.5 }, { x: 110, y: 8.5 },
    { x: 119, y: 6.5 }, { x: 137, y: 8.5 }, { x: 138, y: 8.5 }, { x: 161, y: 8.5 },
    { x: 171, y: 6.5 }, { x: 185, y: 8.5 }, { x: 186, y: 8.5 }, { x: 209, y: 8.5 },
    { x: 219, y: 6.5 }, { x: 220, y: 6.5 }, { x: 224, y: 12.5 },
  ],
  enemies: [
    { kind: "slime", x: 42, y: 14, patrolFrom: 38, patrolTo: 46 },
    { kind: "bat", x: 66, y: 7, patrolFrom: 62, patrolTo: 73 },
    { kind: "slime", x: 112, y: 14, patrolFrom: 106, patrolTo: 119 },
    { kind: "bat", x: 166, y: 6, patrolFrom: 158, patrolTo: 174 },
    { kind: "slime", x: 207, y: 14, patrolFrom: 203, patrolTo: 214 },
  ],
  movingPlatforms: [
    { x: 25, y: 11, w: 4, axis: "x", distance: 5, speed: 48 },
    { x: 96, y: 9, w: 4, axis: "y", distance: 3, speed: 42 },
    { x: 176, y: 10, w: 4, axis: "x", distance: 5, speed: 52 },
  ],
  spikes: [
    { x: 48, y: 14, w: 4 }, { x: 74, y: 14, w: 4 },
    { x: 124, y: 14, w: 4 }, { x: 148, y: 14, w: 4 },
    { x: 196, y: 14, w: 4 },
  ],
  portal: { x: 225 },
};
