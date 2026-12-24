import { enchantedForest } from "./enchantedForest";
import { crystalCave } from "./crystalCave";
import type { LevelData } from "./types";
import { WORLDS } from "../progression/worlds";

const levelNames = [
  ["Trilha dos Cogumelos", "Ruínas Musgosas", "Bosque Enluarado", "Árvore Ancestral"],
  [
    "Galeria Azul",
    "Abismo de Cristal",
    "Minas Esquecidas",
    "Coração da Caverna",
    "Veios Profundos",
  ],
  ["Passagem Nevada", "Picos Gelados", "Templo do Gelo", "Topo do Mundo", "Cume Celeste"],
];

function buildLevel(worldIndex: number, levelIndex: number): LevelData {
  const seed = worldIndex * 17 + levelIndex * 11;
  const darkForest = worldIndex === 0 && levelIndex === 0;
  const mossyRuins = worldIndex === 0 && levelIndex === 1;
  const moonlitGrove = worldIndex === 0 && levelIndex === 2;
  const ground = [{ x: 0, w: 18 }];
  const platforms: LevelData["platforms"] = [];
  const blocks: LevelData["blocks"] = [];
  const crystals: LevelData["crystals"] = [];
  const enemies: LevelData["enemies"] = [];
  for (let section = 0; section < 9; section++) {
    const start = 20 + section * 20;
    const gap = 2 + ((seed + section * 3) % 4);
    ground.push({ x: start + gap, w: 20 - gap });
    const platformY = 8 + ((seed + section * 5) % 4);
    platforms.push({ x: start + 2, y: platformY, w: 3 + ((seed + section) % 3) });
    if ((section + levelIndex) % 2 === 0) platforms.push({ x: start + 10, y: platformY - 2, w: 3 });
    if ((section + worldIndex + levelIndex) % 3 === 0)
      blocks.push({ x: start + gap + 5, y: 12, w: 2, h: 2 });
    for (let gem = 0; gem < 3; gem++) crystals.push({ x: start + 3 + gem * 2, y: platformY - 1.5 });
    if (section % 2 === 0) {
      const enemyX = start + gap + 8;
      enemies.push({
        kind: darkForest
          ? section % 4 === 0
            ? "zombie"
            : "beast"
          : mossyRuins
            ? section % 4 === 0
              ? "bat"
              : "slime"
            : "slime",
        x: enemyX,
        y: 14,
        patrolFrom: enemyX - 3,
        patrolTo: enemyX + 3,
      });
    }
  }
  for (let i = 0; i < 5; i++) crystals.push({ x: 184 + i * 2, y: 11 });
  const id = WORLDS[worldIndex]!.levelIds[levelIndex + (worldIndex === 0 ? 2 : 0)]!;
  return {
    id,
    name: levelNames[worldIndex]![levelIndex]!,
    theme: moonlitGrove
      ? "moonlit"
      : darkForest
        ? "darkForest"
        : mossyRuins
          ? "ruins"
          : worldIndex === 0
            ? "forest"
            : worldIndex === 1
              ? "caves"
              : "ice",
    widthTiles: 200,
    groundRow: 14,
    spawn: { x: 3 },
    ground,
    platforms,
    blocks,
    crystals,
    enemies,
    ...(darkForest
      ? {
          thornVines: [
            { x: 47, y: 12, w: 3, delayMs: 500 },
            { x: 107, y: 12, w: 3, delayMs: 1500 },
            { x: 167, y: 12, w: 3, delayMs: 2500 },
          ],
        }
      : {}),
    ...(moonlitGrove
      ? {
          weaponChest: { x: 12, y: 13 },
          boss: { x: 184, y: 14, health: 6 },
        }
      : {}),
    portal: { x: 194 },
  };
}

const generatedLevels = WORLDS.flatMap((world, worldIndex) =>
  world.levelIds
    .map((id, index) => ({ id, index }))
    .filter(({ id, index }) => !(worldIndex === 0 && index < 2))
    .map(({ index }) => buildLevel(worldIndex, index - (worldIndex === 0 ? 2 : 0))),
);

export const LEVELS: Record<string, LevelData> = Object.fromEntries(
  [enchantedForest, crystalCave, ...generatedLevels].map((level) => [level.id, level]),
);
export const FIRST_LEVEL_ID = WORLDS[0]!.levelIds[0]!;
export type { LevelData };

export function getLevel(id?: string): LevelData {
  return (id ? LEVELS[id] : undefined) ?? enchantedForest;
}
