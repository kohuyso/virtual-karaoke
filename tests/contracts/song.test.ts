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
  const validSong = {
    id: 's-123',
    title: 'Nàng Thơ',
    artist: 'Hoàng Dũng',
    beatUrl: 'https://example.com/beat.mp3',
    lrcUrl: 'https://example.com/lyrics.lrc',
    duration: 240,
    genre: 'ballad',
    playCount: 15,
  };

  const validQueueItem = {
    id: 'q-456',
    songId: 's-123',
    userId: 'u-789',
    userName: 'TopFan01',
    userAvatar: 'https://example.com/avatar.jpg',
    priority: 5,
    giftCoins: 200,
    status: QueueStatusEnum.PENDING,
  };

  describe('songSchema & isSongItem', () => {
    it('validates a correct SongItem', () => {
      const parsed = songSchema.parse(validSong);
      expect(parsed.title).toBe('Nàng Thơ');
      expect(parsed.duration).toBe(240);
      expect(isSongItem(validSong)).toBe(true);
    });

    it('trims whitespace on title and artist', () => {
      const parsed = createSongSchema.parse({
        ...validSong,
        title: '   Cắt Đôi Nỗi Sầu   ',
        artist: '  Tăng Duy Tân  ',
      });
      expect(parsed.title).toBe('Cắt Đôi Nỗi Sầu');
      expect(parsed.artist).toBe('Tăng Duy Tân');
    });

    it('rejects invalid beatUrl or lrcUrl', () => {
      expect(isSongItem({ ...validSong, beatUrl: 'not-a-url' })).toBe(false);
      expect(isSongItem({ ...validSong, lrcUrl: '' })).toBe(false);
    });

    it('rejects zero or negative duration', () => {
      expect(isSongItem({ ...validSong, duration: 0 })).toBe(false);
      expect(isSongItem({ ...validSong, duration: -10 })).toBe(false);
    });
  });

  describe('queueItemSchema & isQueueItem', () => {
    it('validates a correct QueueItem', () => {
      const parsed = queueItemSchema.parse(validQueueItem);
      expect(parsed.priority).toBe(5);
      expect(parsed.giftCoins).toBe(200);
      expect(isQueueItem(validQueueItem)).toBe(true);
    });

    it('applies default status and priority', () => {
      const parsed = queueItemSchema.parse({
        id: 'q-789',
        songId: 's-123',
        userId: 'u-999',
        userName: 'ViewerA',
      });
      expect(parsed.priority).toBe(0);
      expect(parsed.giftCoins).toBe(0);
      expect(parsed.status).toBe(QueueStatusEnum.PENDING);
    });

    it('rejects out-of-range priority (< 0 or > 10)', () => {
      expect(isQueueItem({ ...validQueueItem, priority: -1 })).toBe(false);
      expect(isQueueItem({ ...validQueueItem, priority: 11 })).toBe(false);
    });

    it('rejects negative giftCoins', () => {
      expect(isQueueItem({ ...validQueueItem, giftCoins: -50 })).toBe(false);
    });
  });
});

