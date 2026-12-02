import { describe, it, expect, beforeEach } from 'vitest';
import { GiftService } from '../../src/server/services/GiftService';
import { GiftTierEnum } from '../../src/shared/contracts/enums';

describe('GiftService', () => {
  let giftService: GiftService;

  beforeEach(() => {
    giftService = new GiftService();
  });

  describe('evaluateTier', () => {
    it('should map coin values to appropriate GiftTier and 3D actionType', () => {
      // Tier 1 (1 - 9 coins)
      const t1 = giftService.evaluateTier(5);
      expect(t1.tier).toBe(GiftTierEnum.TIER_1);
      expect(t1.actionType).toBe('particle_hearts');

      // Tier 2 (10 - 99 coins)
      const t2 = giftService.evaluateTier(50);
      expect(t2.tier).toBe(GiftTierEnum.TIER_2);
      expect(t2.actionType).toBe('neon_pulse');

      // Tier 3 (100 - 499 coins)
      const t3 = giftService.evaluateTier(200);
      expect(t3.tier).toBe(GiftTierEnum.TIER_3);
      expect(t3.actionType).toBe('vip_sofas');

      // Tier 4 (500+ coins)
      const t4 = giftService.evaluateTier(1000);
      expect(t4.tier).toBe(GiftTierEnum.TIER_4);
      expect(t4.actionType).toBe('stage_takeover');
    });
  });

  describe('processGift & getVipList', () => {
    it('should generate valid giftPayload and update VIP ranking', () => {
      const res = giftService.processGift({
        userId: 'u1',
        userName: 'Gifter 1',
        giftName: 'Rose',
        coins: 10,
      });

      expect(res.giftPayload.userId).toBe('u1');
      expect(res.giftPayload.tier).toBe(GiftTierEnum.TIER_2);
      expect(res.vipList.length).toBe(1);
      expect(res.vipList[0]?.slot).toBe(1);
      expect(res.vipList[0]?.totalCoins).toBe(10);
    });

    it('should accumulate coins for repeat gifters and sort top 4 VIP seats descending', () => {
      giftService.processGift({ userId: 'u1', userName: 'User 1', giftName: 'Rose', coins: 50 });
      giftService.processGift({ userId: 'u2', userName: 'User 2', giftName: 'Cap', coins: 150 });
      giftService.processGift({ userId: 'u3', userName: 'User 3', giftName: 'Dragon', coins: 600 });
      giftService.processGift({ userId: 'u4', userName: 'User 4', giftName: 'Heart', coins: 20 });
      giftService.processGift({ userId: 'u5', userName: 'User 5', giftName: 'Flower', coins: 10 });

      // u1 gifts again to surpass u2
      const res = giftService.processGift({
        userId: 'u1',
        userName: 'User 1',
        giftName: 'Car',
        coins: 200,
      });

      // Total coins:
      // u3: 600
      // u1: 250 (50 + 200)
      // u2: 150
      // u4: 20
      // u5: 10 (excluded, only top 4)
      const top4 = res.vipList;
      expect(top4.length).toBe(4);

      expect(top4[0]?.userId).toBe('u3');
      expect(top4[0]?.slot).toBe(1);
      expect(top4[0]?.totalCoins).toBe(600);

      expect(top4[1]?.userId).toBe('u1');
      expect(top4[1]?.slot).toBe(2);
      expect(top4[1]?.totalCoins).toBe(250);

      expect(top4[2]?.userId).toBe('u2');
      expect(top4[2]?.slot).toBe(3);
      expect(top4[2]?.totalCoins).toBe(150);

      expect(top4[3]?.userId).toBe('u4');
      expect(top4[3]?.slot).toBe(4);
      expect(top4[3]?.totalCoins).toBe(20);
    });
  });
});

