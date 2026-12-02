'use client';

import React, { useEffect } from 'react';
import { Gift, Crown, Sparkles, Heart } from 'lucide-react';
import { useGiftStore } from '../../stage/store/useGiftStore';
import { GiftTierEnum } from '@shared/contracts/enums';

export const GiftAlertPopup: React.FC = () => {
  const activeAlert = useGiftStore((s) => s.activeAlert);
  const dismissAlert = useGiftStore((s) => s.dismissAlert);

  useEffect(() => {
    if (!activeAlert) return;

    // Auto dismiss after 3.5 seconds
    const timer = setTimeout(() => {
      dismissAlert();
    }, 3500);

    return () => clearTimeout(timer);
  }, [activeAlert, dismissAlert]);

  if (!activeAlert) return null;

  const isTier4 = activeAlert.tier === GiftTierEnum.TIER_4;
  const isTier3 = activeAlert.tier === GiftTierEnum.TIER_3;
  const isTier2 = activeAlert.tier === GiftTierEnum.TIER_2;

  const borderColor = isTier4
    ? 'border-[#FFD700]'
    : isTier3
    ? 'border-[#BD00FF]'
    : isTier2
    ? 'border-[#00F0FF]'
    : 'border-[#FF007F]';

  const badgeBg = isTier4
    ? 'bg-[#FFD700]/20 text-[#FFD700]'
    : isTier3
    ? 'bg-[#BD00FF]/20 text-[#BD00FF]'
    : isTier2
    ? 'bg-[#00F0FF]/20 text-[#00F0FF]'
    : 'bg-[#FF007F]/20 text-[#FF007F]';

  return (
    <div
      className={`absolute z-40 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#0B0C1A]/90 backdrop-blur-md border ${borderColor} shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-top-4`}
      style={{
        top: '130px',
        left: '40px',
        minWidth: '320px',
        maxWidth: '460px',
      }}
    >
      {/* Icon / Tier Symbol */}
      <div className={`flex items-center justify-center w-11 h-11 rounded-lg ${badgeBg} shrink-0`}>
        {isTier4 ? (
          <Crown className="w-6 h-6 animate-pulse" />
        ) : isTier3 ? (
          <Sparkles className="w-6 h-6 animate-bounce" />
        ) : isTier2 ? (
          <Gift className="w-6 h-6" />
        ) : (
          <Heart className="w-6 h-6 fill-current animate-pulse" />
        )}
      </div>

      {/* Gifter & Gift Details */}
      <div className="flex flex-col min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-white truncate">{activeAlert.userName}</span>
          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded uppercase font-semibold ${badgeBg}`}>
            {isTier4 ? 'ULTRA VIP' : isTier3 ? 'VIP 3D' : isTier2 ? 'PRIORITY' : 'FAN'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-white/80">
          <span>sent</span>
          <span className="font-semibold text-white">{activeAlert.giftName}</span>
          <span className="text-yellow-400 font-mono font-bold">({activeAlert.coinValue} coins)</span>
        </div>
      </div>
    </div>
  );
};

