'use client';

import React from 'react';
import { Text } from '@react-three/drei';
import { VipGuest } from '@shared/contracts/events';
import { getVipSofaTransform, getVipRankColor } from '../utils/vip-sofas';

export interface VipSofaSeatProps {
  guest: VipGuest;
}

export const VipSofaSeat: React.FC<VipSofaSeatProps> = ({ guest }) => {
  const transform = getVipSofaTransform(guest.slot);
  const rankColor = getVipRankColor(guest.slot);
  const isOccupied = Boolean(guest.userId && guest.userId.trim() !== '');

  return (
    <group position={transform.position} rotation={transform.rotation}>
      {/* Sofa Base / Seat Cushion */}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.9, 0.25, 0.8]} />
        <meshStandardMaterial color="#0f101d" roughness={0.4} metalness={0.7} />
      </mesh>

      {/* Sofa Backrest */}
      <mesh position={[0, 0.45, -0.35]}>
        <boxGeometry args={[0.9, 0.45, 0.15]} />
        <meshStandardMaterial color="#0c0d18" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Left & Right Armrests */}
      <mesh position={[-0.42, 0.3, 0]}>
        <boxGeometry args={[0.1, 0.25, 0.75]} />
        <meshStandardMaterial color="#161726" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[0.42, 0.3, 0]}>
        <boxGeometry args={[0.1, 0.25, 0.75]} />
        <meshStandardMaterial color="#161726" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Neon Edge Trim Accent */}
      <mesh position={[0, 0.05, 0.4]}>
        <boxGeometry args={[0.88, 0.04, 0.04]} />
        <meshBasicMaterial color={isOccupied ? rankColor : '#222233'} />
      </mesh>

      {/* VIP Billboard / Hologram Plate */}
      <group position={[0, 0.95, -0.2]}>
        {/* Glowing Rank Ring */}
        <mesh position={[0, 0, 0]}>
          <ringGeometry args={[0.22, 0.25, 32]} />
          <meshBasicMaterial color={isOccupied ? rankColor : '#333344'} />
        </mesh>

        {/* Circular Avatar / Badge Disc */}
        <mesh position={[0, 0, -0.01]}>
          <circleGeometry args={[0.21, 32]} />
          <meshBasicMaterial color={isOccupied ? '#1a1b2e' : '#0e0f18'} />
        </mesh>

        {/* Guest Slot & Name Text */}
        <Text
          position={[0, 0, 0.02]}
          fontSize={0.09}
          color={isOccupied ? rankColor : '#666677'}
          anchorX="center"
          anchorY="middle"
        >
          {isOccupied ? `#${guest.slot}` : `VIP ${guest.slot}`}
        </Text>

        {isOccupied && (
          <Text
            position={[0, -0.32, 0]}
            fontSize={0.075}
            color="#ffffff"
            anchorX="center"
            anchorY="top"
            maxWidth={0.85}
          >
            {guest.userName}
          </Text>
        )}
      </group>

      {/* Subtle Dedicated Spotlight when occupied */}
      {isOccupied && (
        <pointLight
          position={[0, 1.2, 0]}
          color={rankColor}
          intensity={0.6}
          distance={1.8}
          decay={2}
        />
      )}
    </group>
  );
};

