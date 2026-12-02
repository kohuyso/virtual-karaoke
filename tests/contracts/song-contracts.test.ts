import { describe, it, expect } from 'vitest';
import {
  songSchema,
  createSongSchema,
  queueItemSchema,
  isSongItem,
  isQueueItem,
} from '../../src/shared/contracts/song';
import { QueueStatusEnum } from '../../src/shared/contracts/enums';

describe('Song and Queue Contracts', () => {
  describe('songSchema', () => {
    it('should validate a valid song object', () => {
      const validSong = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        title: 'Nơi Này Có Anh',
        artist: 'Sơn Tùng M-TP',
        beatUrl: 'https://cdn.karaoke.local/beats/noi-nay-co-anh.mp3',
        lrcUrl: 'https://cdn.karaoke.local/lyrics/noi-nay-co-anh.lrc',
        duration: 260,
        genre: 'vpop',
        playCount: 15,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const result = songSchema.safeParse(validSong);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe('Nơi Này Có Anh');
        expect(result.data.duration).toBe(260);
      }
    });

    it('should reject song with empty title or invalid urls', () => {
      const invalidSong = {
        id: 'invalid-id',
        title: '',
        artist: 'Artist Name',
        beatUrl: 'not-a-url',
        lrcUrl: 'not-a-url',
        duration: -10, // negative duration disallowed
      };

      const result = songSchema.safeParse(invalidSong);
      expect(result.success).toBe(false);
    });

    it('should pass type guard isSongItem correctly', () => {
      const validSong = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        title: 'Lạc Trôi',
        artist: 'Sơn Tùng M-TP',
        beatUrl: 'https://cdn.karaoke.local/beats/lac-troi.mp3',
        lrcUrl: 'https://cdn.karaoke.local/lyrics/lac-troi.lrc',
        duration: 245,
      };

      expect(isSongItem(validSong)).toBe(true);
      expect(isSongItem({ invalid: 'object' })).toBe(false);
      expect(isSongItem(null)).toBe(false);
    });
  });

  describe('createSongSchema', () => {
    it('should validate input for creating a new song with defaults', () => {
      const newSong = {
        title: 'Chạy Ngay Đi',
        artist: 'Sơn Tùng M-TP',
        beatUrl: 'https://cdn.karaoke.local/beats/cnd.mp3',
        lrcUrl: 'https://cdn.karaoke.local/lyrics/cnd.lrc',
        duration: 250,
      };

      const result = createSongSchema.safeParse(newSong);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.genre).toBe('pop');
      }
    });
  });

  describe('queueItemSchema', () => {
    it('should validate a normal FIFO queue item', () => {
      const queueItem = {
        id: 'queue-uuid-1',
        songId: '123e4567-e89b-12d3-a456-426614174000',
        userId: 'tiktok_user_99',
        userName: 'FanCungMTP',
        userAvatar: 'https://p16-sign-va.tiktokcdn.com/avatar.jpg',
        priority: 0,
        giftCoins: 0,
        status: QueueStatusEnum.PENDING,
        createdAt: new Date().toISOString(),
      };

      const result = queueItemSchema.safeParse(queueItem);
      expect(result.success).toBe(true);
      expect(isQueueItem(queueItem)).toBe(true);
    });

    it('should validate a gift-boosted priority item', () => {
      const boostedItem = {
        id: 'queue-uuid-2',
        songId: '123e4567-e89b-12d3-a456-426614174000',
        userId: 'tiktok_vip_01',
        userName: 'DaiGiaPhoNui',
        priority: 10,
        giftCoins: 1000,
        status: QueueStatusEnum.PLAYING,
        createdAt: new Date().toISOString(),
      };

      const result = queueItemSchema.safeParse(boostedItem);
      expect(result.success).toBe(true);
    });

    it('should reject invalid queue status or negative coins', () => {
      const invalidItem = {
        id: 'queue-uuid-3',
        songId: 'song-id',
        userId: 'user',
        userName: 'User',
        priority: 1,
        giftCoins: -50,
        status: 'UNKNOWN_STATUS',
      };

      const result = queueItemSchema.safeParse(invalidItem);
      expect(result.success).toBe(false);
      expect(isQueueItem(invalidItem)).toBe(false);
    });
  });
});

