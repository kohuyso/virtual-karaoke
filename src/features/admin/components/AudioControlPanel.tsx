'use client';

import React, { useState, useEffect, useRef } from 'react';
import { AudioEngine } from '@features/audio/services/AudioEngine';

export interface AudioControlPanelProps {
  serverUrl?: string | undefined;
}

/**
 * AudioControlPanel
 * Streamer diagnostic & Web Audio control interface for Phase 3:
 * - Master Volume control
 * - Test Beat generator for OBS/stage validation
 * - AI Host MC Ducking simulator (-6dB)
 * - Real-time Bass & Vocal VU meters
 */
export const AudioControlPanel: React.FC<AudioControlPanelProps> = () => {
  const [masterVol, setMasterVol] = useState<number>(100);
  const [testBeatPlaying, setTestBeatPlaying] = useState<boolean>(false);
  const [duckingActive, setDuckingActive] = useState<boolean>(false);
  const [bassMeter, setBassMeter] = useState<number>(0);
  const [vocalMeter, setVocalMeter] = useState<number>(0);

  const engineRef = useRef<AudioEngine | null>(null);

  useEffect(() => {
    engineRef.current = AudioEngine.getInstance();

    let animationFrameId: number;
    let lastTime = performance.now();

    const loop = (currentTime: number) => {
      const dt = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      if (engineRef.current) {
        const sample = engineRef.current.sampleFrame(Math.min(dt, 0.1));
        setBassMeter(Math.round(sample.spectral.bass * 100));
        setVocalMeter(Math.round(sample.spectral.vocalAmplitude * 100));
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setMasterVol(val);
    engineRef.current?.setMasterVolume(val / 100);
  };

  const toggleTestBeat = async () => {
    if (!engineRef.current) return;
    const nextState = !testBeatPlaying;
    setTestBeatPlaying(nextState);
    await engineRef.current.playTestBeat(nextState);
  };

  const toggleDucking = () => {
    if (!engineRef.current) return;
    const nextState = !duckingActive;
    setDuckingActive(nextState);
    engineRef.current.setVoiceActive(nextState);
  };

  return (
    <div className="bg-[#12121E]/90 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
        <div>
          <h2 className="text-lg font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#00F0FF] to-[#8A2BE2] uppercase">
            🎵 Web Audio & Lip-Sync Engine
          </h2>
          <p className="text-xs text-white/50">
            FFT 512 Analyser, Bass Visualizer & Dual-Track Ducking
          </p>
        </div>
        <span
          className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider border ${
            testBeatPlaying
              ? 'bg-[#00FF88]/10 text-[#00FF88] border-[#00FF88]/30 animate-pulse'
              : 'bg-white/5 text-white/40 border-white/10'
          }`}
        >
          {testBeatPlaying ? 'Active Signal' : 'Standby'}
        </span>
      </div>

      {/* Volume Slider */}
      <div className="mb-6">
        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider mb-2">
          <span className="text-white/70">Master Volume</span>
          <span className="text-[#00F0FF] font-mono">{masterVol}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={masterVol}
          onChange={handleVolumeChange}
          className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00F0FF]"
        />
      </div>

      {/* VU Meters */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Bass Meter */}
        <div className="bg-black/40 border border-white/5 rounded-xl p-3">
          <div className="flex justify-between text-[11px] font-bold uppercase mb-1.5 text-white/60">
            <span>Bass (20-150Hz)</span>
            <span className="text-[#8A2BE2] font-mono">{bassMeter}%</span>
          </div>
          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#8A2BE2] to-[#FF007F] transition-all duration-75"
              style={{ width: `${Math.min(bassMeter, 100)}%` }}
            />
          </div>
        </div>

        {/* Vocal Meter */}
        <div className="bg-black/40 border border-white/5 rounded-xl p-3">
          <div className="flex justify-between text-[11px] font-bold uppercase mb-1.5 text-white/60">
            <span>Vocal (200-2000Hz)</span>
            <span className="text-[#00F0FF] font-mono">{vocalMeter}%</span>
          </div>
          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#00F0FF] to-[#00FF88] transition-all duration-75"
              style={{ width: `${Math.min(vocalMeter, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={toggleTestBeat}
          className={`py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider border transition-all ${
            testBeatPlaying
              ? 'bg-[#FF007F]/20 border-[#FF007F] text-[#FF007F] shadow-[0_0_15px_rgba(255,0,127,0.3)]'
              : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/80'
          }`}
        >
          {testBeatPlaying ? '⏹ Stop Test Beat' : '▶ Play Test Beat (65Hz)'}
        </button>

        <button
          type="button"
          onClick={toggleDucking}
          className={`py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider border transition-all ${
            duckingActive
              ? 'bg-[#FFBB00]/20 border-[#FFBB00] text-[#FFBB00] shadow-[0_0_15px_rgba(255,187,0,0.3)]'
              : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/80'
          }`}
        >
          {duckingActive ? '🗣 Voice Active (-6dB Duck)' : '🎙 Simulate MC Voice'}
        </button>
      </div>
    </div>
  );
};

