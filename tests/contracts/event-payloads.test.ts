import { describe, it, expect } from 'vitest';
import {
  queueStatePayloadSchema,
  songStartPayloadSchema,
  giftTriggeredPayloadSchema,
  vipUpdatePayloadSchema,
  simulateEventPayloadSchema,
  isSongStartPayload,
  isGiftTriggeredPayload,
  isVipUpdatePayload,
} from '../../src/shared/contracts/events';
import { GiftTierEnum, QueueStatusEnum } from '../../src/shared/contracts/enums';

describe('Realtime Socket.IO Event Contracts', () => {
  describe('queueStatePayloadSchema', () => {
    it('should validate active queue state broadcast', () => {
      const payload = {
        queue: [
          {
            id: 'q1',
            songId: 's1',
            userId: 'u1',
            userName: 'User 1',
            priority: 5,
            giftCoins: 50,
            status: QueueStatusEnum.PENDING,
            createdAt: new Date().toISOString(),
          },
        ],
        totalPending: 1,
      };

      const result = queueStatePayloadSchema.safeParse(payload);
      expect(result.success).toBe(true);
    });

    it('should allow empty queue state', () => {
      const payload = {
        queue: [],
        totalPending: 0,
      };

      const result = queueStatePayloadSchema.safeParse(payload);
      expect(result.success).toBe(true);
    });
  });

  describe('songStartPayloadSchema', () => {
    it('should validate song:start event payload', () => {
      const payload = {
        songId: 'song-uuid-123',
        title: 'Cắt Đôi Nỗi Sầu',
        artist: 'Tăng Duy Tân',
        beatUrl: 'https://cdn.karaoke.local/beats/cat-doi-noi-sau.mp3',
        lrcUrl: 'https://cdn.karaoke.local/lyrics/cat-doi-noi-sau.lrc',
        duration: 195,
        requesterName: 'Bé Bắp',
        requesterAvatar: 'https://cdn.tiktok.com/avatar1.png',
        startedAt: Date.now(),
      };

      const result = songStartPayloadSchema.safeParse(payload);
      expect(result.success).toBe(true);
      expect(isSongStartPayload(payload)).toBe(true);
    });

    it('should reject song:start payload missing beatUrl or title', () => {
      const invalidPayload = {
        songId: 'song-uuid-123',
        title: '',
        artist: 'Artist',
        duration: 195,
        requesterName: 'Bé Bắp',
      };

      expect(songStartPayloadSchema.safeParse(invalidPayload).success).toBe(false);
      expect(isSongStartPayload(invalidPayload)).toBe(false);
    });
  });

  describe('giftTriggeredPayloadSchema', () => {
    it('should validate Tier 1 gift payload (Rose / Hearts)', () => {
      const payload = {
        id: 'gift-tx-1',
        userId: 'tiktok_fan_01',
        userName: 'FanHoaHong',
        userAvatar: 'https://cdn.tiktok.com/avatar.jpg',
        giftId: 'rose_01',
        giftName: 'Hoa Hồng',
        coinValue: 1,
        tier: GiftTierEnum.TIER_1,
        actionType: 'particle_hearts',
      };

      const result = giftTriggeredPayloadSchema.safeParse(payload);
      expect(result.success).toBe(true);
      expect(isGiftTriggeredPayload(payload)).toBe(true);
    });

    it('should validate Tier 4 gift payload (Dragon / Lion - Stage Takeover)', () => {
      const payload = {
        id: 'gift-tx-4',
        userId: 'tiktok_whale_99',
        userName: 'Chủ Tịch',
        userAvatar: 'https://cdn.tiktok.com/vip.jpg',
        giftId: 'dragon_gold',
        giftName: 'Rồng Vàng',
        coinValue: 1000,
        tier: GiftTierEnum.TIER_4,
        actionType: 'stage_takeover',
      };

      const result = giftTriggeredPayloadSchema.safeParse(payload);
      expect(result.success).toBe(true);
    });

    it('should reject invalid tier or non-positive coin value', () => {
      const invalidPayload = {
        id: 'gift-tx-err',
        userId: 'u',
        userName: 'u',
        giftId: 'g',
        giftName: 'g',
        coinValue: 0,
        tier: 'TIER_99',
        actionType: 'none',
      };

      expect(giftTriggeredPayloadSchema.safeParse(invalidPayload).success).toBe(false);
    });
  });

  describe('vipUpdatePayloadSchema', () => {
    it('should validate VIP Sofas list (1 to 4 guests)', () => {
      const vipList = [
        {
          slot: 1,
          userId: 'vip_1',
          userName: 'Top 1 Đại Gia',
          avatarUrl: 'https://cdn.tiktok.com/vip1.jpg',
          totalCoins: 5000,
        },
        {
          slot: 2,
          userId: 'vip_2',
          userName: 'Top 2 Dân Chơi',
          totalCoins: 2500,
        },
      ];

      const result = vipUpdatePayloadSchema.safeParse(vipList);
      expect(result.success).toBe(true);
      expect(isVipUpdatePayload(vipList)).toBe(true);
    });

    it('should reject invalid slot number outside 1-4', () => {
      const invalidVip = [
        {
          slot: 5, // Only 4 sofas exist on stage
          userId: 'vip_5',
          userName: 'Extra',
          totalCoins: 100,
        },
      ];

      expect(vipUpdatePayloadSchema.safeParse(invalidVip).success).toBe(false);
    });
  });

  describe('simulateEventPayloadSchema', () => {
    it('should validate comment simulation event', () => {
      const commentEvent = {
        type: 'comment',
        userId: 'sim_user_1',
        userName: 'SimUser',
        text: '!hat Cơn Mưa Ngang Qua',
      };

      const result = simulateEventPayloadSchema.safeParse(commentEvent);
      expect(result.success).toBe(true);
    });

    it('should validate gift simulation event', () => {
      const giftEvent = {
        type: 'gift',
        userId: 'sim_user_2',
        userName: 'SimGifter',
        giftName: 'Nước Hoa',
        coins: 20,
      };

      const result = simulateEventPayloadSchema.safeParse(giftEvent);
      expect(result.success).toBe(true);
    });

    it('should validate like simulation event', () => {
      const likeEvent = {
        type: 'like',
        userId: 'sim_user_3',
        count: 50,
      };

      const result = simulateEventPayloadSchema.safeParse(likeEvent);
      expect(result.success).toBe(true);
    });

    it('should reject unknown simulation event type', () => {
      const unknownEvent = {
        type: 'unknown_action',
      };

      expect(simulateEventPayloadSchema.safeParse(unknownEvent).success).toBe(false);
    });
  });
});

