/**
 * Level data in tile units (1 tile = 16px). Optional hazards and moving platforms
 * keep stage-specific geometry out of the scene implementation.
 */
export interface LevelData {
  id: string;
  name: string;
  theme?: "forest" | "caves" | "ice";
  widthTiles: number;
  groundRow: number;
  spawn: { x: number };
  ground: { x: number; w: number }[];
  platforms: { x: number; y: number; w: number }[];
  blocks: { x: number; y: number; w: number; h: number }[];
  crystals: { x: number; y: number }[];
  enemies: { kind: "slime" | "bat"; x: number; y: number; patrolFrom: number; patrolTo: number }[];
  movingPlatforms?: {
    x: number;
    y: number;
    w: number;
    axis: "x" | "y";
    distance: number;
    speed: number;
  }[];
  spikes?: { x: number; y: number; w: number }[];
  portal: { x: number };
}
