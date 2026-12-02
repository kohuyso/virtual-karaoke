'use client';

import React from 'react';
import { Flame, Radio } from 'lucide-react';

export interface HypeProgressBarProps {
  hypeLevel?: number; // 0 to 100
  streamTitle?: string;
}

/**
 * 2D Stream Overlay: Hype Progress Bar & Stream Status
 * Positioned in Top Safe Zone (top: ~60px, left: 40px, right: 160px)
 */
export const HypeProgressBar: React.FC<HypeProgressBarProps> = ({
  hypeLevel = 75,
  streamTitle = 'Cyber KTV Live',
}) => {
  return (
    <div className="flex items-center justify-between w-full max-w-[580px] bg-black/60 backdrop-blur-md border border-white/10 rounded-full px-4 py-1.5 shadow-lg">
      {/* Live Indicator */}
      <div className="flex items-center space-x-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
        </span>
        <span className="text-[10px] font-black uppercase tracking-wider text-red-400 flex items-center gap-1">
          <Radio className="w-3 h-3" /> LIVE
        </span>
        <span className="text-xs font-bold text-slate-200 tracking-wide border-l border-white/20 pl-2">
          {streamTitle}
        </span>
      </div>

      {/* Hype Level Meter */}
      <div className="flex items-center space-x-2">
        <Flame className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
        <span className="text-[10px] font-bold uppercase text-amber-300">
          Hype
        </span>
        <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden border border-amber-500/30 p-0.5">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-pink-500 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(Math.max(hypeLevel, 0), 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
};

