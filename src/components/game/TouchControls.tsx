import type { PointerEvent, ReactNode } from "react";
import type { VirtualInput } from "@/game/systems/Controls";
import { ArrowLeftGlyph, ArrowRightGlyph, JumpGlyph } from "./PixelArt";

type Button = keyof VirtualInput;

function PadButton({ label, onChange, children, large = false }: {
  label: string;
  onChange: (down: boolean) => void;
  children: ReactNode;
  large?: boolean;
}) {
  const press = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    onChange(true);
  };
  const release = () => onChange(false);
  return (
    <button type="button" className={large ? "cq-pad cq-pad-large" : "cq-pad"}
      aria-label={label} onPointerDown={press} onPointerUp={release}
      onPointerCancel={release} onLostPointerCapture={release}
      onContextMenu={(event) => event.preventDefault()}>
      {children}
    </button>
  );
}

export function TouchControls({ onButton, showWeapons = false, showShield = false, topDown = false }: {
  onButton: (button: Button, down: boolean) => void;
  showWeapons?: boolean;
  showShield?: boolean;
  topDown?: boolean;
}) {
  return (
    <div className="cq-touch">
      <div className={topDown ? "cq-touch-side cq-touch-dpad" : "cq-touch-side"}>
        {topDown ? (
          <div className="cq-dpad-grid">
            <span />
            <PadButton label="Cima" onChange={(down) => onButton("up", down)}>↑</PadButton>
            <span />
            <PadButton label="Esquerda" onChange={(down) => onButton("left", down)}><ArrowLeftGlyph /></PadButton>
            <span />
            <PadButton label="Direita" onChange={(down) => onButton("right", down)}><ArrowRightGlyph /></PadButton>
            <span />
            <PadButton label="Baixo" onChange={(down) => onButton("down", down)}>↓</PadButton>
            <span />
          </div>
        ) : (
          <>
            <PadButton label="Esquerda" onChange={(down) => onButton("left", down)}><ArrowLeftGlyph /></PadButton>
            <PadButton label="Direita" onChange={(down) => onButton("right", down)}><ArrowRightGlyph /></PadButton>
          </>
        )}
      </div>
      <div className={topDown ? "cq-touch-side cq-touch-actions" : "cq-touch-side"}>
        {topDown ? (
          <>
            <PadButton label="Interagir" onChange={(down) => onButton("interact", down)}>E</PadButton>
            <PadButton label="Atacar" onChange={(down) => onButton("attack", down)}>⚔</PadButton>
            <PadButton label="Usar poção" onChange={(down) => onButton("potion", down)}>POÇÃO</PadButton>
            {showShield && <PadButton label="Bloquear" onChange={(down) => onButton("block", down)}>ESCUDO</PadButton>}
          </>
        ) : (
          <>
            <PadButton label="Usar poção de vida" onChange={(down) => onButton("potion", down)}>POÇÃO</PadButton>
            <PadButton label="Atacar" onChange={(down) => onButton("attack", down)}>⚔</PadButton>
            {showShield && <PadButton label="Bloquear com escudo" onChange={(down) => onButton("block", down)}>ESCUDO</PadButton>}
            {showWeapons && <>
              <PadButton label="Espada" onChange={(down) => onButton("sword", down)}>ESPADA</PadButton>
              <PadButton label="Arco" onChange={(down) => onButton("bow", down)}>ARCO</PadButton>
            </>}
            <PadButton label="Pular" large onChange={(down) => onButton("jump", down)}><JumpGlyph /></PadButton>
          </>
        )}
      </div>
    </div>
  );
}
