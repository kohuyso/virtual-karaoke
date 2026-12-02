/**
 * Web Audio Engine Service
 *
 * Manages the Web Audio API graph:
 * - AudioContext lifecycle & user gesture unlocking
 * - AnalyserNode (FFT 512, smoothing: 0.75)
 * - Dual-track routing (Music Track -> DuckingGain -> MasterGain, TTS Track -> MasterGain)
 * - Test tone / synthetic beat generator for offline dev & OBS testing
 */

import { DuckingController } from '../utils/ducking-controller';
import { FrequencyAnalyser, type SpectralAnalysisFrame } from '../utils/frequency-analyser';
import { LipSyncProcessor, type LipSyncWeights } from '../utils/lip-sync-processor';

export interface AudioEngineStatus {
  initialized: boolean;
  state: AudioContextState | 'unsupported';
  isPlaying: boolean;
  isDucking: boolean;
  masterVolume: number;
}

export class AudioEngine {
  private static instance: AudioEngine | null = null;

  private audioCtx: AudioContext | null = null;
  private analyserNode: AnalyserNode | null = null;
  private masterGainNode: GainNode | null = null;
  private musicGainNode: GainNode | null = null;
  private duckingGainNode: GainNode | null = null;
  private ttsGainNode: GainNode | null = null;

  // Active audio elements & sources
  private musicElement: HTMLAudioElement | null = null;
  private musicSourceNode: MediaElementAudioSourceNode | null = null;

  // Test oscillator generator for dev/testing
  private testOscillator: OscillatorNode | null = null;
  private testOscillatorGain: GainNode | null = null;

  // Realtime frequency analysis buffers
  private frequencyDataBuffer: Uint8Array<ArrayBuffer> = new Uint8Array(256);
  private frequencyAnalyser: FrequencyAnalyser = new FrequencyAnalyser({ fftSize: 512 });
  private lipSyncProcessor: LipSyncProcessor = new LipSyncProcessor();
  private duckingController: DuckingController = new DuckingController();

  private isPlayingMusic: boolean = false;

  private constructor() {
    // Singleton
  }

  public static getInstance(): AudioEngine {
    if (!AudioEngine.instance) {
      AudioEngine.instance = new AudioEngine();
    }
    return AudioEngine.instance;
  }

  /**
   * Initializes or resumes the AudioContext graph. Safe to call multiple times.
   */
  public async ensureContext(): Promise<AudioContext | null> {
    if (typeof window === 'undefined') return null;

    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) {
        console.warn('[AudioEngine] Web Audio API is not supported in this environment');
        return null;
      }

      this.audioCtx = new AudioContextClass();
      this.frequencyAnalyser = new FrequencyAnalyser({
        sampleRate: this.audioCtx.sampleRate,
        fftSize: 512,
      });

      // 1. Create AnalyserNode (FFT Size 512 = 256 frequency bins)
      this.analyserNode = this.audioCtx.createAnalyser();
      this.analyserNode.fftSize = 512;
      this.analyserNode.smoothingTimeConstant = 0.75;
      this.frequencyDataBuffer = new Uint8Array(this.analyserNode.frequencyBinCount);

      // 2. Create Gain Nodes
      this.masterGainNode = this.audioCtx.createGain();
      this.masterGainNode.gain.setValueAtTime(1.0, this.audioCtx.currentTime);

      this.musicGainNode = this.audioCtx.createGain();
      this.musicGainNode.gain.setValueAtTime(1.0, this.audioCtx.currentTime);

      this.duckingGainNode = this.audioCtx.createGain();
      this.duckingGainNode.gain.setValueAtTime(1.0, this.audioCtx.currentTime);

      this.ttsGainNode = this.audioCtx.createGain();
      this.ttsGainNode.gain.setValueAtTime(1.0, this.audioCtx.currentTime);

      // 3. Audio Graph Wiring:
      // Music -> musicGain -> duckingGain -> Analyser -> masterGain -> destination
      // TTS   -> ttsGain   ----------------> Analyser -> masterGain -> destination
      this.musicGainNode.connect(this.duckingGainNode);
      this.duckingGainNode.connect(this.analyserNode);
      this.ttsGainNode.connect(this.analyserNode);

