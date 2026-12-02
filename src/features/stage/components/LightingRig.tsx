'use client';

import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { AudioEngine } from '@features/audio/services/AudioEngine';
import { useGiftStore } from '../store/useGiftStore';

export interface LightingRigProps {
  bassIntensity?: number | undefined;
}

/**
 * Stage Lighting Rig:
 * - Subtle ambient fill light
 * - Key front light illuminating the singer's face and upper body
 * - Neon rim spotlights (Cyan and Magenta) providing high-contrast cyber edge highlights
 * - Dynamic stage floor uplight & rim lights reacting to bass frequencies (Web Audio API)
 */
export const LightingRig: React.FC<LightingRigProps> = ({ bassIntensity: propBass }) => {
  const floorLightRef = useRef<THREE.PointLight>(null);
  const leftRimLightRef = useRef<THREE.SpotLight>(null);
  const rightRimLightRef = useRef<THREE.SpotLight>(null);
  const localPulseRef = useRef<number>(0);

  useEffect(() => {
    if (leftRimLightRef.current) {
      leftRimLightRef.current.target.position.set(0, 1.2, 0);
      leftRimLightRef.current.target.updateMatrixWorld();
    }
    if (rightRimLightRef.current) {
      rightRimLightRef.current.target.position.set(0, 1.2, 0);
      rightRimLightRef.current.target.updateMatrixWorld();
    }

    // ADR-001: Transiently listen to gift pulse without triggering React re-renders in useFrame
    const unsub = useGiftStore.subscribe((state) => {
      if (state.neonPulseIntensity > localPulseRef.current) {
        localPulseRef.current = state.neonPulseIntensity;
      }
    });
    return unsub;
  }, []);

  useFrame((_, delta) => {
    // Smoothly decay pulse locally in WebGL frame loop
    if (localPulseRef.current > 0) {
      localPulseRef.current = Math.max(0, localPulseRef.current - delta * 0.8);
    }
    const pulse = localPulseRef.current;

    // Determine effective bass: prop override or real-time audio sampling
    let effectiveBass = propBass ?? 0;
    if (propBass === undefined) {
      const sample = AudioEngine.getInstance().sampleFrame(delta);
      effectiveBass = sample.spectral.bass;
    }

    if (floorLightRef.current) {
      // Modulate floor purple uplight with bass punch + gift neon pulse
      floorLightRef.current.intensity = 1.0 + effectiveBass * 3.5 + pulse * 4.0;
    }

    if (leftRimLightRef.current) {
      leftRimLightRef.current.intensity = 3.5 + effectiveBass * 2.0 + pulse * 5.0;
    }

    if (rightRimLightRef.current) {
      rightRimLightRef.current.intensity = 3.5 + effectiveBass * 2.0 + pulse * 5.0;
    }
  });

  return (
    <group name="LightingRig">
      {/* 1. Ambient Background Light */}
      <ambientLight intensity={0.4} color="#150E28" />

      {/* 2. Key Directional Front Light (Warm Facial Highlight) */}
      <directionalLight
        position={[1.2, 3.2, 2.5]}
        intensity={1.8}
        color="#FFF4E6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0001}
      />

      {/* 3. Cool Fill Light (Soft Blue Fill from Left) */}
      <directionalLight
        position={[-1.8, 2.0, 1.8]}
        intensity={0.6}
        color="#88C0D0"
      />

      {/* 4. Left Neon Rim Spotlight (Vibrant Cyan) */}
      <spotLight
        ref={leftRimLightRef}
        position={[-2.6, 2.8, -1.0]}
        target-position={[0, 1.2, 0]}
        color="#00F0FF"
        intensity={4.0}
        angle={0.65}
        penumbra={0.5}
      />

      {/* 5. Right Neon Rim Spotlight (Vibrant Magenta) */}
      <spotLight
        ref={rightRimLightRef}
        position={[2.6, 2.8, -1.0]}
        target-position={[0, 1.2, 0]}
        color="#FF007F"
        intensity={4.0}
        angle={0.65}
        penumbra={0.5}
      />

      {/* 6. Dynamic Stage Floor Uplight */}
      <pointLight
        ref={floorLightRef}
        position={[0, 0.15, 0.6]}
        color="#8A2BE2"
        intensity={1.0}
        distance={4.0}
      />
    </group>
  );
};
