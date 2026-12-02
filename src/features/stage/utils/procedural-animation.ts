export interface BlinkControllerOptions {
  minInterval?: number;
  maxInterval?: number;
  blinkDuration?: number;
}

/**
 * Computes harmonic breathing rotation for the avatar's chest/spine.
 * Rate: ~0.35 Hz (approx 21 breaths per minute).
 * Amplitude: ~0.025 radians (~1.4 degrees).
 */
export function calculateBreathingRotation(elapsedTime: number): number {
  return Math.sin(elapsedTime * 2.2) * 0.025;
}

/**
 * Computes subtle lateral spine sway.
 * Rate: ~0.175 Hz.
 * Amplitude: ~0.015 radians.
 */
export function calculateSpineSway(elapsedTime: number): number {
  return Math.cos(elapsedTime * 1.1) * 0.015;
}

/**
 * Procedural eye blink controller for VRM avatars.
 * Generates natural randomized blink intervals and smooth eyelid blendshape weights.
 */
export class BlinkController {
  private minInterval: number;
  private maxInterval: number;
  private blinkDuration: number;

  private timer: number = 0;
  private currentInterval: number;
  private isBlinking: boolean = false;
  private blinkProgress: number = 0;
  private currentWeight: number = 0;

  constructor(options?: BlinkControllerOptions) {
    this.minInterval = options?.minInterval ?? 3.0;
    this.maxInterval = options?.maxInterval ?? 6.0;
    this.blinkDuration = options?.blinkDuration ?? 0.18;
    this.currentInterval = this.getRandomInterval();
  }

  private getRandomInterval(): number {
    return this.minInterval + Math.random() * (this.maxInterval - this.minInterval);
  }

  /**
   * Advances the internal blink timer by delta seconds.
   */
  public update(delta: number): void {
    if (!this.isBlinking) {
      this.timer += delta;
      if (this.timer >= this.currentInterval) {
        this.isBlinking = true;
        this.blinkProgress = 0;
        this.timer = 0;
      }
    }

    if (this.isBlinking) {
      this.blinkProgress += delta;
      if (this.blinkProgress >= this.blinkDuration) {
        this.isBlinking = false;
        this.blinkProgress = 0;
        this.currentWeight = 0;
        this.currentInterval = this.getRandomInterval();
      } else {
        // Half-sine wave peaking at 1.0 in the middle of blinkDuration
        const normalized = this.blinkProgress / this.blinkDuration;
        this.currentWeight = Math.sin(normalized * Math.PI);
      }
    } else {
      this.currentWeight = 0;
    }
  }

  /**
   * Returns current blink blendshape weight in range [0.0, 1.0].
   */
  public getWeight(): number {
    return Math.max(0, Math.min(1, this.currentWeight));
  }
}
