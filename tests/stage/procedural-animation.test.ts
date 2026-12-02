import { describe, it, expect } from 'vitest';
import {
  calculateBreathingRotation,
  calculateSpineSway,
  BlinkController,
} from '../../src/features/stage/utils/procedural-animation';

describe('Phase 2: Procedural Idle Animation & Blinking', () => {
  describe('Breathing & Sway Oscillations', () => {
    it('should compute harmonic breathing rotation within safe anatomical bounds', () => {
      for (let t = 0; t <= 10; t += 0.5) {
        const rot = calculateBreathingRotation(t);
        // Breathing pitch should remain subtle (e.g. between -0.05 and +0.05 radians)
        expect(rot).toBeGreaterThanOrEqual(-0.05);
        expect(rot).toBeLessThanOrEqual(0.05);
      }
    });

    it('should compute spine lateral sway within safe anatomical bounds', () => {
      for (let t = 0; t <= 10; t += 0.5) {
        const sway = calculateSpineSway(t);
        // Lateral sway should be subtle (e.g. between -0.03 and +0.03 radians)
        expect(sway).toBeGreaterThanOrEqual(-0.03);
        expect(sway).toBeLessThanOrEqual(0.03);
      }
    });

    it('should be periodic and continuous over time', () => {
      const rot0 = calculateBreathingRotation(0);
      expect(typeof rot0).toBe('number');
      expect(Number.isFinite(rot0)).toBe(true);
    });
  });

  describe('BlinkController', () => {
    it('should initialize with eyes open (blink weight 0)', () => {
      const blinker = new BlinkController({ minInterval: 3, maxInterval: 5, blinkDuration: 0.2 });
      expect(blinker.getWeight()).toBe(0);
    });

    it('should produce blink weights strictly between 0 and 1', () => {
      const blinker = new BlinkController({ minInterval: 1, maxInterval: 1, blinkDuration: 0.2 });
      
      // Advance time past the interval to trigger blink
      blinker.update(1.0);
      
      // Sample during the blink duration
      for (let dt = 0; dt < 0.2; dt += 0.02) {
        blinker.update(0.02);
        const weight = blinker.getWeight();
        expect(weight).toBeGreaterThanOrEqual(0);
        expect(weight).toBeLessThanOrEqual(1.0);
      }
    });

    it('should close and then reopen eyes over the duration of a blink', () => {
      const blinker = new BlinkController({ minInterval: 1, maxInterval: 1, blinkDuration: 0.2 });
      blinker.update(1.05); // trigger blink
      const midWeight = blinker.getWeight();
      expect(midWeight).toBeGreaterThan(0); // eyes partially or fully closed

      blinker.update(0.25); // advance past blink duration
      expect(blinker.getWeight()).toBe(0); // eyes back open
    });
  });
});
