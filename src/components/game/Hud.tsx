import { CRYSTAL, HEART, HEART_EMPTY } from "@/game/assets/sprites";
import { START_LIVES } from "@/game/config";
import type { HudState } from "@/game/core/events";
import type { PlayerProgress } from "@/game/progression/types";
import { experienceRequiredForLevel } from "@/game/progression/ProgressManager";
import type { PlayerProgress } from "@/game/progression/types";
import { experienceRequiredForLevel } from "@/game/progression/ProgressManager";
import { PauseGlyph, PixelArt } from "./PixelArt";

export function Hud({
  hud,
  player,
  onPause,
}: {
  hud: HudState;
  player: PlayerProgress;
  onPause: () => void;
}) {
  const xpRequired = experienceRequiredForLevel(player.level);
  const xpPercent = Math.min(100, (player.experience / xpRequired) * 100);
  return (
    <div className="cq-hud">
      <div className="cq-hud-group">
        <div className="cq-rpg-chip" aria-label={`Nível ${player.level}, experiência ${player.experience} de ${xpRequired}`}>
          <div className="cq-rpg-level">NV {player.level}</div>
          <div className="cq-xp-track"><div className="cq-xp-fill" style={{ width: `${xpPercent}%` }} /></div>
          <span className="cq-xp-label">{player.experience}/{xpRequired} XP</span>
        </div>
        <div
          className="cq-chip"
          role="img"
          aria-label={`Vidas: ${hud.lives}`}
          data-testid="lives"
          data-lives={hud.lives}
        >
          {Array.from({ length: START_LIVES }, (_, i) => (
            <PixelArt key={i} sprite={i < hud.lives ? HEART : HEART_EMPTY} className="cq-icon" />
          ))}
        </div>
        <div className="cq-chip" aria-label="Cristais coletados">
          <PixelArt sprite={CRYSTAL} className="cq-icon" />
          <span data-testid="crystals">
            {hud.crystals}/{hud.totalCrystals}
          </span>
        </div>
      </div>
      <div className="cq-hud-group">
        <div className="cq-chip" aria-label="Pontuação">
          <span className="cq-chip-label">PONTOS</span>
          <span data-testid="score">{String(hud.score).padStart(4, "0")}</span>
        </div>
        <button
          type="button"
          className="cq-chip cq-chip-button"
          aria-label="Pausar"
          onClick={(event) => {
            event.currentTarget.blur();
            onPause();
          }}
        >
          <PauseGlyph />
        </button>
      </div>
    </div>
  );
}
