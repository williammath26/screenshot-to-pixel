import type * as Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH, TILE } from "../config";
import {
  BUSH,
  CRYSTAL,
  FLOWER,
  HERO_IDLE,
  HERO_JUMP,
  HERO_RUN_A,
  HERO_RUN_B,
  SLIME_A,
  SLIME_B,
  SPARK,
  type PixelSprite,
} from "./sprites";

export const TEX = {
  heroIdle: "hero_idle",
  heroRunA: "hero_run_a",
  heroRunB: "hero_run_b",
  heroJump: "hero_jump",
  slimeA: "slime_a",
  slimeB: "slime_b",
  crystal: "crystal",
  spark: "spark",
  flower: "flower",
  bush: "bush",
  portal: ["portal_0", "portal_1", "portal_2", "portal_3"],
  grass: "tile_grass",
  dirt: "tile_dirt",
  platform: "tile_platform",
  stone: "tile_stone",
  sky: "bg_sky",
  clouds: "bg_clouds",
  hills: "bg_hills",
  treesFar: "bg_trees_far",
  treesNear: "bg_trees_near",
} as const;

export const ANIM = {
  heroRun: "hero_run",
  slimeWalk: "slime_walk",
  portalSpin: "portal_spin",
} as const;

type Ctx = CanvasRenderingContext2D;

function canvasTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: Ctx) => void,
): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) return;
  draw(texture.getContext());
  texture.refresh();
}

function spriteTexture(scene: Phaser.Scene, key: string, sprite: PixelSprite): void {
  const width = Math.max(...sprite.rows.map((r) => r.length));
  canvasTexture(scene, key, width, sprite.rows.length, (ctx) => {
    sprite.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const color = sprite.palette[row.charAt(x)];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    });
  });
}

/** Deterministic pseudo-noise so tiles look hand-dotted but never change. */
const noise = (x: number, y: number) => (x * 17 + y * 31 + ((x * y) % 7) * 13) % 23;

function px(ctx: Ctx, x: number, y: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 1, 1);
}

function dirtPixel(x: number, y: number): string {
  const n = noise(x, y);
  if (n === 0 || n === 9) return "#6b4226";
  if (n === 5) return "#b07a45";
  return "#8f5b30";
}

function grassPixel(x: number, y: number): string | null {
  if (y === 0) return "#b4f07a";
  if (y <= 2) return noise(x, y) % 6 === 0 ? "#b4f07a" : "#62c14f";
  if (y === 3) return "#3f9a3c";
  if (y === 4) return (x * 7 + 3) % 5 < 2 ? "#3f9a3c" : null;
  if (y === 5) return (x * 7 + 3) % 5 === 0 ? "#2f7a33" : null;
  return null;
}

function drawTiles(scene: Phaser.Scene): void {
  canvasTexture(scene, TEX.dirt, TILE, TILE, (ctx) => {
    for (let y = 0; y < TILE; y++)
      for (let x = 0; x < TILE; x++) px(ctx, x, y, dirtPixel(x, y + 16));
  });
  canvasTexture(scene, TEX.grass, TILE, TILE, (ctx) => {
    for (let y = 0; y < TILE; y++)
      for (let x = 0; x < TILE; x++) px(ctx, x, y, grassPixel(x, y) ?? dirtPixel(x, y));
  });
  canvasTexture(scene, TEX.platform, TILE, TILE, (ctx) => {
    for (let y = 0; y < TILE; y++)
      for (let x = 0; x < TILE; x++) {
        let color = grassPixel(x, y) ?? dirtPixel(x, y);
        if (y >= 14) color = "#4a2d18";
        else if (y === 13 && x % 4 !== 1) color = "#6b4226";
        px(ctx, x, y, color);
      }
  });
  canvasTexture(scene, TEX.stone, TILE, TILE, (ctx) => {
    for (let y = 0; y < TILE; y++)
      for (let x = 0; x < TILE; x++) {
        const row = y >> 3;
        const bx = (x + row * 4) % 8;
        let color = noise(x, y) % 7 === 0 ? "#8a8fa3" : "#9da3b8";
        if (y % 8 === 0) color = "#c3c8d9";
        if (y % 8 === 7 || bx === 7) color = "#5b6078";
        px(ctx, x, y, color);
      }
  });
}

