type SoundName = "jump" | "crystal" | "enemy" | "damage" | "gameover" | "complete";
const STORAGE_KEY = "crystal-quest-sound";

class GameSoundManager {
  private context: AudioContext | null = null;
  private enabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;

  constructor() {
    try {
      this.enabled = localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
      this.enabled = true;
    }
  }
  isEnabled(): boolean {
    return this.enabled;
  }
  toggle(): boolean {
    this.enabled = !this.enabled;
    try {
      localStorage.setItem(STORAGE_KEY, this.enabled ? "on" : "off");
    } catch {
      /* private browsing */
    }
    if (!this.enabled) this.stopMusic();
    return this.enabled;
  }
  unlock(): void {
    if (typeof window === "undefined") return;
    try {
      this.context ??= new AudioContext();
      if (this.context.state === "suspended") void this.context.resume();
    } catch {
      this.context = null;
    }
  }
  private tone(
    frequency: number,
    duration: number,
    type: OscillatorType = "square",
    volume = 0.045,
  ): void {
    if (!this.enabled || !this.context) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);
    gain.gain.setValueAtTime(volume, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  }
  play(name: SoundName): void {
    if (!this.enabled || !this.context) return;
    const notes: Record<SoundName, number[]> = {
      jump: [420, 620],
      crystal: [880, 1180],
      enemy: [520, 260],
      damage: [180, 110],
      gameover: [330, 247, 165],
      complete: [523, 659, 784, 1046],
    };
    notes[name].forEach((note, index) => {
      window.setTimeout(() => this.tone(note, name === "complete" ? 0.16 : 0.09), index * 85);
    });
  }
  startMusic(levelId: string): void {
    this.stopMusic();
    if (!this.enabled || !this.context) return;
    const forest = [392, 494, 587, 494, 440, 523, 659, 523];
    const cave = [196, 247, 294, 247, 220, 262, 330, 262];
    const notes = levelId === "crystal-cave" ? cave : forest;
    this.musicStep = 0;
    this.musicTimer = window.setInterval(() => {
      if (!this.enabled) return;
      this.tone(notes[this.musicStep % notes.length]!, 0.22, "triangle", 0.018);
      this.musicStep++;
    }, 260);
  }
  stopMusic(): void {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
}
export const SoundManager = new GameSoundManager();
