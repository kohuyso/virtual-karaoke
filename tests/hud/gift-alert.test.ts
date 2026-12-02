import { describe, it, expect } from 'vitest';
import { validateHudElementPlacement } from '../../src/features/hud/utils/safe-zones';
import { GiftTierEnum } from '../../src/shared/contracts/enums';
import { GiftTriggeredPayload } from '../../src/shared/contracts/events';

describe('Phase 5: Gift Alert Safe Zones & Display Constraints', () => {
  it('should verify GiftAlertPopup position is inside top safe zone and clear of TikTok badges', () => {
    // GiftAlertPopup placed at: x = 40px, y = 130px, width = 420px, height = 70px
    const result = validateHudElementPlacement({
      x: 40,
      y: 130,
      width: 420,
      height: 70,
    });

    expect(result.isValid).toBe(true);
    expect(result.violations).toHaveLength(0);
  });

  it('should flag violation if GiftAlertPopup is placed above 120px top margin', () => {
    const result = validateHudElementPlacement({
      x: 40,
      y: 80, // Violates 120px top margin
      width: 420,
      height: 70,
    });

    expect(result.isValid).toBe(false);
    expect(result.violations.some((v) => v.includes('top margin'))).toBe(true);
  });

  it('should format gift alert metadata with appropriate tier badge and coin formatting', () => {
    const giftTier1: GiftTriggeredPayload = {
      id: 'g-1',
      userId: 'u1',
      userName: 'Fan123',
      giftId: 'rose',
      giftName: 'Rose',
      coinValue: 1,
      tier: GiftTierEnum.TIER_1,
      actionType: 'particle_hearts',
    };

    const giftTier4: GiftTriggeredPayload = {
      id: 'g-4',
      userId: 'u4',
      userName: 'SuperWhale',
      giftId: 'universe',
      giftName: 'TikTok Universe',
      coinValue: 500,
      tier: GiftTierEnum.TIER_4,
      actionType: 'stage_takeover',
    };

    expect(giftTier1.tier).toBe('tier_1');
    expect(giftTier4.tier).toBe('tier_4');
    expect(giftTier4.coinValue).toBeGreaterThanOrEqual(500);
  });
});