      this.analyserNode.connect(this.masterGainNode);
      this.masterGainNode.connect(this.audioCtx.destination);
    }

    if (this.audioCtx.state === 'suspended') {
      try {
        await this.audioCtx.resume();
      } catch (err) {
        console.warn('[AudioEngine] Failed to resume AudioContext:', err);
      }
    }

    return this.audioCtx;
  }

  /**
   * Plays an audio stream / URL
   */
  public async playTrack(url: string): Promise<void> {
    await this.ensureContext();
    if (!this.audioCtx || !this.musicGainNode) return;

    this.stop();

    const audio = new Audio();
    audio.crossOrigin = 'anonymous';
    audio.src = url;

    this.musicElement = audio;
    this.musicSourceNode = this.audioCtx.createMediaElementSource(audio);
    this.musicSourceNode.connect(this.musicGainNode);

    try {
      await audio.play();
      this.isPlayingMusic = true;
    } catch (err) {
      console.warn('[AudioEngine] Audio play was prevented or failed:', err);
      this.isPlayingMusic = false;
    }
  }

  /**
   * Plays a synthetic test kick/vocal beat for visual stage testing in OBS without audio files
   */
  public async playTestBeat(enable: boolean): Promise<void> {
    await this.ensureContext();
    if (!this.audioCtx || !this.musicGainNode) return;

    if (!enable) {
      if (this.testOscillator) {
        try {
          this.testOscillator.stop();
          this.testOscillator.disconnect();
        } catch {
          // ignore already stopped
        }
        this.testOscillator = null;
        this.testOscillatorGain = null;
      }
      this.isPlayingMusic = false;
      return;
    }

    if (this.testOscillator) return; // already playing

    // Create periodic rhythmic test tone (60 Hz kick frequency with modulation)
    const osc = this.audioCtx.createOscillator();
    const oscGain = this.audioCtx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(65, this.audioCtx.currentTime); // 65Hz Bass

    oscGain.gain.setValueAtTime(0.35, this.audioCtx.currentTime);

    osc.connect(oscGain);
    oscGain.connect(this.musicGainNode);

    osc.start();
    this.testOscillator = osc;
    this.testOscillatorGain = oscGain;
    this.isPlayingMusic = true;
  }

  /**
   * Triggers or clears AI Host MC speech ducking
   */
  public setVoiceActive(active: boolean): void {
    this.duckingController.setVoiceActive(active);
  }

  /**
   * Adjusts master output gain [0.0, 1.0]
   */
  public setMasterVolume(volume: number): void {
    if (this.masterGainNode && this.audioCtx) {
      const clamped = Math.min(Math.max(volume, 0.0), 1.0);
      this.masterGainNode.gain.setValueAtTime(clamped, this.audioCtx.currentTime);
    }
  }

  /**
   * Stops active playback and resets oscillators
   */
  public stop(): void {
    if (this.musicElement) {
      this.musicElement.pause();
      this.musicElement.src = '';
      this.musicElement = null;
    }
    if (this.musicSourceNode) {
      this.musicSourceNode.disconnect();
      this.musicSourceNode = null;
    }
    if (this.testOscillator) {
      try {
        this.testOscillator.stop();
        this.testOscillator.disconnect();
      } catch {
        // ignore
      }
      this.testOscillator = null;
      this.testOscillatorGain = null;
    }
    this.isPlayingMusic = false;
    this.lipSyncProcessor.reset();
    this.duckingController.reset();
  }

  /**
   * Extracts raw frequency byte data
   */
  public getByteFrequencyData(): Uint8Array<ArrayBuffer> {
    if (this.analyserNode) {
      this.analyserNode.getByteFrequencyData(this.frequencyDataBuffer);
    } else {
      this.frequencyDataBuffer.fill(0);
    }
    return this.frequencyDataBuffer;
  }

  /**
   * High-performance per-frame analysis method called from R3F useFrame (Zero VDOM diffing)
   */
  public sampleFrame(deltaSeconds: number): {
    spectral: SpectralAnalysisFrame;
    lipSync: LipSyncWeights;
    mannequinVisorGlow: number;
    duckingGain: number;
  } {
    // 1. Update ducking gain node
    const duckingGain = this.duckingController.update(deltaSeconds);
    if (this.duckingGainNode && this.audioCtx) {
      this.duckingGainNode.gain.setValueAtTime(duckingGain, this.audioCtx.currentTime);
    }

    // 2. Fetch spectrum
    const freqData = this.getByteFrequencyData();

    // 3. Analyse spectrum bands
    const spectral = this.frequencyAnalyser.process(freqData);

    // 4. Update procedural lip-sync
    const lipSync = this.lipSyncProcessor.update(
      spectral.vocalAmplitude,
      spectral.formantRatio,
      deltaSeconds
    );
    const mannequinVisorGlow = this.lipSyncProcessor.getMannequinVisorGlow();

    return {
      spectral,
      lipSync,
      mannequinVisorGlow,
      duckingGain,
    };
  }

  public getCurrentTime(): number {
    return this.musicElement ? this.musicElement.currentTime : 0;
  }

  public getDuration(): number {
    return this.musicElement ? this.musicElement.duration : 0;
  }

  public getStatus(): AudioEngineStatus {
    return {
      initialized: this.audioCtx !== null,
      state: this.audioCtx ? this.audioCtx.state : 'unsupported',
      isPlaying: this.isPlayingMusic,
      isDucking: this.duckingController.isDuckingActive(),
      masterVolume: this.masterGainNode ? this.masterGainNode.gain.value : 1.0,
    };
  }
}

