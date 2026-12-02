'use client';

import React from 'react';
import { NowPlayingBanner } from './NowPlayingBanner';
import { QueueStrip } from './QueueStrip';
import { HypeProgressBar } from './HypeProgressBar';
import { GiftAlertPopup } from './GiftAlertPopup';

export interface StreamHudProps {
  className?: string;
}

/**
 * StreamHud: Root 2D Stream Overlay Layer
 * Placed on top of 3D Canvas in 9:16 portrait viewport.
 * All interactive elements must strictly adhere to TikTok live safe zones.
 */
export const StreamHud: React.FC<StreamHudProps> = ({ className = '' }) => {
  return (
    <div
      className={`absolute inset-0 pointer-events-none z-40 flex flex-col justify-between overflow-hidden ${className}`}
    >
      {/* 1. Top Safe Zone Area (0 - 120px) */}
      <div className="pt-14 px-10 flex items-center justify-between">
        <HypeProgressBar />
      </div>

      {/* Gift Alert Popup (positioned at top: 130px, left: 40px) */}
      <GiftAlertPopup />

      {/* 2. Middle Interactive Center is clear for 3D Singer and LED Screen */}
      <div className="flex-1" />

      {/* 3. Lower Safe Region (Placed strictly ABOVE bottom 380px comment zone) */}
      <div className="pb-[400px] px-10 flex flex-col space-y-3">
        <QueueStrip />
        <NowPlayingBanner />
      </div>
    </div>
  );
};

