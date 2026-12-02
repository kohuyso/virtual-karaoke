import { GiftTierEnum, GiftTier } from '../../shared/contracts/enums';
import { GiftTriggeredPayload, VipGuest } from '../../shared/contracts/events';

export interface EvaluateGiftResult {
  tier: GiftTier;
  actionType: string;
}

export class GiftService {
  private vipGifters: Map<string, { userName: string; avatarUrl?: string; totalCoins: number }> =
    new Map();

  /**
   * Maps coin value to GiftTier and corresponding 3D reaction actionType.
   */
  public evaluateTier(coins: number): EvaluateGiftResult {
    if (coins >= 500) {
      return { tier: GiftTierEnum.TIER_4, actionType: 'stage_takeover' };
    }
    if (coins >= 100) {
      return { tier: GiftTierEnum.TIER_3, actionType: 'vip_sofas' };
    }
    if (coins >= 10) {
      return { tier: GiftTierEnum.TIER_2, actionType: 'neon_pulse' };
    }
    return { tier: GiftTierEnum.TIER_1, actionType: 'particle_hearts' };
  }

  /**
   * Registers a gift event, updates VIP leaderboards, and returns the broadcast payload.
   */
  public processGift(params: {
    userId: string;
    userName: string;
    userAvatar?: string | undefined;
    giftId?: string | undefined;
    giftName: string;
    coins: number;
  }): {
    giftPayload: GiftTriggeredPayload;
    vipList: VipGuest[];
  } {
    const { tier, actionType } = this.evaluateTier(params.coins);

    // Update VIP tally
    const current = this.vipGifters.get(params.userId) ?? {
      userName: params.userName,
      totalCoins: 0,
    };
    current.totalCoins += params.coins;
    if (params.userAvatar) current.avatarUrl = params.userAvatar;
    this.vipGifters.set(params.userId, current);

    const giftPayload: GiftTriggeredPayload = {
      id: `gift-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId: params.userId,
      userName: params.userName,
      giftId: params.giftId ?? `gift_${params.giftName}`,
      giftName: params.giftName,
      coinValue: params.coins,
      tier,
      actionType,
    };

    if (params.userAvatar) {
      giftPayload.userAvatar = params.userAvatar;
    }

    return {
      giftPayload,
      vipList: this.getVipList(),
    };
  }

  /**
   * Returns top 4 VIP gifters formatted for the stage VIP sofas.
   */
  public getVipList(): VipGuest[] {
    const sorted = Array.from(this.vipGifters.entries())
      .sort((a, b) => b[1].totalCoins - a[1].totalCoins)
      .slice(0, 4);

    return sorted.map(([userId, data], index) => {
      const guest: VipGuest = {
        slot: (index + 1) as 1 | 2 | 3 | 4,
        userId,
        userName: data.userName,
        totalCoins: data.totalCoins,
      };
      if (data.avatarUrl) {
        guest.avatarUrl = data.avatarUrl;
      }
      return guest;
    });
  }
}

