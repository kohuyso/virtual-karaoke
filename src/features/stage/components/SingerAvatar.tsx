'use client';

import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useVrmLoader } from '../hooks/useVrmLoader';
import { AvatarPlaceholder } from './AvatarPlaceholder';
import { AudioEngine } from '@features/audio/services/AudioEngine';
import {
  BlinkController,
  calculateBreathingRotation,
  calculateSpineSway,
} from '../utils/procedural-animation';

export interface SingerAvatarProps {
  vrmUrl?: string | undefined;
  isPlaying?: boolean | undefined;
  position?: [number, number, number] | undefined;
  externalVisemeAa?: number | undefined;
  externalVisemeOh?: number | undefined;
}

/**
 * VRM Singer Avatar Component
 * - Loads VRM model via useVrmLoader
 * - Drives procedural humanoid breathing and spine sway
 * - Operates natural blinking cycle via VRMExpressionManager
 * - Drives procedural lip-sync (viseme_aa & viseme_oh) from Web Audio API
 * - Seamlessly renders AvatarPlaceholder with audio-reactive glow when VRM is unmounted
 */
export const SingerAvatar: React.FC<SingerAvatarProps> = ({
  vrmUrl,
  isPlaying: _isPlaying = false,
  position = [0, 0.1, 0],
  externalVisemeAa,
  externalVisemeOh,
}) => {
  const { vrm, loading, error } = useVrmLoader(vrmUrl);
  const avatarGroupRef = useRef<THREE.Group>(null);
  const blinker = useMemo(() => new BlinkController(), []);
  const mannequinGlowRef = useRef<number>(0);

  useFrame(({ clock }, delta) => {
    // Sample real-time lip sync from AudioEngine singleton
    const audioEngine = AudioEngine.getInstance();
    const frame = audioEngine.sampleFrame(delta);
    mannequinGlowRef.current = frame.mannequinVisorGlow;

    if (!vrm) return;

    // 1. Update spring bones & VRM physics
    vrm.update(delta);

    // 2. Procedural Idle - Spine / Chest Breathing
    const elapsed = clock.getElapsedTime();
    const chestNode =
      vrm.humanoid?.getNormalizedBoneNode('chest') ??
      vrm.humanoid?.getNormalizedBoneNode('spine');

    if (chestNode) {
      chestNode.rotation.x = calculateBreathingRotation(elapsed);
      chestNode.rotation.z = calculateSpineSway(elapsed);
    }

    // 3. Expressions: Blinking & Procedural Lip-Sync
    if (vrm.expressionManager) {
      // Natural Blinking
      blinker.update(delta);
      const blinkWeight = blinker.getWeight();
      vrm.expressionManager.setValue('blink', blinkWeight);

      // Procedural Lip-Sync: BlendShapes 'aa' and 'oh'
      const targetAa = externalVisemeAa ?? frame.lipSync.visemeAa;
      const targetOh = externalVisemeOh ?? frame.lipSync.visemeOh;

      vrm.expressionManager.setValue('aa', targetAa);
      vrm.expressionManager.setValue('oh', targetOh);

      vrm.expressionManager.update();
    }
  });

  // If no VRM provided or model is still loading, display Cyber Mannequin with reactive glow
  if (!vrm || loading || error) {
    return <AvatarPlaceholder position={position} audioGlow={mannequinGlowRef.current} />;
  }

  return (
    <group ref={avatarGroupRef} position={position} name="SingerAvatar">
      <primitive object={vrm.scene} />
    </group>
  );
};
