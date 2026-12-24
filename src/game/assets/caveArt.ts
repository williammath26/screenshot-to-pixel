import type * as Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH, TILE } from "../config";

type Context = CanvasRenderingContext2D;

function makeTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: Context) => void,
): void {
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

function crystal(ctx: Context, x: number, y: number, scale = 1, color = "#50dff2"): void {
  const h = 14 * scale;
  const w = 8 * scale;
  ctx.fillStyle = "rgba(42, 207, 244, 0.16)";
  ctx.fillRect(x - 5 * scale, y - h, 18 * scale, h + 8 * scale);
  ctx.fillStyle = "#183e60";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - w / 2, y - h * 0.58);
  ctx.lineTo(x - w / 3, y - h);
  ctx.lineTo(x + w / 3, y - h * 0.92);
  ctx.lineTo(x + w / 2, y - h * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - w / 2, y - h * 0.58);
  ctx.lineTo(x - w / 3, y - h);
  ctx.lineTo(x, y - h * 0.78);
  ctx.lineTo(x + w / 2, y - h * 0.5);
  ctx.closePath();
  ctx.fill();
  px(ctx, x - 1, y - h + 3, "#c6fbff", 2, Math.max(2, h * 0.28));
}

function drawBackdrop(scene: Phaser.Scene): void {
  makeTexture(scene, "cave_backdrop", GAME_WIDTH, GAME_HEIGHT, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    gradient.addColorStop(0, "#11152d");
    gradient.addColorStop(0.48, "#20203f");
    gradient.addColorStop(1, "#302747");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    for (let i = 0; i < 70; i++) {
      const x = (i * 73 + 19) % GAME_WIDTH;
      const y = (i * 47 + 13) % 190;
      px(ctx, x, y, i % 4 === 0 ? "#647ba0" : "#39466c", 1, 1);
    }
    ctx.fillStyle = "rgba(33, 205, 230, 0.08)";
    ctx.fillRect(0, 118, GAME_WIDTH, 78);
    for (let i = 0; i < 7; i++) {
      const x = i * 79 - 12;
      const width = 20 + (i % 3) * 9;
      const length = 24 + ((i * 17) % 35);
      ctx.fillStyle = i % 2 ? "#25233f" : "#302845";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + width, 0);
      ctx.lineTo(x + width / 2, length);
      ctx.closePath();
      ctx.fill();
    }
    crystal(ctx, 44, 174, 1.5, "#58dff3");
    crystal(ctx, 54, 176, 0.8, "#a77cff");
    crystal(ctx, 365, 154, 1.7, "#a77cff");
    crystal(ctx, 379, 157, 0.9, "#5ce5e6");
    ctx.fillStyle = "rgba(10, 12, 29, 0.28)";
    ctx.fillRect(0, 206, GAME_WIDTH, 64);
  });

  makeTexture(scene, "cave_far_layer", GAME_WIDTH, 130, (ctx) => {
    ctx.clearRect(0, 0, GAME_WIDTH, 130);
    for (let i = 0; i < 13; i++) {
      const x = i * 42 - 8;
      const h = 34 + ((i * 19) % 48);
      ctx.fillStyle = i % 2 ? "#292744" : "#34304f";
      ctx.beginPath();
      ctx.moveTo(x, 130);
      ctx.lineTo(x + 13, 130 - h);
      ctx.lineTo(x + 28, 130);
      ctx.closePath();
      ctx.fill();
      if (i % 3 === 0) crystal(ctx, x + 17, 124, 0.72, "#4bb9d8");
    }
  });

  makeTexture(scene, "cave_mid_layer", GAME_WIDTH, 118, (ctx) => {
    ctx.clearRect(0, 0, GAME_WIDTH, 118);
    for (let i = 0; i < 10; i++) {
      const x = i * 55 - 12;
      const top = 48 + ((i * 13) % 38);
      ctx.fillStyle = "#24223d";
      ctx.fillRect(x, top, 18 + (i % 3) * 7, 118 - top);
      px(ctx, x + 3, top + 8, "#393452", 7, 3);
      px(ctx, x + 9, top + 19, "#17182f", 5, 4);
      if (i % 2 === 0) crystal(ctx, x + 22, top + 42, 0.75, "#9b72e8");
    }
    ctx.fillStyle = "rgba(71, 169, 194, 0.08)";
    ctx.fillRect(0, 84, GAME_WIDTH, 34);
  });
}

