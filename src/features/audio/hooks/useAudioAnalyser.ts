'use client';

import { useRef, useCallback, useEffect } from 'react';
import { AudioEngine } from '../services/AudioEngine';
import type { SpectralAnalysisFrame } from '../utils/frequency-analyser';
import type { LipSyncWeights } from '../utils/lip-sync-processor';

export interface AudioAnalysisSample {
  spectral: SpectralAnalysisFrame;
  lipSync: LipSyncWeights;
  mannequinVisorGlow: number;
  duckingGain: number;
}

const DEFAULT_SAMPLE: AudioAnalysisSample = {
  spectral: {
    bass: 0,
    vocalAmplitude: 0,
    vocalDetected: false,
    formantRatio: 0.5,
    rawRms: 0,
  },
  lipSync: {
    visemeAa: 0,
    visemeOh: 0,
    jawOpen: 0,
  },
  mannequinVisorGlow: 0,
  duckingGain: 1.0,
};

/**
 * useAudioAnalyser
 *
 * Decoupled hook (ADR-001) that exposes frame-rate safe audio telemetry
 * directly accessible within Three.js R3F useFrame render loops.
 */
export function useAudioAnalyser() {
  const engineRef = useRef<AudioEngine>(AudioEngine.getInstance());
  const latestSampleRef = useRef<AudioAnalysisSample>(DEFAULT_SAMPLE);

  useEffect(() => {
    // Attempt lazy initialization on client mount
    void engineRef.current.ensureContext();
  }, []);

  const sampleFrame = useCallback((deltaSeconds: number): AudioAnalysisSample => {
    const sample = engineRef.current.sampleFrame(deltaSeconds);
    latestSampleRef.current = sample;
    return sample;
  }, []);

  const getLatestSample = useCallback((): AudioAnalysisSample => {
    return latestSampleRef.current;
  }, []);

  return {
    engine: engineRef.current,
    sampleFrame,
    getLatestSample,
  };
}

