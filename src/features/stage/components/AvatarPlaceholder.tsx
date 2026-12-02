'use client';

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { calculateBreathingRotation, calculateSpineSway } from '../utils/procedural-animation';

export interface AvatarPlaceholderProps {
  position?: [number, number, number] | undefined;
  audioGlow?: number | undefined;
}

/**
 * Cyber Mannequin Fallback Avatar
 * Procedurally animated humanoid geometry that renders instantly while VRM loads
 * or in offline testing environments.
 * Reacts to vocal amplitude via glowing visor and cyber mouth slit.
 */
export const AvatarPlaceholder: React.FC<AvatarPlaceholderProps> = ({
  position = [0, 0.1, 0],
  audioGlow = 0,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Mesh>(null);
  const visorMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const mouthRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (torsoRef.current) {
      torsoRef.current.rotation.x = calculateBreathingRotation(elapsed);
      torsoRef.current.rotation.z = calculateSpineSway(elapsed);
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(elapsed * 0.8) * 0.05;
    }

    // Modulate cyber visor and mouth glow with audio
    if (visorMatRef.current) {
      visorMatRef.current.emissiveIntensity = 2.0 + audioGlow * 1.5;
    }
    if (mouthRef.current) {
      const aperture = Math.min(Math.max(audioGlow / 2.0, 0.1), 1.0);
      mouthRef.current.scale.set(1.0, aperture, 1.0);
    }
  });

  const chromeMaterial = (
    <meshStandardMaterial
      color="#1C1C2E"
      roughness={0.25}
      metalness={0.85}
      envMapIntensity={1.2}
    />
  );

  const neonCyanGlow = (
    <meshStandardMaterial
      color="#000000"
      emissive="#00F0FF"
      emissiveIntensity={2.0}
      roughness={0.2}
    />
  );

  return (
    <group ref={rootRef} position={position} name="AvatarPlaceholder">
      {/* Lower Body / Legs */}
      <mesh position={[-0.18, 0.45, 0]}>
        <cylinderGeometry args={[0.08, 0.06, 0.9, 16]} />
        {chromeMaterial}
      </mesh>
      <mesh position={[0.18, 0.45, 0]}>
        <cylinderGeometry args={[0.08, 0.06, 0.9, 16]} />
        {chromeMaterial}
      </mesh>

      {/* Hip Joint */}
      <mesh position={[0, 0.92, 0]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        {chromeMaterial}
      </mesh>

      {/* Articulated Torso (Breathing root) */}
      <group ref={torsoRef} position={[0, 0.92, 0]}>
        {/* Spine & Chest */}
        <mesh position={[0, 0.32, 0]}>
          <boxGeometry args={[0.36, 0.48, 0.22]} />
          {chromeMaterial}
        </mesh>

        {/* Cyber Core / Chest Glowing Emblem */}
        <mesh position={[0, 0.38, 0.115]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.02, 16]} />
          {neonCyanGlow}
        </mesh>

        {/* Arms */}
        <mesh position={[-0.26, 0.34, 0]}>
          <cylinderGeometry args={[0.06, 0.05, 0.55, 16]} />
          {chromeMaterial}
        </mesh>
        <mesh position={[0.26, 0.34, 0]}>
          <cylinderGeometry args={[0.06, 0.05, 0.55, 16]} />
          {chromeMaterial}
        </mesh>

        {/* Neck */}
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.05, 0.06, 0.12, 16]} />
          {chromeMaterial}
        </mesh>

        {/* Head & Visor */}
        <mesh ref={headRef} position={[0, 0.74, 0]}>
          <sphereGeometry args={[0.14, 24, 24]} />
          {chromeMaterial}

          {/* Neon Visor */}
          <mesh position={[0, 0.02, 0.1]}>
            <boxGeometry args={[0.18, 0.04, 0.08]} />
            <meshStandardMaterial
              ref={visorMatRef}
              color="#000000"
              emissive="#FF007F"
              emissiveIntensity={2.5}
            />
          </mesh>

          {/* Cyber Mouth Slit (scales with vocal aperture) */}
          <mesh ref={mouthRef} position={[0, -0.06, 0.12]}>
            <boxGeometry args={[0.09, 0.02, 0.02]} />
            <meshStandardMaterial
              color="#000000"
              emissive="#00F0FF"
              emissiveIntensity={3.0}
            />
          </mesh>
        </mesh>
      </group>
    </group>
  );
};
