import { useCallback, useEffect, useRef, useState } from "react";
import { START_LIVES } from "@/game/config";
import type { HudState } from "@/game/core/events";
import type { GameController } from "@/game/GameController";
import type { VirtualInput } from "@/game/systems/Controls";
import { ProgressManager } from "@/game/progression/ProgressManager";
import { SaveSystem, type KeyValueStorage, createInitialProgress } from "@/game/progression/SaveSystem";
import { WORLDS } from "@/game/progression/worlds";
import type { GameProgress, WorldDefinition } from "@/game/progression/types";
import { Hud } from "./Hud";
import {
  AboutPanel,
  ControlsPanel,
  GameOverScreen,
  LevelCompleteScreen,
  MainMenu,
  PauseScreen,
} from "./Screens";
import { TouchControls } from "./TouchControls";

type Screen = "loading" | "menu" | "worlds" | "levels" | "playing" | "paused" | "gameover" | "complete";
type Panel = "controls" | "about" | null;

const EMPTY_HUD: HudState = { lives: START_LIVES, score: 0, crystals: 0, totalCrystals: 0 };

export function CrystalQuest() {
  const hostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<GameController | null>(null);
  const [screen, setScreen] = useState<Screen>("loading");
  const [panel, setPanel] = useState<Panel>(null);
  const [hud, setHud] = useState<HudState>(EMPTY_HUD);\n  const [progress, setProgress] = useState<GameProgress>(() =>\n    createInitialProgress(WORLDS[0]!.levelIds[0]!, WORLDS[0]!.id),\n  );\n  const [selectedWorld, setSelectedWorld] = useState<WorldDefinition>(WORLDS[0]);\n  const progressManagerRef = useRef<ProgressManager | null>(null);\n  const activeLevelIdRef = useRef(WORLDS[0].levelIds[0]);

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
        setScreen("complete");
      });
    });
    return () => {
      cancelled = true;
      controller?.destroy();
      controllerRef.current = null;
    };
  }, []);

  const play = useCallback(() => {
    controllerRef.current?.startLevel();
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

  // Load local progress once the browser is ready. If storage is unavailable, use a session-only fallback.\n  useEffect(() => {\n    const memory = new Map<string, string>();\n    const fallbackStorage: KeyValueStorage = {\n      getItem: (key) => memory.get(key) ?? null,\n      setItem: (key, value) => { memory.set(key, value); },\n      removeItem: (key) => { memory.delete(key); },\n    };\n    let manager: ProgressManager;\n    try {\n      manager = new ProgressManager(new SaveSystem(window.localStorage));\n    } catch {\n      manager = new ProgressManager(new SaveSystem(fallbackStorage));\n    }\n    progressManagerRef.current = manager;\n    setProgress(manager.getProgress());\n  }, []);\n\n  // Pause automatically when the player switches to another tab or app.
  useEffect(() => {
    if (screen !== "playing") return;
    const onHide = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [screen, pause]);

  const inLevel = screen === "playing" || screen === "paused" || screen === "gameover" || screen === "complete";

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
          onPlay={openWorlds}
          onControls={() => setPanel("controls")}
          onAbout={() => setPanel("about")}
        />
      )}
      {screen === "worlds" && (\n        <WorldSelectScreen\n          worlds={WORLDS}\n          progress={progress}\n          onSelect={(world) => { setSelectedWorld(world); setScreen("levels"); }}\n          onBack={() => setScreen("menu")}\n        />\n      )}\n      {screen === "levels" && (\n        <LevelSelectScreen\n          world={selectedWorld}\n          progress={progress}\n          onSelect={chooseLevel}\n          onBack={() => setScreen("worlds")}\n        />\n      )}\n      {screen === "menu" && panel === "controls" && <ControlsPanel onClose={() => setPanel(null)} />}
      {screen === "menu" && panel === "about" && <AboutPanel onClose={() => setPanel(null)} />}
      {screen === "playing" && <TouchControls onButton={pressButton} />}
      {screen === "paused" && <PauseScreen onResume={resume} onRestart={play} onMenu={backToMenu} />}
      {screen === "gameover" && <GameOverScreen hud={hud} onRetry={play} onMenu={backToMenu} />}
      {screen === "complete" && (
        <LevelCompleteScreen hud={hud} onReplay={play} onMenu={backToMenu} />
      )}
    </main>
  );
}
