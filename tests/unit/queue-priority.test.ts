import { describe, it, expect, beforeEach } from 'vitest';
import { QueueService } from '../../src/server/services/QueueService';
import { QueueStatusEnum } from '../../src/shared/contracts/enums';

describe('QueueService Priority & Management', () => {
  let queueService: QueueService;

  beforeEach(() => {
    queueService = new QueueService({
      maxQueueCap: 5,
      maxUserPendingSongs: 1,
    });
  });

  describe('calculatePriority', () => {
    it('should assign priority 1 for Tier 4 gifts (500+ coins)', () => {
      expect(queueService.calculatePriority(500)).toBe(1);
      expect(queueService.calculatePriority(1000)).toBe(1);
    });

    it('should assign priority 2 for Tier 3 gifts (100 - 499 coins)', () => {
      expect(queueService.calculatePriority(100)).toBe(2);
      expect(queueService.calculatePriority(499)).toBe(2);
    });

    it('should assign priority 5 for Tier 2 gifts (10 - 99 coins)', () => {
      expect(queueService.calculatePriority(10)).toBe(5);
      expect(queueService.calculatePriority(99)).toBe(5);
    });

    it('should assign priority 10 for free or low coin requests (<10 coins)', () => {
      expect(queueService.calculatePriority(0)).toBe(10);
      expect(queueService.calculatePriority(5)).toBe(10);
    });
  });

  describe('enqueue and priority ordering', () => {
    it('should prioritize higher tier gifts ahead of free songs regardless of insertion order', async () => {
      // Free song enqueued first
      await queueService.enqueue({
        songId: 'song-noi-nay-co-anh',
        userId: 'user_free',
        userName: 'Free User',
        giftCoins: 0,
      });

      // Tier 2 song enqueued second
      await queueService.enqueue({
        songId: 'song-cat-doi-noi-sau',
        userId: 'user_tier2',
        userName: 'Tier 2 User',
        giftCoins: 50,
      });

      // Tier 4 song enqueued third
      await queueService.enqueue({
        songId: 'song-lac-troi',
        userId: 'user_tier4',
        userName: 'Whale User',
        giftCoins: 600,
      });

      const state = queueService.getQueueState();
      expect(state.totalPending).toBe(3);

      // Verify order: Tier 4 (priority 1) -> Tier 2 (priority 5) -> Free (priority 10)
      expect(state.queue[0]?.userId).toBe('user_tier4');
      expect(state.queue[1]?.userId).toBe('user_tier2');
      expect(state.queue[2]?.userId).toBe('user_free');
    });

    it('should maintain FIFO order between requests with equal priority', async () => {
      await queueService.enqueue({
        songId: 'song-noi-nay-co-anh',
        userId: 'user_free_1',
        userName: 'User 1',
        giftCoins: 0,
      });

      await queueService.enqueue({
        songId: 'song-lac-troi',
        userId: 'user_free_2',
        userName: 'User 2',
        giftCoins: 0,
      });

      const state = queueService.getQueueState();
      expect(state.queue[0]?.userId).toBe('user_free_1');
      expect(state.queue[1]?.userId).toBe('user_free_2');
    });
  });

  describe('capacity & concurrency guards', () => {
    it('should block user from enqueuing more than 1 pending song', async () => {
      await queueService.enqueue({
        songId: 'song-noi-nay-co-anh',
        userId: 'same_user',
        userName: 'Spam User',
      });

      await expect(
        queueService.enqueue({
          songId: 'song-cat-doi-noi-sau',
          userId: 'same_user',
          userName: 'Spam User',
        })
      ).rejects.toThrow(/already has a pending song/);
    });

    it('should reject free requests when queue reaches maxQueueCap', async () => {
      // Cap is 5 in this test
      for (let i = 1; i <= 5; i++) {
        await queueService.enqueue({
          songId: 'song-noi-nay-co-anh',
          userId: `user_${i}`,
          userName: `User ${i}`,
          giftCoins: 0,
        });
      }

      // 6th free request rejected
      await expect(
        queueService.enqueue({
          songId: 'song-lac-troi',
          userId: 'user_6',
          userName: 'User 6',
          giftCoins: 0,
        })
      ).rejects.toThrow(/Queue is full/);
    });

    it('should reject unknown songId', async () => {
      await expect(
        queueService.enqueue({
          songId: 'unknown-song-id',
          userId: 'user_1',
          userName: 'User 1',
        })
      ).rejects.toThrow(/Song not found/);
    });
  });

  describe('playback progression: nextSong, skipCurrent, and removeQueueItem', () => {
    it('should pop next song and set status to PLAYING', async () => {
      await queueService.enqueue({
        songId: 'song-noi-nay-co-anh',
        userId: 'user_1',
        userName: 'User 1',
      });

      const next = await queueService.nextSong();
      expect(next).not.toBeNull();
      expect(next?.status).toBe(QueueStatusEnum.PLAYING);
      expect(queueService.getCurrentPlaying()?.id).toBe(next?.id);
      expect(queueService.getQueueState().totalPending).toBe(0);
    });

    it('should skip current song and advance to next', async () => {
      await queueService.enqueue({
        songId: 'song-noi-nay-co-anh',
        userId: 'user_1',
        userName: 'User 1',
      });
      await queueService.enqueue({
        songId: 'song-cat-doi-noi-sau',
        userId: 'user_2',
        userName: 'User 2',
      });

      // Start first song
      await queueService.nextSong();
      expect(queueService.getCurrentPlaying()?.userId).toBe('user_1');

      // Skip current
      const skipped = await queueService.skipCurrent();
      expect(skipped?.status).toBe(QueueStatusEnum.SKIPPED);
      expect(skipped?.userId).toBe('user_1');

      // Now user 2 is playing
      expect(queueService.getCurrentPlaying()?.userId).toBe('user_2');
    });

    it('should start next song if skipCurrent is called when nothing is playing', async () => {
      await queueService.enqueue({
        songId: 'song-noi-nay-co-anh',
        userId: 'user_1',
        userName: 'User 1',
      });

      expect(queueService.getCurrentPlaying()).toBeNull();
      const started = await queueService.skipCurrent();
      expect(started?.userId).toBe('user_1');
      expect(queueService.getCurrentPlaying()?.userId).toBe('user_1');
    });

    it('should remove specific item by id', async () => {
      const item = await queueService.enqueue({
        songId: 'song-noi-nay-co-anh',
        userId: 'user_1',
        userName: 'User 1',
      });

      expect(queueService.getQueueState().totalPending).toBe(1);
      const removed = await queueService.removeQueueItem(item.id);
      expect(removed).toBe(true);
      expect(queueService.getQueueState().totalPending).toBe(0);
    });
  });
});

