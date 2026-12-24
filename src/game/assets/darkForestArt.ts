import type * as Phaser from "phaser";
import { GAME_WIDTH, TILE } from "../config";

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

function px(ctx: Context, x: number, y: number, color: string, w = 1, h = 1): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function canopy(ctx: Context, x: number, y: number, radius: number, base: string): void {
  const colors = [base, "#101d20", "#172a28", "#26382c", "#35412d"];
  for (let row = -radius; row <= radius; row += 4) {
    const half = Math.floor(Math.sqrt(radius * radius - row * row));
    for (let col = -half; col <= half; col += 4) {
      const shade = Math.abs((col * 7 + row * 11 + x) % colors.length);
      px(ctx, x + col, y + row, colors[shade]!, 4, 4);
    }
  }
}

function drawBackground(scene: Phaser.Scene): void {
  makeTexture(scene, "dark_forest_backdrop", GAME_WIDTH, 150, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 150);
    gradient.addColorStop(0, "#090f19");
    gradient.addColorStop(0.55, "#15221f");
    gradient.addColorStop(1, "#273127");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, 150);
    for (let i = 0; i < 45; i++) {
      const x = (i * 71 + 17) % GAME_WIDTH;
      const y = (i * 37 + 11) % 130;
      px(ctx, x, y, i % 3 === 0 ? "#52634a" : "#34463c", 1, 1);
    }
    ctx.fillStyle = "rgba(125, 165, 105, 0.08)";
    ctx.fillRect(0, 82, GAME_WIDTH, 45);
    for (let i = 0; i < 8; i++) {
      const x = i * 66 - 15;
      const h = 72 + ((i * 19) % 50);
      px(ctx, x + 14, 0, "#111b1c", 10, 150);
      canopy(ctx, x + 19, 14, 35 + (i % 3) * 7, "#13251e");
      px(ctx, x + 17, h, "#172521", 5, 35);
    }
    ctx.fillStyle = "rgba(6, 12, 15, 0.35)";
    ctx.fillRect(0, 125, GAME_WIDTH, 25);
  });

  makeTexture(scene, "dark_forest_far", GAME_WIDTH, 126, (ctx) => {
    ctx.clearRect(0, 0, GAME_WIDTH, 126);
    for (let i = 0; i < 10; i++) {
      const x = i * 55 - 10;
      const top = 22 + ((i * 17) % 38);
      px(ctx, x + 12, top, "#101b1b", 9, 126 - top);
      canopy(ctx, x + 16, top + 3, 29, "#14251f");
      if (i % 3 === 0) {
        px(ctx, x + 7, top + 43, "#7b9c48", 3, 3);
        px(ctx, x + 22, top + 48, "#8ba84e", 2, 2);
      }
    }
    ctx.fillStyle = "rgba(129, 165, 103, 0.12)";
    ctx.fillRect(0, 84, GAME_WIDTH, 22);
  });

  makeTexture(scene, "dark_forest_mid", GAME_WIDTH, 118, (ctx) => {
    ctx.clearRect(0, 0, GAME_WIDTH, 118);
    for (let i = 0; i < 8; i++) {
      const x = i * 73 - 12;
      const trunkW = 12 + (i % 3) * 4;
      px(ctx, x, 12, "#111c1b", trunkW, 106);
      px(ctx, x + 3, 12, "#28362b", 3, 106);
      canopy(ctx, x + 5, 20 + ((i * 9) % 18), 30, "#17271e");
      px(ctx, x - 5, 91, "#263a2b", 24, 8);
    }
  });
}

function drawGround(scene: Phaser.Scene): void {
  makeTexture(scene, "dark_forest_ground", TILE, TILE, (ctx) => {
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const n = (x * 13 + y * 7 + (x * y) % 11) % 9;
        const color = y < 3
          ? (n < 2 ? "#81915a" : n < 5 ? "#52663e" : "#394b32")
          : y < 6 ? (n < 3 ? "#34452f" : "#59442e")
          : n < 2 ? "#705239" : n < 5 ? "#4d392b" : "#382d29";
        px(ctx, x, y, color);
      }
    }
    px(ctx, 1, 0, "#a6b879", 4, 1);
    px(ctx, 9, 1, "#758b51", 4, 1);
    px(ctx, 4, 7, "#273a2b", 3, 2);
    px(ctx, 12, 11, "#806044", 2, 2);
  });
  makeTexture(scene, "dark_forest_platform", TILE, TILE, (ctx) => {
    px(ctx, 0, 1, "#26382a", TILE, 3);
    px(ctx, 0, 3, "#71814c", TILE, 2);
    px(ctx, 0, 5, "#59412e", TILE, 9);
    px(ctx, 2, 8, "#79583b", 4, 2);
    px(ctx, 10, 11, "#332c27", 4, 2);
    px(ctx, 5, 14, "#242a24", 2, 2);
  });
}

function drawEnemies(scene: Phaser.Scene): void {
  makeTexture(scene, "dark_zombie", 24, 28, (ctx) => {
    px(ctx, 7, 1, "#293c32", 11, 7);
    px(ctx, 5, 4, "#60744d", 14, 8);
    px(ctx, 7, 7, "#1a2824", 3, 2);
    px(ctx, 14, 7, "#1a2824", 3, 2);
    px(ctx, 8, 12, "#42543b", 10, 7);
    px(ctx, 4, 13, "#596846", 5, 4);
    px(ctx, 15, 14, "#596846", 5, 4);
    px(ctx, 7, 18, "#26382e", 5, 8);
    px(ctx, 14, 18, "#26382e", 5, 8);
    px(ctx, 6, 25, "#1a2522", 7, 2);
    px(ctx, 13, 25, "#1a2522", 7, 2);
    px(ctx, 8, 9, "#c5d58b", 2, 1);
    px(ctx, 15, 9, "#c5d58b", 2, 1);
    px(ctx, 10, 13, "#202c25", 5, 2);
    px(ctx, 3, 16, "#82935c", 3, 2);
    px(ctx, 18, 17, "#82935c", 3, 2);
  });
  makeTexture(scene, "dark_beast", 30, 22, (ctx) => {
    px(ctx, 4, 8, "#1b2422", 22, 10);
    px(ctx, 8, 4, "#293a31", 14, 9);
    px(ctx, 8, 2, "#354c3b", 5, 7);
    px(ctx, 19, 2, "#354c3b", 5, 7);
    px(ctx, 23, 8, "#7c8a57", 6, 6);
    px(ctx, 25, 10, "#c7d48a", 2, 2);
    px(ctx, 5, 16, "#18211f", 5, 5);
    px(ctx, 19, 16, "#18211f", 5, 5);
    px(ctx, 2, 7, "#354c3b", 5, 3);
    px(ctx, 1, 5, "#536648", 4, 3);
    px(ctx, 12, 11, "#7b382e", 5, 2);
  });
  makeTexture(scene, "dark_mushroom", 20, 18, (ctx) => {
    px(ctx, 8, 8, "#d6c58c", 5, 10);
    px(ctx, 3, 5, "#754a76", 15, 5);
    px(ctx, 5, 2, "#a66ca0", 11, 4);
    px(ctx, 7, 4, "#d8a5d0", 3, 2);
    px(ctx, 13, 6, "#d8a5d0", 2, 2);
  });
}

export function createDarkForestArt(scene: Phaser.Scene): void {
  drawBackground(scene);
  drawGround(scene);
  drawEnemies(scene);
}
