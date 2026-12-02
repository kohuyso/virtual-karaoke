/**
 * Stage Takeover Controller for Tier 4 Ultra Gifts (Universe / Castle)
 * Handles 360 degree parametric camera orbit and dual gold pyro spark fountains.
 */

export enum TakeoverState {
  IDLE = 'idle',
  ACTIVE = 'active',
  COOLDOWN = 'cooldown',
}

export interface StageTakeoverConfig {
  durationSeconds?: number;
  defaultPosition?: [number, number, number];
  orbitRadius?: number;
  orbitCenter?: [number, number, number];
}

export interface TakeoverTriggerParams {
  userId: string;
  userName: string;
  avatarUrl?: string | undefined;
}

export interface PyroEmitter {
  position: [number, number, number];
}

export class StageTakeoverController {
  private state: TakeoverState = TakeoverState.IDLE;
  private readonly duration: number;
  private readonly defaultPosition: [number, number, number];
  private readonly orbitRadius: number;
  private readonly orbitCenter: [number, number, number];

  private elapsedTime: number = 0;
  private currentCameraPos: [number, number, number];
  private currentGifter: TakeoverTriggerParams | null = null;

  constructor(config: StageTakeoverConfig = {}) {
    this.duration = config.durationSeconds ?? 8;
    this.defaultPosition = config.defaultPosition ?? [0, 1.25, 2.7];
    this.orbitRadius = config.orbitRadius ?? 2.7;
    this.orbitCenter = config.orbitCenter ?? [0, 1.0, 0];
    this.currentCameraPos = [...this.defaultPosition];
  }

  public getState(): TakeoverState {
    return this.state;
  }

  public getGifter(): TakeoverTriggerParams | null {
    return this.currentGifter;
  }

  public getCameraPosition(): [number, number, number] {
    return this.currentCameraPos;
  }

  public getPyroEmitters(): PyroEmitter[] {
    return [
      { position: [-1.2, 0.05, 1.0] }, // Front Left stage edge
      { position: [1.2, 0.05, 1.0] },  // Front Right stage edge
    ];
  }

  public triggerTakeover(params: TakeoverTriggerParams): void {
    this.state = TakeoverState.ACTIVE;
    this.elapsedTime = 0;
    this.currentGifter = params;
  }

  /**
   * Advances the camera orbit animation with smooth ease-in-out trajectory.
   */
  public update(delta: number): void {
    if (this.state === TakeoverState.IDLE) {
      this.currentCameraPos = [...this.defaultPosition];
      return;
    }

    this.elapsedTime += delta;
    const progress = Math.min(1.0, this.elapsedTime / this.duration);

    if (progress >= 1.0) {
      // Completed full cycle
      this.state = TakeoverState.IDLE;
      this.currentCameraPos = [...this.defaultPosition];
      this.currentGifter = null;
      return;
    }

    // Smooth sinusoidal smoothstep easing
    // Angle spans 0 to 2*PI
    const angle = progress * Math.PI * 2;
    
    // Smooth transition back to anchor near the end (last 15% duration)
    const blendToAnchor = progress > 0.85 ? (progress - 0.85) / 0.15 : 0;
    
    // Orbital coordinates centered on stage
    const orbitX = this.orbitCenter[0] + Math.sin(angle) * this.orbitRadius;
    const orbitZ = this.orbitCenter[2] + Math.cos(angle) * this.orbitRadius;
    const orbitY = this.defaultPosition[1] + Math.sin(progress * Math.PI) * 0.35;

    this.currentCameraPos = [
      orbitX * (1 - blendToAnchor) + this.defaultPosition[0] * blendToAnchor,
      orbitY * (1 - blendToAnchor) + this.defaultPosition[1] * blendToAnchor,
      orbitZ * (1 - blendToAnchor) + this.defaultPosition[2] * blendToAnchor,
    ];
  }
}

