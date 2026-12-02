'use client';

import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { StageTakeoverController, TakeoverState } from '../utils/stage-takeover';
import { useGiftStore } from '../store/useGiftStore';

export const StageTakeover: React.FC = () => {
  const { camera } = useThree();
  const isTakeoverActive = useGiftStore((s) => s.isTakeoverActive);
  const takeoverGifter = useGiftStore((s) => s.takeoverGifter);
  const setTakeoverActive = useGiftStore((s) => s.setTakeoverActive);

  const controller = useMemo(
    () =>
      new StageTakeoverController({
        durationSeconds: 8,
        defaultPosition: [0, 1.25, 2.7],
      }),
    []
  );

  const lastActiveState = useRef(false);

  useEffect(() => {
    if (isTakeoverActive && !lastActiveState.current) {
      controller.triggerTakeover({
        userId: 'takeover-active',
        userName: takeoverGifter?.userName ?? 'VIP Champion',
        avatarUrl: takeoverGifter?.avatarUrl,
      });
    }
    lastActiveState.current = isTakeoverActive;
  }, [isTakeoverActive, takeoverGifter, controller]);

  useFrame((_, delta) => {
    if (controller.getState() === TakeoverState.ACTIVE) {
      controller.update(delta);
      const pos = controller.getCameraPosition();
      camera.position.set(pos[0], pos[1], pos[2]);
      camera.lookAt(0, 1.0, 0);

      // Check if finished
      if (controller.getState() === TakeoverState.IDLE) {
        setTakeoverActive(false);
      }
    }
  });

  if (!isTakeoverActive) return null;

  return (
    <group name="stage-takeover-visuals">
      {/* Holographic VIP Co-Performer on stage beside singer */}
      <group position={[0.75, 0, 0.1]}>
        {/* Hologram base ring */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.38, 32]} />
          <meshBasicMaterial color="#FFD700" />
        </mesh>

        {/* Holographic Torso */}
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.18, 0.14, 0.7, 16]} />
          <meshStandardMaterial
            color="#FFD700"
            wireframe
            emissive="#FFD700"
            emissiveIntensity={0.8}
            transparent
            opacity={0.7}
          />
        </mesh>

        {/* Holographic Head */}
        <mesh position={[0, 1.35, 0]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial
            color="#FFE066"
            wireframe
            emissive="#FFD700"
            emissiveIntensity={0.9}
            transparent
            opacity={0.8}
          />
        </mesh>

        {/* Floating VIP Banner */}
        <Text
          position={[0, 1.65, 0]}
          fontSize={0.09}
          color="#FFD700"
          anchorX="center"
          anchorY="bottom"
        >
          {`★ STAGE TAKEOVER ★\n${takeoverGifter?.userName ?? 'VIP'}`}
        </Text>

        {/* Stage Golden Spotlight illuminating co-performer */}
        <pointLight
          position={[0, 2.2, 0.2]}
          color="#FFD700"
          intensity={2.5}
          distance={4}
          decay={2}
        />
      </group>
    </group>
  );
};

