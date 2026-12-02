/**
 * Dual-Track Audio Ducking Controller (ADR-004)
 *
 * Implements smooth exponential attenuation of background music
 * when AI Host / MC speech is actively playing:
 * - Nominal gain: 1.0 (0dB)
 * - Ducked gain: 0.5 (-6dB)
 * - Attack duration: 150ms
 * - Release duration: 300ms
 */

export interface DuckingConfig {
  duckingAttenuation?: number | undefined; // Target ducked gain multiplier (e.g. 0.5 for -6dB)
  attackTime?: number | undefined;         // Seconds to ramp down music
  releaseTime?: number | undefined;        // Seconds to restore music
}

/**
 * Pure function: calculates target ducking gain based on voice activity.
 */
export function calculateDuckingGain(
  isVoiceActive: boolean,
  duckingAttenuation: number = 0.5
): number {
  return isVoiceActive ? duckingAttenuation : 1.0;
}

/**
 * Stateful Ducking Controller with smooth time-based interpolation.
 */
export class DuckingController {
  private readonly duckingAttenuation: number;
  private readonly attackRate: number;
  private readonly releaseRate: number;

  private voiceActive: boolean = false;
  private currentGain: number = 1.0;

  constructor(config?: DuckingConfig) {
    this.duckingAttenuation = config?.duckingAttenuation ?? 0.5;
    const attack = config?.attackTime ?? 0.15;   // 150ms
    const release = config?.releaseTime ?? 0.30; // 300ms

    this.attackRate = attack > 0 ? (1.0 - this.duckingAttenuation) / attack : 10;
    this.releaseRate = release > 0 ? (1.0 - this.duckingAttenuation) / release : 5;
  }

  public setVoiceActive(active: boolean): void {
    this.voiceActive = active;
  }

  public isDuckingActive(): boolean {
    return this.voiceActive;
  }

  public getCurrentGain(): number {
    return this.currentGain;
  }

  /**
   * Advances the interpolation by deltaSeconds.
   */
  public update(deltaSeconds: number): number {
    const targetGain = this.voiceActive ? this.duckingAttenuation : 1.0;

    if (Math.abs(targetGain - this.currentGain) < 0.005) {
      this.currentGain = targetGain;
      return this.currentGain;
    }

    if (this.currentGain > targetGain) {
      // Ducking down (attack)
      this.currentGain = Math.max(this.currentGain - this.attackRate * deltaSeconds, targetGain);
    } else {
      // Restoring volume (release)
      this.currentGain = Math.min(this.currentGain + this.releaseRate * deltaSeconds, targetGain);
    }

    return this.currentGain;
  }

  public reset(): void {
    this.voiceActive = false;
    this.currentGain = 1.0;
  }
}

