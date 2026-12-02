'use client';

import React from 'react';
import { Music, Disc } from 'lucide-react';
import { useSongStore } from '../../stage/store/useSongStore';

/**
 * 2D Stream Overlay: Now Playing Banner
 * Positioned at bottom: 390px, left: 40px (strictly outside TikTok bottom 380px comment zone)
 */
export const NowPlayingBanner: React.FC = () => {
  const currentSong = useSongStore((s) => s.currentSong);
  const isPlaying = useSongStore((s) => s.isPlaying);

  if (!isPlaying || !currentSong) {
    return (
      <div className="flex items-center space-x-3 bg-black/60 backdrop-blur-md border border-cyan-500/30 rounded-xl px-4 py-2.5 max-w-[440px] shadow-[0_0_20px_rgba(0,240,255,0.15)] transition-all duration-300">
        <div className="w-10 h-10 rounded-lg bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
          <Disc className="w-5 h-5 animate-[spin_6s_linear_infinite]" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
            Sân Khấu Sẵn Sàng
          </span>
          <span className="text-xs text-slate-400 font-medium">
            Gõ !hat [tên bài] để vào danh sách
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-[#0C0C18]/85 backdrop-blur-md border border-cyan-500/40 rounded-2xl p-4 max-w-[560px] shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
      {/* Top Meta Line: Status Badge & Requester */}
      <div className="flex items-center justify-between gap-3 mb-2.5 border-b border-white/10 pb-2">
        <div className="flex items-center space-x-2">
          {/* Animated 4-Bar Equalizer */}
          <div className="flex items-end space-x-1 h-4">
            <span className="w-1 bg-[#00F0FF] rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-4" />
            <span className="w-1 bg-[#FF007F] rounded-full animate-[pulse_0.9s_ease-in-out_infinite] h-2.5" />
            <span className="w-1 bg-[#FFD700] rounded-full animate-[pulse_0.7s_ease-in-out_infinite] h-3.5" />
            <span className="w-1 bg-[#00F0FF] rounded-full animate-[pulse_0.8s_ease-in-out_infinite] h-2" />
          </div>
          <span className="text-[11px] font-black uppercase tracking-widest text-[#00F0FF]">
            Đang Biểu Diễn
          </span>
        </div>

        {/* Requester Tag */}
        <div className="flex items-center space-x-2">
          <span className="text-[11px] text-slate-400">Yêu cầu bởi:</span>
          {currentSong.requesterAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentSong.requesterAvatar}
              alt={currentSong.requesterName}
              className="w-5 h-5 rounded-full border border-yellow-400/60 object-cover"
            />
          ) : (
            <div className="w-5 h-5 rounded-full bg-yellow-500/20 border border-yellow-400/60 flex items-center justify-center text-[10px] text-yellow-300 font-bold">
              {currentSong.requesterName.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="text-xs font-bold text-yellow-300 tracking-wide">
            @{currentSong.requesterName}
          </span>
        </div>
      </div>

      {/* Main Track Info */}
      <div className="flex items-center space-x-3.5">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-600/30 to-purple-600/30 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-inner shrink-0">
          <Music className="w-6 h-6 animate-pulse" />
        </div>

        <div className="flex flex-col min-w-0">
          <h3 className="text-lg font-black text-white tracking-wide truncate drop-shadow-md">
            {currentSong.title}
          </h3>
          <p className="text-xs font-semibold text-cyan-400/90 tracking-wider truncate">
            {currentSong.artist}
          </p>
        </div>
      </div>
    </div>
  );
};

