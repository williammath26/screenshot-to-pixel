import { useCallback, useEffect, useRef, useState } from "react";
import type { HudState } from "@/game/core/events";
import type { GameController } from "@/game/GameController";
import type { VirtualInput } from "@/game/systems/Controls";
import { DOUBLE_JUMP_UPGRADE, ProgressManager } from "@/game/progression/ProgressManager";
import {
  SaveSystem,
  type KeyValueStorage,
  createInitialProgress,
} from "@/game/progression/SaveSystem";
import { getNextLevelId, WORLDS } from "@/game/progression/worlds";
import type { GameProgress } from "@/game/progression/types";
import { SoundManager } from "@/game/audio/SoundManager";
import { Hud } from "./Hud";
import {
  AboutPanel,
  CharacterScreen,
  ControlsPanel,
  GameOverScreen,
  LevelCompleteScreen,
  MainMenu,
  PauseScreen,
  LevelSelectScreen,
  WorldMapScreen,
} from "./Screens";
import { TouchControls } from "./TouchControls";

type Screen =
  "loading" | "menu" | "character" | "map" | "worlds" | "levels" | "playing" | "paused" | "gameover" | "complete";
type Panel = "controls" | "about" | null;
const EMPTY_HUD: HudState = { lives: 0, health: 100, maxHealth: 100, score: 0, crystals: 0, totalCrystals: 0 };
const FIRST_WORLD = WORLDS[0]!;
const FIRST_LEVEL_ID = FIRST_WORLD.levelIds[0]!;

