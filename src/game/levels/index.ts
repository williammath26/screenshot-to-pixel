import { enchantedForest } from "./enchantedForest";
import type { LevelData } from "./types";

/** Register new levels here; scenes look them up by id. */
export const LEVELS: Record<string, LevelData> = {
  [enchantedForest.id]: enchantedForest,
};

export const FIRST_LEVEL_ID = enchantedForest.id;

export function getLevel(id?: string): LevelData {
  return (id ? LEVELS[id] : undefined) ?? enchantedForest;
}

export type { LevelData };
