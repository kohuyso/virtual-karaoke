import { describe, it, expect, beforeEach } from 'vitest';
import { QueueService } from '../../src/server/services/QueueService';
import { QueueStatusEnum } from '../../src/shared/contracts/enums';

// In-memory mock song catalog for testing
const mockSongs = [
  {
    id: 'song-1',
    title: 'Nơi Này Có Anh',
    artist: 'Sơn Tùng M-TP',
    beatUrl: 'https://cdn.example.com/beats/song-1.mp3',
    lrcUrl: 'https://cdn.example.com/lyrics/song-1.lrc',
    duration: 240,
    genre: 'vpop',
    playCount: 10,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'song-2',
    title: 'Cắt Đôi Nỗi Sầu',
    artist: 'Tăng Duy Tân',
    beatUrl: 'https://cdn.example.com/beats/song-2.mp3',
    lrcUrl: 'https://cdn.example.com/lyrics/song-2.lrc',
    duration: 195,
    genre: 'dance',
    playCount: 20,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

describe('QueueService - Priority Algorithm & Lifecycle', () => {
  let queueService: QueueService;

  beforeEach(() => {
    queueService = new QueueService({
      songs: mockSongs,
      maxQueueCap: 15,
      maxUserPendingSongs: 1,
    });
  });

  describe('Priority Calculation Logic', () => {
    it('should assign priority 10 to normal free requests (0 coins)', async () => {
      const item = await queueService.enqueue({
        songId: 'song-1',
        userId: 'user_free_1',
        userName: 'FreeUser',
        giftCoins: 0,
      });

      expect(item.priority).toBe(10);
      expect(item.status).toBe(QueueStatusEnum.PENDING);
    });

    it('should assign priority 5 to Tier 2 gift requests (10 - 99 coins)', async () => {
      const item = await queueService.enqueue({
        songId: 'song-1',
        userId: 'user_t2',
        userName: 'Tier2Gifter',
        giftCoins: 50,
      });

      expect(item.priority).toBe(5);
    });

    it('should assign priority 2 to Tier 3 gift requests (100 - 499 coins)', async () => {
      const item = await queueService.enqueue({
        songId: 'song-1',
        userId: 'user_t3',
        userName: 'Tier3Gifter',
        giftCoins: 200,
      });

      expect(item.priority).toBe(2);
    });

    it('should assign priority 1 to Tier 4 VIP gift requests (>= 500 coins)', async () => {
      const item = await queueService.enqueue({
        songId: 'song-1',
        userId: 'user_t4',
        userName: 'WhaleUser',
        giftCoins: 1000,
      });

      expect(item.priority).toBe(1);
    });
  });

  describe('Queue Ordering & Priority Jump', () => {
    it('should maintain FIFO order for items with identical priority', async () => {
      await queueService.enqueue({
        songId: 'song-1',
        userId: 'u1',
        userName: 'User 1',
        giftCoins: 0,
      });
      await queueService.enqueue({
        songId: 'song-2',
        userId: 'u2',
        userName: 'User 2',
        giftCoins: 0,
      });

      const queueState = queueService.getQueueState();
      expect(queueState.queue[0].userId).toBe('u1');
      expect(queueState.queue[1].userId).toBe('u2');
    });

    it('should allow Tier 4 request to jump directly ahead of free requests', async () => {
      // 1. Two free requests enqueued first
      await queueService.enqueue({
        songId: 'song-1',
        userId: 'u_free_1',
        userName: 'User Free 1',
        giftCoins: 0,
      });
      await queueService.enqueue({
        songId: 'song-2',
        userId: 'u_free_2',
        userName: 'User Free 2',
        giftCoins: 0,
      });

      // 2. High tier gift request comes in
      const vipItem = await queueService.enqueue({
        songId: 'song-1',
        userId: 'u_vip',
        userName: 'VIP Whale',
        giftCoins: 1000,
      });

      const queueState = queueService.getQueueState();
      // Tier 4 (priority 1) should be at position 0
      expect(queueState.queue[0].id).toBe(vipItem.id);
      expect(queueState.queue[0].priority).toBe(1);
      expect(queueState.queue[1].userId).toBe('u_free_1');
      expect(queueState.queue[2].userId).toBe('u_free_2');
    });

    it('should place Tier 2 requests ahead of free requests but behind higher tiers', async () => {
      await queueService.enqueue({
        songId: 'song-1',
        userId: 'u_free',
        userName: 'Free User',
        giftCoins: 0, // priority 10
      });
      await queueService.enqueue({
        songId: 'song-2',
        userId: 'u_t3',
        userName: 'Tier 3 User',
        giftCoins: 200, // priority 2
      });
      await queueService.enqueue({
        songId: 'song-1',
        userId: 'u_t2',
        userName: 'Tier 2 User',
        giftCoins: 50, // priority 5
      });

      const queueState = queueService.getQueueState();
      expect(queueState.queue[0].userId).toBe('u_t3'); // priority 2
      expect(queueState.queue[1].userId).toBe('u_t2'); // priority 5
      expect(queueState.queue[2].userId).toBe('u_free'); // priority 10
    });
  });

  describe('Queue Constraints & Guards', () => {
    it('should reject free request when queue capacity is capped (max 15)', async () => {
      const miniQueue = new QueueService({
        songs: mockSongs,
        maxQueueCap: 2,
        maxUserPendingSongs: 5,
      });

      await miniQueue.enqueue({ songId: 'song-1', userId: 'u1', userName: 'User 1', giftCoins: 0 });
      await miniQueue.enqueue({ songId: 'song-2', userId: 'u2', userName: 'User 2', giftCoins: 0 });

      // Cap reached (2 items), 3rd free request should throw error
      await expect(
        miniQueue.enqueue({ songId: 'song-1', userId: 'u3', userName: 'User 3', giftCoins: 0 })
      ).rejects.toThrow(/queue is full/i);

      // But a Tier 2+ gift request should still be accepted
      const boosted = await miniQueue.enqueue({
        songId: 'song-1',
        userId: 'u4',
        userName: 'User 4',
        giftCoins: 50,
      });
      expect(boosted).toBeDefined();
    });

    it('should prevent a single user from holding more than 1 active pending song', async () => {
      await queueService.enqueue({
        songId: 'song-1',
        userId: 'spam_user',
        userName: 'Spam User',
        giftCoins: 0,
      });

      await expect(
        queueService.enqueue({
          songId: 'song-2',
          userId: 'spam_user',
          userName: 'Spam User',
          giftCoins: 0,
        })
      ).rejects.toThrow(/already has a pending song/i);
    });

    it('should reject unknown songId', async () => {
      await expect(
        queueService.enqueue({
          songId: 'non-existent-id',
          userId: 'user_1',
          userName: 'User',
          giftCoins: 0,
        })
      ).rejects.toThrow(/song not found/i);
    });
  });

  describe('Playback Flow & Queue Mutation', () => {
    it('should pop next song and mark it playing', async () => {
      await queueService.enqueue({
        songId: 'song-1',
        userId: 'u1',
        userName: 'User 1',
        giftCoins: 0,
      });

      const nextSong = await queueService.nextSong();
      expect(nextSong).not.toBeNull();
      expect(nextSong?.songId).toBe('song-1');
      expect(nextSong?.status).toBe(QueueStatusEnum.PLAYING);

      // Queue state should now show 0 pending
      expect(queueService.getQueueState().totalPending).toBe(0);
      expect(queueService.getCurrentPlaying()?.id).toBe(nextSong?.id);
    });

    it('should skip currently playing song and promote next in queue', async () => {
      await queueService.enqueue({
        songId: 'song-1',
        userId: 'u1',
        userName: 'User 1',
        giftCoins: 0,
      });
      await queueService.enqueue({
        songId: 'song-2',
        userId: 'u2',
        userName: 'User 2',
        giftCoins: 0,
      });

      await queueService.nextSong(); // starts song-1
      expect(queueService.getCurrentPlaying()?.songId).toBe('song-1');

      const skipped = await queueService.skipCurrent();
      expect(skipped?.status).toBe(QueueStatusEnum.SKIPPED);

      // Automatically starts song-2
      expect(queueService.getCurrentPlaying()?.songId).toBe('song-2');
    });

    it('should remove a specific item from the queue', async () => {
      const item1 = await queueService.enqueue({
        songId: 'song-1',
        userId: 'u1',
        userName: 'User 1',
        giftCoins: 0,
      });
      const item2 = await queueService.enqueue({
        songId: 'song-2',
        userId: 'u2',
        userName: 'User 2',
        giftCoins: 0,
      });

      const removed = await queueService.removeQueueItem(item1.id);
      expect(removed).toBe(true);

      const queueState = queueService.getQueueState();
      expect(queueState.queue.length).toBe(1);
      expect(queueState.queue[0].id).toBe(item2.id);
    });
  });
});

