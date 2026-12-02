import { describe, it, expect } from 'vitest';
import {
  ParticlePool,
  ParticleType,
  ParticleData,
} from '../../src/features/stage/utils/particle-pool';

describe('Phase 5: Particle Pooling & Visual Reactions (ADR-004)', () => {
  it('should initialize with a fixed capacity and pre-allocated memory buffers', () => {
    const capacity = 150;
    const pool = new ParticlePool(capacity);

    expect(pool.getCapacity()).toBe(capacity);
    expect(pool.getActiveCount()).toBe(0);
    expect(pool.getPositions().length).toBe(capacity * 3);
    expect(pool.getColors().length).toBe(capacity * 3);
  });

  it('should spawn particles within capacity without allocating new objects', () => {
    const pool = new ParticlePool(100);

    const spawnedCount = pool.spawn({
      type: ParticleType.HEARTS,
      count: 20,
      origin: [0, 0.5, 0],
    });

    expect(spawnedCount).toBe(20);
    expect(pool.getActiveCount()).toBe(20);
  });

  it('should clamp spawn count to remaining available capacity', () => {
    const pool = new ParticlePool(30);

    pool.spawn({
      type: ParticleType.CONFETTI,
      count: 25,
      origin: [0, 1, 0],
    });
    expect(pool.getActiveCount()).toBe(25);

    // Try to spawn 10 more when only 5 slots are left
    const secondBatch = pool.spawn({
      type: ParticleType.CONFETTI,
      count: 10,
      origin: [0, 1, 0],
    });

    expect(secondBatch).toBe(5);
    expect(pool.getActiveCount()).toBe(30);
  });

  it('should update particle positions, apply gravity, and decay life on update', () => {
    const pool = new ParticlePool(50);

    pool.spawn({
      type: ParticleType.PYRO_SPARKS,
      count: 10,
      origin: [0, 0, 0],
      velocitySpread: [0.5, 2.0, 0.5],
      lifeSpan: 1.0,
    });

    const initialPositions = new Float32Array(pool.getPositions());
    
    // Simulate delta 0.1s
    pool.update(0.1);

    const updatedPositions = pool.getPositions();
    expect(pool.getActiveCount()).toBe(10);
    // At least one Y coordinate should have increased due to upward pyro impulse
    let moved = false;
    for (let i = 1; i < 30; i += 3) {
      if (updatedPositions[i] !== initialPositions[i]) {
        moved = true;
        break;
      }
    }
    expect(moved).toBe(true);
  });

  it('should automatically recycle and deactivate expired particles', () => {
    const pool = new ParticlePool(20);

    pool.spawn({
      type: ParticleType.HEARTS,
      count: 10,
      origin: [0, 1, 0],
      lifeSpan: 0.2, // 200ms lifespan
    });

    expect(pool.getActiveCount()).toBe(10);

    // Advance beyond lifespan
    pool.update(0.25);

    expect(pool.getActiveCount()).toBe(0);
  });

  it('should reset all particles cleanly upon reset()', () => {
    const pool = new ParticlePool(50);
    pool.spawn({
      type: ParticleType.CONFETTI,
      count: 30,
      origin: [0, 2, 0],
    });

    expect(pool.getActiveCount()).toBe(30);
    pool.reset();
    expect(pool.getActiveCount()).toBe(0);
  });
});

