import { describe, it, expect } from 'vitest';
import {
  DuckingController,
  calculateDuckingGain,
} from '../../src/features/audio/utils/ducking-controller';

describe('Phase 3: Dual-Track Audio Ducking (ADR-004)', () => {
  describe('calculateDuckingGain', () => {
    it('should return 1.0 (0dB) when AI Host voice is inactive', () => {
      const gain = calculateDuckingGain(false, 1.0);
      expect(gain).toBe(1.0);
    });

    it('should calculate target gain of 0.5 (-6dB) when AI Host voice is active', () => {
      const targetGain = calculateDuckingGain(true, 0.5);
      expect(targetGain).toBe(0.5);
    });
  });

  describe('DuckingController State Machine', () => {
    it('should initialize at unity gain (1.0)', () => {
      const ducking = new DuckingController({
        duckingAttenuation: 0.5, // -6dB
        attackTime: 0.15,        // 150ms
        releaseTime: 0.30,       // 300ms
      });

      expect(ducking.getCurrentGain()).toBe(1.0);
      expect(ducking.isDuckingActive()).toBe(false);
    });

    it('should smoothly ramp gain down to 0.5 when ducking is triggered', () => {
      const ducking = new DuckingController({
        duckingAttenuation: 0.5,
        attackTime: 0.15,
        releaseTime: 0.30,
      });

      ducking.setVoiceActive(true);
      expect(ducking.isDuckingActive()).toBe(true);

      // Mid-attack transition (e.g. 75ms)
      ducking.update(0.075);
      const midGain = ducking.getCurrentGain();
      expect(midGain).toBeLessThan(1.0);
      expect(midGain).toBeGreaterThan(0.5);

      // Complete attack transition
      ducking.update(0.10);
      expect(ducking.getCurrentGain()).toBeCloseTo(0.5, 2);
    });

    it('should smoothly ramp gain back to 1.0 when voice finishes', () => {
      const ducking = new DuckingController({
        duckingAttenuation: 0.5,
        attackTime: 0.10,
        releaseTime: 0.20,
      });

      // Activate and finish attack
      ducking.setVoiceActive(true);
      ducking.update(0.15);
      expect(ducking.getCurrentGain()).toBeCloseTo(0.5, 2);

      // Release
      ducking.setVoiceActive(false);
      expect(ducking.isDuckingActive()).toBe(false);

      // Mid-release
      ducking.update(0.10);
      const releasingGain = ducking.getCurrentGain();
      expect(releasingGain).toBeGreaterThan(0.5);
      expect(releasingGain).toBeLessThan(1.0);

      // Complete release
      ducking.update(0.15);
      expect(ducking.getCurrentGain()).toBeCloseTo(1.0, 2);
    });

    it('should handle rapid speech toggles without snapping or exceeding [0.5, 1.0]', () => {
      const ducking = new DuckingController({ duckingAttenuation: 0.5 });
      
      ducking.setVoiceActive(true);
      ducking.update(0.05);
      ducking.setVoiceActive(false);
      ducking.update(0.05);
      ducking.setVoiceActive(true);
      ducking.update(0.2);

      expect(ducking.getCurrentGain()).toBeGreaterThanOrEqual(0.5);
      expect(ducking.getCurrentGain()).toBeLessThanOrEqual(1.0);
    });
  });
});

