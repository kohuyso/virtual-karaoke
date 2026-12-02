'use client';

import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { StageScene } from './StageScene';
import { StreamHud } from '../../hud/components/StreamHud';
import { useStageSocket } from '../hooks/useStageSocket';

export interface StageCanvasProps {
  vrmUrl?: string | undefined;
  defaultShowSafeZones?: boolean | undefined;
  serverUrl?: string | undefined;
}

/**
 * 9:16 Vertical Stage Canvas
 * Pinned to standard 1080x1920 livestream layout with high-performance WebGL settings.
 */
export const StageCanvas: React.FC<StageCanvasProps> = ({
  vrmUrl,
  defaultShowSafeZones = false,
  serverUrl,
}) => {
  const [showSafeZones, setShowSafeZones] = useState(defaultShowSafeZones);
  useStageSocket({ serverUrl });

  return (
    <div className="relative flex items-center justify-center w-full h-screen bg-[#05050A] overflow-hidden select-none">
      {/* 9:16 Fixed Aspect Container */}
      <div
        className="relative w-full h-full max-w-[1080px] aspect-[9/16] bg-[#0A0A12] shadow-2xl overflow-hidden"
        style={{ maxHeight: '100vh' }}
      >
        <Canvas
          shadows
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
          camera={{
            position: [0, 1.25, 2.7],
            fov: 38,
            near: 0.1,
            far: 50,
          }}
          dpr={[1, 2]}
        >
          <color attach="background" args={['#0A0A12']} />
          <StageScene vrmUrl={vrmUrl} />
        </Canvas>

        {/* 2D Stream HUD Overlay */}
        <StreamHud />

        {/* Safe Zones Overlay (for OBS alignment & debugging) */}
        {showSafeZones && (
          <div className="absolute inset-0 pointer-events-none z-50 border-2 border-red-500/40">
            {/* Top Margin: 120px */}
            <div
              className="absolute top-0 left-0 right-0 bg-red-500/15 border-b border-red-500/40 flex items-center justify-center text-xs text-red-300 font-mono"
              style={{ height: '6.25%' /* ~120px on 1920h */ }}
            >
              Top Safe Zone (120px) — Channel Header & Status
            </div>

            {/* Bottom Margin: 380px */}
            <div
              className="absolute bottom-0 left-0 right-0 bg-red-500/15 border-t border-red-500/40 flex items-center justify-center text-xs text-red-300 font-mono"
              style={{ height: '19.79%' /* ~380px on 1920h */ }}
            >
              Bottom Safe Zone (380px) — TikTok Comment Stream
            </div>

            {/* Right Margin: 140px */}
            <div
              className="absolute top-[6.25%] bottom-[19.79%] right-0 bg-red-500/15 border-l border-red-500/40 flex items-center justify-center text-xs text-red-300 font-mono [writing-mode:vertical-rl]"
              style={{ width: '12.96%' /* ~140px on 1080w */ }}
            >
              Right Safe Zone (140px) — Action Buttons
            </div>

            {/* Usable Center Tag */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/60 px-3 py-1 rounded text-cyan-400 text-xs font-mono border border-cyan-500/30">
              Safe 3D Interactive Viewport
            </div>
          </div>
        )}

        {/* Floating Debug Toggle (Hidden in production OBS if not hovered) */}
        <div className="absolute top-3 right-3 z-40 opacity-20 hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => setShowSafeZones((prev) => !prev)}
            className="px-2 py-1 text-xs rounded bg-black/70 text-gray-300 hover:text-white border border-gray-700/50 backdrop-blur-sm"
          >
            {showSafeZones ? 'Hide Safe Zones' : 'Show Safe Zones'}
          </button>
        </div>
      </div>
    </div>
  );
};
