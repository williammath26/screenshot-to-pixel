import * as Phaser from "phaser";

/** State of the on-screen buttons, written by the interface and read by the game. */
export interface VirtualInput {
  left: boolean;
  right: boolean;
  jump: boolean;
}

export interface InputState {
  direction: -1 | 0 | 1;
  jumpHeld: boolean;
  /** True only on the frame the jump button went down. */
  jumpPressed: boolean;
}

/** Merges keyboard (A/D, arrows, space) and on-screen buttons into one input state. */
export class Controls {
  private keys: Phaser.Input.Keyboard.Key[][] = [[], [], []];
  private wasJumpHeld = false;

  constructor(
    private scene: Phaser.Scene,
    private virtual: VirtualInput,
  ) {
    const keyboard = scene.input.keyboard;
    if (keyboard) {
      const K = Phaser.Input.Keyboard.KeyCodes;
      this.keys = [
        [keyboard.addKey(K.LEFT), keyboard.addKey(K.A)],
        [keyboard.addKey(K.RIGHT), keyboard.addKey(K.D)],
        [keyboard.addKey(K.SPACE)],
      ];
    }
  }

  private down(index: number): boolean {
    return (this.keys[index] ?? []).some((key) => key.isDown);
  }

  read(): InputState {
    const left = this.down(0) || this.virtual.left;
    const right = this.down(1) || this.virtual.right;
    const jumpHeld = this.down(2) || this.virtual.jump;
    const jumpPressed = jumpHeld && !this.wasJumpHeld;
    this.wasJumpHeld = jumpHeld;
    return { direction: left === right ? 0 : left ? -1 : 1, jumpHeld, jumpPressed };
  }

  /** Forget held keys, e.g. after a pause during which a key was released. */
  reset(): void {
    this.scene.input.keyboard?.resetKeys();
    this.wasJumpHeld = false;
  }
}
