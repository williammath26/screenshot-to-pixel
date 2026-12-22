/**
 * Pixel-art sprite maps. Each character is one pixel, looked up in the sprite's palette;
 * "." is transparent. Engine-free so the interface can draw the same art as the game.
 */
export interface PixelSprite {
  rows: string[];
  palette: Record<string, string>;
}

const HERO_PALETTE: Record<string, string> = {
  k: "#1b1b2f",
  r: "#e04a3f",
  R: "#a52a32",
  s: "#f8cfa0",
  S: "#dd9f72",
  w: "#ffffff",
  c: "#4fc3f7",
  g: "#43a857",
  G: "#2b7540",
  B: "#f5c542",
  b: "#7a4a28",
};

const HERO_TOP = [
  "....kkkkkkk.....",
  "...krrrrrrrk....",
  "..krrrrrrrrrk...",
  "..kRRRRRRRRRkk..",
  "..kssssssssssk..",
  "..kssswksswksk..",
  "..kssswksswksk..",
  "..kSssssssssSk..",
  "...kcccccccck...",
  "..kgggggggggck..",
  ".ksgggBBBgggsk..",
  ".ksGggggggGgsk..",
  "..kkGggggGGkk...",
];

const hero = (legs: string[]): PixelSprite => ({
  rows: [...HERO_TOP, ...legs],
  palette: HERO_PALETTE,
});

export const HERO_IDLE = hero(["...kbbbkkbbbk...", "...kbbbk.kbbbk..", "...kkkkk.kkkkk.."]);
export const HERO_RUN_A = hero(["..kbbbk..kbbbk..", ".kbbbk....kbbbk.", ".kkkkk....kkkkk."]);
export const HERO_RUN_B = hero(["....kbbbbbbk....", "....kbbkkbbk....", "....kkkkkkkk...."]);
export const HERO_JUMP = hero(["..kbbbk..kbbbk..", "..kkkkk..kbbbk..", ".........kkkkk.."]);

const SLIME_ROWS = [
  "................",
  "....kkkkkkkk....",
  "..kkpppppppkk...",
  ".kphhppppppppk..",
  ".kphppppppppppk.",
  "kppwwkppwwkppppk",
  "kppwwkppwwkppppk",
  "kppppppppppppppk",
  "kpppkwkwkwkppppk",
  "kPppppppppppppPk",
  ".kPPPPPPPPPPPPk.",
  "..kkkkkkkkkkkk..",
];
const SLIME_PALETTE: Record<string, string> = {
  k: "#1b1b2f",
  p: "#9460dc",
  P: "#5f3a9e",
  h: "#cdb0ff",
  w: "#ffffff",
};
const EMPTY_16 = "................";

export const SLIME_A: PixelSprite = { rows: SLIME_ROWS, palette: SLIME_PALETTE };
export const SLIME_B: PixelSprite = {
  rows: [EMPTY_16, EMPTY_16, ...SLIME_ROWS.slice(1, 7), ...SLIME_ROWS.slice(8)],
  palette: SLIME_PALETTE,
};

export const CRYSTAL: PixelSprite = {
  rows: [
    "....kk....",
    "...kwck...",
    "..kwccCk..",
    ".kwccCCCk.",
    "kwcccCCCDk",
    "kccccCCDDk",
    "kcccCCCDDk",
    "kccCCCDDDk",
    ".kcCCCDDk.",
    ".kCCCDDDk.",
    "..kCCDDk..",
    "..kCDDDk..",
    "...kDDk...",
    "....kk....",
  ],
  palette: { k: "#0d3b66", w: "#ffffff", c: "#9ffcff", C: "#35c3f5", D: "#1c7fd6" },
};

const HEART_ROWS = [
  ".kk...kk.",
  "kwrk.krrk",
  "kwrrkrrRk",
  "krrrrrrRk",
  ".krrrrRk.",
  "..krrRk..",
  "...kRk...",
  "....k....",
];
export const HEART: PixelSprite = {
  rows: HEART_ROWS,
  palette: { k: "#1b1b2f", r: "#ef4b5a", R: "#b3263d", w: "#ffd0d6" },
};
export const HEART_EMPTY: PixelSprite = {
  rows: HEART_ROWS,
  palette: { k: "#1b1b2f", r: "#4a4a68", R: "#39395a", w: "#5c5c7c" },
};

export const SPARK: PixelSprite = {
  rows: ["..w..", "..w..", "wwwww", "..w..", "..w.."],
  palette: { w: "#e8feff" },
};

export const FLOWER: PixelSprite = {
  rows: [".y.y.", "yyoyy", ".yyy.", "..g..", ".gg..", "..g.."],
  palette: { y: "#fff176", o: "#ff8a3d", g: "#2e7d32" },
};

export const BUSH: PixelSprite = {
  rows: [
    "....kkkk....kkk.....",
    "..kkllllkkkklllkk...",
    ".kllgggglllggggglk..",
    "klggggggggggggggglk.",
    "kggggGgggggggGgggggk",
    "kgGggggggGgggggggGgk",
    "kGGGGGGGGGGGGGGGGGGk",
  ],
  palette: { k: "#1b4d2b", l: "#8fdc6a", g: "#4caf50", G: "#2e7d32" },
};
