import { describe, it, expect } from 'vitest';
import {
  StageTakeoverController,
  TakeoverState,
} from '../../src/features/stage/utils/stage-takeover';

describe('Phase 5: Stage Takeover & Camera Director', () => {
  const DEFAULT_CAMERA_POS: [number, number, number] = [0, 1.25, 2.7];

  it('should initialize in IDLE state at the default OBS camera position', () => {
    const controller = new StageTakeoverController({
      durationSeconds: 8,
      defaultPosition: DEFAULT_CAMERA_POS,
    });

    expect(controller.getState()).toBe(TakeoverState.IDLE);
    const pos = controller.getCameraPosition();
    expect(pos[0]).toBeCloseTo(0, 3);
    expect(pos[1]).toBeCloseTo(1.25, 3);
    expect(pos[2]).toBeCloseTo(2.7, 3);
  });

  it('should transition to TAKEOVER when triggered and smoothly orbit camera', () => {
    const controller = new StageTakeoverController({
      durationSeconds: 8,
      defaultPosition: DEFAULT_CAMERA_POS,
    });

    controller.triggerTakeover({
      userId: 'vip-99',
      userName: 'KingUniverse',
    });

    expect(controller.getState()).toBe(TakeoverState.ACTIVE);

    // Advance 4 seconds (halfway through orbit, progress = 0.5 -> 180 degrees)
    controller.update(4.0);

    const midPos = controller.getCameraPosition();
    // At 180 degrees, the camera should be behind the stage (negative Z)
    expect(midPos[2]).toBeLessThan(0);
  });

  it('should smoothly return to default position and transition back to IDLE upon completion', () => {
    const controller = new StageTakeoverController({
      durationSeconds: 6,
      defaultPosition: DEFAULT_CAMERA_POS,
    });

    controller.triggerTakeover({
      userId: 'vip-99',
      userName: 'KingUniverse',
    });

    // Advance full duration
    controller.update(6.01);

    expect(controller.getState()).toBe(TakeoverState.IDLE);
    const finalPos = controller.getCameraPosition();
    expect(finalPos[0]).toBeCloseTo(DEFAULT_CAMERA_POS[0], 2);
    expect(finalPos[1]).toBeCloseTo(DEFAULT_CAMERA_POS[1], 2);
    expect(finalPos[2]).toBeCloseTo(DEFAULT_CAMERA_POS[2], 2);
  });

  it('should calculate pyro emitter positions symmetrically at front stage corners', () => {
    const controller = new StageTakeoverController({
      durationSeconds: 8,
      defaultPosition: DEFAULT_CAMERA_POS,
    });

    const emitters = controller.getPyroEmitters();
    expect(emitters).toHaveLength(2);
    // Left emitter negative X, right emitter positive X
    expect(emitters[0].position[0]).toBeLessThan(0);
    expect(emitters[1].position[0]).toBeGreaterThan(0);
    expect(Math.abs(emitters[0].position[0])).toBeCloseTo(Math.abs(emitters[1].position[0]), 2);
  });
});

