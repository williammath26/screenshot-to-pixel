import type * as Phaser from "phaser";
import { GAME_WIDTH, TILE } from "../config";

type Ctx = CanvasRenderingContext2D;
function make(scene: Phaser.Scene, key: string, w: number, h: number, draw: (ctx: Ctx) => void) {
  if (scene.textures.exists(key)) return;
  const canvas = scene.textures.createCanvas(key, w, h);
  if (!canvas) return;
  const ctx = canvas.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  canvas.refresh();
}
function r(ctx: Ctx, x: number, y: number, w: number, h: number, c: string) {
  ctx.fillStyle = c;
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
}
function makeBackdrop(scene: Phaser.Scene) {
  make(scene, "moonlit_backdrop", GAME_WIDTH, 270, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 270);
    g.addColorStop(0, "#101b39");
    g.addColorStop(0.48, "#29365b");
    g.addColorStop(1, "#526044");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, GAME_WIDTH, 270);
    ctx.fillStyle = "#dce7dc";
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.arc(365, 54, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#a9b7a2";
    ctx.globalAlpha = 0.18;
    ctx.beginPath();
    ctx.arc(365, 54, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 55; i++) {
      const x = (i * 71 + 11) % GAME_WIDTH,
        y = (i * 37 + 9) % 145;
      r(ctx, x, y, 1 + (i % 2), 1, "#c5d4c2");
    }
    for (let i = 0; i < 6; i++) {
      const x = i * 88 - 15,
        h = 55 + ((i * 23) % 60);
      r(ctx, x, 174 - h, 24, h, "#182a35");
      r(ctx, x + 5, 174 - h, 5, h, "#354b4b");
      r(ctx, x - 3, 168 - h, 31, 7, "#58624d");
    }
    // Giant ancient tree silhouette and luminous canopy.
    r(ctx, 216, 92, 22, 94, "#172b2b");
    r(ctx, 207, 119, 12, 57, "#243b32");
    r(ctx, 233, 112, 13, 63, "#243b32");
    for (const [x, y, rad] of [
      [205, 84, 24],
      [235, 74, 29],
      [253, 102, 22],
      [188, 111, 19],
    ] as [number, number, number][]) {
      ctx.fillStyle = "#284638";
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 12; i++) {
      r(ctx, 190 + ((i * 17) % 75), 70 + ((i * 13) % 53), 3, 3, "#9fcb78");
    }
    r(ctx, 0, 180, GAME_WIDTH, 90, "#1a3029");
  });
  make(scene, "moonlit_far", GAME_WIDTH, 132, (ctx) => {
    ctx.clearRect(0, 0, GAME_WIDTH, 132);
    for (let i = 0; i < 10; i++) {
      const x = i * 52 - 10,
        h = 40 + ((i * 17) % 48);
      r(ctx, x, 132 - h, 17, h, "#1a302d");
      r(ctx, x + 4, 132 - h, 3, h, "#435344");
    }
  });
  make(scene, "moonlit_mid", GAME_WIDTH, 124, (ctx) => {
    ctx.clearRect(0, 0, GAME_WIDTH, 124);
    for (let i = 0; i < 7; i++) {
      const x = i * 72 + 5;
      r(ctx, x, 0, 12, 124, "#172a29");
      r(ctx, x - 7, 16, 26, 8, "#526448");
      for (let v = 0; v < 4; v++) r(ctx, x + v * 3, 22, 1, 24 + (v % 2) * 10, "#637448");
    }
  });
}
function makeTiles(scene: Phaser.Scene) {
  make(scene, "moonlit_ground", TILE, TILE, (ctx) => {
    for (let y = 0; y < TILE; y++)
      for (let x = 0; x < TILE; x++)
        r(
          ctx,
          x,
          y,
          1,
          1,
          y < 3 ? "#82915b" : y < 7 ? "#465c43" : (x + y) % 4 ? "#2d4036" : "#40503a",
        );
    r(ctx, 2, 0, 5, 1, "#b1bd78");
    r(ctx, 10, 3, 3, 1, "#93a96b");
  });
  make(scene, "moonlit_platform", TILE, TILE, (ctx) => {
    r(ctx, 0, 0, TILE, 4, "#a0ad75");
    r(ctx, 0, 4, TILE, 3, "#52694b");
    r(ctx, 0, 7, TILE, 9, "#3d5140");
    r(ctx, 2, 9, 5, 2, "#71805b");
    r(ctx, 0, 15, TILE, 1, "#1c302d");
  });
  make(scene, "moonlit_stone", TILE, TILE, (ctx) => {
    r(ctx, 0, 0, TILE, TILE, "#34473d");
    r(ctx, 0, 0, TILE, 2, "#687858");
    r(ctx, 7, 2, 1, 5, "#1c302d");
    r(ctx, 8, 8, 8, 1, "#5a6a4d");
  });
}
function makeBoss(scene: Phaser.Scene) {
  make(scene, "corrupted_boss", 56, 56, (ctx) => {
    // Roots, bark armor, antlers and glowing eyes.
    r(ctx, 22, 8, 12, 42, "#402f35");
    r(ctx, 12, 18, 32, 30, "#584044");
    r(ctx, 7, 26, 12, 18, "#3b3438");
    r(ctx, 37, 24, 12, 20, "#3b3438");
    r(ctx, 16, 12, 7, 12, "#8a7049");
    r(ctx, 33, 10, 7, 14, "#8a7049");
    r(ctx, 8, 6, 6, 16, "#6c6444");
    r(ctx, 3, 2, 8, 5, "#87915a");
    r(ctx, 42, 4, 7, 5, "#87915a");
    r(ctx, 15, 22, 7, 4, "#e8d66d");
    r(ctx, 34, 22, 7, 4, "#e8d66d");
    r(ctx, 17, 23, 3, 2, "#f7f0b0");
    r(ctx, 36, 23, 3, 2, "#f7f0b0");
    r(ctx, 22, 30, 12, 4, "#241f2c");
    r(ctx, 18, 38, 20, 5, "#2d292f");
    r(ctx, 14, 46, 8, 7, "#302c31");
    r(ctx, 34, 46, 8, 7, "#302c31");
    for (let i = 0; i < 5; i++) r(ctx, 9 + i * 8, 15 + (i % 2) * 4, 3, 3, "#81915b");
  });
  make(scene, "weapon_chest", 24, 22, (ctx) => {
    r(ctx, 2, 8, 20, 13, "#70452d");
    r(ctx, 1, 6, 22, 5, "#b58a46");
    r(ctx, 3, 9, 18, 9, "#946039");
    r(ctx, 10, 7, 4, 13, "#e1c46c");
    r(ctx, 9, 11, 6, 4, "#e8d88b");
    r(ctx, 0, 18, 24, 3, "#3b2a27");
  });
  make(scene, "sword_icon", 24, 24, (ctx) => {
    // Dark outline, steel blade, bright edge, crossguard and wrapped leather grip.
    r(ctx, 10, 1, 4, 2, "#263342");
    r(ctx, 9, 3, 6, 10, "#263342");
    r(ctx, 10, 2, 3, 11, "#e7f3f7");
    r(ctx, 13, 3, 2, 9, "#8fb4c8");
    r(ctx, 9, 5, 1, 6, "#ffffff");
    r(ctx, 8, 12, 8, 2, "#d7b35d");
    r(ctx, 6, 13, 12, 2, "#8b623b");
    r(ctx, 10, 15, 4, 6, "#55352b");
    r(ctx, 10, 16, 4, 1, "#c18b4e");
    r(ctx, 9, 20, 6, 2, "#d8b46a");
    r(ctx, 10, 22, 4, 1, "#382b2a");
  });
  make(scene, "bow_icon", 24, 24, (ctx) => {
    // Carved wooden recurve bow with a taut pale string and leather grip.
    r(ctx, 5, 1, 4, 2, "#503522");
    r(ctx, 3, 3, 4, 4, "#9a6838");
    r(ctx, 2, 7, 4, 4, "#c18b4b");
    r(ctx, 2, 11, 4, 4, "#c18b4b");
    r(ctx, 3, 15, 4, 4, "#9a6838");
    r(ctx, 6, 19, 4, 3, "#503522");
    r(ctx, 8, 5, 2, 13, "#e0c28a");
    r(ctx, 8, 10, 2, 4, "#5a3829");
    r(ctx, 10, 3, 1, 18, "#f2e9cf");
    r(ctx, 11, 11, 10, 2, "#dcebf2");
    r(ctx, 20, 9, 3, 2, "#ffffff");
  });
  make(scene, "arrow_projectile", 16, 6, (ctx) => {
    r(ctx, 1, 2, 11, 2, "#b98243");
    r(ctx, 2, 1, 2, 1, "#e4c58a");
    r(ctx, 2, 4, 2, 1, "#e4c58a");
    r(ctx, 11, 1, 2, 4, "#e6edf0");
    r(ctx, 13, 2, 3, 2, "#ffffff");
    r(ctx, 12, 2, 2, 2, "#8fdcff");
  });
}
export function createMoonlitArt(scene: Phaser.Scene) {
  makeBackdrop(scene);
  makeTiles(scene);
  makeBoss(scene);
}
