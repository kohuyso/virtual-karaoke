import { describe, it, expect } from 'vitest';
import {
  calculateBinIndex,
  extractBassEnergy,
  extractVocalEnergy,
  FrequencyAnalyser,
} from '../../src/features/audio/utils/frequency-analyser';

describe('Phase 3: Frequency Analyser (FFT 512)', () => {
  const SAMPLE_RATE = 44100;
  const FFT_SIZE = 512;
  const BIN_COUNT = FFT_SIZE / 2; // 256 bins

  describe('calculateBinIndex', () => {
    it('should accurately calculate bin index for given frequency', () => {
      // binWidth = 44100 / 512 ≈ 86.13 Hz
      // 0 Hz -> bin 0
      expect(calculateBinIndex(0, SAMPLE_RATE, FFT_SIZE)).toBe(0);
      // 100 Hz -> bin 1 (100 / 86.13 ≈ 1.16 -> 1)
      expect(calculateBinIndex(100, SAMPLE_RATE, FFT_SIZE)).toBe(1);
      // 1000 Hz -> bin 12 (1000 / 86.13 ≈ 11.61 -> 12)
      expect(calculateBinIndex(1000, SAMPLE_RATE, FFT_SIZE)).toBe(12);
      // Nyquist (22050 Hz) -> bin 255
      expect(calculateBinIndex(22050, SAMPLE_RATE, FFT_SIZE)).toBe(255);
    });

    it('should clamp bin index between 0 and binCount - 1', () => {
      expect(calculateBinIndex(-100, SAMPLE_RATE, FFT_SIZE)).toBe(0);
      expect(calculateBinIndex(50000, SAMPLE_RATE, FFT_SIZE)).toBe(255);
    });
  });

  describe('extractBassEnergy (20Hz - 150Hz)', () => {
    it('should return 0.0 when frequency buffer is completely silent', () => {
      const silentData = new Uint8Array(BIN_COUNT);
      const bass = extractBassEnergy(silentData, SAMPLE_RATE, FFT_SIZE);
      expect(bass).toBe(0.0);
    });

    it('should return high energy (close to 1.0) when low-frequency bins are saturated', () => {
      const bassData = new Uint8Array(BIN_COUNT);
      // Bins corresponding to 20Hz - 150Hz (approx bin 0 to 2)
      bassData[0] = 255;
      bassData[1] = 255;
      bassData[2] = 255;

      const bass = extractBassEnergy(bassData, SAMPLE_RATE, FFT_SIZE);
      expect(bass).toBeGreaterThan(0.9);
      expect(bass).toBeLessThanOrEqual(1.0);
    });

    it('should reject high-frequency signals and return near 0 for pure treble', () => {
      const trebleData = new Uint8Array(BIN_COUNT);
      // High frequency bins (e.g. 10kHz+, bin 120+)
      for (let i = 120; i < BIN_COUNT; i++) {
        trebleData[i] = 255;
      }

      const bass = extractBassEnergy(trebleData, SAMPLE_RATE, FFT_SIZE);
      expect(bass).toBe(0.0);
    });
  });

  describe('extractVocalEnergy (200Hz - 2000Hz)', () => {
    it('should extract vocal band energy and compute vocal presence', () => {
      const vocalData = new Uint8Array(BIN_COUNT);
      // Bins corresponding to ~200Hz - 2000Hz (approx bin 3 to 23)
      for (let bin = 3; bin <= 23; bin++) {
        vocalData[bin] = 200;
      }

      const vocal = extractVocalEnergy(vocalData, SAMPLE_RATE, FFT_SIZE);
      expect(vocal.amplitude).toBeGreaterThan(0.7);
      expect(vocal.amplitude).toBeLessThanOrEqual(1.0);
      expect(vocal.vocalBandDetected).toBe(true);
    });

    it('should return vocalBandDetected = false when vocal band is silent even if bass is loud', () => {
      const bassOnlyData = new Uint8Array(BIN_COUNT);
      bassOnlyData[0] = 255;
      bassOnlyData[1] = 255;

      const vocal = extractVocalEnergy(bassOnlyData, SAMPLE_RATE, FFT_SIZE);
      expect(vocal.amplitude).toBe(0.0);
      expect(vocal.vocalBandDetected).toBe(false);
    });
  });

  describe('FrequencyAnalyser Instance', () => {
    it('should process raw frequency frames and return structured analysis', () => {
      const analyser = new FrequencyAnalyser({ sampleRate: SAMPLE_RATE, fftSize: FFT_SIZE });
      const testData = new Uint8Array(BIN_COUNT);

      // Populate moderate bass + strong vocal
      testData[1] = 128;
      testData[10] = 220;

      const result = analyser.process(testData);
      expect(result).toHaveProperty('bass');
      expect(result).toHaveProperty('vocalAmplitude');
      expect(result).toHaveProperty('rawRms');
      expect(result.bass).toBeGreaterThan(0.3);
      expect(result.vocalAmplitude).toBeGreaterThan(0.5);
    });
  });
});

