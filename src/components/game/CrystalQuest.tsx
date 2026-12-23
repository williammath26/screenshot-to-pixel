import { useCallback, useEffect, useRef, useState } from "react";
import { START_LIVES } from "@/game/config";
import type { HudState } from "@/game/core/events";
import type { GameController } from "@/game/GameController";
import type { VirtualInput } from "@/game/systems/Controls";
import { ProgressManager } from "@/game/progression/ProgressManager";
import {
  SaveSystem,
  type KeyValueStorage,
  createInitialProgress,
} from "@/game/progression/SaveSystem";
import { getNextLevelId, WORLDS } from "@/game/progression/worlds";
import type { GameProgress, WorldDefinition } from "@/game/progression/types";
import { Hud } from "./Hud";
import {
  AboutPanel,
  ControlsPanel,
  GameOverScreen,
  LevelCompleteScreen,
  MainMenu,
  PauseScreen,
  WorldSelectScreen,
  LevelSelectScreen,
} from "./Screens";
import { TouchControls } from "./TouchControls";

type Screen =
  "loading" | "menu" | "worlds" | "levels" | "playing" | "paused" | "gameover" | "complete";
type Panel = "controls" | "about" | null;

const EMPTY_HUD: HudState = { lives: START_LIVES, score: 0, crystals: 0, totalCrystals: 0 };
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
  const [selectedWorld, setSelectedWorld] = useState<WorldDefinition>(FIRST_WORLD);
  const [nextLevelId, setNextLevelId] = useState<string | null>(null);

  // The game engine only works in the browser, so it is loaded after the page mounts.
  useEffect(() => {
    let cancelled = false;
    let controller: GameController | undefined;
    void import("@/game/GameController").then(({ GameController }) => {
      const host = hostRef.current;
      if (cancelled || !host) return;
      controller = new GameController(host);
      controllerRef.current = controller;
      controller.bus.on("ready", () => setScreen("menu"));
      controller.bus.on("hud", setHud);
      controller.bus.on("gameover", (state) => {
        setHud(state);
        setScreen("gameover");
      });
      controller.bus.on("complete", (state) => {
        setHud(state);
        setNextLevelId(state.levelId ? (getNextLevelId(state.levelId) ?? null) : null);
        if (state.levelId && progressManagerRef.current) {
          try {
            setProgress(
              progressManagerRef.current.completeLevel({
                levelId: state.levelId,
                score: state.score,
                crystals: state.crystals,
              }),
            );
          } catch {
            // A storage quota or browser privacy restriction must not interrupt the game result.
          }
        }
        setScreen("complete");
      });
    });
    return () => {
      cancelled = true;
      controller?.destroy();
      controllerRef.current = null;
    };
  }, []);

  // Load progress from localStorage. If it is unavailable, keep progress for this session only.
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
    setProgress(manager.getProgress());
  }, []);

  const play = useCallback(() => {
    controllerRef.current?.startLevel(activeLevelIdRef.current);
    setScreen("playing");
  }, []);

  const chooseLevel = useCallback((levelId: string) => {
    activeLevelIdRef.current = levelId;
    controllerRef.current?.startLevel(levelId);
    setScreen("playing");
  }, []);

  const pause = useCallback(() => {
    if (controllerRef.current?.pause()) setScreen("paused");
  }, []);

  const resume = useCallback(() => {
    controllerRef.current?.resume();
    setScreen("playing");
  }, []);

  const backToMenu = useCallback(() => {
    controllerRef.current?.goToMenu();
    setScreen("menu");
  }, []);

  const pressButton = useCallback((button: keyof VirtualInput, down: boolean) => {
    controllerRef.current?.setButton(button, down);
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

  // Pause automatically when the player switches to another tab or app.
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
        {inLevel && <Hud hud={hud} onPause={pause} />}
      </div>

      {screen === "loading" && (
        <div className="cq-overlay">
          <p className="cq-text">CARREGANDO...</p>
        </div>
      )}
      {screen === "menu" && panel === null && (
        <MainMenu
          onPlay={() => setScreen("worlds")}
          onControls={() => setPanel("controls")}
          onAbout={() => setPanel("about")}
        />
      )}
      {screen === "worlds" && (
        <WorldSelectScreen
          worlds={WORLDS}
          progress={progress}
          onSelect={(world) => {
            setSelectedWorld(world);
            setScreen("levels");
          }}
          onBack={() => setScreen("menu")}
        />
      )}
      {screen === "levels" && (
        <LevelSelectScreen
          world={selectedWorld}
          progress={progress}
          onSelect={chooseLevel}
          onBack={() => setScreen("worlds")}
        />
      )}
      {screen === "menu" && panel === "controls" && (
        <ControlsPanel onClose={() => setPanel(null)} />
      )}
      {screen === "menu" && panel === "about" && <AboutPanel onClose={() => setPanel(null)} />}
      {screen === "playing" && <TouchControls onButton={pressButton} />}
      {screen === "paused" && (
        <PauseScreen onResume={resume} onRestart={play} onMenu={backToMenu} />
      )}
      {screen === "gameover" && <GameOverScreen hud={hud} onRetry={play} onMenu={backToMenu} />}
      {screen === "complete" && (
        <LevelCompleteScreen
          hud={hud}
          onReplay={play}
          onMenu={backToMenu}
          {...(nextLevelId ? { onNextLevel: () => chooseLevel(nextLevelId) } : {})}
        />
      )}
    </main>
  );
}
