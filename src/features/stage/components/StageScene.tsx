'use client';

import React from 'react';
import { CyberRoom } from './CyberRoom';
import { LightingRig } from './LightingRig';
import { SingerAvatar } from './SingerAvatar';
import { LedLyricsScreen } from './LedLyricsScreen';
import { VipSofas } from './VipSofas';
import { ParticleEffects } from './ParticleEffects';
import { StageTakeover } from './StageTakeover';

export interface StageSceneProps {
  vrmUrl?: string | undefined;
  bassIntensity?: number | undefined;
  isPlaying?: boolean | undefined;
}

/**
 * StageScene: Root 3D assembly inside R3F Canvas
 * Orchestrates Cyber Room, Lighting Rig with audio reactivity, VRM Avatar,
 * VIP Sofas, Particle Reactions, and Stage Takeover.
 */
export const StageScene: React.FC<StageSceneProps> = ({
  vrmUrl,
  bassIntensity,
  isPlaying = false,
}) => {
  return (
    <>
      <LightingRig bassIntensity={bassIntensity} />
      <CyberRoom theme="cyber" />
      <LedLyricsScreen />
      <VipSofas />
      <SingerAvatar vrmUrl={vrmUrl} isPlaying={isPlaying} />
      <ParticleEffects />
      <StageTakeover />
    </>
  );
};
