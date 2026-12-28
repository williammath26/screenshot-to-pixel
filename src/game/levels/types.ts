/**
 * Level data in tile units (1 tile = 16px). Optional hazards and moving platforms
 * keep stage-specific geometry out of the scene implementation.
 */
export interface LevelData {
  id: string;
  name: string;
  theme?: "forest" | "darkForest" | "ruins" | "moonlit" | "caves" | "ice" | "village";
  widthTiles: number;
  groundRow: number;
  worldHeightTiles?: number;
  spawn: { x: number; y?: number };
  ground: { x: number; w: number }[];
  platforms: { x: number; y: number; w: number }[];
  blocks: { x: number; y: number; w: number; h: number }[];
  crystals: { x: number; y: number }[];
  enemies: {
    kind: "slime" | "bat" | "zombie" | "beast";
    x: number;
    y: number;
    patrolFrom: number;
    patrolTo: number;
  }[];
  movingPlatforms?: {
    x: number;
    y: number;
    w: number;
    axis: "x" | "y";
    distance: number;
    speed: number;
  }[];
  spikes?: { x: number; y: number; w: number }[];
  /** Timed lava jets that erupt from floor cracks; x is the center in tile units. */
  lavaVents?: {
    x: number;
    delayMs?: number;
    warningMs?: number;
    activeMs?: number;
    cycleMs?: number;
  }[];
  /** Falling ceiling hazards in tile coordinates. */
  fallingStalactites?: { x: number; y: number; delayMs?: number }[];
  /** Rolling hazards move horizontally along the ground. */
  rollingBoulders?: { x: number; y: number; direction?: -1 | 1; speed?: number }[];
  /** Timed thorn barriers; y is their top row. */
  thornVines?: { x: number; y: number; w: number; delayMs?: number }[];
  /** Plants that periodically rise from the ground. */
  carnivorousPlants?: { x: number; delayMs?: number }[];
  /** Swinging logs represented by a moving horizontal hazard. */
  swingingLogs?: { x: number; y: number; delayMs?: number }[];
  /** Optional altar positions in tile coordinates; IDs are stable save identifiers. */
  checkpoints?: { id: string; x: number }[];
  weaponChest?: { x: number; y: number };
  chests?: { id: string; x: number; y?: number; reward: "crystals" | "points" | "sword" | "shield" | "empty"; amount?: number }[];
  boss?: { x: number; y: number; health: number };
  portal: { x: number; y?: number };
}
