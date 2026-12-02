import { describe, it, expect } from 'vitest';
import {
  GiftTierEnum,
  isSongStartPayload,
  isGiftTriggeredPayload,
  isVipUpdatePayload,
  isSimulateEventPayload,
  isCameraCommandPayload,
  isAdminSkipSongPayload,
  isAdminRemoveQueuePayload,
  isAdminBumpPriorityPayload,
  queueStatePayloadSchema,
} from '../../src/shared/contracts';

describe('Realtime Event Contracts', () => {
  describe('SongStartPayload & isSongStartPayload', () => {
    it('validates a valid song start broadcast payload', () => {
      const payload = {
        songId: 's-001',
        title: 'Bên Trên Tầng Lầu',
        artist: 'Tăng Duy Tân',
        beatUrl: 'https://cdn.example.com/beat.mp3',
        lrcUrl: 'https://cdn.example.com/lyrics.lrc',
        duration: 180,
        requesterName: 'TikToker99',
        requesterAvatar: 'https://cdn.example.com/avatar.jpg',
      };

      expect(isSongStartPayload(payload)).toBe(true);
    });

    it('rejects payload with missing required fields', () => {
      expect(isSongStartPayload({ songId: 's-001' })).toBe(false);
    });
  });

  describe('GiftTriggeredPayload & isGiftTriggeredPayload', () => {
    it('validates gift triggered payload with valid tier', () => {
      const payload = {
        id: 'gift-001',
        userId: 'u-123',
        userName: 'GifterPro',
        giftId: 'rose',
        giftName: 'Hoa Hồng',
        coinValue: 1,
        tier: GiftTierEnum.TIER_1,
        actionType: 'confetti',
      };

      expect(isGiftTriggeredPayload(payload)).toBe(true);
    });

    it('rejects invalid tier enum', () => {
      const payload = {
        id: 'gift-001',
        userId: 'u-123',
        userName: 'GifterPro',
        giftId: 'rose',
        giftName: 'Hoa Hồng',
        coinValue: 1,
        tier: 'INVALID_TIER',
        actionType: 'confetti',
      };

      expect(isGiftTriggeredPayload(payload)).toBe(false);
    });
  });

  describe('VipUpdatePayload & isVipUpdatePayload', () => {
    it('validates maximum 4 VIP sofa seats', () => {
      const validVips = [
        { slot: 1, userId: 'u1', userName: 'Top1', totalCoins: 1000 },
        { slot: 2, userId: 'u2', userName: 'Top2', totalCoins: 800 },
      ];
      expect(isVipUpdatePayload(validVips)).toBe(true);
    });

    it('rejects more than 4 VIP seats', () => {
      const excessiveVips = [
        { slot: 1, userId: 'u1', userName: 'A', totalCoins: 100 },
        { slot: 2, userId: 'u2', userName: 'B', totalCoins: 90 },
        { slot: 3, userId: 'u3', userName: 'C', totalCoins: 80 },
        { slot: 4, userId: 'u4', userName: 'D', totalCoins: 70 },
        { slot: 5, userId: 'u5', userName: 'E', totalCoins: 60 },
      ];
      expect(isVipUpdatePayload(excessiveVips)).toBe(false);
    });
  });

  describe('SimulateEventPayload & isSimulateEventPayload', () => {
    it('validates comment simulation event', () => {
      const event = {
        type: 'comment',
        userId: 'u-test',
        userName: 'Tester',
        text: '!hat Nàng Thơ',
      };
      expect(isSimulateEventPayload(event)).toBe(true);
    });

    it('validates gift simulation event', () => {
      const event = {
        type: 'gift',
        userId: 'u-test',
        userName: 'Tester',
        giftName: 'Vương miện',
        coins: 1999,
      };
      expect(isSimulateEventPayload(event)).toBe(true);
    });

    it('validates like simulation event', () => {
      const event = {
        type: 'like',
        userId: 'u-test',
        count: 15,
      };
      expect(isSimulateEventPayload(event)).toBe(true);
    });
  });

  describe('CameraCommandPayload & Admin Controls', () => {
    it('validates camera commands (ORBIT, ZOOM, RESET, STAGE_TAKEOVER)', () => {
      expect(isCameraCommandPayload({ type: 'ORBIT', duration: 10 })).toBe(true);
      expect(isCameraCommandPayload({ type: 'STAGE_TAKEOVER' })).toBe(true);
      expect(isCameraCommandPayload({ type: 'INVALID_COMMAND' })).toBe(false);
    });

    it('validates admin skip, remove, and bump priority payloads', () => {
      expect(isAdminSkipSongPayload({ reason: 'Offensive lyrics' })).toBe(true);
      expect(isAdminSkipSongPayload({})).toBe(true);

      expect(isAdminRemoveQueuePayload({ queueItemId: 'q-123' })).toBe(true);
      expect(isAdminRemoveQueuePayload({ queueItemId: '' })).toBe(false);

      expect(isAdminBumpPriorityPayload({ queueItemId: 'q-456' })).toBe(true);
      expect(isAdminBumpPriorityPayload({})).toBe(false);
    });
  });

  describe('QueueStatePayload', () => {
    it('validates queue state payload', () => {
      const state = {
        queue: [],
        totalPending: 0,
      };
      expect(queueStatePayloadSchema.safeParse(state).success).toBe(true);
    });
  });
});

