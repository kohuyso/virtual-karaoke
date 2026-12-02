/**
 * Particle Pooling System for Virtual Karaoke World (VKW)
 * Conforms to ADR-004: Instanced memory pooling without Garbage Collection spikes.
 */

export enum ParticleType {
  HEARTS = 'hearts',
  CONFETTI = 'confetti',
  PYRO_SPARKS = 'pyro_sparks',
}

export interface ParticleSpawnOptions {
  type: ParticleType;
  count: number;
  origin?: [number, number, number] | undefined;
  velocitySpread?: [number, number, number] | undefined;
  lifeSpan?: number | undefined;
}

export interface ParticleData {
  active: boolean;
  type: ParticleType;
  position: [number, number, number];
  velocity: [number, number, number];
  color: [number, number, number];
  life: number;
  maxLife: number;
  size: number;
}

export class ParticlePool {
  private readonly capacity: number;
  private readonly particles: ParticleData[];
  private readonly positions: Float32Array;
  private readonly colors: Float32Array;
  private activeCount: number = 0;

  constructor(capacity: number = 200) {
    this.capacity = capacity;
    this.particles = new Array(capacity);
    this.positions = new Float32Array(capacity * 3);
    this.colors = new Float32Array(capacity * 3);

    for (let i = 0; i < capacity; i++) {
      this.particles[i] = {
        active: false,
        type: ParticleType.HEARTS,
        position: [0, 0, 0],
        velocity: [0, 0, 0],
        color: [1, 1, 1],
        life: 0,
        maxLife: 1,
        size: 1,
      };
    }
  }

  public getCapacity(): number {
    return this.capacity;
  }

  public getActiveCount(): number {
    return this.activeCount;
  }

  public getPositions(): Float32Array {
    return this.positions;
  }

  public getColors(): Float32Array {
    return this.colors;
  }

  /**
   * Spawns particles using existing pool slots without heap allocation.
   */
  public spawn(options: ParticleSpawnOptions): number {
    const origin = options.origin ?? [0, 1.2, 0];
    const spread = options.velocitySpread ?? [1, 1.5, 1];
    const lifeSpan = options.lifeSpan ?? (options.type === ParticleType.PYRO_SPARKS ? 1.2 : 2.5);

    let spawned = 0;
    for (let i = 0; i < this.capacity && spawned < options.count; i++) {
      const p = this.particles[i];
      if (!p || p.active) continue;

      p.active = true;
      p.type = options.type;
      p.life = lifeSpan;
      p.maxLife = lifeSpan;

      // Position at origin with slight random jitter
      p.position = [
        origin[0] + (Math.random() - 0.5) * 0.2,
        origin[1] + (Math.random() - 0.5) * 0.1,
        origin[2] + (Math.random() - 0.5) * 0.2,
      ];

      // Initial velocity based on effect type
      if (options.type === ParticleType.PYRO_SPARKS) {
        p.velocity = [
          (Math.random() - 0.5) * spread[0],
          Math.random() * spread[1] + 1.8, // explosive upward burst
          (Math.random() - 0.5) * spread[2],
        ];
        // Gold pyro color [R, G, B]
        p.color = [1.0, 0.8 + Math.random() * 0.2, 0.2];
        p.size = 0.08 + Math.random() * 0.06;
      } else if (options.type === ParticleType.HEARTS) {
        p.velocity = [
          (Math.random() - 0.5) * 0.6,
          Math.random() * 0.8 + 0.4, // gentle upward drift
          (Math.random() - 0.5) * 0.6,
        ];
        // Neon pink / magenta color
        p.color = [1.0, 0.1, 0.6];
        p.size = 0.12 + Math.random() * 0.05;
      } else {
        // Confetti
        p.velocity = [
          (Math.random() - 0.5) * 1.5,
          Math.random() * 1.2 + 0.8,
          (Math.random() - 0.5) * 1.5,
        ];
        // Cyber neon palette (Cyan, Magenta, Gold)
        const randChoice = Math.random();
        if (randChoice < 0.33) {
          p.color = [0.0, 0.95, 1.0]; // Cyan
        } else if (randChoice < 0.66) {
          p.color = [1.0, 0.0, 0.8]; // Magenta
        } else {
          p.color = [1.0, 0.84, 0.0]; // Gold
        }
        p.size = 0.09 + Math.random() * 0.04;
      }

      const idx = i * 3;
      this.positions[idx] = p.position[0];
      this.positions[idx + 1] = p.position[1];
      this.positions[idx + 2] = p.position[2];

      this.colors[idx] = p.color[0];
      this.colors[idx + 1] = p.color[1];
      this.colors[idx + 2] = p.color[2];

      spawned++;
    }

    this.activeCount += spawned;
    return spawned;
  }

  /**
   * Advances simulation time, decays particle life, applies physics, and recycles expired slots.
   */
  public update(delta: number): void {
    let active = 0;

    for (let i = 0; i < this.capacity; i++) {
      const p = this.particles[i];
      if (!p || !p.active) continue;

      p.life -= delta;
      if (p.life <= 0) {
        p.active = false;
        // Zero out position
        const idx = i * 3;
        this.positions[idx] = 0;
        this.positions[idx + 1] = -999; // Move offscreen
        this.positions[idx + 2] = 0;
        continue;
      }

      // Physics update
      if (p.type === ParticleType.PYRO_SPARKS) {
        // High gravity
        p.velocity[1] -= 4.2 * delta;
      } else if (p.type === ParticleType.CONFETTI) {
        // Flutter turbulence and terminal velocity
        p.velocity[1] -= 1.8 * delta;
        p.velocity[0] += Math.sin(p.life * 10) * 0.05;
      } else {
        // Floating hearts float up with mild flutter
        p.velocity[1] += 0.2 * delta;
        p.velocity[0] += Math.cos(p.life * 5) * 0.03;
      }

      p.position[0] += p.velocity[0] * delta;
      p.position[1] += p.velocity[1] * delta;
      p.position[2] += p.velocity[2] * delta;

      const idx = i * 3;
      this.positions[idx] = p.position[0];
      this.positions[idx + 1] = p.position[1];
      this.positions[idx + 2] = p.position[2];

      active++;
    }

    this.activeCount = active;
  }

  /**
   * Cleans all active particles and resets positions.
   */
  public reset(): void {
    for (let i = 0; i < this.capacity; i++) {
      const p = this.particles[i];
      if (p) {
        p.active = false;
        p.life = 0;
      }
      const idx = i * 3;
      this.positions[idx] = 0;
      this.positions[idx + 1] = -999;
      this.positions[idx + 2] = 0;
    }
    this.activeCount = 0;
  }
}