function drawTerrain(scene: Phaser.Scene): void {
  makeTexture(scene, "cave_ground_top", TILE, TILE, (ctx) => {
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const n = (x * 11 + y * 7 + (x * y) % 13) % 11;
        let color = y < 3 ? (n < 3 ? "#9da4c2" : "#737b9c") : "#555b79";
        if (y >= 4 && n < 2) color = "#7b83a3";
        if (y >= 8 && n < 3) color = "#424965";
        if (y >= 12) color = n < 4 ? "#303650" : "#3d4561";
        px(ctx, x, y, color);
      }
    }
    px(ctx, 1, 0, "#d0d5e8", 5, 1);
    px(ctx, 9, 1, "#c0c9e1", 4, 1);
    px(ctx, 5, 4, "#a5b4d1", 2, 1);
    px(ctx, 12, 7, "#333a58", 3, 2);
  });

  makeTexture(scene, "cave_stone_fill", TILE, TILE, (ctx) => {
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const n = (x * 17 + y * 13 + (x * y) % 9) % 13;
        const color = n < 2 ? "#626987" : n < 5 ? "#4a526f" : "#39415f";
        px(ctx, x, y, color);
      }
    }
    px(ctx, 2, 3, "#7b83a0", 4, 1);
    px(ctx, 10, 9, "#262e49", 4, 2);
    px(ctx, 5, 14, "#59617e", 3, 1);
  });

  makeTexture(scene, "cave_platform", TILE, TILE, (ctx) => {
    px(ctx, 0, 0, "#343a5b", TILE, 4);
    px(ctx, 0, 1, "#aeb8d1", TILE, 2);
    px(ctx, 0, 4, "#737d9f", TILE, 3);
    px(ctx, 0, 7, "#4d5676", TILE, 7);
    px(ctx, 0, 14, "#252d48", TILE, 2);
    px(ctx, 3, 8, "#8993b2", 4, 2);
    px(ctx, 11, 11, "#303854", 3, 2);
    px(ctx, 7, 5, "#b6c6dd", 2, 1);
  });

  makeTexture(scene, "cave_moving_platform", TILE * 4, TILE, (ctx) => {
    px(ctx, 0, 3, "#252c49", TILE * 4, 13);
    px(ctx, 0, 1, "#bac5dd", TILE * 4, 3);
    px(ctx, 0, 4, "#687492", TILE * 4, 4);
    px(ctx, 0, 8, "#444e6d", TILE * 4, 7);
    for (let x = 4; x < TILE * 4; x += 12) {
      px(ctx, x, 5, "#c2e8ed", 3, 2);
      px(ctx, x + 2, 11, "#252d48", 4, 2);
    }
  });
}

function drawProps(scene: Phaser.Scene): void {
  makeTexture(scene, "cave_stalactite", 20, 40, (ctx) => {
    px(ctx, 3, 0, "#343953", 14, 5);
    px(ctx, 5, 5, "#5a6382", 10, 6);
    px(ctx, 7, 11, "#747d9d", 6, 8);
    px(ctx, 8, 19, "#59627f", 4, 7);
    px(ctx, 9, 26, "#343c59", 2, 7);
    px(ctx, 9, 33, "#202944", 2, 6);
    px(ctx, 5, 6, "#a5b2ce", 2, 3);
  });

  makeTexture(scene, "cave_stalagmite", 32, 24, (ctx) => {
    px(ctx, 0, 21, "#252d48", 32, 3);
    px(ctx, 5, 18, "#3b4563", 22, 4);
    px(ctx, 9, 12, "#5b6685", 14, 7);
    px(ctx, 13, 5, "#7e89a8", 7, 9);
    px(ctx, 15, 1, "#a8b4d0", 3, 6);
    px(ctx, 11, 13, "#aebbd5", 2, 3);
  });

  makeTexture(scene, "cave_vent_crack", 40, 16, (ctx) => {
    px(ctx, 2, 6, "#1b2038", 36, 7);
    px(ctx, 7, 4, "#252b45", 25, 3);
    px(ctx, 12, 6, "#7b342c", 15, 4);
    px(ctx, 15, 7, "#ff6c32", 9, 2);
    px(ctx, 17, 7, "#ffd36a", 4, 1);
    px(ctx, 4, 12, "#7c829e", 8, 2);
    px(ctx, 28, 11, "#7c829e", 7, 2);
  });

  makeTexture(scene, "cave_boulder", 32, 32, (ctx) => {
    ctx.fillStyle = "#222941";
    ctx.beginPath();
    ctx.moveTo(5, 8);
    ctx.lineTo(13, 2);
    ctx.lineTo(24, 5);
    ctx.lineTo(30, 14);
    ctx.lineTo(27, 25);
    ctx.lineTo(17, 30);
    ctx.lineTo(6, 26);
    ctx.lineTo(2, 17);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#68728e";
    ctx.beginPath();
    ctx.moveTo(6, 9);
    ctx.lineTo(14, 4);
    ctx.lineTo(23, 7);
    ctx.lineTo(27, 14);
    ctx.lineTo(20, 19);
    ctx.lineTo(8, 17);
    ctx.closePath();
    ctx.fill();
    px(ctx, 8, 10, "#a8b3cc", 7, 2);
    px(ctx, 17, 20, "#3b4562", 8, 3);
    px(ctx, 5, 22, "#4b5573", 5, 2);
  });

  makeTexture(scene, "cave_spike", TILE, TILE, (ctx) => {
    px(ctx, 0, 14, "#252b43", TILE, 2);
    ctx.fillStyle = "#aebbd2";
    ctx.beginPath();
    ctx.moveTo(1, 14);
    ctx.lineTo(7, 2);
    ctx.lineTo(10, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#dce8f5";
    ctx.beginPath();
    ctx.moveTo(7, 14);
    ctx.lineTo(13, 0);
    ctx.lineTo(15, 14);
    ctx.closePath();
    ctx.fill();
    px(ctx, 8, 5, "#ffffff", 1, 5);
  });
}

export function createCaveArt(scene: Phaser.Scene): void {
  drawBackdrop(scene);
  drawTerrain(scene);
  drawProps(scene);
}
