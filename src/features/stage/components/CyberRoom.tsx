'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';

export interface CyberRoomProps {
  theme?: 'cyber' | 'club' | undefined;
}

/**
 * 3D Cyber KTV Room Environment
 * Features:
 * - Octagonal elevated stage platform
 * - Highly reflective dark stage floor with neon cyan circular boundary
 * - Vertical neon accent pillars (Cyan #00F0FF and Magenta #FF007F)
 * - Backdrop frame ready for Phase 4 LED lyrics screen
 */
export const CyberRoom: React.FC<CyberRoomProps> = ({ theme: _theme = 'cyber' }) => {
  const neonCyan = '#00F0FF';
  const neonPink = '#FF007F';
  const neonPurple = '#8A2BE2';

  const frameEdgesGeometry = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(4.04, 2.64, 0.12)),
    []
  );

  return (
    <group name="CyberRoom">
      {/* 1. Reflective Stage Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[4.5, 64]} />
        <meshStandardMaterial
          color="#080811"
          roughness={0.12}
          metalness={0.88}
          envMapIntensity={1.5}
        />
      </mesh>

      {/* 2. Elevated Singer Podium (Octagonal Base) */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[1.6, 1.8, 0.1, 8]} />
        <meshStandardMaterial
          color="#121222"
          roughness={0.3}
          metalness={0.7}
        />
      </mesh>

      {/* 3. Glowing Neon Stage Perimeter Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.105, 0]}>
        <ringGeometry args={[1.56, 1.62, 64]} />
        <meshBasicMaterial color={neonCyan} side={THREE.DoubleSide} />
      </mesh>

      {/* Outer Accent Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[3.8, 3.86, 64]} />
        <meshBasicMaterial color={neonPink} side={THREE.DoubleSide} />
      </mesh>

      {/* 4. Rear Backdrop Structure (Frame for Phase 4 LED Screen) */}
      <group position={[0, 1.8, -2.4]}>
        {/* Curved Frame Mesh */}
        <mesh>
          <boxGeometry args={[4.0, 2.6, 0.1]} />
          <meshStandardMaterial
            color="#0A0A16"
            roughness={0.6}
            metalness={0.4}
          />
        </mesh>

        {/* Outer Glow Trim */}
        <lineSegments geometry={frameEdgesGeometry}>
          <lineBasicMaterial color={neonPurple} linewidth={2} />
        </lineSegments>
      </group>

      {/* 5. Vertical Neon Light Tubes (Left & Right Flanks) */}
      {[-2.2, -1.5, 1.5, 2.2].map((xPos, idx) => (
        <group key={`neon-tube-${idx}`} position={[xPos, 1.8, -1.8]}>
          <mesh>
            <cylinderGeometry args={[0.03, 0.03, 3.2, 16]} />
            <meshStandardMaterial
              color="#000000"
              emissive={idx % 2 === 0 ? neonCyan : neonPink}
              emissiveIntensity={3.5}
              roughness={0.1}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};
