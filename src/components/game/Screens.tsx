import type { ReactNode } from "react";
import { CRYSTAL } from "@/game/assets/sprites";
import type { HudState } from "@/game/core/events";
import type { WorldDefinition, GameProgress } from "@/game/progression/types";
import { ArrowLeftGlyph, ArrowRightGlyph, PixelArt } from "./PixelArt";

export function PixelButton({
  children,
  onClick,
  variant = "primary",
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className={variant === "primary" ? "cq-button" : "cq-button cq-button-secondary"}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

function Logo() {
  return (
    <h1 className="cq-logo">
      <PixelArt sprite={CRYSTAL} className="cq-logo-gem" />
      <span className="cq-logo-text">
        <span>CRYSTAL</span>
        <span className="cq-logo-quest">QUEST</span>
      </span>
      <PixelArt sprite={CRYSTAL} className="cq-logo-gem" />
    </h1>
  );
}

export function MainMenu({
  onPlay,
  onControls,
  onAbout,
}: {
  onPlay: () => void;
  onControls: () => void;
  onAbout: () => void;
}) {
  return (
    <div className="cq-overlay cq-menu">
      <Logo />
      <nav className="cq-buttons" aria-label="Menu principal">
        <PixelButton onClick={onPlay}>JOGAR</PixelButton>
        <PixelButton onClick={onControls} variant="secondary">
          CONTROLES
        </PixelButton>
        <PixelButton onClick={onAbout} variant="secondary">
          SOBRE
        </PixelButton>
      </nav>
    </div>
  );
}

function Dialog({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="cq-overlay cq-dim">
      <div className="cq-panel" role="dialog" aria-modal="true" aria-label={title}>
        <h2 className="cq-panel-title">{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function ControlsPanel({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="CONTROLES">
      <dl className="cq-keys">
        <dt>
          <kbd>A</kbd>{" "}
          <kbd aria-label="Seta esquerda">
            <ArrowLeftGlyph />
          </kbd>
        </dt>
        <dd>Andar para a esquerda</dd>
        <dt>
          <kbd>D</kbd>{" "}
          <kbd aria-label="Seta direita">
            <ArrowRightGlyph />
          </kbd>
        </dt>
        <dd>Andar para a direita</dd>
        <dt>
          <kbd>ESPAÇO</kbd>
        </dt>
        <dd>Pular</dd>
        <dt>
          <kbd>ESC</kbd>
        </dt>
        <dd>Pausar</dd>
      </dl>
      <p className="cq-text">No celular, use os botões na tela para andar e pular.</p>
      <div className="cq-buttons">
        <PixelButton onClick={onClose}>VOLTAR</PixelButton>
      </div>
    </Dialog>
  );
}

export function AboutPanel({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="SOBRE">
      <p className="cq-text">
        Crystal Quest é uma aventura de plataforma em pixel art, inspirada nos clássicos de 16 bits.
      </p>
      <p className="cq-text">
        Explore três mundos, colete cristais mágicos, pule sobre os monstrinhos e chegue ao portal.
      </p>
      <div className="cq-buttons">
        <PixelButton onClick={onClose}>VOLTAR</PixelButton>
      </div>
    </Dialog>
  );
}

export function PauseScreen({
  onResume,
  onRestart,
  onMenu,
}: {
  onResume: () => void;
  onRestart: () => void;
  onMenu: () => void;
}) {
  return (
    <Dialog title="PAUSADO">
      <div className="cq-buttons">
        <PixelButton onClick={onResume}>CONTINUAR</PixelButton>
        <PixelButton onClick={onRestart} variant="secondary">
          REINICIAR
        </PixelButton>
        <PixelButton onClick={onMenu} variant="secondary">
          MENU
        </PixelButton>
      </div>
    </Dialog>
  );
}

function Results({ hud }: { hud: HudState }) {
  return (
    <dl className="cq-results">
      <dt>CRISTAIS</dt>
      <dd data-testid="final-crystals">
        {hud.crystals}/{hud.totalCrystals}
      </dd>
      <dt>PONTUAÇÃO</dt>
      <dd data-testid="final-score">{hud.score}</dd>
    </dl>
  );
}

export function GameOverScreen({
  hud,
  onRetry,
  onMenu,
}: {
  hud: HudState;
  onRetry: () => void;
  onMenu: () => void;
}) {
  return (
    <Dialog title="GAME OVER">
      <Results hud={hud} />
      <div className="cq-buttons">
        <PixelButton onClick={onRetry}>TENTAR NOVAMENTE</PixelButton>
        <PixelButton onClick={onMenu} variant="secondary">
          MENU
        </PixelButton>
      </div>
    </Dialog>
  );
}

export function LevelCompleteScreen({
  hud,
  onReplay,
  onMenu,
  onNextLevel,
}: {
  hud: HudState;
  onReplay: () => void;
  onMenu: () => void;
  onNextLevel?: () => void;
}) {
  return (
    <Dialog title="FASE CONCLUÍDA!">
      <Results hud={hud} />
      <div className="cq-buttons">
        {onNextLevel && <PixelButton onClick={onNextLevel}>PRÓXIMA FASE</PixelButton>}
        <PixelButton onClick={onReplay} variant="secondary">
          JOGAR NOVAMENTE
        </PixelButton>
        <PixelButton onClick={onMenu} variant="secondary">
          MENU
        </PixelButton>
      </div>
    </Dialog>
  );
}

export function WorldSelectScreen({
  worlds,
  progress,
  onSelect,
  onBack,
}: {
  worlds: WorldDefinition[];
  progress: GameProgress;
  onSelect: (world: WorldDefinition) => void;
  onBack: () => void;
}) {
  return (
    <div className="cq-overlay cq-dim cq-selection">
      <div className="cq-panel cq-selection-panel">
        <h2 className="cq-panel-title">ESCOLHA SEU MUNDO</h2>
        <div className="cq-world-grid">
          {worlds.map((world, index) => {
            const unlocked = progress.unlockedWorlds.includes(world.id);
            const completed = world.levelIds.every((id) => progress.completedLevels.includes(id));
            return (
              <button
                key={world.id}
                type="button"
                className={`cq-world-card ${unlocked ? "" : "is-locked"}`}
                disabled={!unlocked}
                onClick={() => onSelect(world)}
              >
                <span className="cq-world-number">MUNDO {index + 1}</span>
                <strong>{world.name}</strong>
                <span>{world.description}</span>
                <small>
                  {completed ? "CONCLUÍDO" : unlocked ? "DESBLOQUEADO" : "🔒 BLOQUEADO"}
                </small>
              </button>
            );
          })}
        </div>
        <div className="cq-buttons">
          <PixelButton onClick={onBack} variant="secondary">
            VOLTAR
          </PixelButton>
        </div>
      </div>
    </div>
  );
}

export function LevelSelectScreen({
  world,
  progress,
  onSelect,
  onBack,
}: {
  world: WorldDefinition;
  progress: GameProgress;
  onSelect: (levelId: string) => void;
  onBack: () => void;
}) {
  return (
    <div className="cq-overlay cq-dim cq-selection">
      <div className="cq-panel cq-selection-panel">
        <h2 className="cq-panel-title">{world.name}</h2>
        <p className="cq-text">Escolha uma fase para continuar sua aventura.</p>
        <div className="cq-level-grid">
          {world.levelIds.map((levelId, index) => {
            const unlocked = progress.unlockedLevels.includes(levelId);
            const completed = progress.completedLevels.includes(levelId);
            return (
              <button
                key={levelId}
                type="button"
                className={`cq-level-card ${unlocked ? "" : "is-locked"} ${completed ? "is-complete" : ""}`}
                disabled={!unlocked}
                onClick={() => onSelect(levelId)}
              >
                <strong>{String(index + 1).padStart(2, "0")}</strong>
                <span>{completed ? "✓ CONCLUÍDA" : unlocked ? "JOGAR" : "🔒"}</span>
                <small>
                  {progress.bestScores[levelId]
                    ? `${progress.bestScores[levelId]} PTS`
                    : "AINDA NÃO JOGADA"}
                </small>
              </button>
            );
          })}
        </div>
        <div className="cq-buttons">
          <PixelButton onClick={onBack} variant="secondary">
            VOLTAR AOS MUNDOS
          </PixelButton>
        </div>
      </div>
    </div>
  );
}
