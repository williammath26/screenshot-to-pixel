/** Typed event bus that connects the Phaser scenes to the React interface. */
export interface HudState {
  lives: number;
  health: number;
  maxHealth: number;
  score: number;
  crystals: number;
  totalCrystals: number;
  levelId?: string;
}

export interface GameEvents {
  ready: null;
  hud: HudState;
  gameover: HudState;
  complete: HudState;
  experience: { amount: number; source: "enemy" | "crystal" | "boss" };
  weaponChanged: { weapon: "sword" | "bow" };
  healthChanged: { health: number; maxHealth: number };
  checkpointChanged: { levelId: string; checkpointId: string };
  potionChanged: { amount: number };\n  chestOpened: { chestId: string; reward: "crystals" | "points" | "sword" | "shield" | "empty" };
}

type Listener<T> = (payload: T) => void;

export class EventBus<E extends object> {
  private listeners = new Map<keyof E, Set<Listener<never>>>();

  on<K extends keyof E>(event: K, listener: Listener<E[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as Listener<never>);
    return () => set.delete(listener as Listener<never>);
  }

  emit<K extends keyof E>(event: K, payload: E[K]): void {
    this.listeners.get(event)?.forEach((l) => (l as Listener<E[K]>)(payload));
  }

  clear(): void {
    this.listeners.clear();
  }
}

export type GameBus = EventBus<GameEvents>;

export const REGISTRY_KEYS = {
  bus: "bus",
  virtualInput: "virtualInput",
} as const;
