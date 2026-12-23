import type { PixelSprite } from "@/game/assets/sprites";

/** Draws one of the game's pixel sprites as a crisp, scalable image. */
export function PixelArt({ sprite, className }: { sprite: PixelSprite; className?: string }) {
  const width = Math.max(...sprite.rows.map((row) => row.length));
  const height = sprite.rows.length;
  const pixels: { x: number; y: number; color: string }[] = [];
  sprite.rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = sprite.palette[row.charAt(x)];
      if (color) pixels.push({ x, y, color });
    }
  });
  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      style={{ aspectRatio: `${width} / ${height}` }}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {pixels.map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={1.02} height={1.02} fill={p.color} />
      ))}
    </svg>
  );
}

const ARROW = [
  ".....x...",
  "......x..",
  "xxxxxxxx.",
  "xxxxxxxxx",
  "xxxxxxxx.",
  "......x..",
  ".....x...",
];
const JUMP = [
  "....x....",
  "...xxx...",
  "..xxxxx..",
  ".xxxxxxx.",
  "...xxx...",
  "...xxx...",
  "...xxx...",
];
const PAUSE = ["xx..xx", "xx..xx", "xx..xx", "xx..xx", "xx..xx", "xx..xx"];

function Glyph({ rows, flip = false }: { rows: string[]; flip?: boolean }) {
  const width = rows[0]?.length ?? 0;
  return (
    <svg
      className="cq-glyph"
      viewBox={`0 0 ${width} ${rows.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      {rows.flatMap((row, y) =>
        row
          .split("")
          .map((ch, x) =>
            ch === "x" ? (
              <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill="currentColor" />
            ) : null,
          ),
      )}
    </svg>
  );
}

export const ArrowRightGlyph = () => <Glyph rows={ARROW} />;
export const ArrowLeftGlyph = () => <Glyph rows={ARROW} flip />;
export const JumpGlyph = () => <Glyph rows={JUMP} />;
export const PauseGlyph = () => <Glyph rows={PAUSE} />;
