import type * as Phaser from "phaser";
import { GAME_WIDTH, TILE } from "../config";

type Context = CanvasRenderingContext2D;

function texture(scene: Phaser.Scene, key: string, width: number, height: number, draw: (ctx: Context) => void): void {
  if (scene.textures.exists(key)) return;
  const canvas = scene.textures.createCanvas(key, width, height);
  if (!canvas) return;
  const ctx = canvas.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  canvas.refresh();
}

function rect(ctx: Context, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function drawBackdrop(scene: Phaser.Scene): void {
  texture(scene, "ruins_backdrop", GAME_WIDTH, 270, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 270);
    g.addColorStop(0, "#17232a");
    g.addColorStop(0.55, "#485344");
    g.addColorStop(1, "#8a7951");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, GAME_WIDTH, 270);
    for (let i = 0; i < 34; i++) {
      const x = (i * 83 + 17) % GAME_WIDTH;
      const y = 24 + ((i * 47) % 160);
      rect(ctx, x, y, 2 + i % 3, 2, i % 2 ? "#a2a078" : "#68785d");
    }
    // Distant broken towers and a giant collapsed arch.
    for (let i = 0; i < 7; i++) {
      const x = i * 78 - 14;
      const h = 54 + (i * 29) % 65;
      rect(ctx, x, 175 - h, 22, h, "#303d38");
      rect(ctx, x + 4, 175 - h, 5, h, "#53604a");
      rect(ctx, x - 4, 170 - h, 30, 7, "#68705a");
      rect(ctx, x + 7, 150 - h, 3, 10, "#202e2d");
    }
    ctx.strokeStyle = "#303b35";
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(245, 163, 68, Math.PI, Math.PI * 2);
    ctx.stroke();
    rect(ctx, 0, 178, GAME_WIDTH, 92, "#30382e");
    rect(ctx, 0, 182, GAME_WIDTH, 5, "#69704e");
    // Small glowing runes in the ruins.
    for (let i = 0; i < 9; i++) {
      const x = 28 + i * 49;
      const y = 112 + (i % 3) * 17;
      rect(ctx, x, y, 3, 9, "#a7c27a");
      rect(ctx, x - 3, y + 3, 9, 2, "#a7c27a");
    }
  });

  texture(scene, "ruins_far", GAME_WIDTH, 132, (ctx) => {
    ctx.clearRect(0, 0, GAME_WIDTH, 132);
    for (let i = 0; i < 9; i++) {
      const x = i * 57 - 9;
      const h = 36 + (i * 19) % 48;
      rect(ctx, x, 132 - h, 17, h, "#303b35");
      rect(ctx, x + 3, 132 - h, 4, h, "#56604a");
      rect(ctx, x - 3, 132 - h - 5, 23, 6, "#72745a");
      if (i % 2 === 0) rect(ctx, x + 13, 132 - h + 18, 4, 9, "#1e302d");
    }
  });

  texture(scene, "ruins_mid", GAME_WIDTH, 124, (ctx) => {
    ctx.clearRect(0, 0, GAME_WIDTH, 124);
    for (let i = 0; i < 6; i++) {
      const x = i * 83 + 9;
      rect(ctx, x, 20, 13, 104, "#27342f");
      rect(ctx, x + 3, 20, 3, 104, "#687057");
      rect(ctx, x - 5, 15, 23, 8, "#8b835e");
      rect(ctx, x - 8, 112, 29, 12, "#1d2a28");
      // Vines hanging from broken masonry.
      for (let v = 0; v < 3; v++) {
        rect(ctx, x + v * 4, 25, 1, 18 + ((i + v) % 4) * 5, "#526b43");
      }
    }
    ctx.fillStyle = "rgba(182, 177, 123, 0.14)";
    ctx.fillRect(0, 86, GAME_WIDTH, 18);
  });
}

function drawTiles(scene: Phaser.Scene): void {
  texture(scene, "ruins_ground_top", TILE, TILE, (ctx) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const n = (x * 7 + y * 13 + x * y) % 11;
      const color = y < 3 ? (n < 3 ? "#a5a071" : "#697b50") : y < 7 ? "#756c4d" : n < 4 ? "#514d3c" : "#3c4036";
      rect(ctx, x, y, 1, 1, color);
    }
    rect(ctx, 1, 0, 5, 1, "#b4ad7c");
    rect(ctx, 10, 2, 4, 1, "#8f9562");
    rect(ctx, 4, 8, 3, 2, "#303a32");
  });
  texture(scene, "ruins_platform", TILE, TILE, (ctx) => {
    rect(ctx, 0, 0, TILE, 4, "#a49a6e");
    rect(ctx, 0, 4, TILE, 2, "#6e7852");
    rect(ctx, 0, 6, TILE, 10, "#555443");
    rect(ctx, 2, 8, 5, 2, "#85805d");
    rect(ctx, 11, 11, 3, 3, "#303a34");
    rect(ctx, 0, 14, TILE, 2, "#252f2d");
  });
  texture(scene, "ruins_stone_fill", TILE, TILE, (ctx) => {
    rect(ctx, 0, 0, TILE, TILE, "#555849");
    rect(ctx, 0, 0, TILE, 2, "#858365");
    rect(ctx, 0, 7, TILE, 1, "#333d35");
    rect(ctx, 7, 2, 1, 5, "#343e36");
    rect(ctx, 8, 8, 8, 1, "#777458");
    rect(ctx, 2, 11, 3, 2, "#303b33");
    rect(ctx, 12, 3, 2, 2, "#a0a078");
  });
}

function drawDecor(scene: Phaser.Scene): void {
  texture(scene, "ruins_moss", 24, 18, (ctx) => {
    rect(ctx, 3, 10, 18, 8, "#3c5d3d");
    rect(ctx, 6, 6, 12, 6, "#58774a");
    rect(ctx, 9, 3, 6, 5, "#81915a");
    rect(ctx, 11, 1, 3, 3, "#a2aa6a");
  });
}

export function createMossyRuinsArt(scene: Phaser.Scene): void {
  drawBackdrop(scene);
  drawTiles(scene);
  drawDecor(scene);
}
