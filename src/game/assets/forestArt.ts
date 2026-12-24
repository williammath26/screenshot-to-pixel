import type * as Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH, TILE } from "../config";

type Context = CanvasRenderingContext2D;

function makeTexture(scene: Phaser.Scene, key: string, width: number, height: number, draw: (ctx: Context) => void): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) return;
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  texture.refresh();
}

function pixel(ctx: Context, x: number, y: number, color: string, w = 1, h = 1): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function canopy(ctx: Context, x: number, y: number, radius: number, base: string): void {
  const colors = [base, "#286b3c", "#347f43", "#46984c", "#63ad55"];
  for (let row = -radius; row <= radius; row += 3) {
    const half = Math.floor(Math.sqrt(radius * radius - row * row));
    for (let col = -half; col <= half; col += 3) {
      const shade = Math.abs((col * 7 + row * 11 + x) % colors.length);
      pixel(ctx, x + col, y + row, colors[shade], 3, 3);
    }
  }
}

function drawForestLayers(scene: Phaser.Scene): void {
  makeTexture(scene, "forest_ground_top", TILE, TILE, (ctx) => {
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const n = (x * 13 + y * 7 + (x * y) % 11) % 9;
        const color = y < 3
          ? (n < 2 ? "#9bd66a" : n < 5 ? "#5fae49" : "#3d873d")
          : y < 6 ? (n < 3 ? "#3d873d" : "#815438")
          : n < 2 ? "#b17b4c" : n < 5 ? "#895b37" : "#70472f";
        pixel(ctx, x, y, color);
      }
    }
    for (let x = 1; x < TILE; x += 5) {
      pixel(ctx, x, 0, "#c2ed83", 1, 2);
      pixel(ctx, x + 1, 2, "#2f7437", 1, 2);
    }
  });
  makeTexture(scene, "forest_platform", TILE, TILE, (ctx) => {
    pixel(ctx, 0, 1, "#244c2e", TILE, 3);
    pixel(ctx, 0, 4, "#5d9c48", TILE, 3);
    pixel(ctx, 0, 7, "#70482e", TILE, 9);
    pixel(ctx, 0, 7, "#9a6940", TILE, 2);
    pixel(ctx, 2, 11, "#513725", 4, 2);
    pixel(ctx, 10, 9, "#513725", 3, 2);
    pixel(ctx, 5, 14, "#b17b4c", 2, 2);
    pixel(ctx, 13, 13, "#b17b4c", 2, 2);
  });

  makeTexture(scene, "forest_mist_layer", GAME_WIDTH, 118, (ctx) => {
    ctx.clearRect(0, 0, GAME_WIDTH, 118);
    for (let i = 0; i < 8; i++) {
      const x = i * 68 - 10;
      const top = 62 + ((i * 19) % 30);
      pixel(ctx, x + 12, top, "#315d55", 8, 56);
      canopy(ctx, x + 15, top - 12, 22 + (i % 3) * 4, "#245f42");
      pixel(ctx, x + 4, top + 14, "#3c8051", 9, 5);
      pixel(ctx, x + 22, top + 5, "#4a9858", 8, 4);
    }
    ctx.fillStyle = "rgba(170, 218, 169, 0.12)";
    ctx.fillRect(0, 84, GAME_WIDTH, 34);
    for (let x = 0; x < GAME_WIDTH; x += 13) {
      pixel(ctx, x, 91 + ((x * 7) % 16), "#b5df9a", 5, 2);
    }
  });
  makeTexture(scene, "forest_front_layer", GAME_WIDTH, 150, (ctx) => {
    ctx.clearRect(0, 0, GAME_WIDTH, 150);
    for (let i = 0; i < 7; i++) {
      const x = i * 82 + 8;
      const trunkW = 9 + (i % 3) * 3;
      const top = 30 + ((i * 17) % 24);
      pixel(ctx, x, top, "#402d27", trunkW, 150 - top);
      pixel(ctx, x + 2, top, "#765039", 3, 150 - top);
      canopy(ctx, x + 4, top + 4, 25 + (i % 2) * 7, "#174c32");
      canopy(ctx, x - 13, top + 13, 18, "#205d38");
      canopy(ctx, x + 20, top + 12, 19, "#286b3c");
      pixel(ctx, x - 9, top + 9, "#74b957", 5, 3);
      pixel(ctx, x + 9, top - 7, "#80c75c", 7, 3);
    }
    for (let x = 0; x < GAME_WIDTH; x += 29) {
      const y = 123 + ((x * 5) % 18);
      pixel(ctx, x, y, "#3b8a45", 7, 3);
      pixel(ctx, x + 3, y - 3, "#69b956", 3, 3);
    }
  });
}

function drawThornVine(scene: Phaser.Scene): void {
  makeTexture(scene, "forest_thorn_vine", 48, 20, (ctx) => {
    pixel(ctx, 1, 9, "#183f2a", 46, 5);
    pixel(ctx, 3, 7, "#347b3e", 42, 4);
    for (let x = 4; x < 47; x += 8) {
      pixel(ctx, x, 3, "#5aab4d", 4, 5);
      pixel(ctx, x + 2, 1, "#8bcf61", 2, 3);
      pixel(ctx, x + 3, 11, "#d5e6a2", 2, 5);
      pixel(ctx, x + 4, 15, "#f0f0bd", 1, 3);
    }
    pixel(ctx, 0, 8, "#193d29", 48, 2);
  });
  makeTexture(scene, "forest_carnivorous_plant", 32, 36, (ctx) => {
    pixel(ctx, 13, 13, "#286b37", 7, 20);
    pixel(ctx, 8, 23, "#347e3d", 17, 7);
    pixel(ctx, 3, 18, "#286b37", 10, 5);
    pixel(ctx, 1, 14, "#54a64a", 12, 5);
    pixel(ctx, 19, 18, "#286b37", 10, 5);
    pixel(ctx, 19, 14, "#54a64a", 12, 5);
    pixel(ctx, 7, 7, "#347e3d", 18, 12);
    pixel(ctx, 5, 5, "#55a94a", 22, 5);
    pixel(ctx, 8, 11, "#1c3428", 16, 6);
    pixel(ctx, 10, 12, "#f2d58a", 3, 4);
    pixel(ctx, 19, 12, "#f2d58a", 3, 4);
    pixel(ctx, 13, 17, "#e9b9a2", 6, 2);
    pixel(ctx, 2, 29, "#225a31", 28, 5);
    pixel(ctx, 0, 32, "#397b3e", 32, 4);
  });
  makeTexture(scene, "forest_swinging_log", 48, 20, (ctx) => {
    pixel(ctx, 4, 3, "#493020", 40, 14);
    pixel(ctx, 2, 5, "#765039", 44, 10);
    pixel(ctx, 5, 5, "#a06a3e", 35, 3);
    pixel(ctx, 8, 10, "#573823", 29, 2);
    pixel(ctx, 3, 7, "#b57c48", 3, 7);
    pixel(ctx, 42, 7, "#b57c48", 3, 7);
    pixel(ctx, 0, 6, "#3a2a20", 5, 9);
    pixel(ctx, 43, 6, "#3a2a20", 5, 9);
    pixel(ctx, 12, 8, "#d19a5c", 2, 2);
    pixel(ctx, 30, 12, "#3c2a1d", 5, 2);
    pixel(ctx, 7, 16, "#3a2a20", 34, 2);
  });
}

export function createForestArt(scene: Phaser.Scene): void {
  drawForestLayers(scene);
  drawThornVine(scene);
}