function drawPortal(scene: Phaser.Scene, key: string, phase: number): void {
  const w = 24;
  const h = 32;
  canvasTexture(scene, key, w, h, (ctx) => {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const dx = x - 11.5;
        const dy = y - 12;
        const inside = (r: number) => (y < 12 ? dx * dx + dy * dy <= r * r : Math.abs(dx) <= r);
        if (!inside(11.6)) continue;
        if (!inside(8)) {
          let color = ((x >> 2) + (y >> 2)) % 2 === 0 ? "#8d8da8" : "#a9a9c6";
          if (!inside(10.6) || inside(9)) color = "#3a3a52";
          px(ctx, x, y, color);
          continue;
        }
        const dist = Math.hypot(dx, y - 16);
        const angle = Math.atan2(y - 16, dx);
        const v = Math.sin(dist * 0.9 - angle * 2 + phase);
        px(ctx, x, y, v > 0.6 ? "#f6e0ff" : v > 0 ? "#cf8bff" : v > -0.6 ? "#9d4edd" : "#5a189a");
      }
  });
}

/** Filled pixel disc, drawn row by row so edges stay crisp. */
function disc(ctx: Ctx, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy));
    ctx.fillRect(Math.round(cx - half), Math.round(cy + dy), half * 2 + 1, 1);
  }
}

/** Draws something at x and at x ± strip width so the strip tiles seamlessly. */
function wrapped(x: number, draw: (x: number) => void): void {
  draw(x);
  draw(x - GAME_WIDTH);
  draw(x + GAME_WIDTH);
}

