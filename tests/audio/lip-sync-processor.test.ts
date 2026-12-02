import { describe, it, expect } from 'vitest';
import {
  LipSyncProcessor,
  calculateBlendshapes,
  type LipSyncWeights,
} from '../../src/features/audio/utils/lip-sync-processor';

describe('Phase 3: Procedural Lip-Sync Processor', () => {
  describe('calculateBlendshapes', () => {
    it('should map vocal energy below noise threshold to zero weights', () => {
      const weights = calculateBlendshapes(0.04, 0.5, 0.08); // amplitude 0.04 < threshold 0.08
      expect(weights.visemeAa).toBe(0);
      expect(weights.visemeOh).toBe(0);
      expect(weights.jawOpen).toBe(0);
    });

    it('should map vocal energy above noise threshold to non-zero blendshape weights', () => {
      const weights = calculateBlendshapes(0.6, 0.3, 0.08);
      expect(weights.visemeAa).toBeGreaterThan(0);
      expect(weights.jawOpen).toBeGreaterThan(0);
      expect(weights.visemeAa).toBeLessThanOrEqual(1.0);
    });

    it('should clamp all blendshape weights within [0.0, 1.0]', () => {
      const extremeHigh = calculateBlendshapes(5.0, 2.0, 0.08);
      expect(extremeHigh.visemeAa).toBeLessThanOrEqual(1.0);
      expect(extremeHigh.visemeOh).toBeLessThanOrEqual(1.0);
      expect(extremeHigh.jawOpen).toBeLessThanOrEqual(1.0);

      const extremeLow = calculateBlendshapes(-1.0, -1.0, 0.08);
      expect(extremeLow.visemeAa).toBe(0.0);
      expect(extremeLow.visemeOh).toBe(0.0);
      expect(extremeLow.jawOpen).toBe(0.0);
    });
  });

  describe('LipSyncProcessor Temporal Smoothing', () => {
    it('should exhibit fast attack response upon vocal onset', () => {
      const processor = new LipSyncProcessor({
        noiseGate: 0.08,
        attackTime: 0.04, // 40ms attack
        decayTime: 0.12,  // 120ms decay
      });

      // Initial state is silent
      expect(processor.getCurrentWeights().jawOpen).toBe(0);

      // Sudden loud vocal spike
      processor.update(0.8, 0.5, 0.04); // dt = 40ms
      const initialStep = processor.getCurrentWeights().jawOpen;

      expect(initialStep).toBeGreaterThan(0.4);
    });

    it('should decay smoothly over time when vocal input drops to zero', () => {
      const processor = new LipSyncProcessor({
        noiseGate: 0.05,
        attackTime: 0.02,
        decayTime: 0.12, // 120ms decay
      });

      // Reach open state
      processor.update(0.9, 0.5, 0.1);
      const openWeight = processor.getCurrentWeights().jawOpen;
      expect(openWeight).toBeGreaterThan(0.5);

      // Signal abruptly drops to zero
      processor.update(0.0, 0.0, 0.04);
      const decayStep1 = processor.getCurrentWeights().jawOpen;
      expect(decayStep1).toBeLessThan(openWeight);
      expect(decayStep1).toBeGreaterThan(0);

      processor.update(0.0, 0.0, 0.04);
      const decayStep2 = processor.getCurrentWeights().jawOpen;
      expect(decayStep2).toBeLessThan(decayStep1);

      // After several frames, it should be fully closed without underflow
      for (let i = 0; i < 5; i++) {
        processor.update(0.0, 0.0, 0.04);
      }
      expect(processor.getCurrentWeights().jawOpen).toBe(0);
    });

    it('should compute cyber mannequin glow intensity proportional to aperture', () => {
      const processor = new LipSyncProcessor();
      processor.update(0.8, 0.5, 0.05);
      const glow = processor.getMannequinVisorGlow();
      expect(glow).toBeGreaterThan(0);
      expect(glow).toBeLessThanOrEqual(2.5);
    });
  });
});

