import * as Phaser from "phaser";

/** State of the on-screen buttons, written by the interface and read by the game. */
export interface VirtualInput {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  interact: boolean;
  jump: boolean;
  attack: boolean;
  sword: boolean;
  bow: boolean;
  potion: boolean;
  block: boolean;
}

export interface InputState {
  direction: -1 | 0 | 1;
  verticalDirection: -1 | 0 | 1;
  jumpHeld: boolean;
  /** True only on the frame the jump button went down. */
  jumpPressed: boolean;
  attackPressed: boolean;
  swordPressed: boolean;
  bowPressed: boolean;
  potionPressed: boolean;
  interactPressed: boolean;
  blockHeld: boolean;
}

/** Merges keyboard (A/D, arrows, space) and on-screen buttons into one input state. */
export class Controls {
  private keys: Phaser.Input.Keyboard.Key[][] = [[], [], [], [], [], [], [], []];
  private wasJumpHeld = false;
  private wasAttackHeld = false;
  private wasSwordHeld = false;
  private wasBowHeld = false;
  private wasPotionHeld = false;
  private wasInteractHeld = false;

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
        [keyboard.addKey(K.J), keyboard.addKey(K.K)],
        [keyboard.addKey(K.E)],
        [keyboard.addKey(K.Q)],
        [keyboard.addKey(K.L)],
        [keyboard.addKey(K.UP), keyboard.addKey(K.W)],
        [keyboard.addKey(K.DOWN), keyboard.addKey(K.S)],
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
    const attackHeld = this.down(3) || this.virtual.attack;
    const swordHeld = this.virtual.sword;
    const bowHeld = this.virtual.bow;
    const interactHeld = this.down(4);
    const potionHeld = this.down(5) || this.virtual.potion;
    const blockHeld = this.down(6) || this.virtual.block;
    const up = this.down(7) || this.virtual.up;
    const down = this.down(8) || this.virtual.down;
    const interactActionHeld = interactHeld || this.virtual.interact;
    const jumpPressed = jumpHeld && !this.wasJumpHeld;
    const attackPressed = attackHeld && !this.wasAttackHeld;
    const swordPressed = swordHeld && !this.wasSwordHeld;
    const bowPressed = bowHeld && !this.wasBowHeld;
    const interactPressed = interactActionHeld && !this.wasInteractHeld;
    const potionPressed = potionHeld && !this.wasPotionHeld;
    this.wasJumpHeld = jumpHeld;
    this.wasAttackHeld = attackHeld;
    this.wasSwordHeld = swordHeld;
    this.wasBowHeld = bowHeld;
    this.wasInteractHeld = interactActionHeld;
    this.wasPotionHeld = potionHeld;
    return {
      direction: left === right ? 0 : left ? -1 : 1,
      verticalDirection: up === down ? 0 : up ? -1 : 1,
      jumpHeld,
      jumpPressed,
      attackPressed,
      swordPressed,
      bowPressed,
      potionPressed,
      interactPressed,
      blockHeld,
    };
  }

  /** Forget held keys, e.g. after a pause during which a key was released. */
  reset(): void {
    this.scene.input.keyboard?.resetKeys();
    this.wasJumpHeld = false;
    this.wasAttackHeld = false;
    this.wasSwordHeld = false;
    this.wasBowHeld = false;
    this.wasPotionHeld = false;
    this.wasInteractHeld = false;
  }
}