function drawBackgrounds(scene: Phaser.Scene): void {
  canvasTexture(scene, TEX.sky, 8, GAME_HEIGHT, (ctx) => {
    const bands = ["#3f9be8", "#55aaf0", "#6cbaf5", "#88cbf8", "#a6dbfa", "#c5e9fb", "#dff4fc"];
    const bandHeight = Math.ceil(GAME_HEIGHT / bands.length);
    bands.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, i * bandHeight, 8, bandHeight);
    });
  });

  canvasTexture(scene, TEX.clouds, GAME_WIDTH, 80, (ctx) => {
    const clouds: [number, number, number][] = [
      [50, 26, 9],
      [190, 48, 7],
      [300, 20, 10],
      [420, 54, 8],
    ];
    for (const [cx, cy, r] of clouds) {
      wrapped(cx, (x) => {
        disc(ctx, x - r, cy + 3, r - 2, "#cfe8fb");
        disc(ctx, x + r, cy + 3, r - 3, "#cfe8fb");
        disc(ctx, x, cy + 2, r, "#cfe8fb");
        disc(ctx, x - r, cy + 1, r - 2, "#ffffff");
        disc(ctx, x + r, cy + 1, r - 3, "#ffffff");
        disc(ctx, x, cy, r, "#ffffff");
        ctx.fillStyle = "#cfe8fb";
        ctx.fillRect(x - r * 2 + 2, cy + r - 2, r * 4 - 5, 2);
      });
    }
  });

  canvasTexture(scene, TEX.hills, GAME_WIDTH, 120, (ctx) => {
    const k = (Math.PI * 2) / GAME_WIDTH;
    for (let x = 0; x < GAME_WIDTH; x++) {
      const far = 62 + 24 * Math.sin(x * k * 2) + 9 * Math.sin(x * k * 5 + 1);
      ctx.fillStyle = "#9bd8b4";
      ctx.fillRect(x, Math.round(120 - far), 1, 120);
      const near = 38 + 18 * Math.sin(x * k * 3 + 2) + 7 * Math.sin(x * k * 7);
      ctx.fillStyle = "#74c296";
      ctx.fillRect(x, Math.round(120 - near), 1, 120);
    }
  });

  canvasTexture(scene, TEX.treesFar, GAME_WIDTH, 110, (ctx) => {
    for (let i = 0; i < 10; i++) {
      const size = 11 + ((i * 5) % 4) * 2;
      wrapped(i * 48 + ((i * 13) % 17), (x) => {
        ctx.fillStyle = "#3c7f62";
        ctx.fillRect(x - 2, 110 - 34, 4, 34);
        disc(ctx, x, 110 - 40, size, "#4c9f78");
        disc(ctx, x - size + 4, 110 - 32, size - 4, "#4c9f78");
        disc(ctx, x + size - 4, 110 - 32, size - 4, "#4c9f78");
        disc(ctx, x - 3, 110 - 46, size - 5, "#5fb48a");
      });
    }
  });

  canvasTexture(scene, TEX.treesNear, GAME_WIDTH, 140, (ctx) => {
    for (let i = 0; i < 6; i++) {
      const size = 16 + ((i * 7) % 3) * 3;
      const top = 140 - 58 - ((i * 11) % 3) * 8;
      wrapped(i * 80 + 20 + ((i * 29) % 23), (x) => {
        ctx.fillStyle = "#5a3a22";
        ctx.fillRect(x - 3, top, 7, 140 - top);
        ctx.fillStyle = "#7a5230";
        ctx.fillRect(x - 3, top, 2, 140 - top);
        disc(ctx, x, top, size, "#1f6b2c");
        disc(ctx, x - size + 5, top + 9, size - 5, "#1f6b2c");
        disc(ctx, x + size - 5, top + 9, size - 5, "#1f6b2c");
        disc(ctx, x - 1, top - 3, size - 3, "#2f8f3a");
        disc(ctx, x - size + 6, top + 6, size - 8, "#2f8f3a");
        disc(ctx, x - 5, top - 7, size - 9, "#4fb04f");
      });
    }
    for (let i = 0; i < 9; i++) {
      wrapped(i * 53 + 11, (x) => {
        disc(ctx, x, 140 - 2, 9, "#1f6b2c");
        disc(ctx, x + 9, 140 - 1, 7, "#1f6b2c");
        disc(ctx, x - 1, 140 - 4, 6, "#2f8f3a");
      });
    }
  });
}

/** Builds every texture and animation the game uses. Call once, from the boot scene. */
export function createGameTextures(scene: Phaser.Scene): void {
  spriteTexture(scene, TEX.heroIdle, HERO_IDLE);
  spriteTexture(scene, TEX.heroRunA, HERO_RUN_A);
  spriteTexture(scene, TEX.heroRunB, HERO_RUN_B);
  spriteTexture(scene, TEX.heroJump, HERO_JUMP);
  spriteTexture(scene, TEX.slimeA, SLIME_A);
  spriteTexture(scene, TEX.slimeB, SLIME_B);
  spriteTexture(scene, TEX.crystal, CRYSTAL);
  spriteTexture(scene, TEX.spark, SPARK);
  spriteTexture(scene, TEX.flower, FLOWER);
  spriteTexture(scene, TEX.bush, BUSH);
  TEX.portal.forEach((key, i) => drawPortal(scene, key, (i * Math.PI) / 2));
  drawTiles(scene);
  drawBackgrounds(scene);

  const anims = scene.anims;
  if (!anims.exists(ANIM.heroRun)) {
    anims.create({
      key: ANIM.heroRun,
      frames: [
        { key: TEX.heroRunA },
        { key: TEX.heroIdle },
        { key: TEX.heroRunB },
        { key: TEX.heroIdle },
      ],
      frameRate: 10,
      repeat: -1,
    });
    anims.create({
      key: ANIM.slimeWalk,
      frames: [{ key: TEX.slimeA }, { key: TEX.slimeB }],
      frameRate: 4,
      repeat: -1,
    });
    anims.create({
      key: ANIM.portalSpin,
      frames: TEX.portal.map((key) => ({ key })),
      frameRate: 8,
      repeat: -1,
    });
  }
}
