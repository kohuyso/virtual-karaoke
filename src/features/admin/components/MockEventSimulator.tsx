'use client';

import React, { useState } from 'react';

interface MockEventSimulatorProps {
  onInjectEvent?: (event: unknown) => void;
  serverUrl?: string;
}

export function MockEventSimulator({ serverUrl = 'http://localhost:4000' }: MockEventSimulatorProps) {
  const [customComment, setCustomComment] = useState('!hat Nơi Này Có Anh');
  const [userName, setUserName] = useState('TikToker_Pro');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const injectEvent = async (payload: Record<string, unknown>) => {
    setIsSubmitting(true);
    setStatusMessage('Injecting event...');
    try {
      const res = await fetch(`${serverUrl}/api/simulator/inject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { success: boolean; reason?: string; error?: string };
      if (data.success) {
        setStatusMessage(`✅ Event injected successfully!`);
      } else {
        setStatusMessage(`⚠️ Notice: ${data.reason ?? data.error ?? 'Rejected'}`);
      }
    } catch {
      setStatusMessage(`❌ Failed to connect to backend server at ${serverUrl}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendComment = (text: string) => {
    injectEvent({
      type: 'comment',
      userId: `user_${userName.toLowerCase().replace(/\s+/g, '_')}`,
      userName,
      text,
    });
  };

  const handleSendGift = (giftName: string, coins: number) => {
    injectEvent({
      type: 'gift',
      userId: `vip_${userName.toLowerCase().replace(/\s+/g, '_')}`,
      userName,
      giftName,
      coins,
    });
  };

  const handleSendLike = (count: number) => {
    injectEvent({
      type: 'like',
      userId: `user_${userName.toLowerCase().replace(/\s+/g, '_')}`,
      count,
    });
  };

  return (
    <div className="bg-[#12121E]/90 border border-white/10 rounded-xl p-5 backdrop-blur-md text-white shadow-2xl">
      <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
        <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#00F0FF] animate-pulse"></span>
          TikTok Live Mock Simulator
        </h2>
        <span className="text-xs text-white/50 bg-white/5 px-2.5 py-1 rounded-md border border-white/5">
          Dedicated Engine: {serverUrl}
        </span>
      </div>

      {/* User Nickname Config */}
      <div className="mb-4">
        <label className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-1 block">
          Simulator Sender Identity
        </label>
        <input
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder="Nickname..."
          className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#FF007F]"
        />
      </div>

      {/* Fast Song Request Buttons */}
      <div className="mb-5">
        <label className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-2 block">
          Quick Request Comments (!hat)
        </label>
        <div className="grid grid-cols-2 gap-2 mb-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSendComment('!hat Nơi Này Có Anh')}
            className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#00F0FF] text-xs font-medium py-2 px-3 rounded-lg text-left transition-colors truncate"
          >
            🎵 !hat Nơi Này Có Anh
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSendComment('!hat Cắt Đôi Nỗi Sầu')}
            className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#00F0FF] text-xs font-medium py-2 px-3 rounded-lg text-left transition-colors truncate"
          >
            🎵 !hat Cắt Đôi Nỗi Sầu
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSendComment('!hat Lạc Trôi')}
            className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#00F0FF] text-xs font-medium py-2 px-3 rounded-lg text-left transition-colors truncate"
          >
            🎵 !hat Lạc Trôi
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSendComment('!hat Waiting For You')}
            className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#00F0FF] text-xs font-medium py-2 px-3 rounded-lg text-left transition-colors truncate"
          >
            🎵 !hat Waiting For You
          </button>
        </div>

        {/* Custom text input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={customComment}
            onChange={(e) => setCustomComment(e.target.value)}
            placeholder="Type comment (e.g. !hat Song Name)..."
            className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00F0FF]"
          />
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSendComment(customComment)}
            className="bg-[#00F0FF]/20 hover:bg-[#00F0FF]/30 border border-[#00F0FF]/50 text-[#00F0FF] px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            Send
          </button>
        </div>
      </div>

      {/* Gift Simulation Buttons */}
      <div className="mb-5">
        <label className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-2 block">
          Gift Tiers Simulation
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSendGift('Hoa Hồng (Rose)', 1)}
            className="bg-[#FF007F]/10 hover:bg-[#FF007F]/20 border border-[#FF007F]/30 p-2.5 rounded-lg text-left transition-all"
          >
            <div className="text-xs font-bold text-[#FF007F]">Tier 1 (1 Coin)</div>
            <div className="text-[11px] text-white/70">🌹 Hoa Hồng • Floating Hearts</div>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSendGift('Kính Râm (Sunglasses)', 20)}
            className="bg-[#8A2BE2]/10 hover:bg-[#8A2BE2]/20 border border-[#8A2BE2]/30 p-2.5 rounded-lg text-left transition-all"
          >
            <div className="text-xs font-bold text-[#8A2BE2]">Tier 2 (20 Coins)</div>
            <div className="text-[11px] text-white/70">🕶️ Kính Râm • Neon Pulse</div>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSendGift('Siêu Xe (Sports Car)', 299)}
            className="bg-[#FFBB00]/10 hover:bg-[#FFBB00]/20 border border-[#FFBB00]/30 p-2.5 rounded-lg text-left transition-all"
          >
            <div className="text-xs font-bold text-[#FFBB00]">Tier 3 (299 Coins)</div>
            <div className="text-[11px] text-white/70">🏎️ Siêu Xe • VIP Sofa Seating</div>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSendGift('Rồng Vàng (Dragon)', 1000)}
            className="bg-[#FFD700]/15 hover:bg-[#FFD700]/25 border border-[#FFD700]/50 p-2.5 rounded-lg text-left transition-all shadow-[0_0_15px_rgba(255,215,0,0.15)]"
          >
            <div className="text-xs font-bold text-[#FFD700]">Tier 4 (1000 Coins)</div>
            <div className="text-[11px] text-white/90">🐉 Rồng Vàng • Stage Takeover</div>
          </button>
        </div>
      </div>

      {/* Like Flood Simulation */}
      <div className="flex items-center justify-between pt-3 border-t border-white/10">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => handleSendLike(50)}
          className="bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-lg text-xs font-medium text-white/80 transition-colors flex items-center gap-1.5"
        >
          ❤️ Simulate +50 Likes Batch
        </button>

        {statusMessage && (
          <span className="text-xs text-white/70 font-mono truncate max-w-[260px]">
            {statusMessage}
          </span>
        )}
      </div>
    </div>
  );
}

