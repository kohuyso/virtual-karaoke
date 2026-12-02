/**
 * Audio Frequency Analyser (FFT 512)
 *
 * Provides frequency bin calculations and spectral band extraction:
 * - Bass Band (20Hz - 150Hz) for stage floor & neon light pulses
 * - Vocal Band (200Hz - 2000Hz) for procedural VRM mouth blendshapes
 */

export interface FrequencyAnalyserConfig {
  sampleRate?: number | undefined;
  fftSize?: number | undefined;
}

export interface VocalAnalysisResult {
  amplitude: number;
  vocalBandDetected: boolean;
  formantRatio: number;
}

export interface SpectralAnalysisFrame {
  bass: number;
  vocalAmplitude: number;
  vocalDetected: boolean;
  formantRatio: number;
  rawRms: number;
}

/**
 * Maps a target frequency in Hertz to its corresponding FFT bin index.
 */
export function calculateBinIndex(
  frequencyHz: number,
  sampleRate: number,
  fftSize: number
): number {
  const binCount = fftSize / 2;
  const binWidth = sampleRate / fftSize;

  if (frequencyHz <= 0) return 0;
  if (binWidth <= 0) return 0;

  const binIndex = Math.round(frequencyHz / binWidth);
  return Math.min(Math.max(binIndex, 0), binCount - 1);
}

/**
 * Extracts normalized bass energy (20Hz - 150Hz) from byte frequency data [0..255].
 * Returns a normalized float [0.0, 1.0].
 */
export function extractBassEnergy(
  frequencyData: Uint8Array,
  sampleRate: number = 44100,
  fftSize: number = 512
): number {
  const minBin = calculateBinIndex(20, sampleRate, fftSize);
  const maxBin = calculateBinIndex(150, sampleRate, fftSize);

  let sum = 0;
  let count = 0;

  for (let i = minBin; i <= maxBin; i++) {
    const val = frequencyData[i];
    if (val !== undefined) {
      sum += (val / 255.0) ** 2; // RMS weighting
      count++;
    }
  }

  if (count === 0) return 0.0;
  const rms = Math.sqrt(sum / count);
  return Math.min(Math.max(rms, 0.0), 1.0);
}

/**
 * Extracts vocal band energy (200Hz - 2000Hz) and formant shift ratio.
 */
export function extractVocalEnergy(
  frequencyData: Uint8Array,
  sampleRate: number = 44100,
  fftSize: number = 512
): VocalAnalysisResult {
  const minBin = calculateBinIndex(200, sampleRate, fftSize);
  const midBin = calculateBinIndex(800, sampleRate, fftSize);
  const maxBin = calculateBinIndex(2000, sampleRate, fftSize);

  let lowVocalSum = 0;
  let lowCount = 0;
  let highVocalSum = 0;
  let highCount = 0;

  for (let i = minBin; i <= midBin; i++) {
    const val = frequencyData[i];
    if (val !== undefined) {
      lowVocalSum += val / 255.0;
      lowCount++;
    }
  }

  for (let i = midBin + 1; i <= maxBin; i++) {
    const val = frequencyData[i];
    if (val !== undefined) {
      highVocalSum += val / 255.0;
      highCount++;
    }
  }

  const lowAvg = lowCount > 0 ? lowVocalSum / lowCount : 0;
  const highAvg = highCount > 0 ? highVocalSum / highCount : 0;
  const totalAvg = (lowVocalSum + highVocalSum) / (lowCount + highCount || 1);

  // Formant ratio: shift between low formants (A, O) and higher formants (I, E)
  const formantRatio = totalAvg > 0.05 ? highAvg / (lowAvg + 0.001) : 0.5;

  return {
    amplitude: Math.min(Math.max(totalAvg, 0.0), 1.0),
    vocalBandDetected: totalAvg > 0.08,
    formantRatio: Math.min(Math.max(formantRatio, 0.0), 1.0),
  };
}

/**
 * FrequencyAnalyser stateful processor
 */
export class FrequencyAnalyser {
  private readonly sampleRate: number;
  private readonly fftSize: number;

  constructor(config?: FrequencyAnalyserConfig) {
    this.sampleRate = config?.sampleRate ?? 44100;
    this.fftSize = config?.fftSize ?? 512;
  }

  public process(frequencyData: Uint8Array): SpectralAnalysisFrame {
    const bass = extractBassEnergy(frequencyData, this.sampleRate, this.fftSize);
    const vocal = extractVocalEnergy(frequencyData, this.sampleRate, this.fftSize);

    // Calculate overall RMS for baseline reference
    let totalSum = 0;
    const len = frequencyData.length;
    for (let i = 0; i < len; i++) {
      const v = frequencyData[i];
      if (v !== undefined) {
        totalSum += (v / 255.0) ** 2;
      }
    }
    const rawRms = len > 0 ? Math.sqrt(totalSum / len) : 0;

    return {
      bass,
      vocalAmplitude: vocal.amplitude,
      vocalDetected: vocal.vocalBandDetected,
      formantRatio: vocal.formantRatio,
      rawRms,
    };
  }
}

