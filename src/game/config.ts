/** Shared, engine-free game constants. Safe to import from React and tests. */
export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 270;
export const TILE = 16;

export const SCENES = {
  boot: "Boot",
  menu: "Menu",
  level: "Level",
} as const;

export const PHYSICS = {
  gravity: 900,
  playerSpeed: 120,
  jumpVelocity: -340,
  jumpCutVelocity: -120,
  maxFallSpeed: 420,
  coyoteMs: 90,
  jumpBufferMs: 110,
  stompBounce: -260,
  invulnerableMs: 2000,
} as const;

export const SCORING = {
  crystal: 10,
  enemy: 20,
} as const;

export const START_LIVES = 3;
