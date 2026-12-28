import { CRYSTAL } from "@/game/assets/sprites";
import type { HudState } from "@/game/core/events";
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
        <div
          className="cq-rpg-chip"
          aria-label={`Nível ${player.level}, experiência ${player.experience} de ${xpRequired}`}
        >
          <div className="cq-rpg-level">NV {player.level}</div>
          <div className="cq-xp-track">
            <div className="cq-xp-fill" style={{ width: `${xpPercent}%` }} />
          </div>
          <span className="cq-xp-label">{player.experience}/{xpRequired} XP</span>
        </div>
        <div className="cq-rpg-chip cq-health-chip" aria-label={`Vida: ${hud.health} de ${hud.maxHealth}`} data-testid="health">
          <span className="cq-chip-label">HP</span>
          <div className="cq-xp-track cq-health-track">
            <div className="cq-health-fill" style={{ width: `${Math.max(0, Math.min(100, (hud.health / Math.max(1, hud.maxHealth)) * 100))}%` }} />
          </div>
          <span className="cq-xp-label">{hud.health}/{hud.maxHealth}</span>
        </div>
        <div className="cq-chip cq-inventory-chip" aria-label={`Poções de vida: ${player.inventory.healthPotion}. Pressione Q para usar`}>
          <span className="cq-potion-icon">✚</span>
          <span>POÇ {player.inventory.healthPotion} · Q</span>
        </div>
        <div className="cq-chip cq-attributes-chip" aria-label={`Força ${player.attributes.strength}, defesa ${player.attributes.defense}, agilidade ${player.attributes.agility}, magia ${player.attributes.magic}`}>
          <span>F {player.attributes.strength}</span><span>D {player.attributes.defense}</span><span>A {player.attributes.agility}</span><span>M {player.attributes.magic}</span>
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