export function CrystalQuest() {
  const hostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<GameController | null>(null);
  const progressManagerRef = useRef<ProgressManager | null>(null);
  const activeLevelIdRef = useRef(FIRST_LEVEL_ID);
  const [screen, setScreen] = useState<Screen>("loading");
  const [panel, setPanel] = useState<Panel>(null);
  const [hud, setHud] = useState<HudState>(EMPTY_HUD);
  const [progress, setProgress] = useState<GameProgress>(() =>
    createInitialProgress(FIRST_LEVEL_ID, FIRST_WORLD.id),
  );
  const [selectedWorld, setSelectedWorld] = useState(FIRST_WORLD);
  const [nextLevelId, setNextLevelId] = useState<string | null>(null);
  const [newRecord, setNewRecord] = useState(false);
  const [newDoubleJumpUpgrade, setNewDoubleJumpUpgrade] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => SoundManager.isEnabled());

  useEffect(() => {
    let cancelled = false;
    let controller: GameController | undefined;
    void import("@/game/GameController").then(({ GameController }) => {
      const host = hostRef.current;
      if (cancelled || !host) return;
      controller = new GameController(host);
      controllerRef.current = controller;
      controller.bus.on("ready", () => {
        controllerRef.current?.setDoubleJumpUnlocked(
          progressManagerRef.current?.hasUpgrade(DOUBLE_JUMP_UPGRADE) ?? false,
        );
        controllerRef.current?.setEquippedWeapon(
          progressManagerRef.current?.getProgress().player.equippedWeapon ?? null,
        );
        setScreen("menu");
      });
      controller.bus.on("hud", setHud);
      controller.bus.on("experience", ({ amount }) => {
        const updated = progressManagerRef.current?.awardExperience(amount);
        if (updated) {
          setProgress(updated);
          controllerRef.current?.setPlayerProgress(updated.player);
        }
      });
      controller.bus.on("weaponChanged", ({ weapon }) => {
        const updated = progressManagerRef.current?.setEquippedWeapon(weapon);
        if (updated) setProgress(updated);
      });
      controller.bus.on("chestOpened", ({ chestId, reward }) => {
        let updated = progressManagerRef.current?.openChest(chestId);
        if (reward === "shield") updated = progressManagerRef.current?.grantShield() ?? updated;
        if (updated) {
          setProgress(updated);
          controllerRef.current?.setOpenedChests(updated.openedChests);
        }
      });
      controller.bus.on("healthChanged", ({ health }) => {
        const updated = progressManagerRef.current?.setHealth(health);
        if (updated) setProgress(updated);
      });
      controller.bus.on("potionChanged", ({ amount }) => {
        const updated = progressManagerRef.current?.setHealthPotions(amount);
        if (updated) setProgress(updated);
      });
      controller.bus.on("checkpointChanged", ({ levelId, checkpointId }) => {
        const updated = progressManagerRef.current?.setCheckpoint(levelId, checkpointId);
        if (updated) {
          setProgress(updated);
          controllerRef.current?.setCheckpoint(updated.checkpoint);
        }
      });
      controller.bus.on("gameover", (state) => {
        setHud(state);
        setScreen("gameover");
      });
      controller.bus.on("complete", (state) => {
        setHud(state);
        setNextLevelId(state.levelId ? (getNextLevelId(state.levelId) ?? null) : null);
        if (state.levelId && progressManagerRef.current) {
          try {
            const previousProgress = progressManagerRef.current.getProgress();
            const previousBest = previousProgress.bestScores[state.levelId] ?? 0;
            const hadDoubleJump = previousProgress.upgrades?.includes(DOUBLE_JUMP_UPGRADE) ?? false;
            setNewRecord(state.score > previousBest);
            const updatedProgress = progressManagerRef.current.completeLevel({
              levelId: state.levelId,
              score: state.score,
              crystals: state.crystals,
            });
            setProgress(updatedProgress);
            setNewDoubleJumpUpgrade(
              !hadDoubleJump && (updatedProgress.upgrades?.includes(DOUBLE_JUMP_UPGRADE) ?? false),
            );
            controllerRef.current?.setDoubleJumpUnlocked(
              updatedProgress.upgrades?.includes(DOUBLE_JUMP_UPGRADE) ?? false,
            );
          } catch {
            /* Storage restrictions must not interrupt the result screen. */
          }
        }
        setScreen("complete");
      });
    });
    return () => {
      cancelled = true;
      SoundManager.stopMusic();
      controller?.destroy();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const memory = new Map<string, string>();
    const fallbackStorage: KeyValueStorage = {
      getItem: (key) => memory.get(key) ?? null,
      setItem: (key, value) => {
        memory.set(key, value);
      },
      removeItem: (key) => {
        memory.delete(key);
      },
    };
    let manager: ProgressManager;
    try {
      manager = new ProgressManager(new SaveSystem(window.localStorage));
    } catch {
      manager = new ProgressManager(new SaveSystem(fallbackStorage));
    }
    progressManagerRef.current = manager;
    const loadedProgress = manager.getProgress();
    setProgress(loadedProgress);
    controllerRef.current?.setDoubleJumpUnlocked(
      loadedProgress.upgrades?.includes(DOUBLE_JUMP_UPGRADE) ?? false,
    );
    controllerRef.current?.setEquippedWeapon(loadedProgress.player.equippedWeapon);
    controllerRef.current?.setPlayerProgress(loadedProgress.player);
    controllerRef.current?.setCheckpoint(loadedProgress.checkpoint);
    controllerRef.current?.setOpenedChests(loadedProgress.openedChests);
    controllerRef.current?.setOpenedChests(loadedProgress.openedChests);
  }, []);

  const startCurrentLevel = useCallback(() => {
    setNewRecord(false);
    setNewDoubleJumpUpgrade(false);
    SoundManager.unlock();
    SoundManager.startMusic(activeLevelIdRef.current);
    controllerRef.current?.setDoubleJumpUnlocked(
      progress.upgrades?.includes(DOUBLE_JUMP_UPGRADE) ?? false,
    );
    controllerRef.current?.setPlayerProgress(progress.player);
    controllerRef.current?.setCheckpoint(progress.checkpoint);
    controllerRef.current?.setOpenedChests(progress.openedChests);
    controllerRef.current?.startLevel(activeLevelIdRef.current);
    setScreen("playing");
  }, [progress]);
  const chooseLevel = useCallback(
    (levelId: string) => {
      activeLevelIdRef.current = levelId;
      setNewRecord(false);
      SoundManager.unlock();
      SoundManager.startMusic(levelId);
      controllerRef.current?.setDoubleJumpUnlocked(
        progress.upgrades?.includes(DOUBLE_JUMP_UPGRADE) ?? false,
      );
      controllerRef.current?.setPlayerProgress(progress.player);
      controllerRef.current?.setCheckpoint(progress.checkpoint);
      controllerRef.current?.setOpenedChests(progress.openedChests);
      controllerRef.current?.setOpenedChests(progress.openedChests);
      controllerRef.current?.startLevel(levelId);
      setScreen("playing");
    },
    [progress],
  );
  const pause = useCallback(() => {
    if (controllerRef.current?.pause()) {
      SoundManager.stopMusic();
      setScreen("paused");
    }
  }, []);
  const resume = useCallback(() => {
    SoundManager.unlock();
    SoundManager.startMusic(activeLevelIdRef.current);
    controllerRef.current?.resume();
    setScreen("playing");
  }, []);
  const backToMenu = useCallback(() => {
    SoundManager.stopMusic();
    controllerRef.current?.goToMenu();
    setScreen("menu");
  }, []);
  const pressButton = useCallback((button: keyof VirtualInput, down: boolean) => {
    controllerRef.current?.setButton(button, down);
  }, []);
  const toggleSound = useCallback(() => {
    if (!soundEnabled) SoundManager.unlock();
    const enabled = SoundManager.toggle();
    setSoundEnabled(enabled);
    if (enabled && screen === "playing") SoundManager.startMusic(activeLevelIdRef.current);
  }, [screen, soundEnabled]);
  const clearProgress = useCallback(() => {
    if (
      !window.confirm("Tem certeza? Todo o progresso, recordes e cristais salvos serão apagados.")
    )
      return;
    const next = progressManagerRef.current?.reset();
    if (next) setProgress(next);
    controllerRef.current?.setDoubleJumpUnlocked(false);
    controllerRef.current?.clearEquippedWeapon();
    const resetProgress = next;
    if (resetProgress) {
      controllerRef.current?.setPlayerProgress(resetProgress.player);
      controllerRef.current?.setCheckpoint(resetProgress.checkpoint);
      controllerRef.current?.setOpenedChests(resetProgress.openedChests);
      controllerRef.current?.setOpenedChests(resetProgress.openedChests);
    }
    activeLevelIdRef.current = FIRST_LEVEL_ID;
    setNewRecord(false);
    setNewDoubleJumpUpgrade(false);
    setNextLevelId(null);
    setPanel(null);
    setScreen("menu");
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (panel) setPanel(null);
      else if (screen === "playing") pause();
      else if (screen === "paused") resume();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [panel, screen, pause, resume]);
  useEffect(() => {
    if (screen !== "playing") return;
    const onHide = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [screen, pause]);

  const inLevel =
    screen === "playing" || screen === "paused" || screen === "gameover" || screen === "complete";
  return (
    <main className="cq-root">
      <div className="cq-stage">
        <div ref={hostRef} className="cq-canvas" />
        {inLevel && <Hud hud={hud} player={progress.player} onPause={pause} />}
      </div>
      {screen === "loading" && (
        <div className="cq-overlay">
          <p className="cq-text">CARREGANDO...</p>
        </div>
      )}
      {screen === "menu" && panel === null && (
        <MainMenu
          onPlay={() => setScreen("map")}
          onCharacter={() => setScreen("character")}
          onControls={() => setPanel("controls")}
          onAbout={() => setPanel("about")}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
        />
      )}
      {screen === "character" && (
        <CharacterScreen
          progress={progress}
          onBack={() => setScreen("menu")}
          onAllocateAttribute={(attribute) => {
            const updated = progressManagerRef.current?.allocateAttributePoint(attribute);
            if (updated) {
              setProgress(updated);
              controllerRef.current?.setPlayerProgress(updated.player);
            }
          }}
        />
      )}
      {screen === "map" && (
        <WorldMapScreen
          progress={progress}
          onSelectLevel={chooseLevel}
          onSelectWorld={(world) => { setSelectedWorld(world); setScreen("levels"); }}
          onBack={() => setScreen("menu")}
        />
      )}
      {screen === "levels" && (
        <LevelSelectScreen
          world={selectedWorld}
          progress={progress}
          onSelect={chooseLevel}
          onBack={() => setScreen("map")}
        />
      )}
      {screen === "menu" && panel === "controls" && (
        <ControlsPanel onClose={() => setPanel(null)} />
      )}
      {screen === "menu" && panel === "about" && (
        <AboutPanel onClose={() => setPanel(null)} onClearProgress={clearProgress} />
      )}
      {screen === "playing" && (
        <TouchControls
          onButton={pressButton}
          showWeapons={activeLevelIdRef.current === "moonlit-grove"}
          showShield={progress.player.hasShield}
        />
      )}
      {screen === "paused" && (
        <PauseScreen
          onResume={resume}
          onRestart={startCurrentLevel}
          onMenu={backToMenu}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
        />
      )}
      {screen === "gameover" && (
        <GameOverScreen hud={hud} onRetry={startCurrentLevel} onMenu={backToMenu} />
      )}
      {screen === "complete" && (
        <LevelCompleteScreen
          hud={hud}
          onReplay={startCurrentLevel}
          onMenu={backToMenu}
          newRecord={newRecord}
          doubleJumpUnlocked={newDoubleJumpUpgrade}
          {...(nextLevelId ? { onNextLevel: () => chooseLevel(nextLevelId) } : {})}
        />
      )}
    </main>
  );
}
