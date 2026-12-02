import { create } from 'zustand';
import { GiftTriggeredPayload, VipGuest } from '@shared/contracts/events';
import { GiftTierEnum } from '@shared/contracts/enums';

export interface GiftStoreState {
  vipGuests: VipGuest[];
  activeAlert: GiftTriggeredPayload | null;
  alertQueue: GiftTriggeredPayload[];
  neonPulseIntensity: number;
  isTakeoverActive: boolean;
  takeoverGifter: { userName: string; avatarUrl?: string | undefined } | null;

  // Actions
  triggerGift: (payload: GiftTriggeredPayload) => void;
  updateVipList: (guests: VipGuest[ ]) => void;
  dismissAlert: () => void;
  decayNeonPulse: (delta: number) => void;
  setTakeoverActive: (active: boolean, gifter?: { userName: string; avatarUrl?: string | undefined } | undefined) => void;
}

export const useGiftStore = create<GiftStoreState>((set, get) => ({
  vipGuests: [],
  activeAlert: null,
  alertQueue: [],
  neonPulseIntensity: 0,
  isTakeoverActive: false,
  takeoverGifter: null,

  triggerGift: (payload) => {
    const currentAlert = get().activeAlert;

    // React to specific tiers
    if (payload.tier === GiftTierEnum.TIER_2) {
      set({ neonPulseIntensity: 1.0 });
    } else if (payload.tier === GiftTierEnum.TIER_4) {
      set({
        neonPulseIntensity: 1.0,
        isTakeoverActive: true,
        takeoverGifter: {
          userName: payload.userName,
          avatarUrl: payload.userAvatar,
        },
      });
    }

    if (!currentAlert) {
      set({ activeAlert: payload });
    } else {
      set((state) => ({
        alertQueue: [...state.alertQueue, payload],
      }));
    }
  },

  updateVipList: (guests) => {
    set({ vipGuests: guests });
  },

  dismissAlert: () => {
    const queue = get().alertQueue;
    if (queue.length > 0) {
      const [nextAlert, ...remaining] = queue;
      set({
        activeAlert: nextAlert ?? null,
        alertQueue: remaining,
      });
    } else {
      set({ activeAlert: null });
    }
  },

  decayNeonPulse: (delta) => {
    const current = get().neonPulseIntensity;
    if (current > 0) {
      // Exponential decay over ~2 seconds
      set({ neonPulseIntensity: Math.max(0, current - delta * 0.8) });
    }
  },

  setTakeoverActive: (active, gifter) => {
    set({
      isTakeoverActive: active,
      takeoverGifter: active && gifter ? gifter : null,
    });
  },
}));