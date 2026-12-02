'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { useSongStore } from '../store/useSongStore';

export interface LedLyricsScreenProps {
  position?: [number, number, number];
}

/**
 * 3D Curved LED Lyrics Screen
 * Mounted on the rear backdrop frame in CyberRoom.
 * Displays karaoke lyrics with gold highlights when playing, or cyber branding when idle.
 */
export const LedLyricsScreen: React.FC<LedLyricsScreenProps> = ({
  position = [0, 1.8, -2.34],
}) => {
  const isPlaying = useSongStore((s) => s.isPlaying);
  const activeLyric = useSongStore((s) => s.activeLyric);
  const activeLyricIndex = useSongStore((s) => s.activeLyricIndex);
  const lyrics = useSongStore((s) => s.lyrics);
  const activeLyricProgress = useSongStore((s) => s.activeLyricProgress);

  const progressBarRef = useRef<THREE.Mesh>(null);
  const idleGlowRef = useRef<THREE.MeshStandardMaterial>(null);

  // Next lyric line for preview
  const nextLyric =
    activeLyricIndex >= 0 && activeLyricIndex + 1 < lyrics.length
      ? lyrics[activeLyricIndex + 1]
      : null;

  // Real-time animation inside useFrame
  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();

    // Animate progress bar scale along X axis
    if (progressBarRef.current) {
      const targetScaleX = isPlaying ? Math.max(activeLyricProgress, 0.001) : 0.001;
      progressBarRef.current.scale.x = THREE.MathUtils.lerp(
        progressBarRef.current.scale.x,
        targetScaleX,
        0.25
      );
    }

    // Gentle pulse for idle screen branding
    if (idleGlowRef.current) {
      idleGlowRef.current.emissiveIntensity = 1.2 + Math.sin(elapsed * 2.5) * 0.4;
    }
  });

  return (
    <group position={position}>
      {/* 1. Glossy Dark Display Surface */}
      <mesh receiveShadow>
        <planeGeometry args={[3.8, 2.4]} />
        <meshStandardMaterial
          color="#06060D"
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* 2. Top Screen Accent Header Bar */}
      <mesh position={[0, 1.15, 0.01]}>
        <planeGeometry args={[3.6, 0.03]} />
        <meshBasicMaterial color="#00F0FF" />
      </mesh>

      {/* 3. Dynamic Karaoke Progress Line */}
      {isPlaying && (
        <group position={[0, -0.9, 0.01]}>
          {/* Track background */}
          <mesh>
            <planeGeometry args={[3.2, 0.02]} />
            <meshBasicMaterial color="#1E1E38" />
          </mesh>
          {/* Active progress bar */}
          <mesh
            ref={progressBarRef}
            position={[-1.6, 0, 0.005]}
            scale={[0.001, 1, 1]}
          >
            {/* Translate geometry origin to left edge for pivot scaling */}
            <planeGeometry args={[3.2, 0.03]} />
            <meshBasicMaterial color="#FFD700" />
          </mesh>
        </group>
      )}

      {/* 4. Text Display Layer */}
      {isPlaying ? (
        <group position={[0, 0, 0.02]}>
          {/* Active Current Line (Large & Gold Glow) */}
          <Text
            position={[0, 0.15, 0]}
            fontSize={0.16}
            maxWidth={3.4}
            textAlign="center"
            anchorX="center"
            anchorY="middle"
            color="#FFD700"
            outlineWidth={0.008}
            outlineColor="#332200"
          >
            {activeLyric?.text ?? '...'}
          </Text>

          {/* Upcoming Next Line (Preview & Muted) */}
          <Text
            position={[0, -0.35, 0]}
            fontSize={0.10}
            maxWidth={3.2}
            textAlign="center"
            anchorX="center"
            anchorY="middle"
            color="#8A8FB0"
          >
            {nextLyric?.text ?? ''}
          </Text>
        </group>
      ) : (
        /* Idle Cyber Screen Marquee */
        <group position={[0, 0, 0.02]}>
          <Text
            position={[0, 0.25, 0]}
            fontSize={0.20}
            maxWidth={3.4}
            textAlign="center"
            anchorX="center"
            anchorY="middle"
            color="#00F0FF"
            outlineWidth={0.01}
            outlineColor="#003344"
          >
            VIRTUAL KARAOKE WORLD
          </Text>

          <Text
            position={[0, -0.25, 0]}
            fontSize={0.11}
            maxWidth={3.4}
            textAlign="center"
            anchorX="center"
            anchorY="middle"
            color="#FF007F"
          >
            🎵 Gõ !hat [tên bài] để lên sân khấu!
          </Text>

          {/* Cyber Status Badge */}
          <mesh position={[0, -0.65, 0.01]}>
            <planeGeometry args={[1.4, 0.22]} />
            <meshStandardMaterial
              ref={idleGlowRef}
              color="#0A0A18"
              emissive="#8A2BE2"
              emissiveIntensity={1.2}
            />
          </mesh>
          <Text
            position={[0, -0.65, 0.02]}
            fontSize={0.075}
            textAlign="center"
            anchorX="center"
            anchorY="middle"
            color="#FFFFFF"
          >
            LIVE STAGE READY
          </Text>
        </group>
      )}
    </group>
  );
};

