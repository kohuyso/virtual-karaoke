/**
 * Procedural Lip-Sync Processor
 *
 * Maps vocal energy and formant balance to VRM Expression BlendShapes:
 * - `viseme_aa`: Jaw depression for open vowel sounds (A)
 * - `viseme_oh`: Lip rounding for round vowel sounds (O, U)
 * - `jawOpen`: Normalized jaw opening scale [0.0, 1.0]
 *
 * Implements an asymmetric attack/decay temporal filter to prevent jittery/fluttering mouth motions.
 */

export interface LipSyncWeights {
  visemeAa: number;
  visemeOh: number;
  jawOpen: number;
}

export interface LipSyncProcessorOptions {
  noiseGate?: number | undefined;
  attackTime?: number | undefined; // Time in seconds to open mouth
  decayTime?: number | undefined;  // Time in seconds to close mouth
  sensitivity?: number | undefined;
}

/**
 * Pure function: calculates target blendshapes from instantaneous vocal amplitude and formant shift.
 */
export function calculateBlendshapes(
  vocalAmplitude: number,
  formantShift: number = 0.5,
  noiseGate: number = 0.08
): LipSyncWeights {
  if (vocalAmplitude < noiseGate) {
    return { visemeAa: 0.0, visemeOh: 0.0, jawOpen: 0.0 };
  }

  // Normalize amplitude above noise gate
  const effectiveAmp = Math.min((vocalAmplitude - noiseGate) / (1.0 - noiseGate), 1.0);

  // Distribute between open A and round O depending on formant balance
  // formantShift ~ 0.0 - 0.5 favors open A, ~ 0.5 - 1.0 blends in round O
  const aaWeight = effectiveAmp * Math.max(1.0 - formantShift * 0.7, 0.2);
  const ohWeight = effectiveAmp * Math.min(formantShift * 1.2, 1.0);

  return {
    visemeAa: Math.min(Math.max(aaWeight, 0.0), 1.0),
    visemeOh: Math.min(Math.max(ohWeight, 0.0), 1.0),
    jawOpen: Math.min(Math.max(effectiveAmp, 0.0), 1.0),
  };
}

/**
 * Stateful LipSyncProcessor with smooth attack/decay filtering
 */
export class LipSyncProcessor {
  private readonly noiseGate: number;
  private readonly attackRate: number;
  private readonly decayRate: number;
  private readonly sensitivity: number;

  private currentAa: number = 0;
  private currentOh: number = 0;
  private currentJaw: number = 0;

  constructor(options?: LipSyncProcessorOptions) {
    this.noiseGate = options?.noiseGate ?? 0.08;
    const attack = options?.attackTime ?? 0.04; // 40ms attack
    const decay = options?.decayTime ?? 0.12;   // 120ms decay
    this.sensitivity = options?.sensitivity ?? 1.2;

    this.attackRate = attack > 0 ? 1.0 / attack : 25;
    this.decayRate = decay > 0 ? 1.0 / decay : 8.33;
  }

  /**
   * Update internal state with current frame delta
   */
  public update(vocalAmplitude: number, formantShift: number, deltaSeconds: number): LipSyncWeights {
    const boostedAmp = vocalAmplitude * this.sensitivity;
    const targets = calculateBlendshapes(boostedAmp, formantShift, this.noiseGate);

    // Apply asymmetric smoothing: fast attack when target > current, smooth decay when target < current
    this.currentAa = this.interpolate(this.currentAa, targets.visemeAa, deltaSeconds);
    this.currentOh = this.interpolate(this.currentOh, targets.visemeOh, deltaSeconds);
    this.currentJaw = this.interpolate(this.currentJaw, targets.jawOpen, deltaSeconds);

    return this.getCurrentWeights();
  }

  public getCurrentWeights(): LipSyncWeights {
    return {
      visemeAa: this.currentAa,
      visemeOh: this.currentOh,
      jawOpen: this.currentJaw,
    };
  }

  /**
   * Calculates animated visor/mouth emissive glow for AvatarPlaceholder (Cyber Mannequin)
   * Scaled for Three.js emissiveIntensity [0.0, 2.5]
   */
  public getMannequinVisorGlow(): number {
    return Math.min(this.currentJaw * 2.2, 2.5);
  }

  public reset(): void {
    this.currentAa = 0;
    this.currentOh = 0;
    this.currentJaw = 0;
  }

  private interpolate(current: number, target: number, dt: number): number {
    const rate = target > current ? this.attackRate : this.decayRate;
    const step = rate * dt;

    if (Math.abs(target - current) <= 0.005) {
      return target;
    }

    if (current < target) {
      return Math.min(current + step, target);
    } else {
      return Math.max(current - step, target);
    }
  }
}

