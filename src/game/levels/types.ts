/**
 * Level data, in tile units (1 tile = 16px). `y` values are tile rows from the top.
 * A crystal's x/y is the tile whose centre holds the crystal (fractions allowed).
 */
export interface LevelData {
  id: string;
  name: string;
  theme?: "forest" | "caves" | "ice";
  widthTiles: number;
  /** Row whose top edge is the main ground surface. */
  groundRow: number;
  spawn: { x: number };
  /** Main terrain segments; the space between them is a hole. */
  ground: { x: number; w: number }[];
  platforms: { x: number; y: number; w: number }[];
  /** Solid stone obstacles. */
  blocks: { x: number; y: number; w: number; h: number }[];
  crystals: { x: number; y: number }[];
  /** `y` is the row of the surface the enemy walks on; patrol limits are tile columns. */
  enemies: { kind: "slime"; x: number; y: number; patrolFrom: number; patrolTo: number }[];
  portal: { x: number };
}
