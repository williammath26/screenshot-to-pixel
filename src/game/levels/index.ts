import { enchantedForest } from "./enchantedForest";
import type { LevelData } from "./types";
import { WORLDS } from "../progression/worlds";

const levelNames = [
  [
    "Floresta Encantada",
    "Trilha dos Cogumelos",
    "Copas Antigas",
    "Ruínas Musgosas",
    "Árvore Ancestral",
  ],
  [
    "Entrada das Cavernas",
    "Galeria Azul",
    "Abismo de Cristal",
    "Minas Esquecidas",
    "Coração da Caverna",
  ],
  ["Pé da Montanha", "Passagem Nevada", "Picos Gelados", "Templo do Gelo", "Topo do Mundo"],
];

/** Creates handcrafted-feeling, deterministic layouts from compact level parameters. */
function buildLevel(worldIndex: number, levelIndex: number): LevelData {
  const seed = worldIndex * 17 + levelIndex * 11;
  const ground = [{ x: 0, w: 18 }];
  const platforms: LevelData["platforms"] = [];
  const blocks: LevelData["blocks"] = [];
  const crystals: LevelData["crystals"] = [];
  const enemies: LevelData["enemies"] = [];

  for (let section = 0; section < 9; section++) {
    const start = 20 + section * 20;
    const gap = 2 + ((seed + section * 3) % 4);
    const width = 20 - gap;
    ground.push({ x: start + gap, w: width });
    const platformY = 8 + ((seed + section * 5) % 4);
    platforms.push({ x: start + 2, y: platformY, w: 3 + ((seed + section) % 3) });
    if ((section + levelIndex) % 2 === 0) {
      platforms.push({ x: start + 10, y: platformY - 2, w: 3 });
    }
    if ((section + worldIndex + levelIndex) % 3 === 0) {
      blocks.push({ x: start + gap + 5, y: 12, w: 2, h: 2 });
    }
    for (let gem = 0; gem < 3; gem++) {
      crystals.push({ x: start + 3 + gem * 2, y: platformY - 1.5 });
    }
    if (section % 2 === 0) {
      const enemyX = start + gap + 8;
      enemies.push({
        kind: "slime",
        x: enemyX,
        y: 14,
        patrolFrom: enemyX - 3,
        patrolTo: enemyX + 3,
      });
    }
  }

  // A final crystal trail rewards players who explore the last stretch.
  for (let i = 0; i < 5; i++) crystals.push({ x: 184 + i * 2, y: 11 });
  return {
    id: WORLDS[worldIndex]!.levelIds[levelIndex]!,
    name: levelNames[worldIndex]![levelIndex]!,
    theme: worldIndex === 0 ? "forest" : worldIndex === 1 ? "caves" : "ice",
    widthTiles: 200,
    groundRow: 14,
    spawn: { x: 3 },
    ground,
    platforms,
    blocks,
    crystals,
    enemies,
    portal: { x: 194 },
  };
}

const generatedLevels = WORLDS.flatMap((world, worldIndex) =>
  world.levelIds
    .map((_, levelIndex) => ({ levelIndex, id: world.levelIds[levelIndex] }))
    .filter(({ id }) => id !== enchantedForest.id)
    .map(({ levelIndex }) => buildLevel(worldIndex, levelIndex)),
);

export const LEVELS: Record<string, LevelData> = Object.fromEntries(
  [enchantedForest, ...generatedLevels].map((level) => [level.id, level]),
);

export const FIRST_LEVEL_ID = WORLDS[0]!.levelIds[0]!;

export function getLevel(id?: string): LevelData {
  return (id ? LEVELS[id] : undefined) ?? enchantedForest;
}

export type { LevelData };
