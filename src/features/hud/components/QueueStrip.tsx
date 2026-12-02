'use client';

import React from 'react';
import { ListMusic, Crown } from 'lucide-react';
import { useSongStore } from '../../stage/store/useSongStore';

/**
 * 2D Stream Overlay: Queue Strip
 * Displays next 2 queued songs with priority badges.
 * Positioned above NowPlayingBanner at bottom: 490px, left: 40px
 */
export const QueueStrip: React.FC = () => {
  const queue = useSongStore((s) => s.queue);

  if (queue.length === 0) {
    return null;
  }

  // Take top 2 upcoming songs in queue
  const upcomingSongs = queue.slice(0, 2);

  return (
    <div className="flex flex-col space-y-1.5 max-w-[420px]">
      <div className="flex items-center space-x-1.5 px-2">
        <ListMusic className="w-3.5 h-3.5 text-cyan-400" />
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-300">
          Tiếp Theo ({queue.length})
        </span>
      </div>

      <div className="flex flex-col space-y-1">
        {upcomingSongs.map((item, idx) => {
          const isVip = item.priorityScore <= 5;
          return (
            <div
              key={item.id}
              className={`flex items-center justify-between px-3 py-1.5 rounded-lg backdrop-blur-md border text-xs ${
                isVip
                  ? 'bg-gradient-to-r from-yellow-500/20 to-purple-900/30 border-yellow-500/40 text-yellow-200'
                  : 'bg-black/60 border-white/10 text-slate-300'
              }`}
            >
              <div className="flex items-center space-x-2 truncate">
                <span className="font-bold opacity-60">#{idx + 1}</span>
                <span className="font-semibold text-white truncate max-w-[190px]">
                  {item.title}
                </span>
                <span className="text-[10px] opacity-70 truncate max-w-[100px]">
                  - {item.artist}
                </span>
              </div>

              <div className="flex items-center space-x-1.5 shrink-0 pl-2">
                {isVip && (
                  <span className="flex items-center space-x-0.5 text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-yellow-500/30 text-yellow-300 border border-yellow-500/40">
                    <Crown className="w-2.5 h-2.5 mr-0.5" />
                    VIP
                  </span>
                )}
                <span className="text-[10px] opacity-60">@{item.requesterName}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

