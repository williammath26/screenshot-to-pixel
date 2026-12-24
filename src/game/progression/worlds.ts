import type { WorldDefinition } from "./types";

/** Stable world and level IDs. Level content is registered separately in game/levels. */
export const WORLDS: WorldDefinition[] = [
  {
    id: "enchanted-forest",
    name: "Aventura",
    description: "Comece na floresta e desça até a Caverna dos Cristais.",
    levelIds: [
      "enchanted-forest",
      "crystal-cave",
      "forest-canopy",
      "mossy-ruins",
      "moonlit-grove",
      "ancient-tree",
    ],
  },
  {
    id: "crystal-caves",
    name: "Cavernas Cristalinas",
    description: "Atravesse túneis subterrâneos repletos de cristais.",
    levelIds: [
      "crystal-caves-1",
      "crystal-caves-2",
      "crystal-caves-3",
      "crystal-caves-4",
      "crystal-caves-5",
    ],
  },
  {
    id: "frozen-mountains",
    name: "Montanhas Congeladas",
    description: "Enfrente o frio e descubra caminhos nas alturas.",
    levelIds: [
      "frozen-mountains-1",
      "frozen-mountains-2",
      "frozen-mountains-3",
      "frozen-mountains-4",
      "frozen-mountains-5",
    ],
  },
];

export const ALL_LEVEL_IDS = WORLDS.flatMap((world) => world.levelIds);
export const FIRST_LEVEL_ID = WORLDS[0]!.levelIds[0]!;

export function findWorldForLevel(levelId: string): WorldDefinition | undefined {
  return WORLDS.find((world) => world.levelIds.includes(levelId));
}

export function getNextLevelId(levelId: string): string | undefined {
  const worldIndex = WORLDS.findIndex((world) => world.levelIds.includes(levelId));
  if (worldIndex < 0) return undefined;
  const world = WORLDS[worldIndex]!;
  const levelIndex = world.levelIds.indexOf(levelId);
  if (levelIndex < world.levelIds.length - 1) return world.levelIds[levelIndex + 1];
  return WORLDS[worldIndex + 1]?.levelIds[0];
}
