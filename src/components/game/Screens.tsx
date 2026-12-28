import type { ReactNode } from "react";
import { CRYSTAL } from "@/game/assets/sprites";
import type { HudState } from "@/game/core/events";
import type { WorldDefinition, GameProgress } from "@/game/progression/types";
import { LEVELS } from "@/game/levels";
import { WORLDS } from "@/game/progression/worlds";
import { experienceRequiredForLevel } from "@/game/progression/ProgressManager";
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
  onCharacter,
  onControls,
  onAbout,
  soundEnabled,
  onToggleSound,
}: {
  onPlay: () => void;
  onCharacter: () => void;
  onControls: () => void;
  onAbout: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}) {
  return (
    <div className="cq-overlay cq-menu">
      <Logo />
      <nav className="cq-buttons" aria-label="Menu principal">
        <PixelButton onClick={onPlay}>JOGAR</PixelButton>
        <PixelButton onClick={onCharacter} variant="secondary">PERSONAGEM</PixelButton>
        <PixelButton onClick={onToggleSound} variant="secondary">
          SOM: {soundEnabled ? "LIGADO" : "DESLIGADO"}
        </PixelButton>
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
export function CharacterScreen({ progress, onBack, onAllocateAttribute }: { progress: GameProgress; onBack: () => void; onAllocateAttribute: (attribute: "strength" | "defense" | "agility" | "magic") => void }) {
  const { player } = progress;
  const xpRequired = experienceRequiredForLevel(player.level);
  const xpPercent = Math.min(100, (player.experience / xpRequired) * 100);
  const weaponName = player.equippedWeapon === "sword" ? "Espada" : player.equippedWeapon === "bow" ? "Arco" : "Nenhuma arma equipada";
  const attributes = [
    { key: "FOR", attribute: "strength", label: "Força", value: player.attributes.strength, detail: "Aumenta o dano das armas." },
    { key: "DEF", attribute: "defense", label: "Defesa", value: player.attributes.defense, detail: "Reduz o dano recebido." },
    { key: "AGI", attribute: "agility", label: "Agilidade", value: player.attributes.agility, detail: "Aumenta a velocidade." },
    { key: "MAG", attribute: "magic", label: "Magia", value: player.attributes.magic, detail: "Aumenta a cura das poções." },
  ] as const;
  return (
    <div className="cq-overlay cq-dim cq-selection">
      <section className="cq-panel cq-character-panel" role="dialog" aria-modal="true" aria-label="Personagem e inventário">
        <header className="cq-character-header">
          <div className="cq-character-avatar" aria-hidden="true">✦</div>
          <div><p className="cq-character-kicker">AVENTUREIRO</p><h2 className="cq-panel-title">PERSONAGEM</h2><strong className="cq-character-level">NÍVEL {player.level}</strong></div>
        </header>
        <section className="cq-character-section" aria-label="Experiência">
          <div className="cq-character-section-heading"><h3>EXPERIÊNCIA</h3><span>{player.experience} / {xpRequired} XP</span></div>
          <div className="cq-character-xp-track"><div className="cq-character-xp-fill" style={{ width: `${xpPercent}%` }} /></div>
        </section>
        <section className="cq-character-section" aria-label="Atributos">
          <div className="cq-character-section-heading"><h3>ATRIBUTOS</h3><span>{player.unspentAttributePoints} PONTOS DISPONÍVEIS</span></div>
          <div className="cq-character-stat-grid">
            {attributes.map((attribute) => <article className="cq-character-stat" key={attribute.key}><span className="cq-character-stat-key">{attribute.key}</span><strong>{attribute.value}</strong><span className="cq-character-stat-name">{attribute.label}</span><small>{attribute.detail}</small><button type="button" className="cq-attribute-add" onClick={() => onAllocateAttribute(attribute.attribute)} disabled={player.unspentAttributePoints <= 0} aria-label={`Adicionar ponto em ${attribute.label}`}>+ 1 PONTO</button></article>)}
          </div>
        </section>
        <section className="cq-character-equipment-grid">
          <article className="cq-character-item"><span className="cq-character-item-icon" aria-hidden="true">♥</span><div><small>VIDA</small><strong>{player.health} / {player.maxHealth} HP</strong></div></article>
          <article className="cq-character-item"><span className="cq-character-item-icon" aria-hidden="true">⚔</span><div><small>ARMA EQUIPADA</small><strong>{weaponName}</strong></div></article>
          <article className="cq-character-item"><span className="cq-character-item-icon" aria-hidden="true">✚</span><div><small>INVENTÁRIO</small><strong>{player.inventory.healthPotion} / 5 poções</strong></div></article>
          <article className="cq-character-item"><span className="cq-character-item-icon" aria-hidden="true">✧</span><div><small>HABILIDADES</small><strong>{progress.upgrades.includes("double-jump") ? "Salto duplo" : "Nenhuma habilidade"}</strong></div></article>
        </section>
        <p className="cq-character-note">{player.unspentAttributePoints > 0 ? "Distribua seus pontos para personalizar seu personagem. Cada ponto aumenta o atributo escolhido em 1." : "Você não tem pontos disponíveis. Suba de nível para ganhar mais 3 pontos."} As poções recuperam vida durante a aventura: pressione Q ou use o botão de poção no celular.</p>
        <div className="cq-buttons"><PixelButton onClick={onBack}>VOLTAR AO MENU</PixelButton></div>
      </section>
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
        <dd>Pular (após o upgrade, pressione novamente no ar para o salto duplo)</dd>
        <dt>
          <kbd>J</kbd>
        </dt>
        <dd>Atacar com a arma equipada (na quinta fase)</dd>
        <dt>
          <kbd>1</kbd> <kbd>2</kbd>
        </dt>
        <dd>Escolher espada ou arco no baú</dd>
        <dt>
          <kbd>ESC</kbd>
        </dt>
        <dd>Pausar</dd>
      </dl>
      <p className="cq-text">
        No celular, use os botões na tela para andar e pular. Na quinta fase, escolha espada ou arco
        no baú e use o botão de ataque. Após desbloquear o upgrade, toque em pular novamente no ar.
      </p>
      <div className="cq-buttons">
        <PixelButton onClick={onClose}>VOLTAR</PixelButton>
      </div>
    </Dialog>
  );
}
export function AboutPanel({
  onClose,
  onClearProgress,
}: {
  onClose: () => void;
  onClearProgress: () => void;
}) {
  return (
    <Dialog title="SOBRE">
      <p className="cq-text">
        Crystal Quest é uma aventura de plataforma em pixel art, inspirada nos clássicos de 16 bits.
      </p>
      <p className="cq-text">
        Explore mundos, colete cristais mágicos, derrote monstros e encontre o portal.
      </p>
      <div className="cq-buttons">
        <PixelButton onClick={onClearProgress} variant="secondary">
          APAGAR PROGRESSO
        </PixelButton>
        <PixelButton onClick={onClose}>VOLTAR</PixelButton>
      </div>
    </Dialog>
  );
}
export function PauseScreen({
  onResume,
  onRestart,
  onMenu,
  soundEnabled,
  onToggleSound,
}: {
  onResume: () => void;
  onRestart: () => void;
  onMenu: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}) {
  return (
    <Dialog title="PAUSADO">
      <div className="cq-buttons">
        <PixelButton onClick={onResume}>CONTINUAR</PixelButton>
        <PixelButton onClick={onToggleSound} variant="secondary">
          SOM: {soundEnabled ? "LIGADO" : "DESLIGADO"}
        </PixelButton>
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
function Results({ hud, newRecord }: { hud: HudState; newRecord: boolean }) {
  return (
    <>
      <dl className="cq-results">
        <dt>CRISTAIS</dt>
        <dd data-testid="final-crystals">
          {hud.crystals}/{hud.totalCrystals}
        </dd>
        <dt>PONTUAÇÃO</dt>
        <dd data-testid="final-score">{hud.score}</dd>
      </dl>
      {newRecord && <p className="cq-new-record">NOVO RECORDE!</p>}
    </>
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
      <Results hud={hud} newRecord={false} />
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
  newRecord,
  doubleJumpUnlocked,
}: {
  hud: HudState;
  onReplay: () => void;
  onMenu: () => void;
  onNextLevel?: () => void;
  newRecord: boolean;
  doubleJumpUnlocked: boolean;
}) {
  return (
    <Dialog title="FASE CONCLUÍDA!">
      <Results hud={hud} newRecord={newRecord} />
      {doubleJumpUnlocked && (
        <p className="cq-new-record" role="status">
          UPGRADE DESBLOQUEADO: SALTO DUPLO! Agora você pode pular uma segunda vez no ar.
        </p>
      )}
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

const MAP_STOPS = [
  { x: 22, y: 62, icon: "🌲", tone: "forest" },
  { x: 37, y: 31, icon: "💎", tone: "crystal" },
  { x: 53, y: 20, icon: "🍄", tone: "mushroom" },
  { x: 69, y: 43, icon: "🏛️", tone: "ruins" },
  { x: 79, y: 68, icon: "🌙", tone: "moon" },
  { x: 48, y: 82, icon: "🌳", tone: "tree" },
] as const;

export function WorldMapScreen({
  progress,
  onSelectLevel,
  onSelectWorld,
  onBack,
}: {
  progress: GameProgress;
  onSelectLevel: (levelId: string) => void;
  onSelectWorld: (world: WorldDefinition) => void;
  onBack: () => void;
}) {
  const firstWorld = WORLDS[0]!;
  const levelIds = firstWorld.levelIds;
  const completedCount = levelIds.filter((id) => progress.completedLevels.includes(id)).length;
  return (
    <div className="cq-overlay cq-map-overlay">
      <header className="cq-map-header">
        <div>
          <p className="cq-map-kicker">O REINO DE CRYSTALIA</p>
          <h2 className="cq-map-title">MAPA DO MUNDO</h2>
          <p className="cq-map-subtitle">Explore caminhos, descubra regiões e revele os segredos do reino.</p>
        </div>
        <div className="cq-map-progress"><strong>{completedCount}/{levelIds.length}</strong><span>JORNADAS CONCLUÍDAS</span></div>
      </header>
      <div className="cq-world-map" role="group" aria-label="Mapa-múndi de Crystal Quest">
        <div className="cq-map-grid-glow" />
        <svg className="cq-map-routes" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
          <path className="cq-map-route-shadow" d="M220 372 C250 300 300 270 370 186 S470 105 530 120 S650 210 690 258 S760 360 790 408 S610 500 480 492" />
          <path className="cq-map-route" d="M220 372 C250 300 300 270 370 186 S470 105 530 120 S650 210 690 258 S760 360 790 408 S610 500 480 492" />
          <path className="cq-map-river" d="M90 110 C180 150 160 230 250 255 S380 340 340 430 S420 530 560 570" />
          <path className="cq-map-river-highlight" d="M90 110 C180 150 160 230 250 255 S380 340 340 430 S420 530 560 570" />
        </svg>
        <div className="cq-map-island cq-map-island-main" />
        <div className="cq-map-island cq-map-island-north" />
        <div className="cq-map-island cq-map-island-east" />
        <div className="cq-map-decoration cq-map-mountains">▲ ▲ ▲</div>
        <div className="cq-map-decoration cq-map-forest">♠ ♠ ♠ ♠</div>
        <div className="cq-map-decoration cq-map-lake">✦</div>
        <div className="cq-map-village"><span>🏘️</span><strong>BRUMAVILA</strong><small>VILA CENTRAL</small></div>
        {levelIds.map((levelId, index) => {
          const stop = MAP_STOPS[index];
          const level = LEVELS[levelId];
          if (!stop || !level) return null;
          const unlocked = progress.unlockedLevels.includes(levelId);
          const completed = progress.completedLevels.includes(levelId);
          return (
            <button
              key={levelId}
              type="button"
              className={`cq-map-stop cq-map-stop-${stop.tone} ${unlocked ? "is-unlocked" : "is-locked"} ${completed ? "is-completed" : ""}`}
              style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
              disabled={!unlocked}
              onClick={() => onSelectLevel(levelId)}
              aria-label={`${level.name}: ${completed ? "concluída" : unlocked ? "disponível" : "bloqueada"}`}
              title={level.name}
            >
              <span className="cq-map-stop-icon">{unlocked ? stop.icon : "🔒"}</span>
              <span className="cq-map-stop-label">{level.name}</span>
              <span className="cq-map-stop-state">{completed ? "✓ CONCLUÍDA" : unlocked ? "● DISPONÍVEL" : "BLOQUEADA"}</span>
            </button>
          );
        })}
        {WORLDS.slice(1).map((world, index) => {
          const unlocked = progress.unlockedWorlds.includes(world.id);
          return (
            <button
              key={world.id}
              type="button"
              className={`cq-map-future cq-map-future-${index === 0 ? "caves" : "ice"} ${unlocked ? "is-unlocked" : ""}`}
              disabled={!unlocked}
              onClick={() => onSelectWorld(world)}
            >
              <span>{index === 0 ? "💎" : "❄️"}</span>
              <strong>{world.name.toUpperCase()}</strong>
              <small>{unlocked ? "REGIÃO DESBLOQUEADA" : "AINDA NÃO DESCOBERTA"}</small>
            </button>
          );
        })}
        <div className="cq-map-compass" aria-hidden="true"><span>N</span><b>✥</b><small>S</small></div>
        <div className="cq-map-scale">CRYSTALIA • CARTA DE EXPLORAÇÃO Nº 01</div>
      </div>
      <footer className="cq-map-footer">
        <div className="cq-map-legend"><span><i className="available" /> DISPONÍVEL</span><span><i className="completed" /> CONCLUÍDA</span><span><i className="locked" /> BLOQUEADA</span></div>
        <PixelButton onClick={onBack} variant="secondary">VOLTAR AO MENU</PixelButton>
      </footer>
    </div>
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
                <small>{completed ? "CONCLUÍDO" : unlocked ? "DESBLOQUEADO" : "BLOQUEADO"}</small>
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
        <h2 className="cq-panel-title">ESCOLHA UMA FASE</h2>
        <p className="cq-text">Conclua uma fase para liberar a próxima.</p>
        <div className="cq-level-grid">
          {world.levelIds.map((levelId, index) => {
            const level = LEVELS[levelId];
            const unlocked = progress.unlockedLevels.includes(levelId);
            const completed = progress.completedLevels.includes(levelId);
            const crystals = progress.crystalsByLevel[levelId] ?? 0;
            return (
              <button
                key={levelId}
                type="button"
                className={`cq-level-card ${unlocked ? "" : "is-locked"} ${completed ? "is-complete" : ""}`}
                disabled={!unlocked}
                onClick={() => onSelect(levelId)}
              >
                <strong>{String(index + 1).padStart(2, "0")}</strong>
                <b>{level?.name ?? levelId}</b>
                {!unlocked && <span className="cq-lock-icon" aria-label="Bloqueada" />}
                <small>{unlocked ? (completed ? "CONCLUÍDA" : "DISPONÍVEL") : "BLOQUEADA"}</small>
                <small>MELHOR: {progress.bestScores[levelId] ?? 0} PTS</small>
                <small>
                  CRISTAIS: {crystals}/{level?.crystals.length ?? 0}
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
