'use client';

import React, { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticlePool, ParticleType } from '../utils/particle-pool';
import { useGiftStore } from '../store/useGiftStore';
import { GiftTierEnum } from '@shared/contracts/enums';

export interface ParticleEffectsProps {
  maxParticles?: number;
}

/**
 * High-performance 3D Particle Reaction System
 * Reuses a single pre-allocated Float32Array buffer to avoid GC drops during live streams (ADR-004).
 */
export const ParticleEffects: React.FC<ParticleEffectsProps> = ({ maxParticles = 200 }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const pool = useMemo(() => new ParticlePool(maxParticles), [maxParticles]);
  const activeAlert = useGiftStore((s) => s.activeAlert);
  const isTakeoverActive = useGiftStore((s) => s.isTakeoverActive);
  const lastProcessedAlertId = useRef<string | null>(null);

  // Geometry attributes buffers
  const positionBuffer = useMemo(() => new THREE.BufferAttribute(pool.getPositions(), 3), [pool]);
  const colorBuffer = useMemo(() => new THREE.BufferAttribute(pool.getColors(), 3), [pool]);

  // Trigger particles when a new gift is received
  useEffect(() => {
    if (!activeAlert || activeAlert.id === lastProcessedAlertId.current) return;
    lastProcessedAlertId.current = activeAlert.id;

    if (activeAlert.tier === GiftTierEnum.TIER_1) {
      // Floating hearts + confetti
      pool.spawn({
        type: ParticleType.HEARTS,
        count: 25,
        origin: [0, 0.8, 0],
      });
      pool.spawn({
        type: ParticleType.CONFETTI,
        count: 20,
        origin: [0, 2.2, 0],
      });
    } else if (activeAlert.tier === GiftTierEnum.TIER_2) {
      // Confetti burst
      pool.spawn({
        type: ParticleType.CONFETTI,
        count: 40,
        origin: [0, 2.0, 0],
      });
    } else if (activeAlert.tier === GiftTierEnum.TIER_4 || isTakeoverActive) {
      // Explosive dual pyro sparks from stage front corners
      pool.spawn({
        type: ParticleType.PYRO_SPARKS,
        count: 35,
        origin: [-1.2, 0.1, 1.0],
      });
      pool.spawn({
        type: ParticleType.PYRO_SPARKS,
        count: 35,
        origin: [1.2, 0.1, 1.0],
      });
    }
  }, [activeAlert, isTakeoverActive, pool]);

  // Render loop: update particle physics & buffer flags
  useFrame((_, delta) => {
    // Cap delta to avoid jumps during tab switches
    const safeDelta = Math.min(delta, 0.1);
    pool.update(safeDelta);

    if (pointsRef.current) {
      const geom = pointsRef.current.geometry;
      const posAttr = geom.attributes.position;
      const colAttr = geom.attributes.color;

      if (posAttr) posAttr.needsUpdate = true;
      if (colAttr) colAttr.needsUpdate = true;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <primitive object={positionBuffer} attach="attributes-position" />
        <primitive object={colorBuffer} attach="attributes-color" />
      </bufferGeometry>
      <pointsMaterial
        size={0.12}
        vertexColors
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

