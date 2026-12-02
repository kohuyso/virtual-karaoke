import { create } from 'zustand';

export interface AudioStoreState {
  isPlaying: boolean;
  isDucking: boolean;
  masterVolume: number;
  testBeatActive: boolean;
  bassLevel: number;
  vocalLevel: number;
  setPlaying: (playing: boolean) => void;
  setDucking: (ducking: boolean) => void;
  setMasterVolume: (volume: number) => void;
  setTestBeatActive: (active: boolean) => void;
  updateTelemetry: (bass: number, vocal: number) => void;
}

export const useAudioStore = create<AudioStoreState>((set) => ({
  isPlaying: false,
  isDucking: false,
  masterVolume: 1.0,
  testBeatActive: false,
  bassLevel: 0,
  vocalLevel: 0,

  setPlaying: (playing) => set({ isPlaying: playing }),
  setDucking: (ducking) => set({ isDucking: ducking }),
  setMasterVolume: (volume) => set({ masterVolume: Math.min(Math.max(volume, 0), 1) }),
  setTestBeatActive: (active) => set({ testBeatActive: active }),
  updateTelemetry: (bass, vocal) => set({ bassLevel: bass, vocalLevel: vocal }),
}));

